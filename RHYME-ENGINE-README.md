# MixLab V5.5.0 Rhyme Engine

## What changed

The previous highlighter treated the first phoneme in a full pronunciation as the rhyme vowel. This was incorrect. V5.5.0 rebuilds rhyme analysis around the final primary-stressed vowel and the phonemes that follow it.

- Uses full CMU pronunciation entries with stress markers and alternate pronunciations.
- Perfect rhymes require an identical rhyme tail from the final primary-stressed vowel.
- Near rhymes require the same stressed vowel and a close phonetic coda match, including a narrowly handled final /S/ or /Z/ inflection.
- Exact and near matches are combined into one visual rhyme family in Lyrics Studio.
- Rhyme Finder keeps Exact, Near and Multi-syllable suggestions separate and groups results by syllable count.
- Common function words such as “to” are excluded from lyric highlighting.
- Pairwise complete-link grouping prevents a word from joining a family solely through a bridge word.
- The pronunciation dictionary loads when Lyrics Studio is initialized and is cached after first use, rather than blocking the initial app shell.

## Expected regression cases

| Pair | Expected result |
|---|---|
| organic / heart | No match |
| tragic / dramatic | Near rhyme |
| tragic / mathematics | Near rhyme |
| tragic / problematic | Near rhyme |
| dramatic / problematic | Exact rhyme |
| mathematics / problematic | Near rhyme |
| heart / start | Exact rhyme |
| to / too | Phonetic match in dictionary, but “to” is excluded from highlighting |

These are phonetic classifications, not a guarantee that every pair will feel musically interchangeable in a particular flow or accent.

## Reference reading

- RhymeZone Help: https://www.rhymezone.com/help/
- CMUdict project documentation: https://github.com/cmusphinx/cmudict
- Pronouncing library rhyme-tail documentation: https://pronouncing.readthedocs.io/en/latest/

## Data and licensing

Pronunciations are derived from the Carnegie Mellon Pronouncing Dictionary (CMUdict), Copyright (C) 1993-2015 Carnegie Mellon University. The accompanying `CMUDICT-LICENSE.txt` reproduces the dictionary redistribution terms. The data is bundled locally so lyric analysis works without a live rhyme API after the dictionary has loaded.

## Reference behavior

The interface is inspired by common rhyming-dictionary workflows: separate exact and near rhyme searches, multi-syllable results, and syllable-count grouping. MixLab does not copy RhymeZone's proprietary ranking data, corpus or implementation.
