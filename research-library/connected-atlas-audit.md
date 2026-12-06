# Genesis connected atlas — functional audit (2026-12-06)

## Executed checks
- All 93 entries have five substantive explanation fields, validated related-frequency references and domain IDs. Original frequency entries byte-equivalent after JSON parsing. 93 quarter-second 48 kHz PCM synthesis tests returned valid non-silent samples without clipping (peak maximum 9173/32767). This tests synthesis, not device playback.
- 309 graph nodes and 1186 typed relationships, all reachable from the root. 10 original domains, 22 original paths, 14 gates including three additive summaries, 136 indexed records. Original catalog retained. Editorial connections are not causal claims.
- Syntax checked 13 scripts. Mock DOM tests passed for map focus/search/return/history, 528 and glyph detail pages with notes and simulated playback/stop, Sandalphon family filter and direct Gate XIV navigation. Browser extension unavailable in this session; no live browser test.
- Reviewed code for native community account/signup/sign-in, pending-only moderation, reporting, Github discussions, gate and icon serving, donations and external campaign media. Existing database permissions unchanged. Fixed frequency topic reference to individual studio, archive reader stale-response protection, link targets for unavailable source copies, video stopping and Tree history. Graph now supports formula and frequency-number search. External accounts, SMTP, media delivery, donation recipient, live playback/download and device rendering not independently tested.
- Existing gate signing still depends on operator configuring GENESIS_GATE_SECRET; without it the cookie is not cryptographically authenticated. This release does not alter the gate. Public source remains public. No guarantee of immutable source history or physical efficacy.

## Editorial note
The original Gate II phrase “13 independent triangular cycles” is imprecise: the connected graph cycle-space dimension is E−V+1=13, while the selected graph contains 16 triangles. Not every basis cycle must be a triangle. Original archived wording retained; clarification supplied separately. Source records have distinct accessibility states; public summaries are not the entire private archive.

## Regression suite
Added tests/knowledge.test.js; actual repository test runner is not available via the connector, so the equivalent data/audio assertions and selected mocked browser behaviors were executed separately. Re-run npm test locally or in CI before claiming end-to-end verification.
