# MixLab V4 — Implementation Specification

## Product definition
MixLab V4 is an encyclopedia-first, mobile-first audio engineering reference. It serves beginner, intermediate and advanced users through a searchable knowledge library, a plugin directory, instrument and genre references, practical mixing guidance, and structured learning paths.

## Locked product decisions
- Technical depth: all levels, from accessible first-principles explanations through advanced DSP, acoustics, dynamics and circuit behavior.
- Plugin coverage: broad and expandable, including free, open-source, paid, stock DAW and specialist tools.
- Education: standalone reference articles plus sequenced learning paths and exercises.
- Platform: static web app / PWA, responsive for iPhone and desktop, installable from Safari when hosted over HTTPS.
- Storage: local browser storage for favorites, notes, saved chains and learning progress. No server or account required for the current architecture.

## V4.0 delivered foundation
- Preserves V3.2's legacy data and features: instrument chains, sound-target recipes, genre playbook, plugin arsenal, stage-matched third-party recommendations, custom chain builder, routing studio, troubleshooting, favorites and session notes.
- Adds 28 initial encyclopedia articles with stable IDs, category, difficulty, summary, plain-language explanation, technical explanation, practical use, limitations and related-topic links.
- Adds three learning paths with ordered lesson IDs.
- Adds article search, category and difficulty filters, related-topic navigation, local article favorites and copyable study notes.
- Adds two local learning simulations: static compressor transfer relationship and a frequency-band explorer.
- Adds a two-plugin comparison view using existing plugin metadata.
- Updates PWA identity and service-worker cache key to `mixlab-v4-0-studio`.

## Content schema
Each knowledge article uses:
- `id`: permanent slug; do not change after release.
- `title`: display title.
- `category`: primary library category.
- `level`: Beginner, Intermediate or Advanced.
- `summary`: short search-card description.
- `plain`: accessible explanation.
- `technical`: deeper engineering explanation.
- `use`: practical application.
- `avoid`: limitations and common errors.
- `related`: array of article IDs.

Future content types should use the same stable-ID principle: plugin profiles, instrument guides, genre guides, troubleshooting entries, glossary terms, lessons and exercises should be separate records with explicit cross-references.

## Plugin profile schema target
- Stable plugin ID and official product name
- Developer / manufacturer
- Primary and secondary categories
- Effect or instrument type; supported formats and platforms when verified
- Free / paid / free-tier / bundled license classification, with verification date
- Purpose, signal-flow role, typical use cases and limitations
- Character description clearly labeled as subjective where appropriate
- Starting workflow / settings, not universal presets
- Comparable alternatives and differences
- Official developer URL and source notes
- Last-verified date for price, compatibility and product availability

## Editorial and evidence standards
- Explain the underlying job before recommending a processor.
- Separate established technical facts from subjective descriptions and genre conventions.
- Treat all settings as starting points, never universal rules.
- Do not infer plugin pricing, format support or compatibility. Verify against official developer documentation and show when a field was last checked.
- Do not claim exhaustive coverage of any third-party catalogue unless the full inventory has actually been verified.
- Do not link to cracked installers or provide license circumvention guidance.
- Interactive models must disclose their simplifications and must not imply they are processing real audio unless actual audio processing is implemented.

## Information architecture
1. Audio fundamentals
2. Processing encyclopedia
3. Instrument encyclopedia
4. Plugin directory and comparison
5. Genre mixing encyclopedia
6. Mixing and mastering techniques
7. Troubleshooting encyclopedia
8. Production glossary
9. Learning paths and interactive lab
10. Legacy studio reference: chains, sound recipes, routing and builder

## Technical architecture
- Static HTML/CSS/JavaScript for broad hosting compatibility.
- Structured content records with stable IDs and normalized relationships.
- Search/filter UI independent of content records.
- Progressive enhancement: core reference content remains usable without a backend.
- Local storage keys for new V4 features are namespaced (`mixlab-v4-*`) to avoid overwriting V3 user data.
- Service-worker cache version must increment for every release.
- Keep all core content bundled or cached locally for offline use; external links are references, not required runtime dependencies.

## Release roadmap
### V4.0 — Foundation (current build)
Encyclopedia shell, 28 articles, learning paths, simulations, plugin comparison, V3 feature preservation.

### V4.1 — Core library expansion
Expand fundamentals, processing and instrument coverage; add glossary; build reusable article templates and content validation checks.

### V4.2 — Plugin intelligence
Expand the current 65-profile inherited catalogue; normalize developers, categories, formats, license state, alternatives and sources; add richer comparisons and stale-data flags.

### V4.3 — Genre, mastering and troubleshooting
Add deep genre profiles, mastering/delivery references, symptom-led troubleshooting and more instrument-specific guides.

### V4.4 — Learning and interactive labs
Add exercises, progress persistence, frequency/phase visualizations, dynamics demonstrations and signal-flow exploration.

## Validation checklist for each release
- `node --check` on the complete inline JavaScript.
- Verify all navigation targets map to an existing view.
- Verify all article IDs and learning-path lesson IDs resolve.
- Verify plugin cards, compare selectors, chain builder, sound recipes and existing V3 views render.
- Test on a narrow iPhone viewport and a desktop viewport.
- Test offline reload after first successful HTTPS visit.
- Confirm saved V3 local-storage keys remain untouched.


## V4.3 release note
Vocal workflows are integrated into the primary Chains family selector; genre profiles use a second subgenre selector; the interface and app icons use the blue-violet neon identity.
