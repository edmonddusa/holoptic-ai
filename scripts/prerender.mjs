// Pre-renders every page in every language into its own static HTML file,
// so GitHub Pages serves each URL with a 200 status, the full page text and
// that page's own <head>, instead of the 404.html fallback. Same approach as
// holoptic.org.
//
// It also writes sitemap.xml (every page with its language alternates, from
// the same pageHead() data as the pages' own tags) and robots.txt.
//
// Runs after `vite build` (the browser bundle in dist/) and
// `vite build --ssr src/entry-server.jsx --outDir dist-ssr`.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { render, pageHead, structuredData, PAGES, LANGUAGES, localize, SITE } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
);

const template = await readFile(join(dist, 'index.html'), 'utf8');

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Replaces exactly one match, so a template change cannot silently skip a tag.
function replaceOnce(html, pattern, replacement, what) {
  const matches = html.match(new RegExp(pattern.source, pattern.flags + 'g'));
  if (!matches || matches.length !== 1) {
    throw new Error(`prerender: expected one ${what} in index.html, found ${matches?.length ?? 0}`);
  }
  return html.replace(pattern, replacement);
}

function page(url, head, jsonLd) {
  let html = template;
  html = replaceOnce(html, /<html lang="[^"]*">/, `<html lang="${head.lang}">`, '<html lang>');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(head.title)}</title>`, '<title>');
  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(head.description)}" />`,
    'meta description',
  );
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${head.canonical}" />`,
    'canonical link',
  );
  // Link previews (LinkedIn, Slack, WhatsApp…) read these and run no JS.
  for (const [attr, name, value] of [
    ['property', 'og:url', head.canonical],
    ['property', 'og:locale', head.locale],
    ['property', 'og:title', head.title],
    ['property', 'og:description', head.description],
    ['name', 'twitter:title', head.title],
    ['name', 'twitter:description', head.description],
  ]) {
    html = replaceOnce(
      html,
      new RegExp(`<meta ${attr}="${name}" content="[^"]*"\\s*\\/?>`),
      `<meta ${attr}="${name}" content="${escapeHtml(value)}" />`,
      name,
    );
  }
  const localeAlternates = head.otherLocales
    .map((l) => `  <meta property="og:locale:alternate" content="${l}" />`)
    .join('\n');
  html = replaceOnce(html, /(<meta property="og:locale" content="[^"]*" \/>)/, `$1\n${localeAlternates}`, 'og:locale');
  // "</" is escaped so no text in the data can close the <script> early.
  const ld = JSON.stringify(jsonLd, null, 2).replace(/<\//g, '<\\/');
  html = replaceOnce(
    html,
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${ld}\n  </script>`,
    'JSON-LD script',
  );
  // data-hreflang lets the browser replace these when the language changes.
  const alternates = head.alternates
    .map(([code, href]) => `  <link rel="alternate" hreflang="${code}" href="${href}" data-hreflang="" />`)
    .join('\n');
  html = replaceOnce(html, /<\/head>/, `${alternates}\n</head>`, '</head>');
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${render(url)}</div>`, 'root div');
  return html;
}

// The plain app shell is the fallback for URLs that do not exist, which
// GitHub Pages serves with a 404 status.
await writeFile(join(dist, '404.html'), template);

let count = 0;
const sitemap = [];
for (const { code } of LANGUAGES) {
  for (const path of PAGES) {
    const url = localize(code, path);
    // /pricing -> pricing.html, not pricing/index.html: GitHub Pages serves
    // pricing.html at /pricing directly, but answers a folder with a redirect
    // to /pricing/, which would not match the canonical URL.
    const file = join(dist, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
    await mkdir(dirname(file), { recursive: true });
    const head = pageHead(code, path);
    await writeFile(file, page(url, head, structuredData(code, path, head)));
    sitemap.push(head);
    count++;
  }
}

// The last time what the pages serve changed: their text, head tags,
// structured data or markup. Every URL gets it as <lastmod>, so search
// engines recrawl after a real change. Bump it when you push such a change;
// leave it for purely visual tweaks. Never use the build date: it would
// claim changes that did not happen, and search engines learn to ignore an
// inaccurate <lastmod>. A date older than a real change is just as wrong:
// it tells them there is nothing new to crawl.
const SITE_REVISED = '2026-12-01';

const urlEntry = (head) =>
  [
    '  <url>',
    `    <loc>${head.canonical}</loc>`,
    `    <lastmod>${SITE_REVISED}</lastmod>`,
    ...head.alternates.map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`),
    '  </url>',
  ].join('\n');
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap.map(urlEntry).join('\n')}
</urlset>
`,
);
await writeFile(
  join(dist, 'robots.txt'),
  `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`,
);

await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${count} pages, sitemap.xml and robots.txt`);
