> Historical Phase 2 baseline. For the current development implementation, evidence, performance and limitations see [FULLSITE-REVIEW.md](FULLSITE-REVIEW.md). These older measurements are not current-build claims.

# Phase 2 design and quality review — 4 December 2026

## Implementation and release scope

18 static content pages (9 English, 9 Persian), plus bilingual error pages. Generated root output is compatible with the existing GitHub Pages main/root configuration. The original CNAME is unchanged. Development branch: `feature/initial-bilingual-portfolio`. This review does not claim production deployment, live-domain HTTPS readiness, indexing, or Search Console registration.

The website contains 12 verified bibliographic records: 5 first-author works, 2 collaborative civil/transportation works, 4 collaborative agricultural works, and 1 separately labeled preprint. Of the five first-author works, one is a published conference proceedings paper. The inventory therefore contains 10 journal articles, 1 conference proceedings paper, and 1 preprint. Counts do not represent citation metrics. No collaborative agricultural article is featured on the homepage.

## Visual design and professional identity refinement

The existing static/bilingual architecture was retained. The official name is now the dominant H1 in both languages, followed by the professional subtitle, specialization line, visible doctoral affiliation, and Research/Publications/CV links. The original slogan is secondary. The AP monogram and single-entry photograph configuration remain intact.

The homepage presents six equal expertise areas with geometric line icons: CFD, FEM, experimental research/model validation, civil/pavement engineering, heat/mass transfer, and engineering data science/predictive modeling. Icons and mesh are conceptual decoration, not scientific evidence. Three publication cards feature the porous-media, warehouse forecasting, and pavement FEM papers, in that order, using existing verified metadata. All five first-author works remain prominent on the Publications page and web CV.

The duplicated publication timeline and separate repeated methods strip were removed from the homepage. Approved news can still appear as milestones. Featured project/media sections render only when approved, featured records are present; projects must also be public. Approval-gate checks cover rejected and approved records. No fictional project, broken placeholder, generated photograph, or fabricated scientific media was added.

Secondary typography, citation authors, mobile controls, card spacing, and Persian research wording were refined. Original bibliographic metadata was compared with the previous commit and is unchanged; only five Persian research summaries were edited. No dependencies were added.

## Functional and responsive checks

- Static checks passed for all 20 pages and 400 internal link/asset references, translation-key parity, structured JSON validity, publication ID/DOI uniqueness, source/author completeness, authorship hierarchy, CNAME preservation, and `.nojekyll`.
- Browser checks passed across all 18 content pages at 1440×1000, 820×1180, 390×844, 360×800, and 320×740: 90 page/viewport combinations, correct document language/direction, and no horizontal overflow.
- Publication title search, empty results, reset, combined year/authorship filters, research-area filter, type filter, all three sort orders, and Persian search were exercised.
- Theme switching and persistence across reload, equivalent-page language switching, mobile menu opening/dismissal, Escape focus return, and reduced-motion styles passed.
- Bilingual BibTeX download links and local assets resolve. Custom 404 response and recovery link passed on the local preview server.
- No browser JavaScript errors or failed local resources were recorded during the page/viewport suite.
- Identity H1, six-area expertise, three homepage publication cards, and all three hero links are checked across languages/viewports. Public-approval gates for future homepage assets passed.
- A light-mode contrast issue in the expertise numbers was found and corrected; the final 36 accessibility audits passed. Previous overflow and accessible-brand-label fixes remain in place.

## Rendered inspection and screenshots

26 original-resolution review screenshots were captured in the local ignored `qa/screenshots/` folder, at device scale 1 with no resizing. Desktop viewport is 1440×1000; mobile viewport is 390×844. Reduced motion and stable scroll positions were used for repeatable captures.

| Deliverable | English | Persian |
|---|---|---|
| Complete desktop homepage | `en-home-desktop.png` | `fa-home-desktop.png` |
| Complete mobile homepage | `en-home-mobile.png` | `fa-home-mobile.png` |
| Desktop hero viewport | `en-hero-desktop.png` | `fa-hero-desktop.png` |
| Mobile hero viewport | `en-hero-mobile.png` | `fa-hero-mobile.png` |
| Complete desktop expertise section | `en-expertise-desktop.png` | `fa-expertise-desktop.png` |
| Complete mobile expertise section | `en-expertise-mobile.png` | `fa-expertise-mobile.png` |
| Expertise viewport, desktop/mobile | `en-expertise-*-viewport.png` | `fa-expertise-*-viewport.png` |
| Publications, full desktop page and viewport | `en-publications-desktop*.png` | `fa-publications-desktop*.png` |
| Research, full desktop page and viewport | `en-research-desktop*.png` | `fa-research-desktop*.png` |

`en-home-desktop-light.png` and `en-hero-desktop-light.png` show the English homepage and hero in light mode. The screenshot manifest lists every exact filename. Additional regression-suite screenshots include 320px/360px layouts. Desktop/mobile homepages, expertise, mixed-direction publication cards/listings, light mode, and Research layouts were visually inspected for clipping, spacing, hierarchy, and readability. Screenshots contain only public website content. Native Safari/Firefox and physical-device testing were not performed.

## Accessibility

36 axe-core audits (all 18 pages in dark desktop and light mobile configurations) found **zero WCAG 2.0/2.1 A/AA violations**. Keyboard menu, focus return, skip links, semantic landmarks, visible focus styling, labeled controls, and reduced motion were reviewed. Original English citation titles/authors have explicit LTR islands within Persian pages. Automated results are not a complete screen-reader or human accessibility certification; full assistive-technology testing was not performed.

## Measured Lighthouse results

Lighthouse 12.8.2, local loopback preview, headless Chromium, desktop default configuration and mobile simulated throttling. These are laboratory measurements, not deployed-site field data.

| Page | Device profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| English home | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| English home | Mobile | 98 | 100 | 100 | 100 | 2.1 s | 0 ms | 0 |
| Persian home | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0.003 |
| Persian home | Mobile | 98 | 100 | 100 | 100 | 2.0 s | 0 ms | 0.005 |

Remaining diagnostics concern static cache lifetimes, document/network latency, and render-blocking CSS. GitHub Pages controls production cache headers; the local server makes no attempt to emulate the CDN. No third-party runtime requests, tracking, or client frameworks are required. Core CSS/JS total approximately 36 KB uncompressed; the locally hosted Persian variable font is approximately 111 KB. Mobile performance measured one point below the initial 99; desktop remained 100. The updated site retains zero measured blocking time and low layout shift. These are local synthetic results, not production guarantees. No fabricated scores are reported. Raw Lighthouse/axe/browser output remains local and ignored.

## Bibliographic verification

Each public record stores the checked source and date. Crossref and accessible publisher/repository pages confirmed the core metadata. Final pagination for the Springer online-first pavement paper was not established and is omitted rather than repeating the provisional 1–14 range. The SSRN item remains a preprint; no published counterpart was independently verified. The incomplete record titled only “Smart Agricultural Technology” is entirely excluded from the inventory and totals.

| Record | Verified source |
|---|---|
| Warehouse forecasting | [Crossref DOI record](https://api.crossref.org/works/10.3390/agriengineering8110473), [publisher](https://www.mdpi.com/2624-7402/8/11/473) |
| Moisture-dependent constitutive inputs | [Crossref](https://api.crossref.org/works/10.1016/j.jspr.2026.103131), [publisher](https://www.sciencedirect.com/science/article/pii/S0022474X26001840) |
| Concrete pavement analytical/FEM comparison | [Springer](https://link.springer.com/article/10.1007/s42947-026-00895-3), [Crossref](https://api.crossref.org/works/10.1007/s42947-026-00895-3) |
| Shelled-peanut CFD proceedings | [publisher](https://www.sciencedirect.com/science/article/pii/S2405896325024851), [Crossref](https://api.crossref.org/works/10.1016/j.ifacol.2025.11.786) |
| Asphalt rheology | [UiTM institutional repository](https://ir.uitm.edu.my/id/eprint/105136/), [Crossref](https://api.crossref.org/works/10.24191/jsst.v4i2.85) |
| Recycled foamed asphalt | [Crossref](https://api.crossref.org/works/10.22430/22565337.3154), [institutional publication](https://revistas.itm.edu.co/index.php/tecnologicas/article/view/3154) |
| Aircraft wheel/RCC pavement | [Crossref](https://api.crossref.org/works/10.12944/cwe.10.special-issue1.69) |
| Hybrid LSTM soil moisture | [publisher](https://www.mdpi.com/2624-7402/7/8/260), [Crossref](https://api.crossref.org/works/10.3390/agriengineering7080260) |
| AgriJetsonBench | [Crossref](https://api.crossref.org/works/10.1016/j.atech.2026.102756) |
| Root-zone irrigation alerting | [publisher record](https://www.sciencedirect.com/science/article/pii/S2772375526008099/pdf) |
| NDVI-guided applicator | [publisher](https://www.mdpi.com/2624-7402/8/8/325), [Crossref](https://api.crossref.org/works/10.3390/agriengineering8080325) |
| Soil-profile forecasting preprint | [SSRN 7365606](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7365606) |

The seven-record verification queue contains the older dowel paper and six conference records. Complete primary-source author/venue metadata and paper-versus-presentation classification could not be established for all of them. They remain out of public listings and totals. The ASABE recognition and its presentation title are supported by the owner's source CV, without a rank or invented date. The conference queue does not duplicate the published IFAC proceedings paper.

## External links

22 distinct DOI/publisher/profile URLs were reviewed, with HEAD checks excluding Scholar. Twelve returned HTTP 200. Eight publisher/SSRN requests returned 403 bot restrictions. LinkedIn returned 405 (HEAD not allowed). Scholar is linked directly without scraping. Accessible web search/publisher records and Crossref support the metadata despite bot restrictions. A restricted response is not claimed to pass or to prove a broken link. Live owner-side link review remains appropriate; automated checks cannot guarantee future publisher availability.

## Scientific claims and repository safety

The owner-provided CV supplied education, doctoral experience, research skills, and ASABE recognition. No education dates, thesis titles, employment roles, licensure, doctoral completion, award rank, or Persian name spelling were invented. Official English name retained. First-author status is presented accurately; no independent contribution is inferred from collaborative publications. No claims of smart-irrigation, robotics, vision, embedded, or Edge AI expertise are derived from co-authorship.

The original CV and all private research inputs remain outside this repository. No email, telephone, address, warehouse geometry, sensor locations, private models, datasets, UDFs, or confidential research figures are included. Public files were reviewed by scope and scanned for prohibited data/document formats and common credential patterns. This is a targeted review, not a guarantee from a dedicated enterprise secret scanner. Project/gallery data are empty until approved material is available; no results or portraits were fabricated.

## Remaining owner inputs and limits

- Optional owner-approved portrait and sanitized public CV download.
- Optional approved scientific images, animations, video captions, project descriptions, evidence, roles, and public repositories.
- Preferred Persian name spelling, only if the owner wants a Persian name.
- Primary sources for the seven queued records; ASABE rank/date only if documented.
- Production Lighthouse, domain/HTTPS, deployment, indexing, and Search Console checks after an owner-approved merge. None were executed or claimed here.

The code and generated pages are ready for owner review. Public deployment must follow the requested PR review process.
