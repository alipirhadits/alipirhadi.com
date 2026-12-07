from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'.local/fullsite-review'
def read(n):return json.loads((OUT/n).read_text(encoding='utf-8-sig'))
a=read('accessibility.json');lh=read('lighthouse-summary.json');direct=read('performance-direct.json');f=read('firefox.json')
assert len(a['audits'])==80 and not a['errors'] and len(lh)==4 and len(direct['measurements'])==4
lhrows='\n'.join(f"| {r['lang']} / {r['device']} | {r['scores']['performance']} | {r['scores']['accessibility']} | {r['scores']['best-practices']} | {r['scores']['seo']} | {r['metrics']['largest-contentful-paint']['value']/1000:.2f} s |" for r in lh)
directrows='\n'.join(f"| {r['lang']} / {r['device']} | {r['fcpMs']/1000:.2f} s | {r['lcpMs']/1000:.2f} s | {r['cls']:.4f} | {r['transferredBytes']/1024:.0f} KiB |" for r in direct['measurements'])
archive=ROOT.parent/'Concept-Aplus-premium-refinement-review.zip';digest=hashlib.sha256(archive.read_bytes()).hexdigest() if archive.exists() else 'unavailable'
report=f'''# Full-site development implementation review

Finalized December 7, 2026. Branch: `feature/visual-engineering-redesign`. Founder approval authorized development integration; merge, deployment and public release remain unauthorized. Academy, LMS, courses and educational tools remain deferred.

## Implementation and preserved architecture

The Node.js generator composes the redesigned pages from structured content and `scripts/visual.mjs`; it does not copy prototype HTML. Home uses the approved immersive engineering hero, inline visitor-controlled animation and asymmetric showcase. Research pairs existing area summaries with distinct engineering visuals. Projects separates independently computed demonstration cases from owner project records; no unapproved owner project is fabricated. Gallery provides an enlarged visual index with classifications. About, Publications, Awards, CV, Contact and error pages have layouts appropriate to their content and share the approved typography, navigation and themes.

All 18 bilingual content routes and both 404 pages are preserved, including canonical/hreflang metadata, sitemap, structured data and BibTeX. CNAME and bibliography pass byte comparisons with the pre-integration baseline. English remains the default route; Persian keeps RTL and Vazirmatn. Identity headings use علی پیرهادی تواندشتی in Persian and Ali Pirhadi Tavandashti in English. Bibliographic author strings remain unchanged. No hosting, DNS or GitHub Pages publishing configuration changed. No framework, subscription or external runtime service was added.

Project and media approval gates remain intact. Synthetic demonstrations have a separate structured registry, explicit provenance, methodological limits and no owner-result claims. Original PNG/WebP assets, the original MP4 and numerical sources are preserved. A VP9 WebM transcode supplements the MP4. See ASSET-WORKFLOW.md and assets/engineering/INTEGRATION.json for the replacement workflow and path mapping.

## Regression, accessibility and browsers

- Existing regression suite: 90 page/viewport checks; publication search, no-results/reset, year/area/authorship/type filters, all three sorts, theme persistence, equivalent-page language switching, mobile navigation and reduced motion passed.
- Final review: 80 native full-page screenshots and 80 full contrast-enabled axe audits cover 20 pages × desktop/mobile × both themes. Zero violations and zero unresolved automated checks. No contrast rules were disabled. Earlier language-group and monogram semantics were corrected; decorative symbol glyphs were replaced with SVGs.
- Actual keyboard events verified the skip link, menu activation/Escape/focus return, figure dialog/Tab/Escape/focus return, video launch/Escape/focus return, theme toggle and language navigation in both languages. Publication controls were also exercised using typed text, Tab and Space. Twelve forward and six reverse Tab steps verify containment within the figure dialog before Escape restores focus; controls inside collapsed details are excluded from its focus loop. This is not a screen-reader or assistive-technology certification.
- Persian and English mobile hero captures pass visible-pixel variance checks, not only successful decoding. The mobile hero uses an eager synchronously decoded picture source; its 900 px responsive source is about 58 KiB and is preloaded at high priority.
- Installed Firefox: {len(f['layouts'])} layout/language/theme checks, publication-search checks and selected WebM playback passed via an isolated native WebDriver BiDi session. See firefox.json. This used [Mozilla's documented BiDi connection](https://developer.mozilla.org/en-US/docs/Web/WebDriver/How_to/Create_BiDi_connection).
- Installed Chrome decodes both WebM and MP4. Bundled Chromium decodes WebM but lacks H.264 decoding in the isolated format check. When all video requests are blocked, localized failure feedback appears and the independent static hero remains visible. Native controls, pause/close and reduced-motion/no-autoplay behavior were checked.
- Native Safari and physical iOS/macOS environments are unavailable on this Windows workstation. Safari is explicitly untested; an installed Firefox is not treated as a Safari substitute. Real phones, forced-colors mode and screen-reader speech output remain untested.

## Current Lighthouse results

These four raw Lighthouse 12.8.2 reports were freshly collected with installed Chrome. Desktop uses the desktop preset; mobile uses Lighthouse's default simulated mobile configuration. Exact Chrome version, viewport, throttling and timestamps are in each raw report. The local preview serves gzip-compressed text, as a static host commonly does; there is no application server in the website build.

| Language/device | Performance | Accessibility | Best practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
{lhrows}

Mobile Lighthouse LCP target of 2.5 s: **{'met in both language runs' if all(r['metrics']['largest-contentful-paint']['value']<=2500 for r in lh if r['device']=='mobile') else 'not met in every run; see the measurements above'}**. These are laboratory observations, not a guarantee or field Core Web Vitals. Raw JSON reports, rather than rounded scores alone, are supplied.

## Direct browser performance observations

Fresh isolated Chromium contexts: desktop 1440 × 1000, unthrottled loopback; mobile 390 × 844, configured CDP 4× CPU throttling, 150 ms latency, 1.6 Mbps download and 0.75 Mbps upload. Cache is disabled. The raw localhost TTFB is also recorded and can be far below the nominal latency setting; these observations are not treated as a calibrated WAN model. These direct PerformanceObserver measurements are a separate experiment from Lighthouse's simulated results and must not be averaged with them or relabeled as Lighthouse scores.

| Language/device | FCP | LCP | CLS | Transferred |
| --- | ---: | ---: | ---: | ---: |
{directrows}

Animation files were not fetched before explicit activation in the direct runs. Responsive images, intrinsic dimensions, lazy secondary images, an inline centralized theme bootstrap, Persian-only font preload and compressed preview text reduce initial work. English pages do not fetch the full Persian font merely for the language switch. Workstation activity, browser versions, throttling methods and single-run variability limit cross-experiment comparisons. Repeat on the final hosting environment after separate release approval.

## Archive and report reconciliation

The founder reported recovery of 146 readable files with 130 matching entries, five hash mismatches and six missing listed files. Those reported transfer/recovery results are retained as an unresolved property of that submitted copy. The exact damaged recovered archive is not available here, so its corruption cause cannot be established. An audit of the available prior local archive found 152 entries, no duplicate names, 151 matching payload entries, no hash mismatches and no missing entries. Its SHA-256 is `{digest}`. This does not invalidate the founder's independent recovery; the copies cannot be assumed identical.

The replacement archive is built from a newly created staging directory. All reports and payload files are finalized first, then immutable byte snapshots are hashed. MANIFEST.json lists every payload file except itself; the external SHA-256 seals the complete ZIP. No old manifest is appended, no staging directory is reused, and duplicate filenames are rejected. Validation checks ZIP CRCs, extracts into a fresh directory, checks every manifest entry's presence/size/SHA-256, rejects unlisted files and confirms the 80 screenshots are unchanged from their originals. The machine verification result is provided alongside the archive.

This document and the final package index are the authoritative report for this build. Earlier Phase 2/A+ README, Lighthouse and direct-performance documents are historical source material. No earlier scores are used as current-build results. Historical reports are explicitly marked; current raw reports appear only in reports/lighthouse/ and current direct observations in reports/performance-direct.json.

## Known limitations and review checkpoint

Scientific demos are generic independent numerical examples or conceptual illustrations, not the owner's published or validated project results. Small raster scientific legends require figure enlargement and are accompanied by HTML captions and methods. No actual confidential Fluent/ABAQUS model, measurement, sensor map or owner project achievement was introduced. Owner project/gallery approvals and the public-CV/portrait gates remain required.

The implementation is ready for founder review on the development branch. No merge, push, deployment or publication has been performed. Rollback instructions and an exact changed-file list are included in the final review package. A release requires explicit founder approval after reviewing the complete full-site implementation.
'''
(ROOT/'qa/FULLSITE-REVIEW.md').write_text(report,encoding='utf-8')
print('Wrote authoritative full-site report from current raw evidence.')
