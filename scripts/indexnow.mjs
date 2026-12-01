// IndexNow: tells Bing, Yandex, Seznam, Naver and others which pages changed,
// so they re-crawl them within hours instead of days.
//
//   node scripts/indexnow.mjs
//
// Runs in the build job, before deploy: compares every page in
// dist/sitemap.xml with the live site and prints the IndexNow request body
// for the pages whose content changed, or nothing when none did. Asset file
// hashes are ignored, so a rebuild with no real change reports nothing. The
// deploy job posts that body to api.indexnow.org once the new site is live
// (.github/workflows/deploy.yml).
//
// The key is public by design: search engines check that
// https://holoptic.org/<key>.txt (public/<key>.txt) contains it.

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const HOST = "ai.holoptic.org";
const SITE = `https://${HOST}`;
const KEY = "57dc38739f644d40f5c392651b6fa0f2";
const dist = join(import.meta.dirname, "..", "dist");

// Built files carry content hashes (/assets/index-AbC123.js); those change
// on every build, so drop them before comparing.
const normalize = (html) =>
  html.replace(/\/assets\/([\w.-]+?)-[\w-]{8}\.(\w+)/g, "/assets/$1.$2");

function fileFor(url) {
  const path = new URL(url).pathname;
  return join(dist, path === "/" ? "index.html" : `${path.slice(1)}.html`);
}

async function changed() {
  const sitemap = await readFile(join(dist, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const list = [];
  for (const url of urls) {
    const built = normalize(await readFile(fileFor(url), "utf8"));
    let live = "";
    try {
      const res = await fetch(url, {
        headers: { "cache-control": "no-cache" },
      });
      if (res.ok) live = normalize(await res.text());
    } catch {
      // Unreachable counts as changed: better one extra ping than a miss.
    }
    if (built !== live) list.push(url);
  }
  console.error(`indexnow: ${list.length} of ${urls.length} pages changed`);
  for (const url of list) console.error(`  ${url}`);
  if (list.length) {
    console.log(
      JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `${SITE}/${KEY}.txt`,
        urlList: list,
      }),
    );
  }
}

await changed();
