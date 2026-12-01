# NOVARIS performance report — production build

Date: 1 December 2026  
Target: `npm run build` + `npm run preview` at `http://localhost:4173/`  
Lighthouse: headless Chrome, clean temporary profile, no dev server. Mobile uses the default mobile preset; desktop uses `--preset=desktop`. Three runs each; medians reported.

## Results (median of 3)

| Metric | Original | First pass | Final |
|---|---:|---:|---:|
| Mobile performance | **56** | 86 | **94** |
| Mobile LCP | 3.6 s | 3.4 s | **2.6 s** |
| Mobile TBT | 5,895 ms | 237 ms | **95 ms** |
| Mobile CLS | 0 | 0 | 0 |
| Mobile FCP | 2.1 s | 2.1 s | 2.0 s |
| Mobile transfer | 4,308 KB | 427 KB | 428 KB |
| Desktop performance | — | 62–66 | **65** |
| Desktop LCP | — | 0.7–1.0 s | **0.7 s** |
| Desktop TBT | — | 3.7–4.6 s | **2,106 ms** |

Accessibility 100, Best Practices 100, SEO 100 on both viewports. Console errors: 0.

### Mobile runs

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 94 | 1.96 s | 2.58 s | 134 ms | 0 | 428 KB |
| 2 | 95 | 1.96 s | 2.57 s | 95 ms | 0 | 428 KB |
| 3 | 92 | 2.06 s | 3.01 s | 92 ms | 0 | 428 KB |

Run 3 was a slower host sample; the median is reported.

### Desktop runs

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 66 | 0.45 s | 0.67 s | 2,106 ms | 0 | 3,307 KB |
| 2 | 65 | 0.45 s | 0.67 s | 2,064 ms | 0 | 3,307 KB |
| 3 | 62 | 0.45 s | 0.67 s | 4,560 ms | 0 | 3,307 KB |

Desktop loads the full 2.33 MB car GLB and the live studio, so TBT is dominated by model parse and the first WebGL frame. Median improved from the earlier 62–66 spot check and the 3.7–4.6 s TBT range; no regression.

## What fixed mobile LCP

The LCP element is now the static `THE MACHINE.` headline in `index.html`, not React's copy:

```
div#static-hero > div.hero__content > h1.hero__title > span.hero__line-mask > span.hero__line
```

Changes:

1. **Pre-React text layer outside `#root`.** `#static-hero` is a sibling of `#root`, so React never replaces it. It contains the real `h1`, eyebrow, sub-copy and inert actions/footer for layout. It is shown only on `/` and only at ≤820 px.
2. **React no longer renders a second `h1` on phones.** The live hero's title is a `div` with `aria-hidden` there, and its text is `visibility: hidden`; it exists only to reserve the same box. Desktop still renders the live `h1` and entrance timeline.
3. **Mobile text parallax removed.** The React content/title GSAP parallax is desktop-only so the static headline stays aligned with the live buttons. Media parallax is unchanged.
4. **Route gating.** `ScrollManager` toggles `has-static-hero` off on non-home routes, so deep links never flash the home hero.

Before the change, Lighthouse reported the LCP node as React's `h1` with ~3.0 s render delay. After, the LCP candidate is the static HTML `h1`, and the median LCP is 2.6 s. Fonts were already loading in ~25–40 ms and were not the bottleneck; a hero-only font subset was tested and reverted because it added complexity without a consistent gain.

## First screen on mobile

9 requests / 428 KB. The `ViewerCanvas` chunk, Draco decoder and every GLB are absent until a stage approaches the viewport.

| Resource | Requests | Transfer |
|---|---:|---:|
| JavaScript (entry only) | 1 | ~200 KB |
| Fonts | 3 | 119 KB |
| Images (mobile poster + next poster) | 2 | 97 KB |
| CSS | 1 | 10 KB |
| Document + other | 2 | 3 KB |
| Viewer chunk / three.js / Draco / GLB | 0 | 0 KB |

## Assets

| Asset | Bytes | Triangles | Textures |
|---|---:|---:|---:|
| Car full | 2,446,320 | 250,329 | 34 |
| Car compact LOD | 2,123,148 | 199,241 | 34 |
| Bike full | 2,145,784 | 322,183 | 2 |
| Bike compact LOD | 1,386,872 | 258,875 | 2 |

Full detail: 50% triangles, 2048 px WebP cap. Compact LOD: 40% triangles, 1024 px cap, used below 820 px. Draco compression; Meshopt was larger at equal quality. Commands are in `README.md` and `public/models/ASSET_CREDITS.md`.

## Stage stress test

`qa-shots/stage-stress.mjs` in real Chrome against the production preview:

- Mobile 390 px and desktop 1440 px.
- 15 preset switches on the car stage, 15 on the bike stage, 12 configurator view switches.
- Every switch set the expected `aria-pressed` / `aria-checked` state.
- Heap after forced GC stayed flat: car +1.3 MB desktop / −1.2 MB mobile; bike ±0.2 MB.
- Leaving the stages unmounted the canvas (0 canvases); returning remounted exactly one and rendered the model.
- 0 console errors, 0 warnings on both runs.

Screenshots: `qa-shots/stage-stress-mobile.png`, `qa-shots/stage-stress-desktop.png`.

## Verification

- LCP node confirmed as the static `h1`; only one `h1` in the mobile document.
- Static vs live layout parity checked at 390 px (`qa-shots/static-hero-check.mjs`); the two layers share the same bounding boxes.
- Mobile and desktop stage interactions, WebGL-disabled routes and all five routes were checked in earlier passes; no overflow or failed requests.
- Lighthouse `errors-in-console`: clean.

## Remaining bottleneck

Mobile LCP is 2.6 s, with TTFB ~0.45 s and the rest paint scheduling on the simulated slow connection. TBT is 95 ms and CLS is 0, so the page is no longer CPU-bound. Desktop TBT is the full-quality live hero: the 2.33 MB GLB is parsed and rendered immediately. Deferring the desktop hero model until after first paint would trade the cinematic first frame for a lower TBT score; that is a design decision, not a regression.
