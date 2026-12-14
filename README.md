# ai.holoptic.org

The **Holoptic Private AI** website, live at <https://ai.holoptic.org>. It presents a local, offline AI system: a plug-and-play hardware package that runs open models inside the customer's own network.

The site is a single-page React app built with Vite, served as static files from GitHub Pages. The main company site, <https://holoptic.org>, lives in a separate repository.

## Tech stack

| Area      | Tool                                                 |
| --------- | ---------------------------------------------------- |
| UI        | React 18                                             |
| Routing   | React Router 6 (`BrowserRouter`)                     |
| Build     | Vite 5 with `@vitejs/plugin-react`                   |
| Styling   | Plain CSS (`src/styles.css`)                         |
| Text      | Own translation dictionary, 7 languages              |
| Forms     | Formspree                                            |
| Analytics | Umami Cloud                                          |
| Hosting   | GitHub Pages, deployed by GitHub Actions             |

## Requirements

- Node.js 22 or newer (CI uses 22)
- npm (comes with Node)

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5173> (or the next free port) and reloads as you edit.

## Scripts

| Command           | What it does                                                                   |
| ----------------- | ------------------------------------------------------------------------------ |
| `npm run dev`     | Starts the Vite dev server.                                                    |
| `npm run build`   | Builds the production site into `dist/`, then pre-renders every page in every language to static HTML (see [Routing](#routing-on-github-pages)). |
| `npm run preview` | Serves the built `dist/` folder locally, so you can check it before deploying. |

## Project structure

```
.
├── index.html                 # HTML shell: title, description, favicon, Umami
├── vite.config.js             # Vite config (base "/", output in dist/)
├── public/                    # Copied unchanged to the root of dist/
│   ├── CNAME                  # Custom domain for GitHub Pages
│   └── assets/
│       ├── holoptic-algiz.svg # Favicon
│       ├── holoptic-ai-social.png       # Link preview image (og:image), 1200×630
│       ├── holoptic-ai-horizontal.svg   # Source of the preview image (not used by any page)
│       └── hardware.webp      # Hardware photo on the Home page
├── src/
│   ├── main.jsx               # Entry point: mounts <App/> and imports index.css
│   ├── App.jsx                # Route table (one tree, optional language prefix) and PAGES list
│   ├── entry-server.jsx       # Build-time entry that renders one URL to HTML
│   ├── index.css              # Imports styles.css
│   ├── styles.css             # Theme variables and nearly all styles
│   ├── context/
│   │   └── I18nContext.jsx    # LangLayout route element: language from the URL, detection, t(), SEO tags
│   ├── i18n/
│   │   ├── languages.js       # Supported languages and URL helpers (localize, stripLang)
│   │   ├── translations.js    # All text, one flat dictionary per language
│   │   └── structuredData.js  # schema.org JSON-LD for each page
│   ├── components/
│   │   ├── Layout.jsx         # Header, scrolling content area, Footer
│   │   ├── Header.jsx         # Logo, navigation, language menu
│   │   ├── Emblem.jsx         # Animated inline Holoptic logo
│   │   ├── PhoneDots.jsx      # Phone number drawn as animated dots (Contact)
│   │   └── Footer.jsx         # Copyright and "back to top"
│   └── pages/
│       ├── Home.jsx           # Hero, hardware package, why / setup / models
│       ├── Pricing.jsx
│       └── Contact.jsx        # Phone number, enquiry form (unfolds in) and privacy note
├── scripts/
│   ├── prerender.mjs          # Writes each page × language as static HTML after the build
│   └── indexnow.mjs           # Lists the pages that changed, for IndexNow
├── docs/SEO.md                # Search engines and link previews: setup and maintenance
└── .github/workflows/deploy.yml  # Builds and deploys on every push to main (separate build and deploy jobs)
```

## Pages and routing

Routes are defined in `src/App.jsx`. Every path also exists with a language prefix (see [Languages](#languages)):

| Path       | Component |
| ---------- | --------- |
| `/`        | `Home`    |
| `/pricing` | `Pricing` |
| `/contact` | `Contact` |

The Home page has anchor sections (`#why`, `#setup`, `#models`) that other pages link to, for example `/#models` from Pricing.

To add a page:

1. Create the component in `src/pages/`.
2. Add a `<Route>` for it inside the `/:lang?` route in `src/App.jsx`.
3. Add its text keys to `src/i18n/translations.js` (at least under `en`).
4. Add a `<Link to={lp('/path')}>` to it in `src/components/Header.jsx`. Always build internal links with `lp()` from `useI18n()` so they stay in the current language.

### Scrolling

The window itself doesn't scroll. `Layout.jsx` keeps the header and footer in place and scrolls only the content area between them, which is marked with `data-scroll-container`. Code that needs the scroll position, such as the header's scroll effect or the footer's "back to top", must use that element, not `window`.

Because the browser's own jump to `#anchors` doesn't reach that area, `Layout.jsx` does it: a URL with a hash scrolls to that element, any other page change starts at the top, and switching language keeps the position.

### Routing on GitHub Pages

GitHub Pages only serves real files, so after the Vite build `npm run build` renders every route in every language to its own HTML file (`scripts/prerender.mjs`, using `src/entry-server.jsx`), the same way as holoptic.org. `/pricing` becomes `dist/pricing.html` and `/hu/pricing` becomes `dist/hu/pricing.html`. Pages serves those at the extensionless URLs with a 200 status, and crawlers get the full page text and that page's own `<head>`. Files are named `pricing.html` rather than `pricing/index.html` because Pages answers a folder with a redirect to `/pricing/`, which would not match the canonical URLs.

In the browser, `src/main.jsx` **hydrates** the pre-rendered page: React takes over the HTML already on screen instead of drawing it again, so nothing flashes and the entrance animations don't restart. (Drawing it again showed every page's animation twice.) The page is drawn fresh only when there is nothing to keep (the dev server, the 404 shell) or when the visitor is about to be redirected to their language.

Hydration needs the first render in the browser to match the pre-rendered HTML exactly, so:

- Code that runs while rendering (not in effects) must not touch `window`, `document` or storage without checking `typeof window !== "undefined"` first, or the build fails.
- Anything that depends on the visitor (saved settings, screen size, the current time) must be decided in an effect after the first render, as `Emblem.jsx` does for its intro. Otherwise the browser console shows a hydration error and React redraws the page anyway.

Each page also gets schema.org structured data (JSON-LD) from `src/i18n/structuredData.js`: the company and founder (the same `@id`s as on holoptic.org, so search engines treat both sites as one company; keep the details in step with that repo), the WebSite, the page itself in its language, a Home › Page breadcrumb, and on Pricing the €600 setup service with its price. After a deploy, check a page with Google's [Rich Results Test](https://search.google.com/test/rich-results).

The same script writes `dist/sitemap.xml` (every page with its `hreflang` alternates, from the same data as the pages' own tags) and `dist/robots.txt`, which points crawlers to the sitemap. Both are regenerated on every build, so a new page or language appears in them automatically.

On every deploy, the workflow also notifies [IndexNow](https://www.indexnow.org/) (Bing, Yandex, Seznam, Naver and others) about the pages whose content changed. `scripts/indexnow.mjs` compares each new page with the live one before deploying (ignoring asset file hashes), and the deploy job sends that list once the new site is live. The key is public by design and lives in `public/57dc38739f644d40f5c392651b6fa0f2.txt`; if you ever change it, rename that file and update `KEY` in the script. A failed notification never blocks a deploy.

`dist/404.html` is the plain app shell, so a URL that really doesn't exist still loads the site, with a 404 status.

## Languages

The site is available in English, Hungarian, Swedish, German, French, Italian and Spanish, with the same URL scheme as holoptic.org.

- **URLs:** English is at the root (`/pricing`); other languages use a prefix (`/hu/pricing`, `/de/pricing`, …). `/en/...` redirects to the unprefixed URL, and an unknown prefix goes to `/`.
- **Detection:** on the first English URL of a visit, the visitor is sent to their saved choice (`localStorage` key `lang`) or, failing that, the first supported language in their browser settings. Prefixed URLs are never redirected.
- **Switching:** each option in the header's language menu is a real link to the same page in that language, and choosing one saves it.
- **Text:** all text is in `src/i18n/translations.js`, one flat object per language (`navHome`, `heroPill1`, `pricingTitle`, …). Components read it with `const { t } = useI18n()` and `t('key')`. A key missing from a language falls back to English, and a key missing everywhere shows as the key name itself, which makes gaps easy to spot.
- **SEO:** `pageHead()` in `src/context/I18nContext.jsx` gives each page its `<html lang>`, title, description, canonical URL and `hreflang` alternates; the pre-render writes them into each page's HTML and `LangLayout` keeps them in step as visitors navigate. Titles and descriptions are the `metaHomeTitle` / `metaHomeDesc` (and `Pricing`, `Contact`) keys in `translations.js`. Keep titles near 60 characters and descriptions near 150, which is what search results show. Link previews get the same title and description through the Open Graph and Twitter tags, plus `og:url` and `og:locale` (from `locale` in `LANGUAGES`) with the other languages as `og:locale:alternate`. Search engine and link-preview bots (matched by user agent) are never redirected by language.

To add a language, add it to `LANGUAGES` in `src/i18n/languages.js` and add its dictionary to `translations.js`.

## Contact form

The Contact page posts to [Formspree](https://formspree.io/) (form `maqdeebp`, the same form holoptic.org uses) with `fetch`, so the visitor stays on the page and sees a thank-you message. Submissions arrive by email. Each enquiry includes a hidden `source=ai.holoptic.org` field; holoptic.org's form sends `source=holoptic.org`, so you can tell which site an enquiry came from.

Under the form is a privacy note (`formPrivacy` in `translations.js`), adapted from holoptic.org's: details go through Formspree, a US-based service, are used only to reply, and can be deleted on request by email.

The form unfolds onto the page like a sheet of paper; with reduced motion turned on, it simply appears.

At the top of the form card, `PhoneDots.jsx` draws the phone number as a cloud of ink dots on a canvas, so it can't be selected, copied or read from the page text by scrapers. The number is stored XOR-encoded in `ENCODED` at the top of that file, so the plain digits never appear in the built JavaScript or the pre-rendered pages; to change it, encode the new number the same way. The dots alternate between `phoneTalk` ("Let's talk", ~2 s, `WORD_MS`) and the number (15 s, `NUMBER_MS`), with a gold band sweeping across, and pointing at the canvas jumps to the number. With reduced motion turned on, the number is shown still.

`PhoneDots.jsx` is a copy of the same file in the holoptic.org repository; keep the two in step. It is the page's only animation besides the unfolding form: the Contact section is plain white, and sits 40px below the hero (28px on narrow screens) rather than the usual 100px.

## Styling

All styles are in `src/styles.css`; `src/index.css` only imports it. The only inline `style` props are the layout of the scrolling content area (`Layout.jsx`) and the `--i` stagger index in `Emblem.jsx`.

The pages use holoptic.org's palette: navy for the header, hero and footer, white and cream content sections, gold accents. The theme is set with CSS custom properties on `:root`:

| Variable          | Value      | Used for                                  |
| ----------------- | ---------- | ----------------------------------------- |
| `--navy`          | `#091a2b`  | Header, heroes, dark sections             |
| `--navy2`         | `#10273b`  | Secondary dark surface                    |
| `--navy3`         | `#071522`  | Footer                                    |
| `--gold`          | `#c9a46c`  | Accents, buttons                          |
| `--gold-deep`     | `#a9814d`  | Kickers, card numbers and icons           |
| `--gold-text`     | `#8a6a3a`  | Gold links and tags on light backgrounds  |
| `--cream`         | `#f6f3ed`  | Light sections                            |
| `--ink`           | `#182b39`  | Main text                                 |
| `--muted`         | `#64717b`  | Secondary text on light sections          |
| `--line`          | `#d8d8d1`  | Card grid lines and border                |
| `--on-dark`       | `#c5d2da`  | Text on dark sections                     |
| `--on-dark-muted` | `#8fa3b2`  | Secondary text on dark sections           |
| `--serif`         | `'Libre Baskerville', Georgia, serif` | Headings       |
| `--max`           | `1160px`   | Maximum content width                     |

## Logo

The header logo is `src/components/Emblem.jsx`, an inline SVG of the Holoptic Algiz emblem with CSS animation. It draws itself in once per browser session, and its dial turns as the content area scrolls.

`Emblem.jsx` is a copy of the same file in the holoptic.org repository. The two copies are kept separate on purpose, so when you change the logo, make the same change in both repositories. The emblem's CSS is in `styles.css`, adapted to this site's `.topbar` header.

## Link preview image

`public/assets/holoptic-ai-social.png` is the horizontal logo (holoptic.org's, with "PRIVATE AI" as the subtitle) centered on a 1200×630 navy canvas. To rebuild it after a logo change (requires `rsvg-convert` and ImageMagick, e.g. `brew install librsvg imagemagick`):

```bash
rsvg-convert -w 1020 public/assets/holoptic-ai-horizontal.svg -o /tmp/logo.png
magick -size 1200x630 xc:'#071A2B' /tmp/logo.png -gravity center -composite \
  -strip PNG24:public/assets/holoptic-ai-social.png
```

Link previews are cached by the platforms that show them. After deploying a new image, refresh the cache with the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) or a similar tool.

## SEO

Everything about search engines and link previews is documented in [docs/SEO.md](docs/SEO.md): what was done, how it works, the Google and Bing accounts, what to do when you change the site, and a maintenance schedule.

## Analytics

`index.html` loads the Umami Cloud script (`cloud.umami.is`), with the website ID in `data-website-id`.

## Deployment

Every push to `main` deploys automatically through `.github/workflows/deploy.yml`. The workflow runs `npm ci` and `npm run build` on Node 22, uploads `dist/` and publishes it with `actions/deploy-pages`.

`main` is protected by the **Protect main** ruleset (Settings → Rules → Rulesets): changes reach it only through a pull request, and force pushes and deleting `main` are blocked. Merging a pull request puts it live, so run `npm run build && npm run preview` first.

Repository settings this relies on:

- **Settings → Pages → Source** must be set to **GitHub Actions**.
- The custom domain comes from `public/CNAME` (`ai.holoptic.org`). DNS for the subdomain must point to GitHub Pages.

## Related sites

- <https://holoptic.org>: the Holoptic company site, which links here from its header, footer, Home and Contact pages.
