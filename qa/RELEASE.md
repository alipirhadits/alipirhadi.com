# Production release authorization

The founder approved the completed full-site A+ implementation for production release on December 7, 2026. The approved implementation is commit `38a6fe6`. This authorization includes pushing the development branch, creating and merging a PR after successful checks, and publishing through the existing GitHub Pages configuration.

Release preparation excludes the entire historical `design-exploration/` directory from the tracked publishable tree while retaining local copies and Git history. Private source CVs, research data, sensor maps, unpublished geometry and review ZIP packages are not part of the tree. The current `assets/engineering/` demonstrations remain clearly labeled independent computations or conceptual illustrations; they do not become owner research results through release approval. Their methods and provenance remain accessible.

The production artifact continues to use GitHub Pages from `main` at `/`, the original CNAME and domain, existing public URLs, bilingual routes, canonical/hreflang links, sitemap and structured data. A verification-only CI workflow builds and checks the committed output and runs browser regression tests; it does not replace or change the Pages deployment configuration.

The detailed implementation, scientific limitations, accessibility and laboratory evidence are retained in `FULLSITE-REVIEW.md` as historical approval-stage evidence. Future asset replacements and owner research results still require approval of the exact public-safe materials. Academy and other deferred products remain excluded.
