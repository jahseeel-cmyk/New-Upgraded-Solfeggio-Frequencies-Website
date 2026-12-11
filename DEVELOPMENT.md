# Genesis development continuity

## Baseline — 2026-12-06

The remote `main` heads were cloned and compared with the handoff:

- Website: `4e1b42b42728102ec22e83493348003068e5535d` (no newer commit observed).
- Original research: `3540091c648d372f03d94bef4e535d05d6660827` (no newer commit observed); GitHub API confirmed **private**.
- Public catalog: 93 references; 136 indexed research records and 14 gates. Catalog data and existing research remain unchanged by this engineering milestone.

Objective: finish reproducible listening-studio verification, correct playback and visualization defects, protect replacement media, and preserve development instructions. This is an engineering milestone, not a new physical research result.

## Methods and mathematical assumptions

Use each selected catalog frequency and phase without rounding: `z(t)=Σ exp(i(2πfᵢt+φᵢ))/N`. The displayed waveform is `Im(z)` before amplitude scaling and the WAV fade. All geometry coordinates are normalized signal coordinates; they are not measured spatial fields. The minimum trace density is 16 intervals per fastest tone cycle, with a 256-interval floor. Windows are 4, 12, 24 and 48 ms. Proportional transpositions agree at correspondingly rescaled times.

The slow-motion speed selector multiplies the existing common time factor, retaining the same factor for every tone. Pausing/resuming or changing speed preserves model-time continuity. Actual WAV playback selects its native media clock instead. Additive residuals consistently mean `f₁+f₂−f₃`; phase closure means wrapped `φ₃−φ₁−φ₂`.

## Implemented corrections

- Native audio play flushes a pending phase edit before starting the new WAV. Phase edits also refresh displayed individual phases.
- Slow-motion preview can pause/resume continuously and adjust speed. Stop redraws the initial phase. The resultant vector is explicit, and the accessible waveform label follows the observation window.
- Frequency, phase and ratio displays retain full JavaScript number precision; the source catalog is unchanged.
- The obsolete Metricool importer is replaced with a read-only media-validation workflow. All original and replacement MP4 bytes remain unchanged; the unique root `g963.mp4` is preserved.
- Added a dependency lockfile, browser regression harness, media verifier, and persistent AGENTS.md instructions. See the dated media audit for decoded-media evidence and limitations.

## Reproduction

Use Node.js 20+ with npm, Python 3.10+ and FFmpeg/ffprobe. Node 24.22.3 was used for this audit.

```sh
npm ci
npm test
npm run test:media
# Install the browsers once if not already present:
npx playwright install chromium webkit
npm run test:browser
```

The baseline test command initially failed because dependencies were not installed. After installation, all four original test files passed. New checks cover the analytic waveform/audio relationship, all catalog entries at every observation window, media identity, and browser behavior. Browser results and exact platform coverage are recorded below. Physical mobile devices and audible output require separate verification; a browser media clock alone does not establish sound through a speaker.

The browser server is a local static test fixture. It does not emulate Vercel routing middleware or validate production gate cookies, database authentication or deployment headers.

## Deployment readiness / hold

GitHub's combined commit statuses for the website baseline report two Vercel failures, including a `build-rate-limit` target. No build, deployment, merge or website branch push was triggered by this audit. Private research continuity is independently committed as `0ad07ca68a7e3dacef8812d2fc5c0401069584ee` in [draft PR #3](https://github.com/jahseeel-cmyk/Project-pi/pull/3). A branch push may automatically deploy, so local changes are held until the hosting limit is confirmed clear. Do not repeatedly retry deployment.

A production read-only GET of `/frequency.html?track=g528` returned the Gate of Intention. A temporary cookie-session acceptance redirected back to the gate, so authenticated production asset/range checks could not be established from that client. `/harmonic-geometry.js` returned 404 during that check; other requested assets returned gate HTML. An isolated Chromium production check also returned to the gate after acceptance, and its media fetch was blocked there. These observations do not identify the deployed SHA or establish the cause of the gate loop for other visitors. Production version, HTTP 206 range behavior and replacement delivery remain unverified.

Release procedure: confirm hosting capacity, review the feature branch diff/PR, run the test matrix, merge only after review, deploy once, then verify the deployed SHA and actual scripts/media (including range requests and cache versions) after the gate. Check iPhone Safari and Android hardware for user-gesture playback, pause/seek/replay, audio/video exclusivity, WAV/MP4 saving, background/resume and navigation. Do not interpret successful GitHub commit creation as successful deployment.

## Durable roadmap

1. **Release blocker:** hosting limit and real production/version/range verification, followed by physical iPhone/Android checks.
2. **Community verification:** inspect live RLS/authentication on Genesis only; repeat anonymous/two-user transaction tests and email confirmation flow before changing functionality. Source inspection alone does not verify deployed policy state. `backend/commons-schema.sql` has a pre-existing invalid single-dollar function delimiter near lines 63–70; repair and validate the offline schema in a separate reviewed task before any use. No database migration or community change was made here; AureFact is out of scope.
3. **Accessibility:** extend keyboard/screen-reader checks across Tree, knowledge map, laboratories and community, preserving route/selection context.
4. **Research continuity:** use the private repository's research protocol, roadmap and progress log. Maintain the existing Notion Mission Control and canonical Xmind map; do not publish additional private source material implicitly.
5. **Optional visualizations:** add 3D/radial/interference views only after defining each transformation, units, sampling/error bounds and interpretation. Keep calculated geometry independent of campaign artwork.
6. **Release stewardship:** continue provenance/licensing review, reproducible archives, moderation procedures and attribution. Preserve free access and existing support/gate behavior.

## Supporting records

- [Persistent agent instructions](AGENTS.md)
- [Replacement media audit](media/AUDIT-2026-12-06.md)
- [Decoded media results](media/validation-2026-12-06.json)
- [Notion Mission Control](https://app.notion.com/p/42a4db18d3538120b73df11d34fa59f1)
- [Canonical Xmind master map](https://app.xmind.com/share/dYoVJmfM)

Evidence classification: source inspection, automated numerical checks, decoded digital-media measurements and browser software tests. No physical measurements, clinical validation or new research discovery is claimed.

## Coordination and review log — 2026-12-06

Existing Notion Mission Control and release record, plus the canonical Xmind master map, were updated with dated corrections preserving history: 93 frequency references / 136 research records, original research privacy, selected research baseline results and Vercel's failed deployment. No duplicate master workspace/map was created. Both remote main heads were rechecked after the local audit and still match the baseline above.

Independent code review found no confirmed blocker in the studio/math/media changes. The pre-existing offline SQL syntax issue is tracked above; no live database policy claim is made. Review also prompted stronger exact-phase PCM and continuing-animation assertions in the browser test. Physical devices, production gate/range behavior and a reviewed website PR remain release gates.

## Browser verification results — 2026-12-06

- Chromium 156.0.8078.79: **212 passed**, 106 each for desktop and Pixel 7 emulation. WebKit 27.2: **106 passed** with the iPhone 13 descriptor. Each profile visits all 93 studio routes and exercises WAV playback/download/seek, phase edits, four windows, continuous slow motion, nine video playback/motion/download/range checks, and context-preserving navigation. No page overflow or uncaught page errors were found across the route checks.
- Exact-phase PCM assertions and continued model-clock animation were additionally verified in targeted browser regressions after review. Mobile screenshot inspection confirmed readable stacked panels and a contained horizontally scrolling anatomy table; the table now has keyboard focus and column headers.
- `npm test`: all five test files pass. All nine replacement-media validators pass; see the media audit and JSON evidence. Source catalog, `atlas-data.js`, media identity manifest and all MP4 bytes compare unchanged to baseline.
- The initial browser harness incorrectly expected a literal π in six encoded map links; correcting its URL expectation resolved those test failures without changing application links.
- WebKit ran on Linux using Playwright 1.65.2. Missing runtime libraries were downloaded from the environment's configured Debian snapshot and extracted only under `/tmp/genesis-webkit-deps`; a temporary launch wrapper exposed them to WebKit. No system installation or repository-bundled browser binaries were needed. On a normal CI host use `npx playwright install --with-deps chromium webkit`. Optional `CHROMIUM_PATH`, `WEBKIT_PATH` and `TEST_PORT` select installed executables/ports.
- These are actual desktop browser-engine executions with emulated mobile viewports/input, **not physical iPhone/Android tests**. Native media decoded and clocks advanced; speaker output and device-specific saving/background behavior remain unverified. Local HTTP 206 tests validate the fixture/client path, not Vercel's production gate or range behavior.

The read-only `studio-tests.yml` and media-validation workflows are prepared for pull requests/manual dispatch; they were not run on GitHub in this session. Website review/publication remains held to avoid an automatic Vercel deployment while the known rate-limit failure is unresolved.

## Release continuation — 2026-12-06, after the owner resolved hosting

This entry supersedes the earlier deployment hold. The owner reported Vercel fixed;
the tested branch was pushed and [PR #11](https://github.com/jahseeel-cmyk/New-Upgraded-Solfeggio-Frequencies-Website/pull/11)
opened. Vercel preview `dpl_EhjgCxZq7pqvszdBgbc3yP8XN78w` reached READY for
`610818f25573a1c27d2adb951aa0f39d5c2536df`. Independent code review found no new
runtime blocker; the existing gate, data, schema and media remain unchanged.

GitHub media validation passed. The first browser CI run (`47682678467`) passed
300 checks, including all WebKit videos, but failed the 18 Chromium video checks
while waiting for decoded frames before requesting playback. Local Chromium had
passed the same assertions. A local comparison of the CI bundled browser also
played the clips, so absent codecs were not established as the cause. The CI
runtime now explicitly targets stable Chrome (`CHROMIUM_CHANNEL=chrome`,
installed with Playwright), and the test scrolls to the player and starts playback
before requiring decoded frames: `preload=metadata` does not promise a decoded
frame. The complete video/motion/download/range checks remain mandatory. The Node setup
action is pinned to its resolved v4 commit. No media re-encoding or application
logic change is included in this CI correction.

The public alias was still serving deployment `dpl_5NN81DsaCJZ3ju1V6nRbJttpUgnw`,
commit `4aec62c0`, before this release. An accepted request returned the old g528
clip (2,836,453 bytes), not the verified 6,003,985-byte replacement. Production
acceptance was intermittent from Cloud: cookies were retained and sent, but some
requests returned 403 or the gate again. Another session successfully entered.
This is consistent with variable request identity but does not prove the cause;
the gate was not altered. Verify the new production SHA, assets and ranges after
CI and merge, and distinguish hosted checks from physical-device certification.

Automatic approval review refused creation of a protected-preview share URL
because it grants access to anyone holding the URL. No share link or bypass grant
was created. Authenticated deployment metadata and public production checks are
used instead; no protection setting was changed.

## Catalogs and interactive studies — 2026-12-06

The production baseline `c916c68` delivered the revised listening studios through
website PR #11. The private research continuity baseline is `de7a88b`. The owner
requested separate catalogs, more ways to explore the research and removal of
prerecorded visualizers from studios that already have live geometry.

The private research charter and foundation describe freely accessible learning,
reproducible signal and geometry tools, and experimental validation. The public
website already offered an indexed archive, the Tree of Light, an interactive
map, six laboratories, 93 frequency references and the Research Commons. The
gap was a way to browse by the kind of question a visitor has and move from an
entry to a hands-on exercise. The new pages use previously published catalog
values and public research summaries.

| Area | Visitor capability | Evidence and limits |
| --- | --- | --- |
| `catalogs.html` | Open the frequency, symbol or research branch catalog and follow their connections on the knowledge map | Editorial navigation assembles existing published references |
| `frequencies.html` | Filter, sort and compare two references, share the selection, then open a listening studio | Displays stored frequencies and phases in listed order. The gap between first tones is arithmetic |
| `symbols.html` | Search Hebrew forms, seal-derived models and symbolic geometry. Compare virtual-membrane fundamentals and the published contrast pitches | Calculations, sonification and symbolic context have different evidence. Display Unicode is a representation of the character |
| `branches.html` | Filter ten curated research branches by theme and evidence. Open the relevant study, laboratory, Tree or map | Links use public study material and distinguish hypotheses from measured evidence |
| `labs.html#difference-explorer` | Select two anchors, find all equivalent pairs, and open the corresponding synthesized triad | From nine integer anchors there are 36 unordered pairs and 17 unique positive gaps. Each gap d gives the exact triad d × (31831, 34150, 65981)/31831 Hz. Coprime numerators give recurrence 31831/d seconds for ideal sinusoids |
| `frequency.html` | Use the live geometry alongside audio and restore the original phase settings | The restoration returns the exact phase array. A browser check compares the original waveform and WAV bytes after an edit and restoration |

The difference explorer is based on the [published π–111 audit](research-library/pi_111_family.md).
The symbol catalog uses the [π–22 model](research-library/pi22_photonic_sonification.md),
published geometry summaries and `catalog.json`. An anchor gap can label a
constructed listening reference. A measured difference-frequency spectral line
would require experimental evidence. The live studio uses the existing analytic
signal formula and keeps the prerecorded files in the media archive.

Use `npm ci`, `npm test`, `npm run test:media` and `npm run test:browser` to reproduce
the checks.
Physical device playback and connection-dependent Gate of Intention behavior still
require verification. Experimental calibration and measured validation remain
research workstreams. The public catalogs link to them as proposals where warranted.


## December 11 — additive research expansion
Research source revision cca10c67; website baseline 7d5a8cba. The original 93-entry catalog.json, atlas-data.js and explanatory notes remain unchanged. research-expansion.js adds 41 independently labeled model references, 24 archive records and 25 companion studies to the existing runtime. Five new topic pages plus a directory, connected to the existing catalogs, archive and map. The same live geometry, WAV synthesis and phase controls serve all 134 entries. No redesign, gate, community, media or database changes. Arcana phases retain [0,.32,.32]; other new references use zero-phase equal-amplitude previews rather than claiming original stereo or weighted render reproduction. Private original sources are not copied wholesale. Deferred: full Hebrew name validation, complete Neteru and historical seal inventories, biological and invocation models, full corpus and original media reconciliation. Numerical short-WAV and graph checks passed in connector-side JS (41 new files, 389 reachable nodes); complete npm/browser CI requested separately. No physical validation inferred. Rollback is removal of the additive script and linked pages; canonical catalog remains intact.

### Responsive release correction
First full browser run 48805619005: 415 passed, 26 failed, all at the studio page-width assertion (five desktop Chromium, 21 iPhone WebKit). Earlier WAV readiness, title, geometry canvas and duration assertions succeeded on affected pages. Scope the correction to studio panels: wrap long provenance/formulas, constrain grid children and preserve independently scrollable numeric tables. No hidden page overflow, no numerical changes, no removed tests. Re-run all 441 browser cases before declaring verified.


## December 11 — Lux living-form atlas
Add 15 curated research studies, 118-element status registry and 118 source-backed mono references (252 total). No fabricated atomic pitches. Preserve founder catalog, gate, community and audio engine. Distinguish graph calibration, optical octave maps, constructed mixtures and physical measurements. Original stereo assets not republished. Source private tree 8422bc3572199cdd568211484e7a2d8110b65fa6. CI and deployment pending.


## Later December 11 research
17 curated Hekau XXII–XXXV, Oculus Heru II and Rosa Crucis summaries; 22 new equal-weight references. Original stereo and weighted studies remain described, not reproduced. 274 total catalog references, 57 companion studies. Source-rounded values labeled; founder catalog preserved. Full CI and production verification pending.
