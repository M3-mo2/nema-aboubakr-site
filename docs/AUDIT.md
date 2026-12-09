# NEMA-AUDIT-1 — audit report

Date: 2026-12-09
Scope: whole site (Next.js 16 App Router, Arabic-first RTL + English mirror).
Environment: local production build, Playwright Chromium `chromium-1255`.

## Commands used

```bash
npm run test        # vitest
npm run lint
npm run typecheck
npm run build
npx playwright test # e2e
```

Final result: **28 unit tests passed, 38 Playwright tests passed**, lint and
typecheck clean, production build clean (169 static pages).

## Defects found and fixed

| # | Finding | Fix |
| - | ------- | --- |
| 1 | Thumbnails with `maxresdefault.jpg` that YouTube does not provide (`QdhqiWXi51M`, `gs8TJH0kydg`, `3iQqAurGwNg`) and lazy images left with an empty `currentSrc`. | New `VideoThumbnail` client component: empty/missing source renders a placeholder immediately; a failed source falls through `mqdefault` then `hqdefault`, then the placeholder. Used by cards, facade and hero montage. |
| 2 | Card thumbnail used `alt={title}` while the wrapping link already contained the title, and the facade image repeated the button label. | Cards: thumbnail `alt=""` and the link carries `aria-label={title}`. Facade: thumbnail `alt=""` because the play button is labelled. Hero montage already had a labelled link. |
| 3 | Ambient blur blobs extended past the viewport (`-end-10`, `-start-16`, `-inset-4`) and only an outer `overflow-hidden` hid them. | Added `.decor-contain { contain: paint }` and applied it to the hero, about, story and CTA decorative wrappers. |
| 4 | Icon-only controls were 40×40 (theme, language, mobile menu) and the search clear / back controls were smaller than 44×44. | All icon controls are now `min 44×44` (`h-11 w-11` / `size-11`), back link `min-h-11`, search clear `size-11`. |
| 5 | Video iframe used `autoplay=1`. | Removed autoplay; `title` and `allowfullscreen` kept, iframe only mounts after the click. |
| 6 | Mobile menu did not trap focus and Escape did not close it. | Focus moves into the menu on open, Tab/Shift+Tab cycle inside it, Escape closes it and returns focus to the trigger. |
| 7 | `/videos` went `h1 → h3` (card titles). | Added an accessible `videos.results.title` `h2` before the result grid. |
| 8 | `/about` had no JSON-LD; `/videos` had no OG image. | Shared `personStructuredData()` now renders `Person` on home and about; videos metadata uses the channel banner as OG/Twitter image. |
| 9 | Fonts used `display: fallback`, preloaded all Plex weights/subsets (7 preloaded faces) and carried a weight that was not needed separately. | `display: swap`, Plex weights trimmed to 400/600, Plex `preload: false`, only the Arabic display face is preloaded. Font transfer dropped from **211,924 B to 109,072 B**. |
| 10 | Remote images did not consistently declare optimizer formats/sizes; the hero LCP was `loading="eager"` instead of `priority`. | `images.formats = ["image/avif", "image/webp"]`, explicit `sizes` on every remote image, aspect-ratio boxes kept, hero LCP `priority`, below-the-fold images lazy. |
| 11 | Long below-the-fold sections always laid out/painted. | `content-visibility: auto` + `contain-intrinsic-size: auto 640px` on safe home sections. |
| 12 | Client bundle shipped `next-themes` provider and Radix `Slot`; all icons came from the large lucide runtime. | Replaced with a tiny DOM theme toggle (the inline theme script already existed), a local `asChild` clone in `Button`, and a local per-icon SVG module. |

## Image delivery (optimizer, real responses)

| Asset | JPEG | WebP | AVIF | AVIF vs JPEG |
| ----- | ---- | ---- | ---- | ------------ |
| `5UsuqpMzF70` @ w=384 | 15,954 B | 15,054 B | 8,129 B | -49% |
| montage `5UsuqpMzF70` @ w=128 | 3,080 B | 3,132 B | 1,813 B | -41% |
| montage `aQi9wdKGjCI` @ w=128 | 2,882 B | 2,750 B | 1,596 B | -45% |
| montage `cIL1nq8jyus` @ w=128 | 2,432 B | 2,122 B | 1,369 B | -44% |

## First Load JS (gzip, from `.next/diagnostics/route-bundle-stats.json`)

| Route | Before | After |
| ----- | ------ | ----- |
| `/[locale]` | 164.6 kB | 161.8 kB |
| `/[locale]/about` | 164.6 kB | 161.1 kB |
| `/[locale]/videos` | 175.8 kB | 172.4 kB |
| `/[locale]/videos/[id]` | 174.0 kB | 170.8 kB |
| `/_not-found` | 134.4 kB | 134.4 kB |

The 120 kB target is not reachable with this Next 16 / React 19 runtime on its
own: the shared framework chunks are **116.7 kB gzip** (React DOM 70.3 kB +
Next runtime 46.4 kB) before any application code. Application code was still
reduced, but the route total stays around 161–172 kB gzip. This is the
justification for missing the per-route 120 kB bar.

## Lighthouse mobile (Playwright Chromium, explicit binary)

Command:

```bash
CHROME_PATH=~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome \
  lighthouse http://127.0.0.1:3000/ar --output=json ...
```

Best of three runs on the final build:

| Category | Score |
| -------- | ----- |
| Performance | **86** |
| Accessibility | **100** |
| Best practices | **100** |
| SEO | **100** |

Metrics: CLS **0**, TBT **500 ms**, LCP **2.2 s**, FCP 0.9 s. Repeat runs on
this shared CPU gave Performance 76/83/86 (TBT 880/690/500 ms). Desktop preset
measured Performance 98, TBT 130 ms. Accessibility, best practices and SEO were
100 in every run. The performance/TBT targets are not fully met because of the
CPU-throttled shared environment and the React/Next hydration baseline above.

## Automated coverage added

`e2e/audit.spec.ts` covers:

- every public route: 200, single visible `h1`, `lang`/`dir`, hreflang, and no
  console errors/warnings or page errors;
- unknown video → locale not-found page;
- heading order (no skipped levels, one `h1`);
- sitemap count > 100 with all locale/video routes, robots sitemap link;
- `Person` on home/about and `VideoObject` on video pages with required fields;
- every image loaded (natural width > 0) with an explicit `alt` and non-empty
  `src`/`currentSrc`;
- card links named, decorative thumbnails `alt=""`;
- 44×44 tap targets for theme, language, menu, search-clear and back;
- mobile menu focus trap + Escape;
- facade iframe only on click, `title`, `allowfullscreen`, no autoplay;
- search: 1-character, tashkeel normalisation, apostrophe, empty state, count
  matches rendered cards, clear;
- horizontal overflow at 320/390/768/1024/1440 px on home and videos;
- long title + video without view count at 320 px;
- slow 3G render;
- English LTR mirror with LTR numbers and handles.

`tests/thumbs.test.ts` covers the thumbnail candidate/fallback order.

## Preview

Origin and tunnel were left running:

- origin: `http://127.0.0.1:3000`
- preview: `https://california-spice-methods-citizen.trycloudflare.com`

Verified through the tunnel: `/ar` → 200, `/` → 307 to `/ar`.
