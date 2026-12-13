# AP Engineering editorial system

This is a personal engineering and research portfolio. The header and footer omit the AP wordmark;
Ali Pirhadi Tavandashti and علی پیرهادی تواندشتی remain the official identities.
No consultancy, laboratory staffing, clients or commercial results are implied.

## Page responsibilities

- Home introduces the researcher, three selected first-author publications, six
  compact capabilities and the next destinations. It has one major scientific image.
- Research connects questions, physical principles, methods and verified publication
  records. It does not reuse generic demonstration figures as research evidence.
- Engineering retains `/projects/`. It indexes published engineering work and
  independent methods, with the existing exact-asset/public-approval project gates.
- Interactive Lab at `/lab/` is the canonical conceptual pavement workspace.
  `/fa/lab/` is its Persian equivalent. One shared viewer implementation serves both.
- Gallery is the scientific media archive, with discipline/classification filters,
  enlarged media inspection, original files, captions, methods and controlled playback.
- Publications is the complete verified record; all metadata and BibTeX remain
  generated from `content/publications.json`.
- About presents the narrative and formation; CV remains a printable record;
  Awards supplies the available recognition context; Contact uses approved links only.

The eight primary navigation destinations are Home, Research, Engineering, Interactive
Lab, Publications, About, Gallery and Contact. CV and Awards remain accessible through
contextual links on About. The footer contains only the localized portfolio description
and copyright; it has no duplicate navigation menu.
The existing `/gallery/#interactive-pavement` entry links to the canonical Lab.
Legacy discipline and demonstration fragments remain available. Demonstration
fragments on Research and Projects link to their classified archive entries.

## Content and media governance

`content/editorial.json` contains paired editorial copy and publication IDs, not
duplicated bibliographic records. Questions are thematic readings of the existing
record, not new research findings or assertions about individual contributions.
`content/media-usage.json` assigns primary destinations and explains each intentional
thumbnail or animation reuse. Keep this inventory current when adding approved media.

Original scientific images, legends, data, methods and verification records remain
unchanged. No cropped legends, artificial results or copyrighted paper figures are
introduced. The potential-flow animation is a replay of a steady 2D field, extruded
for display. The pavement model is conceptual; its wireframe is not an FE mesh.
The same flow solution's section and temporal replay are meaningful alternate views;
the redundant static alternate-view entry is omitted without deleting its asset.

New owner project records must pass `approvedProject` in `scripts/showcase.mjs`.
Roles and findings require supporting evidence, approval and public confidentiality.
`content/templates/project.json` supports context/summary, problem, methodology,
software, documented role, approved media, results, limitations and publications.
Never turn a generic demonstration into an owner project record.

## Typography and components

`assets/site.css` defines graphite/off-white tokens, restrained teal accents, logical
spacing, English system typography and locally hosted Vazirmatn for Persian. It
replaces the old layered prototype overrides. Preserve native RTL flow, explicit
LTR bibliographic islands, visible focus, underlined text links, no-script navigation,
reduced-motion behavior and explicit print colors in both saved themes. Below-fold
homepage sections retain the production `content-visibility: auto` optimization
where supported; print always renders them. Full-page capture tools must scroll
through these sections or temporarily request visible content before capture.

Use editorial chapters for research, citations for published evidence, the engineering
directory for methods and the archive grid for media. Do not reuse one image/card
composition on every route. Use typography where approved research imagery is absent.
The hidden portrait slot in About reserves a future insertion point without displaying
a placeholder or loading an unapproved photograph.

## Validation and preview

Run build, static checks, vendor integrity, browser, showcase, editorial, fullscreen,
model and accessibility tests. `scripts/editorial-test.mjs` verifies navigation,
media usage, scientific separation, legacy links and the canonical lazy viewer.
Model regression now targets Lab; Gallery's compatibility link is tested separately.
CI includes the editorial test. No production dependency or rendering library changed.

`PORT=4194 node scripts/serve.mjs` previews the working tree at
`http://127.0.0.1:4194/` and `/fa/`. Scientific models and Three.js load only after
explicit viewer activation. Retain screenshots, traces and raw audits in ignored
local directories. The transformation requires founder approval before release.
