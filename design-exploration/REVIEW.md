# Visual direction review — 5 December 2026

**Decision required:** approve A, B, or C before full-site implementation.

The dedicated local branch is `feature/visual-engineering-redesign`, based on `a969223`. The current portfolio remains unchanged. The three prototype homepages and their shared assets are isolated in `design-exploration/`. No production file, domain configuration, publication record, existing URL, sitemap, approval gate, or confidentiality instruction was modified. Nothing was pushed, merged, or deployed, and PR #1 was not updated.

## Three rendered directions

| Concept | Visual idea | Best fit | Tradeoff |
|---|---|---|---|
| **A — Cinematic Computational Engineering** | Large flow-domain geometry and conceptual streamlines, asymmetric composition, image-first mobile hero | Strongest immediate computational-engineering identity | Needs carefully curated owner-approved media later; the current flow art is explicitly conceptual |
| **B — Modern Engineering Research Laboratory** | Light editorial foundation, large porous-media geometry, research-method rail, image/text study layouts | Academic/research audiences who prefer a quieter laboratory presentation | More restrained and less cinematic |
| **C — Visual Engineering Portfolio** | A meshed pavement assembly beside CFD/thermal views, followed by an image-led portfolio wall | Broad engineering identity and future project showcase | Multiple visuals compete for attention and benefit from a larger approved asset library |

**Recommendation: A.** It most clearly changes the first impression from an online CV to computational engineering. The owner remains identifiable, with an accurate doctoral affiliation and restrained personal branding. The visual system can accept owner-approved CFD/FEM imagery after review. It uses responsive WebP and ordinary CSS/JavaScript, without WebGL or an external runtime service.

All concepts include the requested homepage hierarchy: engineering hero, six capabilities, verified research highlights, conceptual scientific showcase, a compact first-author publication selection, recognition, and about/contact. Publications no longer dominate the composition. AP is a small header mark and a small portrait position in About, not the hero's central object.

## Preview URLs

- Comparison: `http://127.0.0.1:4192/design-exploration/`
- A: `/design-exploration/a/` and `/design-exploration/a/fa/`
- B: `/design-exploration/b/` and `/design-exploration/b/fa/`
- C: `/design-exploration/c/` and `/design-exploration/c/fa/`

These are loopback-only local previews, not external preview hosting. Mobile layouts can be inspected by narrowing the browser. Original-resolution screenshots are also packaged for review.

## Rendered deliverables and checks

- 24 PNG screenshots: three concepts × two languages × desktop/mobile × full page/hero viewport.
- Desktop 1440×1000 and mobile 390×844, device scale 1. The PNGs were not resized.
- 18 layout checks, including 320px widths: no horizontal overflow or broken images recorded.
- Category filters, enlarged-image dialog, Escape dismissal, mobile navigation, theme switching, and equivalent-page language links were exercised for all six concept/language combinations.
- No browser page errors or failed local resources recorded.
- 18 structural axe-core WCAG A/AA checks: no violations in the rules executed. **Color contrast was excluded** after its full automated scan stalled on image-heavy pages. Eight explicit text/surface palette pairs were separately calculated at ≥4.5:1. Image-backed captions/text were visually inspected. This is not a complete accessibility certification.
- Seven local review pages (chooser plus six concept/language pages): 226 local references checked, correct language/direction, noindex, original-name and conceptual-caption checks passed.
- Existing production static checks still pass: 20 pages and 400 internal references. Existing tracked production files are unchanged from the baseline; source hashes were recorded in the local review results.
- All concept/language screenshots were reviewed through direct inspection and contact sheets for composition, RTL placement, image cropping, hierarchy, caption clarity, and mobile flow.

The six full-width WebP assets total approximately 434 KiB; responsive 800px variants are also supplied. The largest individual full-size image is approximately 132 KiB. This is a static asset budget, **not** a Lighthouse score. No new performance scores, production tests, native Safari/Firefox results, or physical-device tests are claimed.

## Asset status

All six new visuals are **original conceptual illustrations**, generated offline from independent generic geometry. None is an independently computed physical result or an owner-approved actual simulation/experimental image. No ANSYS Fluent or ABAQUS simulation was run. There is no real stress/temperature/velocity field, dataset, confidential geometry, actual sensor placement, or proprietary UDF in these assets. Colors identify layers/topology/depth, not physical quantities. Every visual is labeled accordingly in English/Persian.

See `README.md` for the exact drawing projection, art-directed path/warp equations, asset-by-asset limitations, and replacement workflow. No third-party imagery or artificial portrait was used.

## Work intentionally deferred

The selected direction must be approved before integration into the existing Node generator, Research/Projects case-study layouts, production Gallery, or other site pages. Full bilingual feature regression, production performance optimization, any actual scientific media, video playback, and deployment review belong to that subsequent approved implementation. Academy, LMS, courses, and educational tools remain deferred.

Choose **A, B, or C**, optionally identifying particular elements you want carried over from another direction. No full-site implementation or publishing will proceed until that decision.
