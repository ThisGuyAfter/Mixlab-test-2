# MixLab V5.6.0 — Producer Workshop UI

Mobile-first Progressive Web App for audio engineering, music production, mixing and mastering reference.

## V4.0 foundation
- Preserves the V3.2 instrument-chain library, 41 sound-target recipes, genre profiles, plugin arsenal and third-party stage recommendations, chain builder, routing studio, troubleshooting, favorites and local notes.
- Adds a searchable encyclopedia with 28 initial articles across fundamentals and processing, including plain-language and advanced technical explanations, practical use, limitations and related topics.
- Adds three structured learning paths: Mixing Foundations, Dynamics & Tonal Control, and Advanced Audio Engineering.
- Adds interactive educational models for static compression ratio/threshold behavior and frequency-band exploration. These are teaching simulations, not real-time audio processors.
- Adds article favorites, copyable study notes, cross-links and local learning-path navigation.
- Keeps the existing PWA/offline architecture and increments the service-worker cache to `mixlab-v4-0-studio`.

## Content roadmap
V4.0 establishes the architecture and first content set. Planned expansion includes deeper instrument pages, a larger source-verified plugin directory, genre-specific engineering articles, mastering and delivery standards, troubleshooting, and additional interactive labs. The initial plugin list is inherited from V3 and is not an exhaustive catalogue. Pricing, availability, compatibility and product specifications should be checked against developers.

## Editorial policy
- Settings are starting points, never universal presets.
- Technical principles are separated from subjective taste.
- Plugin claims and current pricing/compatibility require source verification.
- The project does not mirror unauthorized installers or provide license bypasses.
- Learning simulations are explicitly labeled as simplified models.

## Deploy
Upload the contents of this folder to a GitHub repository, enable GitHub Pages from `main` / root, then open the HTTPS URL in Safari and choose Share → Add to Home Screen. HTTPS is required for service-worker caching.

## Local data and compatibility
Favorites, notes and custom chains remain stored in browser local storage on the current device. The V4 additions use namespaced `mixlab-v4-*` keys and do not overwrite V3 saved data. Clearing browser website data can remove locally stored preferences.

## Validation
The JavaScript syntax is checked with Node.js. A full cross-browser visual and interaction test is still required before treating this build as production-certified.


## V4.1 workspace redesign
- Reworked the visual system into a calmer blue-violet neon interface with more readable typography and spacing.
- Replaced the crowded ten-item navigation with six primary destinations and a compact More tools drawer.
- Added a dedicated vocal-chain library: lead, doubles, harmonies, backing vocals, ad-libs, whisper/texture, rap lead and vocal bus.
- Expanded genre playbooks with common tempo tendencies, instruments/sounds, rhythmic character, vocal approach and mix priorities. Tempo ranges are guidance, not hard boundaries.
- Preserved the existing chains, sound recipes, builder, plugin catalogue, routing, troubleshooting, encyclopedia and learning paths.
- Vocal chain stages can be loaded into the existing chain builder.

This remains a static PWA. Existing locally saved notes, favorites and custom chains are retained where their original storage keys are unchanged.


## V4.2 DAW-aware chain guidance
- Restored and made explicit the expandable processing-stage interaction. Each stage header opens its starting settings, rationale, plugin alternatives, engineer's note and DAW-specific application guidance.
- Added a persistent DAW selector for FL Studio, Ableton Live, Logic Pro, REAPER, Pro Tools, Studio One and Generic / Other. The choice is saved locally on the device.
- Added step-by-step vocal reverb/delay send workflows for each supported DAW, including return/aux creation, 100% wet setup, source send controls and automation of effect throws.
- Added a routing quick guide explaining inserts versus sends/returns and common checks to avoid doubled dry signals.
- Updated the service-worker cache version so deployed devices can fetch the new release.

DAW menu names can vary slightly between versions and custom layouts. The routing concepts remain consistent; consult the DAW's current manual if a control has moved.


## V4.3 update
- Vocal roles are integrated into the main Chains family selector. Every vocal stage uses the same expandable stage cards as instrument chains, including settings, rationale, plugin suggestions and DAW-aware steps.
- Genre playbook now includes a subgenre selector with a more specific BPM tendency, instrument palette, rhythmic feel, vocal approach and mixing priorities. Tempo values are tendencies, not hard rules.
- Unified blue-violet neon identity and refreshed vector MixLab mark; PWA manifest and service-worker cache updated.


## V4.3 / Unified Chains + Genre Substyles

### Chains
- Vocal roles are now part of the main Chains family selector under **Vocals**. The separate Vocal Library destination has been removed.
- Lead, doubles, harmony, backing, ad-lib, whisper/texture, rap lead and vocal bus chains all use the same expandable processing-stage cards as instrument chains.
- Each stage includes a purpose, starting approach, why it belongs there, plugin/tool options, DAW-aware setup guidance and an engineer's note.

### Genre playbook
- Added a second selector for subgenre/style.
- Specific profiles include common tempo tendencies, instrumentation, rhythmic feel, vocal approach and mixing priorities.
- Tempo ranges are presented as tendencies; free-time styles explicitly say when there is no fixed BPM.

### Visual system
- Unified the interface around a deep navy background with restrained electric-blue and violet accents.
- Replaced the text-only wordmark with a custom neon MixLab monogram and refreshed app icons.
- Updated PWA metadata and service-worker cache to ensure the new release is picked up.

### Validation
- Inline JavaScript syntax check passed.
- Genre-profile coverage checked against all genre keys in the database.
- Vocal integration test passed: 8 vocal roles and 43 expandable processing stages, each using the six-field stage structure.
- ZIP integrity check passed. Full interactive browser testing could not be completed in the build environment.


## V4.5 update
- Removed the redundant version/status chip strip beneath the DAW selector.
- Made chain detail routing contextual: drum chains now show a drum-bus and parallel drum-return guide; vocal chains retain vocal reverb/delay routing; other sources receive generic FX-send guidance.
- Clarified the difference between a group bus, an FX send/return and a sidechain input.
- Plugin alternatives are now ranked using both processing-stage purpose and source family, so drum, vocal, bass, guitar and keys recommendations are better contextualized.
- Added restrained ambient background motion and short view/category transitions, with reduced-motion accessibility support.
- Updated the PWA cache key to prevent stale V4.3 assets from persisting.


## V4.5 / Producer Workshop
- Moved the DAW picker into a compact top-bar dropdown.
- Added rotating-by-section micro-taglines so each workspace has its own voice.
- Expanded the knowledge library with music theory, synthesis, sampling, phase, arrangement and deeper compressor behavior articles.
- Added more plugin choices across dynamic EQ, compressors, synths, tape, clipping, reverb and utility collections.
- Added a named-chain review tool. It checks the chain name, source role and listed stages, then offers constructive structural suggestions. It cannot listen to audio and does not claim to judge sound quality.

## V4.7 / Workspace UI overhaul
- Removed the oversized global “Mix with intention” hero entirely. Each destination now has its own title hierarchy and a single section-specific tagline; the main identity no longer repeats on every screen.
- Rebuilt the top bar around the MixLab mark and compact DAW dropdown, with a cleaner horizontal primary navigation.
- Replaced the cramped nine-destination bottom bar with five focused shortcuts and a More drawer for secondary workspaces.
- Reworked responsive spacing, typography, search/filter rows, category cards, stage cards, article grids, plugin cards, routing cards and builder controls.
- Grouped chain name and source/role into a dedicated builder setup panel so the chain's identity is clear before adding processors.
- Preserved the existing content, local storage keys, chain grader, DAW routing logic, learning library and PWA behavior. Updated the service-worker cache key to force the new layout to refresh.

### V4.7 validation
- Inline JavaScript and service-worker syntax checks passed with Node.js.
- HTML structure checks confirmed the global hero is removed, all ten workspace sections remain, the builder setup panel is present and the bottom navigation has five primary shortcuts plus More.
- Full visual/browser interaction testing was not completed in this environment.


## V4.7 / Recommendation and stability audit
- Fixed workspace header injection: all previously injected headings/taglines are removed before rendering a single fresh one. Repeated navigation can no longer stack duplicate taglines.
- Replaced the Chains tagline with “Shape the signal. Serve the song.”
- Rebuilt plugin-alternative classification to prioritize the named processing stage and avoid broad keyword collisions (for example, “level” in a gain-cleanup explanation no longer triggers compressor recommendations).
- Cleanup/input trim stages no longer receive compressor alternatives. Their matching tool roles are gain, corrective EQ, filtering, gating or repair as appropriate.
- Removed generic fallback recommendations that could populate unrelated plugin categories. Unknown stages now show no alternatives rather than confidently recommending the wrong processor.
- Plugin alternatives are now restricted to compatible processing categories before source-aware ranking is applied.
- Updated the service-worker cache key so existing installs fetch the corrected interface and recommendation logic.

### V4.7 validation
JavaScript syntax, recommendation-role assertions and ZIP integrity were checked. A full interactive browser test was not completed.


## V4.8 Lyrics Studio
- Added a dedicated Lyrics Studio workspace under More.
- Includes a mobile-friendly lyric notepad, song title, local draft saving, copy and clear actions.
- Live rhyme lookup supports exact, near and multisyllabic result tabs through Datamuse when online, with a small offline fallback dictionary.
- Word definitions, pronunciation and example usage are available through dictionaryapi.dev when online.
- Highlights rhyme families found at line endings in coordinated colors. Single-letter words (including "a" and "I") are deliberately excluded.
- Rhyme highlighting and word selection are local; online services are used only for rhyme suggestions and definitions.


## V4.8.1 — Lyrics Studio navigation fix
- Added a dedicated **Lyrics** destination to the sticky top navigation.
- Added a persistent **Lyrics** shortcut to the mobile bottom navigation.
- Kept Lyrics Studio in the More tools drawer as a fallback entry point.
- Updated the PWA service-worker cache key so installed copies can fetch the navigation fix.
- The Lyrics Studio view, editor, rhyme lookup and saved-draft logic are unchanged.

### Validation
- Inline JavaScript syntax check passed.
- Static navigation checks confirm both direct navigation buttons target `lyrics` and the view exists.
- ZIP integrity check passed. Full browser/device interaction testing remains outstanding.

## V4.9 / Rhyme families + cloud accounts
- Rhyme highlighting now analyzes every word in the lyric notepad, not only line-ending words. Exact-rhyme words across different bars are grouped into shared colors. A group must contain at least two distinct words, so a repeated word does not rhyme with itself; single-letter words remain excluded.
- Added optional Google and Apple OAuth through a user-configured Supabase project, with per-user cloud sync for MixLab local data. Guest/local mode remains available.
- See `README-V4.9.md` and `SUPABASE-SETUP.sql` for the required account setup, security policies, provider configuration and sync limitations.


## V5.0 / Rhyme discovery + account UX refinement
- Rhyme suggestions are requested directly from the selected word through independent pronunciation-oriented queries: exact rhyme (`rel_rhy`), near rhyme (`rel_nry`), and sound-alike (`sl`). Suggestions do not require another word in the lyric to establish a match.
- Near-rhyme results combine near-rhyme and sound-alike candidates, remove exact duplicates, and prioritize closer syllable-count matches. Multisyllabic suggestions are separated from single-syllable exact matches.
- Failed online lookups are no longer cached as permanent results, so a temporary offline state can recover on a later lookup. Offline fallback remains limited to the small bundled rhyme list.
- Rhyme-family highlighting continues to group distinct words that appear in the lyrics, while excluding one-letter words and repeated instances of the same word as a family by themselves.
- Account screen now defaults to Guest Mode, explains that online accounts are not enabled until the site administrator configures the cloud service, disables provider buttons until configured, and only shows Sign Out when a user is actually authenticated.
- Supabase project fields are moved into a collapsed Site administrator setup area rather than presented as a normal sign-in requirement.

## Cloud account deployment limitation
This ZIP cannot create or own the site's cloud project or OAuth credentials. The site operator must configure Supabase and Google/Apple providers before sign-in can be offered. For end users, no Supabase URL or key should be needed. The included `SUPABASE-SETUP.sql` remains the database policy setup for the site operator.

## Validation
Inline JavaScript syntax, service-worker syntax, ZIP integrity, and targeted rhyme/account regression checks should pass. Real rhyme quality still depends on Datamuse availability and pronunciation data; OAuth requires the deployed site's provider credentials and HTTPS redirect configuration.


## V5.1 additions
- Rhyme lookup now queries common inflectional forms (plural, possessive, -ed and -ing) so suffix changes are less likely to break rhyme-family matching.
- Added a Sample Key Transposer under More. Select sample and target keys to see upward/downward semitone and cent shifts.
- The transposer explicitly distinguishes tonic transposition from changing major/minor mode; a pitch shift alone does not convert a major sample into a minor arrangement.


## V5.2 additions
- Sample Tempo Matcher calculates the time-stretch percentage from source BPM to target BPM, with a clear distinction between pitch-preserving time stretch and varispeed.
- Dynamic Song Arrangement Builder includes editable Pop, Hip-hop, EDM and Rock section templates, adjustable bars per section, energy-level graphing, transition suggestions, and local save/load.
- Arrangement maps are creative starting points; users can edit section energy and save a map in the browser.


### Release V5.2
Dynamic Song Arrangement Builder and Section Maps, plus Sample Tempo Matcher. Arrangement templates cover Pop, Hip-hop, EDM and Rock with editable energy curves, transition guidance, and local save/load. Tempo matching reports duration percentage separately from playback-speed ratio.


## V5.3 additions
- Lyrics Studio can send explicit section headings (for example [Verse 1], [Chorus], [Bridge]) into the Arrangement Builder as an editable section map.
- Session Export & Delivery workspace includes a DAW-aware preparation checklist, persistent local check states, and a downloadable text report.
- Song metadata and split sheet fields store title, artist, ISRC, ISWC, PRO/publishing notes, collaborator roles, writer shares and PRO/ IPI identifiers locally, with JSON export.
- Split totals are calculated and flagged when they do not equal 100%. This is an organizational aid, not legal verification or rights registration.


## V5.3 additions
- Lyrics Studio can send explicit section headings (for example [Verse 1], [Chorus], [Bridge]) into the Arrangement Builder as an editable section map.
- Session Export & Delivery workspace includes a DAW-aware preparation checklist, persistent local check states, and a downloadable text report.
- Song metadata and split sheet fields store title, artist, ISRC, ISWC, PRO/publishing notes, collaborator roles, writer shares and PRO/ IPI identifiers locally, with JSON export.
- Split totals are calculated and flagged when they do not equal 100%. This is an organizational aid, not legal verification or rights registration.


## V5.4 — Neon identity and Music Release Planner
- Replaced the header mark, favicon, Apple touch icon and PWA install icons with the standalone flask + waveform artwork. The icon uses a dark navy square background without a rounded app-tile border.
- Updated the interface accent palette to cyan, electric blue and magenta while retaining the dark producer-workspace layout.
- Added a Music Release Planner for singles, EPs and albums: campaign setup, locally saved progress checklist, pre-release/release-day/post-release roadmap, content prompts, distributor comparisons and a text export.
- Distributor pricing is a US pricing snapshot checked November 29, 2026. Verify current checkout terms, commissions, renewal rules and add-ons before purchasing.
- Release planner progress and campaign details are stored locally in this browser/device. They are not cloud-synced.
- Service worker cache bumped to `mixlab-v5-4-release-planner`.


## V5.4.1 branding correction
- Replaced the in-app header logo and PWA icon artwork with the standalone transparent flask-and-waveform mark.
- Unified the interface accent palette around electric cyan, vivid blue, violet and magenta.
- Reduced raster icon assets to only `icon-192.png` and `icon-512.png`.
- Updated HTML, web manifest and service-worker references; bumped the service-worker cache key to force the corrected assets to refresh.


## V5.4.2 Rhyme Engine Overhaul
- Replaced transitive rhyme-family unioning with pairwise family grouping to prevent unrelated words from inheriting the same family color through a bridge word.
- Excluded common function words (including “to”) from lyric rhyme highlighting to reduce noise.
- Added distinct colors for up to eight exact rhyme families and retained a separate near-rhyme treatment.
- Updated the service-worker cache key so deployed clients fetch the revised lyric highlighter.


## V5.4.3 Rhyme Highlight Refinement
- Replaced the fixed eight-color rhyme palette with dynamically generated HSL colors for each detected family.
- Exact and near-rhyme relationships now contribute to the same visual family color; the Rhyme Finder suggestion tabs remain separate.
- Uses complete-link family grouping so every pair in a highlighted family must have a direct rhyme relationship, reducing bridge-word false positives.
- Common function/filler words are excluded before lookup and family construction.
- Rhyme analysis checks up to 100 distinct eligible lyric words per pass.


## V5.4.4 Phonetic Rhyme Highlighting
- Lyric Notepad highlighting now uses a bundled CMU pronunciation index rather than broad Datamuse near-rhyme/sound-alike suggestions.
- Exact and near rhymes share a family color in the notepad; the Rhyme Finder tabs remain separate.
- Common function words are excluded from highlighting.
- Distinct rhyme families receive dynamically generated hues.
- Service worker cache version updated and pronunciation index precached.


## V5.5.0 — Rhyme Engine Rebuild
- Rebuilt rhyme detection around the final primary-stressed vowel and following phonemes using full CMUdict pronunciations, including stress and alternate pronunciations.
- Fixed the core V5.4.4 bug: the old implementation treated the first phoneme of a full word pronunciation as the rhyme vowel.
- Perfect rhymes require matching phonetic rhyme tails; near rhymes share the stressed vowel and a close coda match. A final /S/ or /Z/ inflection can weaken an otherwise matching pair to a near rhyme.
- Lyrics Studio combines exact and near rhymes into one dynamically colored family; the Rhyme Finder keeps Exact, Near and Multi-syllable tabs separate.
- Rhyme Finder results are generated from the local pronunciation dictionary and grouped by syllable count.
- Function words including “to” remain excluded from lyric highlighting. Pairwise family grouping prevents bridge-word chaining.
- The pronunciation dictionary loads when Lyrics Studio opens and is cached after download; it is not part of the service-worker install precache.
- Added `RHYME-ENGINE-README.md` and the CMUdict redistribution license.


## V5.6.0 / Rhyme Engine 2.0
- Moved pronunciation loading and rhyme analysis into a dedicated Web Worker. The 11 MB CMUdict index loads only when Lyrics Studio opens, and typing updates are debounced.
- Rebuilt rhyme comparisons around alternate ARPAbet pronunciations and the final stressed vowel through the end of each word or phrase. Perfect rhymes require an identical phonetic tail; near matches use weighted vowel, consonant, coda and stress similarity with a 0–100 score.
- Added separate exact, near, multisyllabic and phrase views. Phrase comparisons can span word boundaries, and phrase suggestions are drawn from matching two-to-four-word spans in the current lyric.
- Rebuilt family detection from direct pair relationships, excluded common filler words and assigned deterministic HSL colors by family signature. Weak sound associations remain available as scores but do not appear as rhyme suggestions or highlighted families.
- Added an opt-in, one-word dictionaryapi.dev IPA lookup when a word is missing from CMUdict. The app uses it only when the transcription has explicit stress and every symbol maps safely to ARPAbet; unsupported IPA is shown without inventing a pronunciation. Online pronunciations are session-only.
- Added collapsible rhyme insights for family counts, exact/near links, multisyllabic families, repeated words, unmatched pronunciations and section density.
- Added local Song Projects with create, rename, duplicate and delete actions. The first project copies the latest saved lyric without removing the original draft; project lyrics autosave locally. The forward-compatible project schema has slots for arrangement, BPM/key, metadata, collaborators/splits, custom-chain IDs, delivery and release data. Those linked workspaces still use their existing storage keys today.
- Added an automated Node test suite at `tests/rhyme-engine.test.cjs`. Run it with `node --test tests/rhyme-engine.test.cjs`.
- Updated the manifest, footer and service-worker cache version to V5.6.0. The worker now returns an explicit offline error for uncached data instead of serving the app shell as JSON.

## V5.6.0 validation
The automated rhyme suite covers the requested regression pairs, alternate pronunciations, heteronyms, silent letters, phrase boundaries, stress, punctuation, filler exclusion, missing pronunciations, 30+ independent rhyme families and a 1,500+ token lyric. JavaScript syntax and browser interaction results are summarized in `AUDIT.md` after final QA.
