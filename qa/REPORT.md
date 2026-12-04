# Website quality review — 4 December 2026

## Implementation and release scope

18 static content pages (9 English, 9 Persian), plus bilingual error pages. Generated root output is compatible with the existing GitHub Pages main/root configuration. The original CNAME is unchanged. Development branch: `feature/initial-bilingual-portfolio`. This review does not claim production deployment, live-domain HTTPS readiness, indexing, or Search Console registration.

The website contains 12 verified bibliographic records: 5 first-author works, 2 collaborative civil/transportation works, 4 collaborative agricultural works, and 1 separately labeled preprint. Of the five first-author works, one is a published conference proceedings paper. The inventory therefore contains 10 journal articles, 1 conference proceedings paper, and 1 preprint. Counts do not represent citation metrics. No collaborative agricultural article is featured on the homepage.

## Functional and responsive checks

- Static checks passed for all 20 pages and 406 internal link/asset references, translation-key parity, structured JSON validity, publication ID/DOI uniqueness, source/author completeness, authorship hierarchy, CNAME preservation, and `.nojekyll`.
- Browser checks passed across all 18 content pages at 1440×1000, 820×1180, and 390×844: 54 page/viewport combinations, correct document language/direction, and no horizontal overflow.
- Publication title search, empty results, reset, combined year/authorship filters, research-area filter, type filter, all three sort orders, and Persian search were exercised.
- Theme switching and persistence across reload, equivalent-page language switching, mobile menu opening/dismissal, Escape focus return, and reduced-motion styles passed.
- Bilingual BibTeX download links and local assets resolve. Custom 404 response and recovery link passed on the local preview server.
- No browser JavaScript errors or failed local resources were recorded during the page/viewport suite.
- A decorative-mesh tablet overflow found during testing was fixed. Accessible brand labels identified by Lighthouse were corrected.

## Rendered inspection and screenshots

Real Chromium screenshots were generated in the local ignored `qa/screenshots/` folder:

| Language | Desktop | Tablet | Mobile |
|---|---|---|---|
| English | `en-desktop.png` | `en-tablet.png` | `en-mobile.png` |
| Persian | `fa-desktop.png` | `fa-tablet.png` | `fa-mobile.png` |

An additional `en-desktop-light.png` shows the publication page in light mode. Screenshots were inspected for text wrapping, mesh/monogram presentation, spacing, citations, RTL composition, and page flow. They show only public website content. Native Safari/Firefox and physical-device testing were not performed.

## Accessibility

36 axe-core audits (all 18 pages in dark desktop and light mobile configurations) found **zero WCAG 2.0/2.1 A/AA violations**. Keyboard menu, focus return, skip links, semantic landmarks, visible focus styling, labeled controls, and reduced motion were reviewed. Original English citation titles/authors have explicit LTR islands within Persian pages. Automated results are not a complete screen-reader or human accessibility certification; full assistive-technology testing was not performed.

## Measured Lighthouse results

Lighthouse 12.8.2, local loopback preview, headless Chromium, desktop default configuration and mobile simulated throttling. These are laboratory measurements, not deployed-site field data.

| Page | Device profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| English home | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| English home | Mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0 |
| Persian home | Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0.004 |
| Persian home | Mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0.013 |

Remaining diagnostics concern static cache lifetimes, document/network latency, and render-blocking CSS. GitHub Pages controls production cache headers; the local server makes no attempt to emulate the CDN. No third-party runtime requests, tracking, or client frameworks are required. Core CSS/JS total approximately 22 KB uncompressed; the locally hosted Persian variable font is approximately 111 KB. No fabricated scores are reported. Raw Lighthouse/axe/browser output remains local and ignored.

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
