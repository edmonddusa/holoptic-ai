import { useEffect, useRef } from "react";

// A few hundred particles drifting and twinkling in a band through the middle
// of the canvas. A plain canvas port of a CreateJS + TweenMax particle engine,
// so it needs neither. Drawn for a white background in the gold and bronze of
// holoptic.org's "What we do" wave field.

// Each layer: how many, its largest radius in px (each particle is drawn at
// 30–100% of it), how strong its twinkle gets, how tall a band it keeps to
// (share of the height) and its colour. Every particle is a soft, diffused dot.
const PARTICLES = [
  { num: 200, radius: 3, alphaMax: 0.55, areaHeight: 0.5, color: "#b08a52" },
  { num: 120, radius: 6, alphaMax: 0.45, areaHeight: 0.8, color: "#b08a52" },
  { num: 90, radius: 10, alphaMax: 0.35, areaHeight: 1, color: "#b08a52" },
  { num: 12, radius: 20, alphaMax: 0.22, areaHeight: 1, color: "#7d5c2e" },
];

// Pointer: dots within REACH px are pushed away and spring back home; dots
// under the pointer brighten and grow (even ones that had faded out).
const REACH = 170;
const PUSH = 2400; // px/s² at the pointer, fading to nothing at REACH
const SPRING = 14; // pull back home
const DAMPING = 5; // how fast the wobble dies away

const range = (min, max) => min + (max - min) * Math.random();
// Mostly inside [lo, hi] (with probability `weight`), otherwise anywhere in [min, max].
const weighted = (min, max, lo, hi, weight) =>
  Math.random() <= weight ? range(lo, hi) : range(min, max);

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;

// Pre-draws one soft dot onto its own small canvas, at 2x for clean edges on
// high-density screens; `size` is its width in CSS px.
const SPRITE_SCALE = 2;
function sprite({ radius, color }) {
  const size = Math.ceil(radius * 4);
  const c = document.createElement("canvas");
  c.width = c.height = size * SPRITE_SCALE;
  const g = c.getContext("2d");
  g.scale(SPRITE_SCALE, SPRITE_SCALE);
  const m = size / 2;
  const grad = g.createRadialGradient(m, m, 0, m, m, m);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, color + "00"); // fade the same colour out, not towards black
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return { img: c, size };
}

export default function ProjectorField({ className }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0;
    const sprites = PARTICLES.map(sprite);
    const particles = [];

    // Where a particle hovers: weighted towards the middle of the canvas.
    const place = (p) => {
      const a = PARTICLES[p.kind].areaHeight;
      p.homeY = weighted(0, H, (H * (2 - a / 2)) / 4, (H * (2 + a / 2)) / 4, 0.8);
      p.homeX = weighted(0, W, W / 4, (W * 3) / 4, 0.6);
    };

    // Start a new drift: a nearby point, a new size, a twinkle up and back down.
    const drift = (p, now) => {
      const d = Math.max(PARTICLES[p.kind].radius * 2, 10);
      p.from = { x: p.x, y: p.y, s: p.s };
      p.to = { x: range(p.homeX - d, p.homeX + d), y: range(p.homeY - d, p.homeY + d), s: range(0.3, 1) };
      p.start = now;
      p.dur = p.speed * 1000;
      p.peak = range(0.1, PARTICLES[p.kind].alphaMax);
      p.speed = range(2, 10);
    };

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const first = !W;
      W = w; H = h;
      if (first) {
        PARTICLES.forEach((kind, k) => {
          for (let i = 0; i < kind.num; i++) {
            const p = { kind: k, speed: range(1, 3), ox: 0, oy: 0, vx: 0, vy: 0,
              mass: 1 + kind.radius / 12 };
            place(p);
            p.x = p.homeX; p.y = p.homeY; p.s = range(0.3, 1);
            drift(p, performance.now() - range(0, 2000));
            particles.push(p);
          }
        });
      } else {
        particles.forEach(place);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawParticles = (now, dt) => {
      const on = pointer.amount > 0.001;
      for (const p of particles) {
        let t = (now - p.start) / p.dur;
        if (t >= 1) {
          p.x = p.to.x; p.y = p.to.y; p.s = p.to.s;
          drift(p, now);
          t = 0;
        }
        const k = easeInOutCubic(t);
        p.x = lerp(p.from.x, p.to.x, k);
        p.y = lerp(p.from.y, p.to.y, k);
        p.s = lerp(p.from.s, p.to.s, k);

        // Pushed away from the pointer, pulled back home by a spring.
        let near = 0;
        if (on) {
          const dx = p.x + p.ox - pointer.x, dy = p.y + p.oy - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < REACH) {
            const f = (1 - d / REACH) ** 2 * PUSH * pointer.amount / p.mass;
            p.vx += (dx / d) * f * dt;
            p.vy += (dy / d) * f * dt;
          }
          near = Math.exp(-(d * d) / (2 * 80 * 80)) * pointer.amount;
        }
        if (on || p.ox || p.oy || p.vx || p.vy) {
          p.vx += -p.ox * SPRING * dt;
          p.vy += -p.oy * SPRING * dt;
          const damp = Math.exp(-DAMPING * dt);
          p.vx *= damp; p.vy *= damp;
          p.ox += p.vx * dt; p.oy += p.vy * dt;
          if (!on && Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + Math.abs(p.vy) < 0.01)
            p.ox = p.oy = p.vx = p.vy = 0;
        }

        // Twinkle: up to its peak in the first half, back to nothing in the second.
        const twinkle = t < 0.5 ? p.peak * (t * 2) : p.peak * (2 - t * 2);
        const alpha = Math.min(1, twinkle + (near * 0.6) / p.mass);
        if (alpha <= 0.002) continue;
        const { img, size: base } = sprites[p.kind];
        const size = base * p.s * (1 + (near * 0.6) / p.mass ** 2);
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, p.x + p.ox - size / 2, p.y + p.oy - size / 2, size, size);
      }
    };

    // Pointer position in canvas pixels, and how present it is (eases 0..1).
    const pointer = { x: 0, y: 0, active: false, amount: 0 };
    const onMove = (e) => {
      const b = canvas.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
      pointer.active = pointer.y > -REACH && pointer.y < b.height + REACH;
    };
    const onLeave = () => { pointer.active = false; };
    const onUp = (e) => { if (e.pointerType !== "mouse") onLeave(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onLeave);
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);

    let last = 0;
    const draw = (now) => {
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      pointer.amount += ((pointer.active ? 1 : 0) - pointer.amount) * (1 - Math.exp(-dt * 4));

      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      drawParticles(now, dt);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true, raf = 0;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(canvas);

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (visible && !document.hidden) draw(now);
      else last = 0;
    };

    if (reduced) {
      // One still frame, with the particles caught mid-twinkle.
      const t = performance.now();
      particles.forEach((p) => { p.start = t - p.dur / 2; });
      draw(t);
    } else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
