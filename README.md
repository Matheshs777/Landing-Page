# NOVARIS

A fictional luxury performance marque, presented as two live 3D concept studies.
React + Vite front end; vehicles are third-party CC BY 4.0 glTF models.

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
`superbike-v3-1024.glb`. The compact LOD is used for non-stage thumbnails and
below the 820 px breakpoint. Keep the authored material split, UVs and livery
intact; the simplification is geometry and texture resolution only. Verify
triangle counts and texture sizes afterwards with
`npx gltf-transform inspect <file.glb>`.

**Model filenames are immutable.** `/models/*` is cached for a year, so never
overwrite a filename that has been deployed. Whenever a GLB changes, bump the
version suffix (`-v3` to `-v4`, or use a content hash), update
`src/config/vehicles.js`, and keep the previous file until the new one is live.
The same rule applies to every asset under `/assets/*`; Vite already hashes
those filenames on each build.

## Licence notes

- Both models are **CC BY 4.0**. Attribution (title, author, source URL and
  licence link) is on the Asset credits page (`src/pages/Credits.jsx`) and in
  `public/models/ASSET_CREDITS.md`. Keep it if you reuse or redistribute them.
- The models were simplified, Draco-compressed, texture-resized to WebP and given
  a derived lower-detail mobile LOD. Livery and material assignments are as
  supplied; geometry, texture resolution and delivery format are optimised for
  the web.
- CC BY covers the model authors' copyright only. The liveries carry real
  manufacturer and sponsor trademarks. Clear them, replace the livery texture or
  remove the decals before any public or commercial launch. Details and options
  are in `public/models/ASSET_CREDITS.md`.
- Bodoni Moda and Inter Tight are self-hosted under the SIL Open Font License
  1.1. three.js, React Three Fiber and drei are MIT.

NOVARIS is fictional and is not associated with any vehicle manufacturer.
