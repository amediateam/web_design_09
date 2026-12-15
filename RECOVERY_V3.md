# ATLAS V3
Parent 49045293878dcb483819378a2c5fafe0adaf9b0e. V1/V2 historical files preserved. V2 run 49489881062: all 5 jobs PASS, 14 unit and 40 browser checks, 8 image comparisons (4 deterministic local, 4 original-local). Browser artifact 16854584423 (1938840 bytes); frozen log-derived measurements evidence/v2-browser-summary.json. Original-local diff 34.5711%,26.9602%,42.6647%,46.5330% at 1440/768/390/320. No pixel parity. H1 measured font sizes 57.375/37.6107/35.88/29.44 px, weight 500, line height 1, color rgb(1,1,1); independent CSS interpolation and padding approximation applied. Font asset not copied. V3 static crawl limited to observed CDN chunk literals, 56 requests, depth 3, stop on 401/403/429. Runtime assignment/signature metadata is evidence, not verified semantics. No original code/media uploaded. V3 browser tests compare V2 and V3 against original at same session viewport, plus geometry, normal/reduced motion, safe scroll and navigation. No sign-in, submissions or deployment. All gates remain HOLD until measurements.

## Measured CI acceptance (2026-12-15)
Run 49490528280, tested code commit 0bc558da70ef3783c8ed648a43ed6db45048adf1: all three jobs PASS, 16/16 unit tests and 44/44 local browser checks; 16 image comparisons, zero local repeat differences and zero reported errors. Static: 24/24 CDN baseline SHA-256 matches, 11/11 seed references, 16 new resources, 40 total resources (35 JS, 5 CSS), 637 factories, 770 unique IDs, 6 duplicate IDs, 3391 unique candidate edges, zero unresolved, zero AST errors, 33 resource edges, 8 runtime assignment candidates. Bounded static traversal exhausted queue; dynamic closure HOLD. Motion: 36 samples, 18 active, 298 animation observations (repeated, not unique tracks).

| Width | V2 vs original | V3 vs original | delta pp |
|---|---:|---:|---:|
| 1440 | 21.4031% | 21.0465% | -0.3566 |
| 768 | 26.9311% | 24.4213% | -2.5098 |
| 390 | 42.6647% | 43.0626% | 0.3980 |
| 320 | 46.5330% | 40.7214% | -5.8116 |

H1 font size/weight/line height/color match at all 4 tested widths; H1 height matches all four; y coordinate matches three exactly and differs 0.46875px at 768. Width and x still differ, as does font family. 390px whole-viewport pixel diff worsened by 0.3980 pp: HOLD, not accepted. Keep measured typography independently of pixel parity. Full-page geometry, original navigation and hero state transitions remain HOLD. No original interaction equivalence asserted. See evidence/acceptance-gates-v3.json, v3-static-summary.json, v3-browser-summary.json. Artifacts: v3-browser 16855337139 (3244563 bytes); v3-static 16855217652 (46689 bytes). Documentation-only follow-up commit does not change tested code; CI intentionally skipped for evidence-only commit. No deployment.
