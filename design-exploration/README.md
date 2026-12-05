# Three visual directions — approval checkpoint

This is a **local design exploration**, not the full-site implementation. It lives on `feature/visual-engineering-redesign`, based on `a969223` (the Phase 2 portfolio). No existing tracked site file, publishing configuration, domain, URL, or content database was changed. No push, PR update, merge, or deployment is authorized at this checkpoint.

The user's redesign brief explicitly requires three rendered concepts and approval of a direction before the full-site implementation. Stop here for that decision. After implementation, the user's separate review/approval is also required before publishing it.

## Review the concepts

Run the existing loopback preview server on a spare port:

```powershell
$env:PORT='4192'
node scripts/serve.mjs
```

Open `http://127.0.0.1:4192/design-exploration/` for the comparison page. It uses actual rendered desktop thumbnails, not design descriptions alone. Open each concept's English/Persian links and resize it; the prototypes also include theme switching, mobile navigation, category filtering, and an accessible enlarged-image dialog.

| Direction | English route | Persian route | Composition |
|---|---|---|---|
| A — Cinematic Computational Engineering | `/design-exploration/a/` | `/design-exploration/a/fa/` | Large flow-domain composition, asymmetric identity overlay, image-first mobile hero, broad visual sections |
| B — Modern Engineering Research Laboratory | `/design-exploration/b/` | `/design-exploration/b/fa/` | Light editorial canvas, large porous-media geometry, methodological rail, image/text research layouts |
| C — Visual Engineering Portfolio | `/design-exploration/c/` | `/design-exploration/c/fa/` | A large meshed pavement assembly with complementary CFD/thermal views; portfolio wall and visual index |

These are three **homepages only**, sharing one small content file, stylesheet, script, and original asset library. They are not three complete websites. Navigation to CV, research, and publication listings opens the unchanged existing site. Public-project claims have not been invented. Research highlights cite existing verified first-author publications and explicitly distinguish their generic illustrative imagery from actual paper figures/results.

## Recommendation

**Choose A** for the strongest immediate computational-engineering identity. Its central three-dimensional flow-domain illustration makes the technical subject visible before the reader reaches the publication record. It preserves a clearly personal identity, and later owner-approved simulations can replace the concept art without changing the page structure. Responsive static WebP assets keep runtime requirements modest: no WebGL, new framework, paid service, or remote rendering dependency.

B is strongest for academic readers who prefer a lighter research-laboratory presentation. C provides the broadest immediate disciplinary view and will be especially effective when a substantial library of approved project images exists. The recommendation concerns the visual direction, not an approval to implement or publish it.

## Original asset provenance and limitations

All six assets were generated offline from new procedural SVG geometry by `generate-assets.mjs`. No third-party image, stock photograph, generated portrait, confidential geometry, research dataset, UDF, manuscript, or sensor configuration was used. No ANSYS Fluent, ABAQUS, CFD solver, FEM solver, or experimental apparatus was executed. No numerical physical result is represented.

| Asset | Classification | What it depicts | What it does not establish |
|---|---|---|---|
| `flow` | Original conceptual illustration | Generic transparent domain, curved meshed shell, art-directed flow paths | Velocity, pressure, turbulence, boundary conditions, convergence, or conservation |
| `pavement` | Original conceptual illustration | Generic layered slab, triangular surface grid, schematic load arrows, slight geometric warp | Stress, displacement, real layer properties, element formulation, or verified loading response |
| `porous` | Original conceptual illustration | Synthetic spherical packing, transparent enclosure, routed curves | Actual commodity geometry, porosity, permeability, flow field, or warehouse arrangement |
| `thermal` | Original conceptual illustration | Stacked plates/layers and conceptual transport paths | Temperature, heat flux, thermal properties, calibrated contours, or thermal performance |
| `experiment` | Original conceptual illustration | Generic column schematic beside a meshed counterpart | An owner's actual test rig, sensor positions, observations, or validation results |
| `computing` | Original conceptual illustration | Isometric nodes and pipeline layers | A measured dataset, trained architecture, predictive accuracy, or computed scientific chart |

The isometric projection is a drawing transform: `X = 210 + 0.99x − 0.58y`, `Y = 650 + 0.105x + 0.38y − 0.95z`, in arbitrary illustration coordinates with no physical units. The flow illustration routes lines around a shell using a Gaussian shape `b(x)=exp(-((x−595)/280)^2)` and prescribed offsets. The pavement surface is geometrically perturbed by `18 sin(πu) sin(πv)` for a readable schematic surface, not a solved deformation. The packing uses a regular staggered coordinate pattern with shaded circles; it is not a physical packing simulation. Layer/surface colors distinguish topology or illustration depth and have **no physical scalar meaning**. There are no quantitative legends, measurements, fake solver diagnostics, or claimed numerical results.

Therefore no governing physical equations, numerical method, material calibration, or solver validation applies to these assets. The drawing formulas above document exactly what was generated. Do not describe these illustrations as independently computed scientific results. All are visibly captioned as conceptual in English and Persian. A future approved actual-result image must carry its own provenance, governing physics/methods/inputs, documented owner contribution, limitations, and public-approval record.

Assets are replaceable by their content references and responsive image files. These prototypes do not alter or bypass the production gallery/project approval gates. Full integration into those structured approval systems belongs to the approved implementation phase.

## Rendering and checks

The development-only generator uses the existing bundled `sharp` module to render SVG to 1600×860 WebP and 800×430 responsive WebP variants. The prototypes themselves require only the browser, local images, the existing licensed Vazirmatn font, and a small script. No asset generation occurs in the browser. Static imagery is the intentional fallback; optional subtle direction cues in A can be evaluated after direction approval, with a static reduced-motion state. No decorative animation was added solely to suggest a running solver.

```sh
node design-exploration/generate-assets.mjs
node design-exploration/build.mjs
node design-exploration/review.mjs
node design-exploration/check.mjs
```

For review tools, point `NODE_PATH` to the existing bundled packages and `CHROME_PATH` to Chromium, as documented in the main README. `RUN_AUDITS=1` enables structural axe-core checks. Screenshots/results are stored under `.local/design-review/`; the generated comparison thumbnails live in `design-exploration/previews/`. All pages use `noindex,nofollow` and are absent from the production sitemap. This is indexing guidance, not access control; keep the exploration local and do not push it.

24 original-resolution PNGs cover all three concepts in English/Persian at desktop 1440×1000 and mobile 390×844, both full-page and hero viewport. Layouts were also checked at 320px. Category filters, enlarged-image dialog/Escape, mobile menu, theme switch, and equivalent-language switching were exercised.

The initial full automated contrast scan stalled on the image-heavy prototype. Final automated audits exclude the contrast rule; text/surface palette pairs are computed separately, and image-backed text is visually inspected. Do not claim a full accessibility audit or production readiness from these concept checks. Native Safari/Firefox, physical devices, production Lighthouse, video playback, and the unimplemented full-site redesign were not tested.

See `REVIEW.md` for actual results and the approval question.
