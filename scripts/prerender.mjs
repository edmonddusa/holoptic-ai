// Pre-renders every page in every language into its own static HTML file,
// so GitHub Pages serves each URL with a 200 status, the full page text and
// that page's own <head>, instead of the 404.html fallback. Same approach as
// holoptic.org.
//
// Runs after `vite build` (the browser bundle in dist/) and
// `vite build --ssr src/entry-server.jsx --outDir dist-ssr`.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { render, pageHead, PAGES, LANGUAGES, localize } = await import(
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

function page(url, head) {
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
for (const { code } of LANGUAGES) {
  for (const path of PAGES) {
    const url = localize(code, path);
    // /pricing -> pricing.html, not pricing/index.html: GitHub Pages serves
    // pricing.html at /pricing directly, but answers a folder with a redirect
    // to /pricing/, which would not match the canonical URL.
    const file = join(dist, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, page(url, pageHead(code, path)));
    count++;
  }
}

await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${count} pages`);
