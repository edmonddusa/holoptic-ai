import { useEffect, useRef } from "react";

// A cloud of ink dots that cycles through a few words and the phone number,
// bursting apart and regrouping between them. Pointing at it jumps to the
// number and holds it there. The number only ever exists as dots on a canvas,
// so it cannot be selected, copied or found by scrapers reading the page text.
// It is kept encoded below for the same reason: the plain digits never appear
// in the built JavaScript.
const KEY = 0x5a;
const ENCODED = [
  113, 105, 108, 122, 109, 106, 122, 110, 107, 106, 122, 108, 106, 108, 98,
];
const decode = () => ENCODED.map((c) => String.fromCharCode(c ^ KEY)).join("");

const GAP = 3; // spacing of the sampling grid, in CSS pixels
const DOT = 1.2; // dot radius at rest
const MAX_FONT = 64;
// Ink dots in three tones; a gold band sweeps across every few seconds.
const TONES = ["#182b39", "#2b4557", "#64717b", "#c9a46c"];
const BASE_TONES = 3;
const GLOW = 3;
const FONT = "700 {size}px 'DM Sans', 'Helvetica Neue', Arial, sans-serif";
const WORD_MS = 2200; // how long each word stays
const NUMBER_MS = 15000; // how long the number stays
const ALPHA_STEPS = 10;

// Font size and box height for the number, which sets the canvas size every
// other word must fit into. Narrow boxes put the number on two lines.
function measure(number, width) {
  const words = number.split(" ");
  const lines =
    width < 440
      ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")]
      : [number];
  const o = document.createElement("canvas").getContext("2d");
  o.font = FONT.replace("{size}", 100);
  const widest = Math.max(...lines.map((l) => o.measureText(l).width));
  const size = Math.min(MAX_FONT, (width / widest) * 100 * 0.98);
  return {
    lines,
    size,
    height: Math.ceil(size * 1.15 * lines.length + size * 0.2),
  };
}

// The dot positions that draw the given lines, left-aligned and vertically
// centred in a width × height box, shrinking the text if it is too wide.
function sample(lines, width, height, maxSize) {
  const off = document.createElement("canvas");
  off.width = Math.ceil(width);
  off.height = height;
  const o = off.getContext("2d", { willReadFrequently: true });
  o.font = FONT.replace("{size}", 100);
  const widest = Math.max(...lines.map((l) => o.measureText(l).width));
  const size = Math.min(maxSize, (width / widest) * 100 * 0.98);
  const lineHeight = size * 1.15;
  const top = (height - lineHeight * lines.length) / 2;
  o.font = FONT.replace("{size}", size);
  o.textBaseline = "middle";
  lines.forEach((line, i) => o.fillText(line, 0, top + lineHeight * (i + 0.5)));

  const data = o.getImageData(0, 0, off.width, off.height).data;
  const points = [];
  for (let y = 0; y < off.height; y += GAP) {
    for (let x = 0; x < off.width; x += GAP) {
      if (data[(y * off.width + x) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }
  return points;
}

export default function PhoneDots({ words = [], className }) {
  const ref = useRef(null);
  const wordKey = words.join("\n");

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    // The tone a dot is drawn in this frame.
    const toneOf = (p) => {
      if (p.loose) return p.tone;
      const band = (((time * 0.35) % 1.6) - 0.3) * width;
      return Math.abs(p.x + p.y * 0.4 - band) < 14 ? GLOW : p.tone;
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const number = decode();
    // The number goes last so the cycle starts on a word and ends on it.
    const texts = reduced ? [number] : [...words, number];
    const NUMBER = texts.length - 1;
    const pointer = { x: -1e4, y: -1e4, over: false };
    let shapes = []; // dot positions for each text at the current width
    let particles = [];
    let width = 0;
    let height = 0;
    let current = 0;
    let shownFor = 0;
    let raf = 0;
    let visible = false;
    let cancelled = false;
    let last = performance.now();
    let time = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) p.drawTone = toneOf(p);
      for (let tone = 0; tone < TONES.length; tone++) {
        ctx.fillStyle = TONES[tone];
        for (let step = 1; step <= ALPHA_STEPS; step++) {
          ctx.globalAlpha = step / ALPHA_STEPS;
          ctx.beginPath();
          for (const p of particles) {
            if (p.drawTone !== tone || Math.round(p.a * ALPHA_STEPS) !== step)
              continue;
            ctx.moveTo(p.x + p.r, p.y);
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const newParticle = (x, y) => ({
      x,
      y,
      vx: 0,
      vy: 0,
      a: 0,
      r: DOT,
      seed: Math.random() * Math.PI * 2,
      tone: Math.floor(Math.random() * BASE_TONES),
    });

    // Send dots to the shape of texts[index]. Dots already on screen are
    // reused; spare ones drift off and fade, missing ones fade in.
    const show = (index, burst) => {
      current = index;
      shownFor = 0;
      const points = shapes[index];
      while (particles.length < points.length) {
        particles.push(
          newParticle(Math.random() * width, Math.random() * height),
        );
      }
      particles.forEach((p, i) => {
        const pt = points[i];
        p.loose = !pt;
        p.tx = pt ? pt.x : Math.random() * width;
        p.ty = pt ? pt.y : Math.random() * height;
        if (burst) {
          const angle = Math.random() * Math.PI * 2;
          const kick = 2 + Math.random() * 5;
          p.vx += Math.cos(angle) * kick;
          p.vy += Math.sin(angle) * kick;
        }
        if (reduced) {
          p.x = p.tx;
          p.y = p.ty;
          p.a = 1;
        }
      });
      if (reduced) particles.length = points.length;
    };

    // Size the canvas to its box and sample every text at that width.
    const layout = () => {
      const w = canvas.parentElement.clientWidth;
      if (!w || w === width) return;
      const { lines, size, height: h } = measure(number, w);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shapes = texts.map((t, i) =>
        sample(i === NUMBER ? lines : [t], w, h, size),
      );
      show(current, false);
      draw();
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 50) / 16.7;
      last = now;
      if (!visible) return;
      time += dt / 60;

      shownFor += dt * 16.7;
      if (pointer.over && current !== NUMBER) show(NUMBER, true);
      else if (
        !pointer.over &&
        shownFor > (current === NUMBER ? NUMBER_MS : WORD_MS)
      ) {
        show((current + 1) % texts.length, true);
      }

      for (const p of particles) {
        let hx = p.tx;
        let hy = p.ty;
        if (p.loose) {
          // Spare dots wander slowly around their resting spot.
          hx += Math.sin(time * 0.3 + p.seed) * 25;
          hy += Math.cos(time * 0.25 + p.seed) * 12;
        } else {
          hx += Math.sin(time * 1.1 + p.seed) * 0.35;
          hy += Math.cos(time * 0.9 + p.seed) * 0.35;
        }
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 900) {
          const d = Math.sqrt(d2) || 1;
          const force = (1 - d2 / 900) * 1.8 * dt;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }
        const pull = p.loose ? 0.004 : 0.02;
        p.vx = (p.vx + (hx - p.x) * pull * dt) * 0.86;
        p.vy = (p.vy + (hy - p.y) * pull * dt) * 0.86;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Dots swell while travelling and fade when they are not needed.
        const speed = Math.hypot(p.vx, p.vy);
        p.r += (DOT * (1 + Math.min(speed, 4) * 0.3) - p.r) * 0.15 * dt;
        const alpha = p.loose ? 0.12 : 1;
        p.a += (alpha - p.a) * 0.06 * dt;
      }
      draw();
    };

    const ro = new ResizeObserver(() => !cancelled && layout());
    // Wait for the web font so the text is sampled in DM Sans.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      layout();
      ro.observe(canvas.parentElement);
      if (!reduced) raf = requestAnimationFrame(frame);
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.4 },
    );
    io.observe(canvas);

    const onMove = (e) => {
      const b = canvas.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
      pointer.over = true;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
      pointer.over = false;
      shownFor = 0; // give the number its full time before moving on
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordKey]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
