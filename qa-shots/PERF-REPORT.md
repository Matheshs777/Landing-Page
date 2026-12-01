# NOVARIS performance report — production build

Date: 1 December 2026  
Target: `npm run build` + `npm run preview` at `http://localhost:4173/`  
Lighthouse: headless Chrome, clean temporary profile, no dev server. Mobile uses the default mobile preset; desktop uses `--preset=desktop`. Three runs each; medians reported. Mobile runs use `--disable-gpu` because the mobile path is poster-only; desktop runs keep the GPU because software WebGL makes the live-model TBT meaningless.

## Results (median of 3)

| Metric | Original | First pass | Final |
|---|---:|---:|---:|
| Mobile performance | **56** | 86 | **95** |
| Mobile LCP | 3.6 s | 3.4 s | **2.3 s** |
| Mobile TBT | 5,895 ms | 237 ms | **109 ms** |
| Mobile CLS | 0 | 0 | **0.002** |
| Mobile FCP | 2.1 s | 2.1 s | **2.3 s** |
| Mobile transfer | 4,308 KB | 427 KB | **428 KB** |
| Desktop performance | — | 62–66 | **65** |
| Desktop LCP | — | 0.7–1.0 s | **0.7 s** |
| Desktop TBT | — | 3.7–4.6 s | **2,318 ms** |
| Desktop transfer | — | 3,307 KB | **2,992 KB** |

Accessibility 100, Best Practices 100, SEO 100 on both viewports. Console errors: 0.

### Mobile runs

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 95 | 2.26 s | 2.26 s | 109 ms | 0.002 | 428 KB |
| 2 | 95 | 2.26 s | 2.26 s | 94 ms | 0.002 | 428 KB |
| 3 | 95 | 2.26 s | 2.26 s | 110 ms | 0.002 | 428 KB |

### Desktop runs

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 62 | 0.57 s | 0.68 s | 4,711 ms | 0.001 | 2,992 KB |
| 2 | 65 | 0.57 s | 0.67 s | 2,312 ms | 0.001 | 2,992 KB |
| 3 | 65 | 0.62 s | 0.91 s | 2,318 ms | 0.001 | 2,992 KB |

Desktop loads the compact car GLB for the hero and the full car/bike GLBs only when their stages approach the viewport, so TBT is dominated by the first model parse and WebGL frame. Run 1 is a slower host sample; the median is reported.

## What fixed mobile LCP

The LCP element is the static `THE MACHINE.` headline in `index.html`, not React's copy:

```
div#static-hero > div.hero__content > h1.hero__title > span.hero__line-mask > span.hero__line
```

Changes:

1. **Pre-React text layer outside `#root`.** `#static-hero` is a sibling of `#root`, so React never replaces it. It contains the real `h1`, eyebrow, sub-copy and inert actions/footer for layout. It is shown only on `/` and only at ≤820 px.
2. **React no longer renders a second `h1` on phones.** The live hero's title is a `div` with `aria-hidden` there, and its text is `visibility: hidden`; it exists only to reserve the same box. Desktop still renders the live `h1` and entrance timeline.
3. **Mobile text parallax removed.** The React content/title GSAP parallax is desktop-only so the static headline stays aligned with the live buttons. Media parallax is unchanged.
4. **Route gating.** `ScrollManager` toggles `has-static-hero` off on non-home routes, so deep links never flash the home hero.
5. **Font preloads removed.** The two `rel=preload` font links competed with the render-blocking CSS and delayed the static headline. Fonts are still discovered from the CSS and served with `font-display: swap`; removing the preloads dropped mobile LCP from ~3.5 s to ~2.0–2.6 s without a visible change.
6. **Stat labels lightened one step.** `--muted` instead of `--muted-2` keeps the 11 px labels above 4.5:1 while the reveal animation is still fading them in.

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

Full detail: 50% triangles, 2048 px WebP cap. Compact LOD: 40% triangles, 1024 px cap. The compact file powers the hero, configurator and editorial thumbnails on every viewport, and all viewers below 820 px; the full file is reserved for the two scroll-driven stages. Draco compression; Meshopt was larger at equal quality. Commands are in `README.md` and `public/models/ASSET_CREDITS.md`.

## Stage stress test

`qa-shots/stage-stress.mjs` in real Chrome against the production preview:

- Mobile 390 px and desktop 1440 px.
- 15 preset switches on the car stage, 15 on the bike stage, 12 configurator view switches.
- Every switch set the expected `aria-pressed` / `aria-checked` state.
- Heap after forced GC stayed flat: car +0.6 MB mobile / +0.5 MB desktop; bike +0.2 MB mobile / −0.3 MB desktop.
- Leaving the stages unmounted the canvas (0 canvases); returning remounted exactly one and rendered the model.
- 0 console errors, 0 warnings on both runs.

Screenshots: `qa-shots/stage-stress-mobile.png`, `qa-shots/stage-stress-desktop.png`.

## Verification

- LCP node confirmed as the static `h1`; only one `h1` in the mobile document.
- Static vs live layout parity checked at 390 px (`qa-shots/static-hero-check.mjs`); the two layers share the same bounding boxes.
- All routes (`/`, `/privacy`, `/cookies`, `/credits`, `/error`, unknown) return the right page on first request and refresh; `/error` and unknown routes do not flash the home hero.
- Versioned GLBs return 200: `supercar-v2.glb`, `supercar-v2-1024.glb`, `superbike-v2.glb`, `superbike-v2-1024.glb`.
- LOD sequence confirmed: hero and editorial viewers request `*-v2-1024.glb`; the full `*-v2.glb` is requested only when a stage enters its activation range.
- Draco decoding spawns four blob workers and loads `draco_wasm_wrapper.js` + `draco_decoder.wasm`; the GLB request starts at ~1.25 s, after FCP at ~0.86 s.
- Lighthouse `errors-in-console`: clean.

## Remaining bottleneck

Mobile is 95 with LCP 2.3 s, TBT 109 ms and CLS 0.002. Desktop TBT is the live hero: the compact 2.02 MB GLB is parsed and rendered after first paint. Deferring the desktop hero model until after interaction would trade the cinematic first frame for a lower TBT score; that is a design decision, not a regression.
