import { LegalPage } from '../components/legal/LegalPage'

export function Credits() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Asset Credits"
      intro="The models, licences and imagery behind the NOVARIS concept studies. NOVARIS is a fictional marque; the vehicle names VX-01 and R-01 are study labels, not designs claimed by this site."
      updated="1 December 2026"
    >
      <h2>Vehicle models</h2>
      <p>
        Both vehicles are third-party glTF assets, supplied for this study and served
        locally. Their livery and materials are as supplied; geometry, texture
        resolution and delivery format are optimised for the web. The models depict
        real-world vehicles and are not original NOVARIS designs.
      </p>

      <table className="legal__table">
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Author</th>
            <th scope="col">Licence</th>
            <th scope="col">Source URL</th>
            <th scope="col">Changes made</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>2024 Porsche 992 GT3 R</strong>
              <br />
              Used for the VX-01 study
            </td>
            <td>Dave Love (Tyler_Dave)</td>
            <td>
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer noopener"
              >
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>
            </td>
            <td className="legal__url">
              <a
                href="https://sketchfab.com/3d-models/2024-porsche-992-gt3-r-b76c9b2ae2d548c3869426eac4ab8a19"
                target="_blank"
                rel="noreferrer noopener"
              >
                https://sketchfab.com/3d-models/2024-porsche-992-gt3-r-b76c9b2ae2d548c3869426eac4ab8a19
              </a>
            </td>
            <td>
              Simplified to about 50% fewer triangles and Draco-compressed; textures
              resized and converted to WebP, capped at 2048 px. A derived lower-detail
              version (1024 px, 40% triangles) is used for the hero, configurator,
              editorial thumbnails and compact screens; the full model is used on the two
              desktop stages. Livery and materials are as supplied. Scaled uniformly at
              runtime to 4,601 mm.
            </td>
          </tr>
          <tr>
            <td>
              <strong>Sports Bike</strong>
              <br />
              Used for the R-01 study
            </td>
            <td>Futurealiti</td>
            <td>
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer noopener"
              >
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>
            </td>
            <td className="legal__url">
              <a
                href="https://sketchfab.com/3d-models/sports-bike-a80259b859c842d5824c25c61e0fc421"
                target="_blank"
                rel="noreferrer noopener"
              >
                https://sketchfab.com/3d-models/sports-bike-a80259b859c842d5824c25c61e0fc421
              </a>
            </td>
            <td>
              Simplified to about 50% fewer triangles and Draco-compressed; textures
              resized and converted to WebP, capped at 2048 px. A derived lower-detail
              version (1024 px, 40% triangles) is used for the hero, configurator,
              editorial thumbnails and compact screens; the full model is used on the two
              desktop stages. Livery and materials are as supplied. Scaled uniformly at
              runtime to 2,075 mm.
            </td>
          </tr>
        </tbody>
      </table>

      <p className="legal__callout">
        Sponsor logos and manufacturer marks visible on the models belong to their
        respective owners. This site is not affiliated with, endorsed by, or sponsored
        by any of those companies.
      </p>

      <h2>Attribution</h2>
      <p>
        CC BY 4.0 requires credit to the creator, a link to the licence, and an
        indication of any changes. This page provides the credit and links. Geometry
        is simplified by about 50% and Draco-compressed; textures are resized and
        converted to WebP, capped at 2048 px, with a derived 1024 px compact version
        for the hero, configurator, editorial thumbnails and small screens. The full
        model is used on the two desktop stages. The models are scaled uniformly at
        runtime to their stated real-world length. Livery and material assignments
        are as supplied.
      </p>

      <h2>Trademarks and livery</h2>
      <p>
        The CC BY 4.0 licence covers the model author's copyright. It does not grant
        rights to the real-world trademarks visible in the livery. The VX-01 model
        carries Porsche, Manthey, DHL, Goodyear, Pirelli and E-TECH marks, plus the
        racing number 91. The R-01 model carries DUCATI, DUCATI PERFORMANCE, DUCATI
        RACING, DUCATI MOTORS, SUPersport S, the Ducati shield, Brembo, Öhlins,
        Pirelli and ECE E3/E5/E10 marks; its dashboard displays RACING, SPORT, URBAN,
        TOURING and ABS.
      </p>
      <p>
        NOVARIS is fictional and is not associated with Porsche, Ducati, or any other
        manufacturer or sponsor named above. This build is a non-commercial design
        study. The decals are intentionally left intact. Before any public or
        commercial launch, one of the following is required:
      </p>
      <ul>
        <li>clear the trademarks with the rights holders, or</li>
        <li>
          replace the livery texture with a neutral one while keeping the model's body
          colour and geometry, or
        </li>
        <li>remove the logo decals and keep the base paint, subject to the licence.</li>
      </ul>
      <p>
        The livery and materials are presented as supplied; geometry and texture
        resolution are optimised for the web. The trademark issue is documented rather
        than silently edited.
      </p>

      <h2>Imagery</h2>
      <p>
        Vehicle views on the site are rendered from these two files, live in the
        browser where WebGL is available; a still frame from the same studio is shown
        before the live hero is ready. The gallery uses still images captured from the
        same studio and the same two models, not third-party vehicle photography. The
        social-sharing image is a render from the same studio.
      </p>

      <h2>Typography and software</h2>
      <ul>
        <li>Bodoni Moda — SIL Open Font License 1.1, self-hosted.</li>
        <li>Inter Tight — SIL Open Font License 1.1, self-hosted.</li>
        <li>three.js, React Three Fiber, drei — MIT licence.</li>
        <li>GSAP, Framer Motion, Lenis — their respective licences.</li>
      </ul>
    </LegalPage>
  )
}
