# Asset credits

Both vehicles are third-party glTF models served locally. Their livery and material
assignments are as supplied; geometry, texture resolution and delivery format are
optimised for the web.

Models installed: **26 November 2026**.

---

## 1. NOVARIS VX-01 study

- **File:** `public/models/car/supercar-v2.glb`
- **Title (from metadata):** 2024 Porsche 992 GT3 R
- **Creator:** Dave Love (`Tyler_Dave`) — https://sketchfab.com/Tyler_Dave
- **Source:** https://sketchfab.com/3d-models/2024-porsche-992-gt3-r-b76c9b2ae2d548c3869426eac4ab8a19
- **Licence:** CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
- **Original size:** 39,967,176 bytes (served: 2,446,320 bytes)
- **Content:** Race-prepared GT car with its original motorsport livery, sponsor
  decals and manufacturer badges intact.
- **Normalisation:** Authored at roughly 1:96 scale. The viewer scales the whole
  scene uniformly to the 4,601 mm length declared in `src/config/vehicles.js`.
  The mesh is simplified and Draco-compressed for delivery; livery and material
  assignments are unchanged.

## 2. NOVARIS R-01 study

- **File:** `public/models/bike/superbike-v2.glb`
- **Title (from metadata):** Sports Bike
- **Creator:** Futurealiti — https://sketchfab.com/futurealiti
- **Source:** https://sketchfab.com/3d-models/sports-bike-a80259b859c842d5824c25c61e0fc421
- **Licence:** CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
- **Original size:** 41,409,232 bytes (served: 2,145,784 bytes)
- **Content:** Fully faired production-derived superbike with its original paint
  and decals.
- **Normalisation:** Authored in metres. Uniformly scaled to the 2,075 mm length
  declared in config. The mesh is simplified and Draco-compressed for delivery;
  livery and material assignments are unchanged.

---

## Processing

Both files were optimised for delivery with `@gltf-transform/cli` 4.5.1:

```
gltf-transform optimize <input> <output> \
  --compress draco \
  --texture-compress webp \
  --texture-size 2048 \
  --simplify true \
  --simplify-ratio 0.5 \
  --simplify-error 0.001 \
  --palette false \
  --prune-solid-textures false \
  --join false \
  --instance false
```

- Geometry: simplified to 50% of the source triangle count, then Draco-compressed
  and decoded locally from `public/draco/`.
- Textures: resized and re-encoded to WebP, capped at 2048 px. Material factors,
  colours and texture assignments are unchanged.
- Palette merging, mesh joining and GPU instancing are disabled so the authored
  material split and silhouettes survive.
- A compact LOD (`*-v2-1024.glb`) is generated with a 40% triangle budget and a
  1024 px texture cap. It is used for the hero, configurator, editorial
  thumbnails and all viewports below the 820 px breakpoint; the full model is
  reserved for the two scroll-driven stages.
- Final served sizes: car 2.33 MB full / 2.02 MB compact; bike 2.05 MB full /
  1.32 MB compact.

## What the site does at runtime

- Loads one GLB per vehicle through `useGLTF`, cached and cloned per viewer;
  compact viewports and non-stage viewers select the `*-1024.glb` LOD instead.
- Centres each model on X/Z, drops its lowest point to the studio floor and
  scales it uniformly to its declared real-world length.
- Colour, maps and surface values are as supplied. Texture maps are resized and
  converted to WebP for delivery; material assignments are as supplied.
- No paint picker and no CSS filters on the canvas.

## Trademarks and livery — action required before launch

The CC BY 4.0 licence covers the model author's copyright only. It does not
grant rights to the real-world trademarks visible in the livery.

- The VX-01 model carries **Porsche**, **Manthey**, **DHL**, **Goodyear**,
  **Pirelli** and **E-TECH** marks, plus the racing number **91**.
- The R-01 model carries **DUCATI**, **DUCATI PERFORMANCE**, **DUCATI RACING**,
  **DUCATI MOTORS**, **SUPersport S**, the Ducati shield, **Brembo**,
  **Öhlins**, **Pirelli** and **ECE E3/E5/E10** marks; its dashboard displays
  **RACING**, **SPORT**, **URBAN**, **TOURING** and **ABS**.

NOVARIS is fictional and is not associated with Porsche, Ducati, or any other
manufacturer or sponsor named above. Using the models as-is is fine for a
private, non-commercial design study with attribution. Before a public or
commercial launch, choose one:

1. **Clear the marks** with the rights holders.
2. **Replace the livery texture** with a neutral one, keeping the model's body
   colour and geometry (a texture-only change that keeps the material setup).
3. **Remove the logo decals**, keeping the base paint, subject to the licence.

The decals are intentionally left intact. The livery and materials are presented
as supplied; geometry and texture resolution are optimised for the web. The
trademark issue is documented rather than silently edited.

## Imagery

Every vehicle view on the site is rendered live in the browser from these two
files. No third-party vehicle photography is used. `public/images/og.jpg` is a
placeholder social image from the same studio.

## Typography and software

- **Bodoni Moda** — SIL Open Font License 1.1, self-hosted.
- **Inter Tight** — SIL Open Font License 1.1, self-hosted.
- **three.js**, **React Three Fiber**, **drei** — MIT.
- **GSAP**, **Framer Motion**, **Lenis** — their respective licences.

## Disclaimer

NOVARIS is a fictional marque created for this design study. Vehicle names,
specifications, performance figures and availability are illustrative concept
targets and do not represent a production programme or any real manufacturer.
