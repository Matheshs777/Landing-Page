# NOVARIS mobile performance pass — production build

Date: 30 Nov 2026  
Target: `npm run build` + `npm run preview` at `http://localhost:4173/`  
Lighthouse: mobile preset, default simulated throttling, headless Chrome with a clean temporary profile (no extensions), 3 runs. No dev server was measured.

## Before / after (median of 3)

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Performance | **56** | **86** | +30 |
| LCP | 3.6 s | 3.4 s | −0.2 s |
| TBT | 5,895 ms | 237 ms | −96% |
| CLS | 0 | 0 | — |
| FCP | 2.1 s | 2.1 s | — |
| Speed Index | 4.4 s | 2.1 s | −2.3 s |
| TTI | 11.4 s | 3.4 s | −8.0 s |
| Total transfer | 4,308 KB | 427 KB | −90% |

Accessibility 100, Best Practices 100, SEO 100 in both passes. Console errors: 0.

### Run-by-run, after

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 86 | 2.1 s | 3.4 s | 237 ms | 0 | 427 KB |
| 2 | 88 | 2.1 s | 3.4 s | 170 ms | 0 | 427 KB |
| 3 | 76 | 2.2 s | 3.4 s | 524 ms | 0 | 427 KB |

Run 3 was a host-contention outlier (same trace, same bytes, all other timings equal); the median is reported.

### Before runs

| Run | Perf | FCP | LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 56 | 2.1 s | 3.6 s | 5,895 ms | 0 | 4,308 KB |
| 2 | 55 | 2.2 s | 3.6 s | 6,072 ms | 0 | 4,308 KB |
| 3 | 58 | 2.1 s | 3.6 s | 3,335 ms | 0 | 4,308 KB |

## What the mobile first screen now requests

Lighthouse resource summary after the pass: **9 requests / 427 KB**

| Resource | Requests | Transfer |
|---|---:|---:|
| JavaScript (entry only) | 1 | 200 KB |
| Fonts | 3 | 119 KB |
| Images (mobile poster + next poster) | 2 | 97 KB |
| CSS | 1 | 10 KB |
| Document + other | 2 | 3 KB |
| Viewer chunk / three.js / Draco / GLB | **0** | **0 KB** |

The 1.05 MB `ViewerCanvas` chunk, the Draco WASM decoder and every GLB are absent from the mobile first screen. The 3D viewer mounts when a stage approaches the viewport, and the compact LOD is requested then.

## Asset sizes and polygon counts

| Asset | Bytes | MiB | Triangles | Vertices | Textures |
|---|---:|---:|---:|---:|---:|
| Car full, before | 3,432,780 | 3.27 | 489,304 | 372,532 | 34 |
| Car full, after | 2,446,320 | 2.33 | 250,329 | 219,725 | 34 |
| Car compact LOD | 2,123,148 | 2.02 | 199,241 | 182,621 | 34 |
| Bike full, before | 3,101,208 | 2.96 | 641,501 | 446,297 | 2 |
| Bike full, after | 2,145,784 | 2.05 | 322,183 | 257,433 | 2 |
| Bike compact LOD | 1,386,872 | 1.32 | 258,875 | 215,528 | 2 |

Compression method: `gltf-transform optimize --compress draco --texture-compress webp --texture-size 2048 --simplify true --simplify-ratio 0.5 --simplify-error 0.001 --palette false --prune-solid-textures false --join false --instance false`. Compact LOD: ratio 0.4, texture cap 1024.

Meshopt was tested first. At the same quality it produced 3.9 MB (car) and 3.45 MB (bike), larger than Draco, so Draco stayed.

### Textures (full detail in `qa-shots/asset-inventory.md`)

| Model / LOD | Count | Total | Largest | Distribution |
|---|---:|---:|---:|---|
| Car full | 34 | 1,187.5 KB | 2048² (205.7 KB) | 1×2048², 9×1024², 6×1024×512, 1×1024×256, 7×512², 2×512×256, 4×256², 2×256×512, 2×128², 1×128×64, 1×4² |
| Car compact | 34 | 1,049.3 KB | 1024² | 9×1024², 6×1024×512, 1×1024×256, 7×512², 2×512×256, 4×256², 2×256×512, 2×128², 1×128×64, 1×4² |
| Bike full | 2 | 1,001.5 KB | 2048² (852.3 KB) | 2×2048² |
| Bike compact | 2 | 432.5 KB | 1024² | 2×1024² |

### JS / CSS chunks

| File | Raw | Gzip | First mobile screen? |
|---|---:|---:|---|
| `index-DzhXfMsC.js` | 605.4 KB | 199.0 KB | Yes |
| `ViewerCanvas-BoP2SS6F.js` | 1,049.1 KB | 282.0 KB | No — lazy |
| `index-Cd4GHCa2.css` | 44.9 KB | 9.3 KB | Yes |

Fonts: Bodoni Moda 45.2 KB, Bodoni italic 28.9 KB, Inter Tight 43.8 KB.  
Draco decoder (only on stage entry): `draco_decoder.wasm` 187.9 KB + wrapper 57.1 KB.

## Changes made

1. **Mobile hero is poster-first.** Compact viewports already disabled auto-rotation and float, so WebGL was drawing one static frame. The hero now renders the 62 KB studio poster with no canvas, no three.js chunk, no Draco decoder and no GLB. The live hero remains on desktop.
2. **Compact LOD.** A 1024 px / 40% triangle LOD is selected below 820 px; the full 2048 px / 50% LOD is used on desktop. Both keep the authored material split, UVs and livery; only triangle count and texture resolution differ.
3. **Geometry and texture pass.** 489k → 250k (car) and 641k → 322k (bike) triangles; 4096 px textures capped at 2048 px; WebP retained.
4. **Lazy posters.** Below-fold posters use `loading="lazy"`; the hero poster is eager with `fetchPriority="high"`. This removed 29 KB from the first mobile screen.
5. **Mobile renderer budget.** DPR capped at 1.5, antialias off, `powerPreference: default`, 96 px environment; `ContactShadows` and `MeshReflectorMaterial` replaced by a single soft blob on the low path. No post-processing is used on any path.
6. **Off-screen and hidden-tab pausing.** The canvas unmounts and releases its GL context when its frame leaves the viewport; `frameloop` drops to `demand` when the document is hidden or the model is not live.
7. **Viewer split preserved.** `ViewerCanvas` remains a `React.lazy` chunk armed after first paint / idle when a viewer is near the viewport.

## Interaction and console verification (real Chrome, production build)

- Mobile 390 px: hero has no canvas and requests no GLB. Scrolling to the car stage mounts one canvas and requests only `supercar-1024.glb`.
- Mobile drag changed 31.25 mean pixel levels; `Side` preset set `aria-pressed="true"` and changed 28.77; zoom changed 14.29. No horizontal overflow.
- Desktop 1440 px: hero requested only `supercar.glb`; car drag 30.42, rear preset 37.78; bike drag 33.70, front preset 32.10. One canvas mounted while in a stage, zero after scrolling to the gallery.
- Console: **0 errors, 0 warnings** on mobile and desktop. Lighthouse `errors-in-console` is clean.
- WebGL-disabled regression suite at 360/390/768/1024/1440/1920 and all five routes: no overflow, no hidden content, no failed requests, no console errors.

## Screenshots

- `qa-shots/compression-before-after-desktop.png` — 3.27 MB hero vs 2.33 MB hero
- `qa-shots/compression-before-after-mobile.png` — live 3.27 MB hero vs poster-first hero
- `qa-shots/final-mobile-hero-poster.png`
- `qa-shots/perf-car-stage2-1440.png`, `perf-car-side2-1440.png`, `perf-bike-stage2-1440.png`
- `qa-shots/perf-car-stage2-390.png`, `perf-car-front2-390.png`, `perf-bike-stage2-390.png`
- `qa-shots/interaction-mobile.png`

## Remaining bottleneck

LCP is still 3.4 s. The LCP element is the masked `THE MACHINE.` headline, which cannot paint until React boots and the entrance timeline runs. Getting below 2.5 s would mean either removing/shortening the masked reveal on phones or adding a static HTML hero shell before React. TBT and transfer are no longer the constraint.

Desktop was spot-checked but not tuned in this pass: the full-quality hero loads `supercar.glb` (2.33 MB) and the full studio, measuring 62–66 performance (LCP 0.7–1.0 s, TBT 3.7–4.6 s) on the simulators.
