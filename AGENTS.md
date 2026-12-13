# Maintenance contract

This repository is a public bilingual engineering portfolio. Read README.md and qa/REPORT.md before editing.

## Permanent reporting protocol

- Do not generate review ZIP archives unless explicitly requested. Do not provide extensive screenshot packages unless explicitly requested. Keep raw evidence, screenshots, traces and logs local and outside tracked public deployment files. Required local quality checks and rendered inspection still apply.
- Do not paste entire source files or lengthy raw logs. Provide one concise, comprehensive structured final report in the conversation covering: executive summary; implemented changes; problems identified and resolved; changed files; branch and commit identifiers; tests and results; before/after performance metrics when relevant; scientific integrity and confidentiality; deployment status; remaining issues and limitations; recommended next development task; and decisions requiring founder approval.
- Distinguish verified results from assumptions and untested functionality. Identify the actual tested commit and measurement conditions; do not present historical or laboratory measurements as current production field metrics.
- Preserve confidentiality and existing release approval requirements. Reporting preferences do not authorize a push, merge or deployment.

## Development requirements

- Intermediate test failures during authorized development are diagnostic evidence: investigate, make narrowly scoped corrections, and retest without requesting approval for routine debugging. Keep evidence of failures and their resolutions local.
- Unresolved required test failures prohibit merging and deployment. Release only after all required checks pass and release authorization exists; a passing local run does not override a failed required CI check.
- Significant changes to scope, architecture, dependencies, cost, security or confidentiality require founder approval. If a root cause cannot be established after reasonable investigation, report the blocker and request direction. Existing scientific and public-content approval gates remain in force.
- New production dependencies and discovered security or confidentiality risks require founder approval even when the proposed code change is small.

- Keep English at `/` as the default and Persian at `/fa/`, with `lang`, `dir`, canonical, and reciprocal hreflang tags. Change substantive English and Persian copy together in `content/en.json`, `content/fa.json`, and bilingual content fields.
- Preserve `CNAME` byte for byte, GitHub Pages deployment from `main` root, and `.nojekyll`. Do not change DNS, hosting, deployment source, or access settings. Work on a development branch and prepare a PR; owner reviews before merging.
- Edit structured content, not generated HTML. Run `node scripts/build.mjs` and commit generated root pages alongside sources. Do not introduce a server runtime or paid dependency.
- Prioritize verified first-author work. Keep collaborative agricultural publications secondary and out of homepage features. Authorship position alone does not prove an individual contribution. Do not infer research leadership or skills from co-authorship.
- Verify author lists, dates, venues, DOIs, credentials, and scientific claims. Put incomplete records in `content/verification-queue.json`. Do not fabricate missing fields. The unresolved record titled only “Smart Agricultural Technology” must remain excluded from counts and public listings.
- Protect confidentiality: never add private source CVs, manuscripts, datasets, warehouse geometry, sensor locations, UDFs, model parameters, hypotheses, credentials, home addresses, phone numbers, or unapproved email. A public paper does not authorize copying its underlying data, figures, or software.
- The source CV is a content reference, not an approved public download. Enable `publicCv` only after explicit owner approval of the exact public PDF. Keep `profileImage` null until an owner-approved photograph is available. Never generate a portrait.
- Projects require explicit public approval, `confidentiality: "public"`, and evidence for roles/results. Gallery assets require approval, bilingual captions/alt text, and provenance. Decorative mesh must remain labeled as decorative, with no scientific values or result claims.
- Preserve the navy/graphite/cyan identity, both themes, accessible focus states, keyboard menu, reduced-motion behavior, and RTL layout. Avoid unnecessary dependencies and preserve working controls.
- Run `node scripts/check.mjs` after regeneration. Run `scripts/browser-test.mjs` for layout/behavior changes. Inspect rendered screenshots in both languages and themes. Run an accessibility audit, review all staged files for sensitive content, and report tests that were unavailable honestly.

Safe examples:

1. Add a publication to `content/publications.json` only after verifying a primary record; include the full authors, provenance, category, and EN/FA summaries. Feature only first-author records. Build and test.
2. Add an approved public project using `content/templates/project.json`; provide bilingual text and evidence links, then set approval/public flags. Do not auto-import GitHub repositories.
3. Add an approved visualization to `assets/images/figures/` or `assets/videos/`, populate `content/gallery.json` from its template, and test media playback/keyboard access. Never use a private research folder as an asset source.
4. Update an award in `content/awards.json` with verified dates/rank only. Unknown values stay null; never convert ASABE recognition into an invented placement.
