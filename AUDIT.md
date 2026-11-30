# MixLab pre-change audit

Date: 2026-11-30

## Scope and method

Inspected every file in the supplied ZIP, the single-page application structure, inline JavaScript, storage and cloud-sync paths, the service worker and manifest, the bundled pronunciation index, and the existing release/readme notes. Static checks found no duplicate HTML IDs, no invalid navigation targets, and no JavaScript parse errors in the inline application script. Browser and mobile interaction checks had not yet been run at the time of this report.

## Architecture and existing behavior

- MixLab is a static PWA. Most UI, content data and application logic live in one 465 KB `index.html` with a single inline script. The ZIP has no package manifest or automated test suite.
- The interface contains 15 workspace sections: chains, genres, plugins, sounds, builder, lyrics, transpose, arrangement, delivery, release, arsenal, routing, troubleshooting, encyclopedia and learning paths. The `plugins` section is not linked from navigation; the accessible Plugins destination is the Arsenal section.
- Local data is stored in namespaced `mixlab-*` localStorage keys. Lyrics drafts, arrangement maps, metadata/splits, delivery checks, release-planner state, DAW choice, chain notes/favorites and cloud configuration use separate keys. There is no unified song-project model or migration layer.
- Optional Supabase OAuth/sync uses a public browser key and per-user rows protected by the included RLS SQL. No backend credentials are bundled. The application remains usable in local guest mode.
- The service worker precaches the app shell and icons and runtime-caches same-origin GET responses. The pronunciation JSON is 11.28 MB and is fetched when Lyrics Studio initializes; it is not precached. On a failed resource request, the worker currently falls back to `index.html` for any GET URL, including JSON.
- The bundled CMUdict-derived index contains 124,075 words, alternate ARPAbet pronunciations, 50,179 exact-tail buckets and 5,679 near-tail buckets.

## Confirmed issues before changes

1. **Rhyme classifications are too narrow.** The implementation selects the final primary-stressed vowel and correctly handles the requested perfect rhymes, but its near matcher requires an identical stressed vowel and uses unweighted coda edit distance. Running the current logic against the bundled pronunciations returns no relationship for `bridge / grudge`, even though this is a requested near rhyme. There is no normalized 0–100 score or strong/moderate/weak sound-association classification.
2. **Phrase rhymes are absent.** The Finder accepts one selected word, exposes Exact/Near/Multi tabs, and has no phrase comparison input or Phrase results category.
3. **Multisyllabic labels are permissive.** A candidate enters the Multi tab when the two pronunciations have at least two vowel nuclei in their rhyme tails and any exact/near relationship; the engine does not separately score stress alignment or the length/quality of the matching multisyllabic region.
4. **Highlighting has avoidable typing cost.** Each editor input immediately rebuilds the rhyme graph and compares every unique eligible word pair (quadratic work). There is no pairwise-comparison cache, and the production code does not enforce the README's stated 100-word limit. Highlighting family colors are regenerated from the current membership signature, so a changed family can receive a new hue.
5. **Dictionary fallback/recovery is incomplete.** The UI has a small hand-authored offline word list and an online suggestion fallback, but no grapheme-to-phoneme fallback; dictionary lookup failure remains cached for the page lifetime, so an initial offline failure cannot recover without reload. The syllable fallback estimates syllables from spelling.
6. **PWA fallback can mask missing data.** A failed dictionary request may receive cached `index.html` as its response, then fail JSON parsing; the app reports the dictionary unavailable. The JSON is not explicitly cached by install and lacks a specific offline fallback response.
7. **Saved lyrics are append-only.** Save creates a new timestamped draft each time, with no rename, overwrite, duplicate or delete action. The app has no project manager connecting lyric, arrangement, key/BPM, metadata/splits, custom chains, delivery and release data.
8. **Release labels disagree.** The in-app footer says V5.0, the web manifest says V5.4.1, the README documents V5.5.0 and the service-worker cache says V5.5.0.
9. **Documentation overstates validation.** Several README sections describe targeted tests as passing or requested, but the ZIP contains no automated test files or package scripts. No cloud provider configuration or live Supabase project is included, so OAuth/cloud operation cannot be verified from the archive alone.

## Other checks

- HTML IDs: 186 found; no duplicates.
- Navigation: every declared navigation target maps to a section. `plugins` is the sole unlinked section.
- Inline app script: parses successfully. The service-worker source parses with Node.js.
- Local asset scan: direct app-shell asset references are present. Template placeholders inside generated plugin links are dynamic values and are not missing files.
- Security/data: Supabase setup defines row-level security for each CRUD operation; cloud sync is optional. Client-side localStorage is not encrypted by this app. No private service-role key is present in the supplied files.
- Feature presence was checked in source, not yet interaction-tested. Content workspaces and their controls remain in the existing single-page app.

## Verification not yet performed

Mobile viewport rendering, browser console inspection, live interaction coverage for each workspace, service-worker offline behavior, actual Supabase OAuth round-trip, and user-data migration behavior require runtime/browser or configured-backend checks. These are tracked for the implementation and final QA report.

## Final implementation

- Added `rhyme-engine.js`, a browser/Node-compatible CMU ARPAbet engine with alternate pronunciation handling, final-stressed-vowel tails, stress/syllable analysis, weighted phoneme edit distance, 0–100 scores, strong/moderate/weak classifications, phrase comparisons and indexed candidate lookup.
- Added `rhyme-worker.js`; dictionary fetch, parsing, suggestions, phrase search and family construction run off the UI thread. Lyrics highlighting and rhyme search are debounced. Missing pronunciations can be looked up only after an explicit user action through dictionaryapi.dev; IPA without explicit stress or with unsupported symbols is rejected.
- Rebuilt family creation to validate each pair directly (complete-link behavior). Filler words, including `to`, stay out of ordinary highlighting. Family colors are generated by family signature, kept stable for unchanged families during a session, and allocated without a fixed palette ceiling.
- Added separate Exact, Near, Multi-syllable and Phrases Finder tabs; direct word/phrase query; phrase matches from two-to-four-word spans in the current lyric; and collapsible rhyme insights for families, relationship counts, repeated/unmatched words and section density.
- Added local Song Projects with create/rename/duplicate/delete, lyric autosave and a non-destructive seed from the latest saved draft. Existing saved draft history, arrangement, metadata, delivery, release and chain data remain in their original keys. The project object reserves forward-compatible links for those workspaces; they are not yet unified into project-scoped storage.
- Restored access to the existing Plugin Field Guide through More. Updated manifest, footer and service-worker cache to V5.6.0. The worker caches the dictionary only after a successful lazy fetch and returns a resource error for uncached offline data instead of serving HTML as JSON.

## Final verification results

- `node --test tests/rhyme-engine.test.cjs`: **10 passed, 0 failed**. Coverage includes the requested pair cases, multiple pronunciations, heteronyms, silent letters, stress 0/1/2, phrase boundaries, punctuation, missing words, `to` exclusion, complete-link grouping, 30+ independent families with more than 50 allocated colors, and a 1,500+ token lyric.
- Node syntax checks: `rhyme-engine.js`, `rhyme-worker.js` and `sw.js` passed. The inline app script parsed successfully.
- Static HTML/PWA checks: 0 duplicate IDs, 0 unresolved navigation targets, 0 missing direct markup assets, valid manifest JSON, and matching V5.6.0 manifest/service-worker versions.
- Updated ZIP integrity: all 19 entries decompressed successfully; the app, engine, worker, tests and audit report are present.
- Rhyme regression outputs: organic/heart no meaningful rhyme; tragic/dramatic near; dramatic/problematic exact; heart/start, cat/hat, tough/rough, bear/stair and knight/night exact; bridge/grudge near; mathematics/problematic near; a bed/abed exact.
- A local browser pass was **not performed**. The environment denied local socket access to the dev server, and the browser URL policy explicitly blocked `file:` navigation. Therefore, visual layout at iPhone/desktop sizes, browser console checks, live workspace interactions and service-worker offline behavior remain unverified. No cloud project/provider configuration was present, so OAuth/cloud sync was not runtime-verified.

## Known limitations and configuration

- Near-rhyme boundaries and family colors use a deterministic heuristic over CMUdict's American English pronunciations. Accent, flow and musical intent can change whether a slant rhyme feels useful.
- The phrase tab compares arbitrary typed phrases and searches phrases in the current lyric; it does not ship with a broad external phrase corpus.
- Online IPA lookup requires a connection and an explicit click. It supports only IPA forms with explicit stress and fully recognized symbols, and the result is session-only. No pronunciation is guessed when conversion fails.
- Project CRUD currently organizes lyrics and preserves the other workspaces' original data. Arrangement, tempo/key, metadata/splits, chains, delivery and release are schema slots for future project linking.
- Supabase OAuth still requires the site operator's Supabase project, provider credentials, RLS setup and HTTPS redirects as documented in `SUPABASE-SETUP.sql` and `README-V4.9.md`.
