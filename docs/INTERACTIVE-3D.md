# Interactive engineering model maintenance

The Phase 4 pilot has been released. In the pending editorial transformation, its canonical workspace moves to `/lab/` and `/fa/lab/`; the original Gallery model entry links to that workspace. Existing image/video inspection and public URLs remain available. The transformation requires separate founder approval. One entry shows a generic conceptual pavement assembly. It is not an owner research project, a validated pavement design, or an ANSYS Fluent/ABAQUS result.

## Rendering decision

Three.js 0.187.0 and its same-version OrbitControls addon are bundled locally under `assets/vendor/three/`. The upstream MIT license and legal notices are retained. `SOURCE.json` pins the upstream archive, integrity and SHA-256 values, selected exports, build command, build tool version and output digests. The archive integrity was verified before bundling. The addon import is resolved locally; no CDN, external runtime API, backend, subscription or user upload is involved.

Three.js provides established WebGL2 rendering, scene geometry, lighting, disposal and pointer controls. A custom WebGL engine would add unnecessary maintenance. A larger scientific visualization stack is not needed for this conceptual surface assembly. A packaged model-viewer component would require additional work to expose per-component visibility and graphics topology controls. Selected Three.js exports are tree-shaken/minified with esbuild 0.28.2 as development-only tooling. Normal site generation still requires only Node built-ins; it never installs or rebuilds vendor code. Upstream documentation: [installation](https://threejs.org/manual/pages/installation.html), [OrbitControls](https://threejs.org/docs/pages/OrbitControls.html).

To rebuild the dependency, retrieve the exact Three archive in `SOURCE.json`, verify its recorded integrity, extract `three.module.js`, `three.core.js`, `OrbitControls.js` and the MIT license into a private build directory. Resolve the addon's bare `three` import to that local module. Create the exact `sourceEntry` recorded in the manifest and run its recorded esbuild command with the pinned version. Compare/review output changes and update digests. Do not silently upgrade a vendor release or depend on its development branch. `scripts/vendor-check.mjs` checks the committed files and license without fetching anything.

## Scientific provenance and formats

- `assets/models/pavement-concept.json`: versioned, readable primitive-scene descriptor. Bounds, layer gaps and wheel dimensions adapt the existing conceptual civil assembly in `assets/engineering/science/render.py` at production baseline `bc03f8ecd660caa6de089f4b24c667fae566541a`. Coordinates are centered and mapped from Z-up to right-handed Y-up. Numbers are **illustrative and unitless**, not design dimensions or material parameters.
- Four surface boxes and an illustrative wheel pair carry distinct component IDs. Aggregate detail uses a deterministic seed-42 linear congruential generator and instanced low-poly grains. This is visual decoration, not a packing, mechanical or transport calculation; it does not claim to duplicate the original NumPy random sequence.
- Material colors indicate components only. Wireframe is the tessellation of graphics surfaces, not a computational analysis mesh. No physical load, stress, displacement, velocity, temperature or pressure field is calculated or fabricated. There are no analysis elements or numerical-field arrays in this asset.
- The existing original pavement PNG/WebP remains the static fallback and original-image link. Its bytes, scientific provenance and all other original engineering assets remain unchanged.
- `content/interactive-model.json` supplies paired EN/FA labels, captions and instructions. `scripts/interactive.mjs` emits the single canonical Lab entry and native dialog. Classification remains conceptual; replacement assets require explicit approval.

The initial renderer intentionally accepts only the defined conceptual schema. It must reject an unsupported classification rather than mislabel data. Future approved glTF 2.0/GLB surface exports can use a separate loader adapter with the same dialog/control/lifecycle contract; an actual glTF importer is **not implemented or claimed** in this pilot. Fluent case/data and ABAQUS ODB files are not supported browser formats.

Before replacing or adding a model, obtain approval of the exact sanitized export, metadata, thumbnails and claims. Check embedded names, paths, geometry, textures, project IDs and scientific values for confidentiality. Use stable component IDs, bilingual labels, classification, source evidence, units, dimensionality, legends and limitations. Geometry, computational meshes, numerical fields and approved owner results must remain distinct. A future field adapter must preserve actual values/units/ranges and document interpolation, deformation scaling and display-only extrusion; do not fabricate or normalize quantities without an explicit scientifically justified label. Native proprietary research files and private UDFs must never be copied to this repository.

## Loading and lifecycle

Only generated Gallery pages include the small `model-launcher.js` controller and `model-viewer.css`. The rendering module, vendor bundle and model JSON are requested only after activating the interactive entry. Home, Projects, Research and other pages have no 3D script/style/runtime load. The existing Gallery filters include the pilot under pavement/conceptual; the nine image/animation views retain their original controls and navigation.

Each open session creates one renderer, OrbitControls instance, scene and canvas. Rendering occurs only on input, resize, theme or visibility changes; no continuous animation loop, auto-orbit or damping runs, including under reduced-motion preferences. Draws pause when the document is hidden. Pixel ratio is capped at 1.75; aggregate grains are instanced rather than hundreds of independent draws. Camera framing uses projected bounds and adapts to portrait/fullscreen sizes.

Close, Escape or page navigation cancels the pending animation frame, aborts model fetching and event listeners, disconnects observers, disposes controls, geometries, materials, instancing resources, shadows, render lists and renderer, loses the WebGL context, removes the canvas and releases the active instance reference. A session token prevents late asynchronous initialization after closing. ES modules remain in the browser module cache for the document lifetime; their code is not claimed to unload. GPU scene/context resources are released, and six-cycle post-GC heap/context tests check repeated use.

Unsupported WebGL2, network/import failures or context loss preserve the static image and scientific text, disable interactive controls and announce a localized fallback. Closing/reopening permits a new attempt. Fullscreen is capability-checked; an unavailable API produces a localized message. No-JavaScript pages retain the original illustration/link and hide the interactive launch button.

## Controls and accessibility

OrbitControls handles mouse orbit, wheel zoom, right-drag pan, one-finger orbit, and two-finger pinch/pan. Separate native HTML buttons, selectors and checkboxes provide drag-free camera, mode, preset and visibility operations. Keyboard input is scoped to the focusable canvas: arrows orbit, Shift+arrows pan, +/− zoom, R resets, and 1–4 select presets. Persian and Arabic numerals are accepted for presets, and the physical R key resets independently of keyboard layout. Tab leaves the canvas and stays within the dialog; Escape closes with focus restoration. The canvas has a narrowly scoped application role with an accessible name and instructions; it does not place the page in application mode. Scientific text and the original image are usable independently of the graphics.

Native modal and fullscreen behavior, theme changes, bilingual layout, RTL, busy/ready/failure status, and component visibility are tested. Text/color accessibility audits and rendered inspection supplement functional tests. Safari, physical devices and human screen-reader behavior require separate available environments; emulated mobile/touch tests must not be described as physical-device validation.

## Local verification

```sh
node scripts/build.mjs
node scripts/check.mjs
node scripts/vendor-check.mjs
node scripts/serve.mjs
```

With local Playwright development tooling, run `scripts/browser-test.mjs`, `scripts/showcase-test.mjs` and `scripts/model-test.mjs`. They accept `PREVIEW_URL` and `CHROME_PATH`. `node scripts/firefox-model-test.mjs` tests the installed native Firefox through WebDriver BiDi and accepts `PREVIEW_URL` and `FIREFOX_PATH`; it does not require a browser-driver subscription or a production service. The model tests allow software WebGL fallback for isolated CI without changing production graphics settings. Raw results, limited captures and traces stay under ignored `.local/phase4/`; no review archive is generated by default. Homepage performance is compared against a frozen production copy using repeated, interleaved EN/FA samples. Code/request isolation and laboratory timings are reported separately; a fluctuating Lighthouse score is not proof of production field impact.
