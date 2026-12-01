# NOVARIS

A fictional luxury performance marque, presented as two live 3D concept studies.
React + Vite front end; vehicles are third-party CC BY 4.0 glTF models.

**Live demo:** https://novaris-works.vercel.app/

![NOVARIS home page on desktop](docs/hero-desktop.png)

<p align="center">
  <img src="docs/hero-mobile.png" width="260" alt="NOVARIS home page on a phone, showing the hero headline over the dark studio" />
</p>

<p align="center">
  <img src="docs/credits.png" width="520" alt="NOVARIS asset credits page listing the model authors, licences and changes" />
</p>

## Features

- Two scroll-driven 3D stages: the VX-01 automobile and R-01 superbike, each with five camera presets.
- A camera-only configurator. Paint and materials are not editable, so the supplied livery stays intact.
- Responsive LOD: compact GLBs power the hero, configurator and editorial thumbnails; the two desktop stages use the full-detail models.
- Viewers arm after first paint and idle, only when near the viewport; Draco decoding runs in Web Workers.
- Reduced-motion support, keyboard-operable controls, visible focus states and a skip link.
- Privacy, cookie and asset-credit pages, plus a consent banner that stores only the chosen preference.
- SEO and social metadata with a 1200 x 630 Open Graph render.

## Requirements

Node.js 20+ and npm. Install once:

```bash
npm install
```

## Develop, build, preview

```bash
npm run dev       # Vite dev server
npm run build     # production build to dist/
npm run preview   # serve dist/ at http://localhost:4173/
```

The preview must be restarted after each build; it serves the files that existed
when it started.

## Deploy to Vercel

1. Push the repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected **Vite** preset. Build command `npm run build`; output
   directory `dist`.
4. Before the first production deploy, replace `https://novaris.example/` in
   `index.html` (canonical, `og:url`, `og:image`, `twitter:image`) and
   `public/sitemap.xml` with the real deployment URL.
5. Deploy, then replace the **Live demo** placeholder at the top of this README
   with the production URL.
6. Check `/`, `/privacy`, `/cookies`, `/credits`, `/error` and a random unknown
   path. Each must load on first request and on refresh. `vercel.json` rewrites
   non-file routes to `/index.html` and caches `/assets/*` and `/models/*` for a
   year.

### Pre-React hero

On phones the hero headline and sub-copy are plain HTML in `index.html`
(`#static-hero`, a sibling of `#root`), so they paint before React boots and are
not replaced on mount. React renders the same text invisibly on mobile to
reserve its space and keeps the live hero on desktop.

- If the hero copy changes, update both `index.html` and `src/components/Hero.jsx`.
- The layer is gated by `html.has-static-hero` and `@media (max-width: 820px)`;
  `ScrollManager` in `src/App.jsx` removes the class on non-home routes.

## Re-running the asset compression

The original downloads are **not committed**. Fetch them from the sources in
`public/models/ASSET_CREDITS.md`, then run the checked-in
`@gltf-transform/cli` (4.5.1):

The current build serves `supercar-v2.glb` / `supercar-v2-1024.glb` and
`superbike-v2.glb` / `superbike-v2-1024.glb`. The example below writes a new
`-v3` pair; use the next free suffix whenever the source or processing changes.

```bash
# Full-detail model: 50% triangles, 2048 px WebP textures, Draco
npx gltf-transform optimize <source.glb> public/models/car/supercar-v3.glb \
  --compress draco --texture-compress webp --texture-size 2048 \
  --simplify true --simplify-ratio 0.5 --simplify-error 0.001 \
  --palette false --prune-solid-textures false --join false --instance false

# Compact LOD for thumbnails and phones: 40% triangles, 1024 px textures
npx gltf-transform optimize <source.glb> public/models/car/supercar-v3-1024.glb \
  --compress draco --texture-compress webp --texture-size 1024 \
  --simplify true --simplify-ratio 0.4 --simplify-error 0.001 \
  --palette false --prune-solid-textures false --join false --instance false
```

Repeat for `public/models/bike/superbike-v3.glb` and
`superbike-v3-1024.glb`. The compact LOD is used for the hero, configurator,
editorial thumbnails and below the 820 px breakpoint. The full model is
reserved for the two scroll-driven stages. Keep the authored material split,
UVs and livery intact; the simplification is geometry and texture resolution
only. Verify triangle counts and texture sizes afterwards with
`npx gltf-transform inspect <file.glb>`.

**Model filenames are immutable.** `/models/*` is cached for a year, so never
overwrite a filename that has been deployed. Whenever a GLB changes, bump the
version suffix (`-v2` to `-v3`, or use a content hash), update
`src/config/vehicles.js`, and keep the previous file until the new one is live.
The same rule applies to every asset under `/assets/*`; Vite already hashes
those filenames on each build.

## Licence notes

- Both models are **CC BY 4.0**. Attribution (title, author, source URL and
  licence link) is on the Asset credits page (`src/pages/Credits.jsx`) and in
  `public/models/ASSET_CREDITS.md`. Keep it if you reuse or redistribute them.
- The models were simplified, Draco-compressed, texture-resized to WebP and given
  a derived lower-detail LOD. The compact LOD is used for the hero, configurator,
  editorial thumbnails and all viewports below 820 px; the full model is used on
  the two desktop stages. Livery and material assignments are as supplied;
  geometry, texture resolution and delivery format are optimised for the web.
- CC BY covers the model authors' copyright only. The liveries carry real
  manufacturer and sponsor trademarks, and the decals are intentionally left
  intact. Clear them, replace the livery texture or remove the decals before any
  public or commercial launch. Details and options are in
  `public/models/ASSET_CREDITS.md`.
- The VX-01 model carries **Porsche**, **Manthey**, **DHL**, **Goodyear**,
  **Pirelli** and **E-TECH** marks, plus the racing number **91**.
- The R-01 model carries **DUCATI**, **DUCATI PERFORMANCE**, **DUCATI RACING**,
  **DUCATI MOTORS**, **SUPersport S**, the Ducati shield, **Brembo**, **Öhlins**,
  **Pirelli** and **ECE E3/E5/E10** marks; its dashboard displays **RACING**,
  **SPORT**, **URBAN**, **TOURING** and **ABS**.
- Bodoni Moda and Inter Tight are self-hosted under the SIL Open Font License
  1.1. three.js, React Three Fiber and drei are MIT.

NOVARIS is fictional and is not associated with Porsche, Ducati, or any other
vehicle manufacturer or sponsor named above.
