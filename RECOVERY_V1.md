# ATLAS — Full Source Recovery V1.0
Date: 2026-12-15. Scope: public landing page only.
Reference: https://workos.com/atlas?ref=onepagelove
Current rendered text: https://workos.com/atlas (web retrieval); older Slack-coworker variant also indexed. Current target is internal-app platform, not the older robot page.
Third-party directories report Next.js, not verified by raw assets. Vite is the requested **target**, not an assertion about the original.
Local direct curl failed with DNS error (6). No HTML bytes, bundles, maps, original source paths, or JS module IDs recovered locally. Zero confirmed bundle modules; no original API contract. Do not interpret the independent implementation as transcription.
Public repository: original code, brand art, credentials, and private source material are not committed. Local demo does not collect data or perform product sign-in.
## Status
- OBSERVED_RENDERED: hero, two platform groups, three-step workflow, security groups, integrations, dashboard illustration, example apps, closing CTA, footer.
- INFERRED: all component names, CSS, layout, demo state, lazy boundary, route handling, synthetic metrics, CTA navigation.
- HOLD: raw HTML, map discovery, chunk graph, original source extraction, router, original API, exact typography, images, animation, visual parity, historical version, lockfile.
- CI: build and evidence jobs configured; results must be verified from run, not assumed.
## Reproduction
npm install; npm test; npm run build; npm run dev. Open /atlas or /.
npm run audit writes .audit/production.json. Script inspects only same-origin direct JS/CSS refs (cap 24), map headers/directives and adjacent .map candidate, hashes, content types and map counts; stops on 401/403/429, no proxy or alternate identity. No transitive completeness assertion. No raw bodies uploaded.
## Module mapping
See evidence/module-map.csv. These are observed UI sections, **not** JS module IDs.
## Next gate
Inspect CI artifact; if raw authorized assets become available, build a real dependency graph and map source paths. Compare original browser at matched viewport before declaring parity.

## First measured CI run (immutable baseline)
Run 49489102009, commit b9d9d134709965279ea7b14f87be1e31a7f3d82a: build and evidence jobs succeeded; 7/7 tests, TypeScript and Vite build passed. Build output: entry 193.69 kB (gzip 61.17), dashboard 1.47 kB (gzip 0.75), CSS 4.41 kB (gzip 1.61). Evidence: HTTP 200, 1 resource, 0 same-origin map candidates, 0 valid maps. Artifact 16854831451. This proves no source map absence outside the initial bounded scan. Follow-up audit permits explicitly referenced WorkOS CDN https://dotcom.workos.com and records asset host inventory; no other origins fetched. CI of follow-up must be checked separately.

## Measured CDN audit
Run 49489225853, commit 6c4927aed1e9a58958309a07292b3129197d533f: 8/8 tests and production build passed. Original HTML HTTP 200, 349897 bytes, SHA-256 190196fe03909888b8853d22626c9c1846854df94eea7f4a4018be87ea636e91. Direct unique 24 CDN assets: 20 JavaScript and 4 CSS, all HTTP 200. 24 adjacent map candidates HTTP 404, none declared by header/comment, zero valid maps. Raw HTML contains /_next/ and self.__next_f; runtime filename contains turbopack. Next.js App Router / Flight and Turbopack are strongly supported; exact version HOLD. Vite remains target only. 49 inventory records, 48 direct edges (24 HTML references, 24 map candidates), no transitive closure. Inventory is frozen in evidence/production-inventory-v1.json. 
