# MixLab Rhyme Engine 2.0

## Pronunciations

`rhyme-engine-dictionary-v2.json` contains CMUdict-compatible ARPAbet entries with alternate pronunciations and stress digits. `rhyme-engine.js` is a browser/Node-compatible engine. `rhyme-worker.js` fetches and parses the dictionary when Lyrics Studio opens, then handles rhyme queries and lyric analysis off the UI thread. A successful same-origin fetch is cached at runtime by the service worker for later offline use; the large dictionary is not part of first-install precache.

The engine uses the final stressed vowel (primary or secondary) as the rhyme anchor, retaining all phonemes through the end. It normalizes case and surrounding punctuation, counts vowel nuclei for syllables, reports stress patterns, and considers every pronunciation pair.

Words absent from the bundled index are reported as unknown. A user can explicitly ask dictionaryapi.dev for one word's IPA. The engine converts only transcriptions that include explicit stress and use supported IPA symbols. It refuses unsupported or unmarked transcriptions instead of guessing. An online pronunciation is temporary for that page session; dictionaryapi.dev is not needed for normal local matches.

## Classification and ranking

- **Exact:** phoneme tails from the final stressed vowel are identical.
- **Strong near / moderate near:** a weighted phoneme edit score considers vowel features, consonant place/manner/voicing, ending overlap and stress alignment. Weak associations remain a separate result class and are excluded from the default Finder and lyric families.
- **Score:** every comparison has a 0–100 phonetic score. Pronunciation confidence adjusts ranking, not whether identical phoneme tails are linguistically exact.
- **Multisyllabic:** a result must share at least two aligned vowel nuclei in its stressed ending.
- **Phrases:** the same pronunciation-sequence matcher handles phrases without preserving word boundaries. The Finder compares typed phrases directly and searches two-to-four-word spans from the current lyric.

Candidate searches use exact-tail and final-coda indexes. Pairwise comparisons are cached. Lyric families require direct exact or strong/moderate-near links between every member; a bridge relationship cannot pull an unrelated word into a color group. Common grammatical filler words (including “to”) are excluded from ordinary highlighting. Family colors are deterministic from their member signature and have no fixed palette limit.

## Regression expectations

| Pair | Expected result |
|---|---|
| organic / heart | No meaningful rhyme |
| tragic / dramatic | Near rhyme |
| dramatic / problematic | Exact rhyme |
| heart / start | Exact rhyme |
| cat / hat | Exact rhyme |
| tough / rough | Exact rhyme |
| bear / stair | Exact rhyme |
| bridge / grudge | Near rhyme |
| mathematics / problematic | Near rhyme from CMUdict tails |
| to | Excluded from ordinary filler-word highlighting |

These labels reflect the bundled American English pronunciations. Dialect, delivery, and musical context can change how useful a slant rhyme feels in a lyric.

## Tests and data license

Run `node --test tests/rhyme-engine.test.cjs` from the project root. The suite checks phonetic relationships, multiple pronunciations, stress, phrase boundaries, punctuation, missing words, filler exclusion, family grouping, colors and long lyrics. The dictionary-derived data is redistributed under the terms in `CMUDICT-LICENSE.txt`.
