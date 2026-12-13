> Production release authorization: [qa/RELEASE.md](qa/RELEASE.md). Approved implementation review: [qa/FULLSITE-REVIEW.md](qa/FULLSITE-REVIEW.md). Earlier Phase 2 and A+ measurements are historical and do not describe this build.

# Ali Pirhadi Tavandashti — engineering & research

A bilingual static portfolio for [alipirhadi.com](https://alipirhadi.com), with a Node-built static architecture and an optional locally hosted Three.js gallery pilot. English is the default; Persian lives at `/fa/`. Generated HTML is committed at the repository root for the existing GitHub Pages **main / root** publishing configuration. No server runtime, account service, analytics, database, or paid hosting is required.

## Architecture

- `content/`: profile, education, research, publications, projects, gallery, awards, news, social links, site configuration, and English/Persian UI copy.
- `scripts/build.mjs`: shared semantic page templates and generation, sitemap, robots, BibTeX, structured data. Uses only Node built-ins, Node 20+.
- `scripts/visual.mjs`: generated homepage, Research, Projects and Gallery templates reading bilingual `content/visuals.json` plus existing research/publication/project records. `scripts/home.mjs` retains the shared legacy icon helper.
- `assets/site.css`: responsive light/dark design, RTL, focus states, print layout, reduced motion.
- `assets/site.js`: progressively enhanced search/filters/sort, theme, mobile menu, optional media fullscreen.
- `assets/theme.js`: persisted theme before first paint. Default is light; an explicit saved preference is retained.
- `scripts/signature.mjs` and `content/signature.json`: approved Signature C homepage composition, reusable classified scientific figures, and paired English/Persian captions. `scripts/editorial.mjs` retains the distinct internal-page layouts and public approval gates.
- The shared tokens at the start of `assets/site.css` define the approved blue surfaces, section gradients, cyan links and selective orange action. Both supported themes use blue surfaces; dark lowers luminance. Scientific images, legends and colour maps are displayed without recolouring or cropping. Replace demonstration assets only through the existing provenance and owner-approval workflow.
- Root `index.html`, section directories, and `fa/`: generated pages; content remains readable without JavaScript.
- `content/verification-queue.json`: incomplete bibliographic records, excluded from rendered pages and totals. This is public metadata only, never a place for confidential notes.
- `qa/REPORT.md`: measured checks and limitations. Screenshots and machine results are local ignored files; do not commit them without reviewing all pixels for private material.

## Build, preview, and checks

```sh
node scripts/build.mjs
node scripts/check.mjs
node scripts/serve.mjs
```

Open [local preview](http://127.0.0.1:4187). The server binds to loopback only. Set `PORT` to change it. Stop with Ctrl+C. Build and static tests need no package install and perform no network requests. The local preview denies source-content/tooling paths; GitHub Pages serves committed files, so **everything committed must be public-safe**. `robots.txt` is indexing guidance, not an access control.

For browser tests, install Playwright as local development tooling or use the bundled runtime. `node scripts/browser-test.mjs` uses the `playwright` module and its installed Chromium. `CHROME_PATH` may select an existing Chrome executable; `NODE_PATH` can point to bundled packages. `PREVIEW_URL` defaults to the loopback preview. Test desktop 1440×1000, tablet 820×1180, and mobile 390×844, 360×800, 320×740. Inspect PNGs under `qa/screenshots/` in addition to assertions. Production has no dependency on browser-test tools.

`node scripts/screenshots.mjs` captures full English/Persian homepages, desktop/mobile hero viewports, complete expertise sections and expertise viewports, English light-mode homepage, and English/Persian publications/research pages. The manifest records exact dimensions. Images are captured at native device scale 1 with no resizing, and motion is reduced for stable captures. Screenshots stay local and ignored; the working preview never uploads them to another hosting service.

## Homepage identity and content selection

The official English name remains Ali Pirhadi Tavandashti. Persian identity headings use علی پیرهادی تواندشتی; bibliographic author names remain unchanged. The professional subtitle, specializations, and secondary brand statement are translation fields. The photograph remains controlled by the single `profileImage` entry.

In `content/visuals.json`, the paired English/Persian cards order six research visuals. In `content/site.json`, `homePublicationIds` selects three verified first-author records. These reuse verified publication metadata; the five first-author records remain on the Publications page and web CV. Changing the homepage selection does not change authorship or publication verification. Cards never feature collaborative work, even if an unsuitable ID is configured.

The homepage omits the former repeated publication timeline. Its optional milestones section uses only approved `content/news.json` entries; the Awards page retains the automatically generated publication timeline. Do not manually add a duplicate publication announcement to homepage news without an editorial reason.

## Deployment and review

Create a dedicated development branch from the current remote `main`. Regenerate, test, inspect the diff, and open a PR against `main`. Do not merge until the owner has reviewed the local preview and public content. GitHub Pages publishes when the approved PR is merged into `main`; build output is already in the root. Preserve `CNAME` (`alipirhadi.com`) and `.nojekyll`. Do not change DNS, domain verification, Pages settings, or HTTPS settings as part of ordinary updates.

To recover a broken deployment, revert the faulty merge in a new reviewed PR, rebuild if source content changed, test, and merge the revert. Check GitHub Pages deployment status and domain/HTTPS status in GitHub. Do not delete the CNAME or change DNS to repair application code. The approved A+ site was deployed on December 7, 2026 at production commit `371475286765b6f14c0457c412bc537536298ff4`. Search indexing status is not claimed.

## Publication updates

Edit only `content/publications.json`, then build. Copy an existing record and use a unique stable `id`. Required fields include title, full authors, year, journal/venue, type, authorship (`first` or `collaborative`), category (`first`, `civil`, `agriculture`, `conference`, `preprint`), keywords, display priority, bilingual summary, and verification source/status/date. Volume, issue, pages/article number, DOI, publisher/Scholar URLs, media, featured flag, and precise publication date are supported. Omit unknown values or set them null.

Verify against the publisher, institutional repository, or Crossref. `node scripts/verify-dois.mjs` is an optional network maintenance helper; it queries the content inventory and only writes ignored `.local/doi-checks.json`, never overwrites content. Review rate-limit failures separately. Never scrape Scholar. Use Scholar links for live citation metrics; no counts or h-index are stored.

Only `verification.status: "verified"` records render or count. Counts, filters, homepage selections, and timelines derive from that subset. Keep `featured: true` for verified first-author works only. Do not infer the owner's specific role from author order. First-author conference proceedings may appear in the first-author section with their conference-paper label; filtering by type finds them without duplicating records. Empty conference categories remain accessible. Search covers title, authors, venue, and keywords; filters combine; sorting applies within authorship groups to retain their hierarchy. Preprints are labeled and counted separately by type, and must be reconciled with a published counterpart before adding it.

BibTeX is generated per verified record with author metadata under `assets/publications/`. Article numbers use `eid`; pages use `pages`. Export does not invent final pagination for online-first papers. Keep original titles, author spellings, venues, and identifiers in both languages. The owner name is emphasized in citations without altering it. Before promoting a queued record, confirm complete authorship and published-paper versus presentation classification.

## Editorial architecture

See [the editorial system](docs/EDITORIAL-SYSTEM.md) for page responsibilities, navigation, bilingual content, scientific media governance and canonical viewer routing. Research leads with verified publications; generic demonstration figures belong in the archive. All earlier public routes remain available.

## Scientific showcase

The optional [interactive 3D pilot](docs/INTERACTIVE-3D.md) is a single conceptual pavement assembly, loaded only on explicit request in the Interactive Lab; the legacy Gallery entry links to its canonical workspace. Its pinned MIT-licensed renderer is locally hosted; unrelated pages load no 3D runtime. The documentation covers controls, scientific boundaries, asset formats/replacement, vendor reproducibility, cleanup and focused tests. The Phase 4 pilot is released; the editorial transformation and its new Lab route require separate founder approval.

See [the component and scientific-media workflow](docs/SCIENTIFIC-SHOWCASE.md) for the shared case-study templates, classified gallery, evidence gates, asset replacement and focused regression tests. Demonstrations remain separate from owner project records.

## Projects and scientific media

Copy `content/templates/project.json` into `content/projects.json`. Fill all relevant bilingual fields, evidence, the specific documented role, verified results, related publication IDs, approved media, and an optional public repository. Both `approved: true` and `confidentiality: "public"` are required to display. Set `featured: true` to also include it on the homepage (up to three cards). Empty homepage project sections are omitted entirely. The Projects page stays clean, with a link to published work. Categories do not establish expertise. Never automatically import other repositories.

For gallery items, copy `content/templates/media.json` into `content/gallery.json`. Upload only an approved public image to `assets/images/figures/` or a project image to `assets/images/projects/`. Use compressed WebP/PNG/JPEG, descriptive bilingual alt text, source dimensions, a scientific description, and evidence. Set approval only after review. Set `featured: true` to include approved media on the homepage (up to three items); no empty media section or broken thumbnail is shown when there are none. Images are lazy-loaded. GIFs use `type: "image"`; prefer a controlled MP4 for large animations and provide a static alternative for motion-sensitive readers.

For video, use `type: "video"`, an MP4 under `assets/videos/`, an optional compressed `thumbnail`, and a WebVTT `captions` path when speech is present. Controls, responsive sizing, `preload="none"`, and optional fullscreen are built in. Supply descriptive captions in the relevant language; add separate media records for language-specific caption tracks when needed. No original research media are included. The current engineering visuals are labeled independent computed demonstrations or conceptual geometry, with methods and scientific limitations in `assets/engineering/`. They are not owner research results.

## Photograph and public CV

The current A+ templates use engineering media and an AP monogram; they do not render the reserved `profileImage` configuration. A photograph requires approval of the exact public-safe file and a reviewed template integration. Do not expect changing that configuration alone to display it. Never generate a portrait.

The supplied CV was used only as a source; it is not in the repository. To enable a download, first obtain explicit approval of a sanitized public PDF, put that exact file under `assets/downloads/`, and set `publicCv` in `content/site.json`. The test's private-document-format guard deliberately rejects PDFs by default: update its allowlist to the exact reviewed public path in the same PR. Never broadly allow all PDFs. Web CV information lives in profile/education/publications/awards content; no source document needs publishing.

## Awards, news, education, and translations

- Awards: add to `content/awards.json`, with EN/FA title, organization, location, evidence/source, approval, and only known dates/ranks. ASABE rank and year are unspecified and remain null.
- News: add `{ "id": "unique", "date": "YYYY-MM-DD", "title": {"en": "...", "fa": "..."}, "url": "https://...", "approved": true }` to `content/news.json`. Verified featured-publication dates already populate the timeline. Preserve date precision: do not invent a day for a month-only record.
- Education: edit `content/education.json`. Dates are intentionally omitted where the source gave none. Profile, doctoral experience, and skills live in `content/profile.json`.
- Translation: UI copy lives in `content/en.json` and `content/fa.json`; substantive content uses `{ "en": "...", "fa": "..." }`. Keep key parity. Use the confirmed Persian name علی پیرهادی تواندشتی in Persian identity headings while retaining Ali Pirhadi Tavandashti as the official English name. Use natural Persian, RTL logical CSS, and LTR islands for original citations/DOIs.
- Contact: LinkedIn only until the owner explicitly approves a public email. Social links live in `content/social.json`.

## SEO, fonts, and review

Titles/descriptions, canonical/hreflang, Person data, justified scholarly data, sitemap, robots, AP favicon, custom bilingual error pages, and social metadata are generated centrally. `assets/images/social-preview.png` is an authored identity card; regenerate with `scripts/social-preview.mjs` when a local `sharp` module is available. No search verification codes are invented. Register Search Console separately using the owner's account if desired.

Vazirmatn is locally hosted under `assets/fonts/`, licensed under the SIL Open Font License included there. English uses the system Arial/Helvetica stack; no tracking font request occurs. Upstream: [Vazirmatn](https://github.com/rastikerdar/vazirmatn).

Optional audits use isolated development packages: create a private `.local/qa/package.json` and install `lighthouse@12.8.2` and `@axe-core/playwright@4.10.2` there with npm or pnpm. Run `node scripts/audit.mjs` and `node scripts/performance.mjs` with the preview running and a usable Chrome path. `node scripts/check-external.mjs` performs HEAD requests to public links, skipping Scholar; bot restrictions are inconclusive, not broken-link proof. Raw audit results stay ignored; summarize actual measurements in `qa/REPORT.md`.

Before a release: build, run static/browser checks, inspect EN/FA desktop/mobile and both themes, verify external URLs where accessible, review accessibility, inspect every staged file for confidential content, and compare `CNAME` to `main`. Do not stage the surrounding workspace or private research folders. See AGENTS.md for the permanent rules. Optional assets: owner-approved photograph, public CV PDF, scientific media and captions, approved project case studies, and more complete conference/older-paper metadata.

Example Codex requests:

- “Verify this DOI, add it to the correct authorship group with a natural Persian summary, rebuild, and test without deploying.”
- “Review how this approved photo could fit the current identity templates; do not publish or change the design without approval.”
- “Add this public visualization with bilingual captions and source provenance; do not read private research folders.”
- “Update this award using the attached public certificate; retain null for unknown fields and prepare a review PR.”
