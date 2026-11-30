(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MixlabRhymeEngine = factory();
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  const VOWEL_FEATURES = {
    AA: [1, .88, 0], AE: [.88, .14, 0], AH: [.65, .5, 0], AO: [.9, .88, 1],
    AW: [.52, .62, .45], AY: [.4, .26, 0], EH: [.55, .2, 0], ER: [.48, .64, .2],
    EY: [.3, .16, 0], IH: [.22, .16, 0], IY: [.05, .1, 0], OW: [.3, .88, 1],
    OY: [.3, .58, .45], UH: [.22, .8, 1], UW: [.05, .9, 1]
  };
  const VOWEL_SIMILARITY = new Map([
    ['AH|IH', .65], ['AE|EH', .78], ['EH|IH', .68], ['IH|IY', .72], ['UH|UW', .72],
    ['AA|AH', .58], ['AH|ER', .55], ['AO|OW', .58], ['EY|IY', .66], ['AE|IH', .54]
  ]);
  const VOWELS = new Set(Object.keys(VOWEL_FEATURES));
  const CONSONANTS = {
    P: ['bilabial', 'stop', 0], B: ['bilabial', 'stop', 1], M: ['bilabial', 'nasal', 1],
    F: ['labiodental', 'fricative', 0], V: ['labiodental', 'fricative', 1],
    TH: ['dental', 'fricative', 0], DH: ['dental', 'fricative', 1],
    T: ['alveolar', 'stop', 0], D: ['alveolar', 'stop', 1], N: ['alveolar', 'nasal', 1],
    S: ['alveolar', 'fricative', 0], Z: ['alveolar', 'fricative', 1],
    SH: ['postalveolar', 'fricative', 0], ZH: ['postalveolar', 'fricative', 1],
    CH: ['postalveolar', 'affricate', 0], JH: ['postalveolar', 'affricate', 1],
    R: ['postalveolar', 'approximant', 1], Y: ['palatal', 'approximant', 1],
    K: ['velar', 'stop', 0], G: ['velar', 'stop', 1], NG: ['velar', 'nasal', 1],
    HH: ['glottal', 'fricative', 0], L: ['alveolar', 'lateral', 1], W: ['labial', 'approximant', 1]
  };

  const IPA_MAP = {
    tʃ: ['CH', false], dʒ: ['JH', false], aɪ: ['AY', true], eɪ: ['EY', true], ɔɪ: ['OY', true],
    aʊ: ['AW', true], oʊ: ['OW', true], əʊ: ['OW', true], ɪə: ['IH', true], eə: ['EH', true],
    ʊə: ['UH', true], ɑː: ['AA', true], æː: ['AE', true], ɜː: ['ER', true], ɔː: ['AO', true],
    iː: ['IY', true], uː: ['UW', true], ɝ: ['ER', true], ɚ: ['ER', true],
    p: ['P', false], b: ['B', false], t: ['T', false], d: ['D', false], k: ['K', false], g: ['G', false],
    f: ['F', false], v: ['V', false], θ: ['TH', false], ð: ['DH', false], s: ['S', false], z: ['Z', false],
    ʃ: ['SH', false], ʒ: ['ZH', false], h: ['HH', false], m: ['M', false], n: ['N', false], ŋ: ['NG', false],
    l: ['L', false], r: ['R', false], ɹ: ['R', false], j: ['Y', false], w: ['W', false],
    i: ['IY', true], ɪ: ['IH', true], e: ['EY', true], ɛ: ['EH', true], æ: ['AE', true], ɑ: ['AA', true],
    ɒ: ['AA', true], ʌ: ['AH', true], ə: ['AH', true], ɜ: ['ER', true], ɐ: ['AH', true],
    ɔ: ['AO', true], ʊ: ['UH', true], u: ['UW', true], ɨ: ['IH', true], ʉ: ['UW', true], ɯ: ['UW', true],
    ɾ: ['D', false], ʔ: ['T', false]
  };
  const IPA_TOKENS = Object.keys(IPA_MAP).sort((a, b) => b.length - a.length);

  function normalize(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/[’‘]/g, "'")
      .replace(/^[^a-z']+|[^a-z']+$/g, '').replace(/^'+|'+$/g, '');
  }

  function tokenize(value) {
    return (String(value == null ? '' : value).replace(/[’‘]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).map(normalize);
  }

  function phoneBase(phone) { return String(phone || '').replace(/[012]$/, ''); }
  function phoneStress(phone) {
    const match = String(phone || '').match(/([012])$/);
    return match ? Number(match[1]) : 0;
  }
  function isVowel(phone) { return VOWELS.has(phoneBase(phone)); }
  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }

  function ipaToArpabet(ipa) {
    const source = String(ipa || '').normalize('NFC').replace(/^[/\[\(]+|[/\]\)]+$/g, '').trim();
    if (!source) return { ok: false, reason: 'No IPA pronunciation was provided.' };
    const output = [];
    let cursor = 0, pendingStress = 0, markedStress = false, syllableHasVowel = false;
    while (cursor < source.length) {
      const char = String.fromCodePoint(source.codePointAt(cursor));
      const step = char.length;
      if (char === 'ˈ') { pendingStress = 1; markedStress = true; cursor += step; continue; }
      if (char === 'ˌ') { pendingStress = 2; markedStress = true; cursor += step; continue; }
      if (/[.·\s'’‿-]/u.test(char) || char === 'ː' || char === 'ˑ' || char === '͡' || char === '͜') {
        cursor += step; continue;
      }
      let matched = null;
      for (const token of IPA_TOKENS) {
        if (source.startsWith(token, cursor)) { matched = token; break; }
      }
      if (!matched) return { ok: false, reason: `Unsupported IPA symbol “${char}”.` };
      const [arpabet, vowel] = IPA_MAP[matched];
      if (vowel) {
        output.push(arpabet + String(pendingStress));
        pendingStress = 0;
        syllableHasVowel = true;
      } else {
        output.push(arpabet);
      }
      cursor += matched.length;
    }
    if (!output.some(isVowel)) return { ok: false, reason: 'The IPA transcription has no recognized vowel.' };
    if (!markedStress) return { ok: false, reason: 'The IPA transcription has no explicit stress mark.' };
    return { ok: true, pronunciations: [output], confidence: .78, source: 'dictionaryapi.dev IPA' };
  }

  function createRhymeEngine(dictionary) {
    const sourceWords = dictionary && dictionary.words && typeof dictionary.words === 'object' ? dictionary.words : {};
    const exactIndex = new Map();
    const codaIndex = new Map();
    const pronunciationCache = new Map();
    const phraseCache = new Map();
    const pairCache = new Map();
    const familyColorBySignature = new Map();
    const usedFamilyColors = new Set();
    const pairCacheLimit = 50000;
    const dynamicPronunciations = new Map();
    const wordSet = new Set(Object.keys(sourceWords));

    function getTail(pronunciation) {
      let anchor = -1;
      for (let i = 0; i < pronunciation.length; i++) {
        if (isVowel(pronunciation[i]) && phoneStress(pronunciation[i]) > 0) anchor = i;
      }
      if (anchor < 0) {
        for (let i = 0; i < pronunciation.length; i++) if (isVowel(pronunciation[i])) anchor = i;
      }
      if (anchor < 0) return null;
      const raw = pronunciation.slice(anchor).map(String);
      const phones = raw.map(phoneBase);
      const vowels = raw.filter(isVowel);
      const anchorStress = phoneStress(raw[0]);
      return {
        raw, phones, vowel: phones[0], coda: phones.slice(1),
        syllables: vowels.length, stress: vowels.map(phoneStress),
        confidence: anchorStress ? 1 : .55
      };
    }

    function addToIndex(word, pronunciation) {
      const tail = getTail(pronunciation);
      if (!tail) return;
      addIndex(exactIndex, tail.phones.join(' '), word);
      for (let size = 1; size <= Math.min(3, tail.coda.length); size++) {
        const ending = tail.coda.slice(-size).join(' ');
        addIndex(codaIndex, `${size}|${ending}`, word);
      }
    }

    function addIndex(index, key, word) {
      if (!index.has(key)) index.set(key, new Set());
      index.get(key).add(word);
    }

    for (const [word, pronunciations] of Object.entries(sourceWords)) {
      if (!Array.isArray(pronunciations)) continue;
      for (const pronunciation of pronunciations) {
        if (Array.isArray(pronunciation)) addToIndex(word, pronunciation);
      }
    }

    function getWordInfo(value) {
      const word = normalize(value);
      if (!word) return { word, pronunciations: [], source: 'missing', confidence: 0, syllables: 0, stressPatterns: [] };
      if (pronunciationCache.has(word)) return pronunciationCache.get(word);
      const dynamic = dynamicPronunciations.get(word);
      const pronunciations = dynamic ? dynamic.pronunciations : (sourceWords[word] || []);
      const info = {
        word,
        pronunciations: Array.isArray(pronunciations) ? pronunciations.filter(Array.isArray) : [],
        source: dynamic ? dynamic.source : (pronunciations.length ? 'CMUdict' : 'missing'),
        confidence: dynamic ? dynamic.confidence : (pronunciations.length ? 1 : 0),
        syllables: 0,
        stressPatterns: []
      };
      if (info.pronunciations.length) {
        info.syllables = Math.max(...info.pronunciations.map(p => p.filter(isVowel).length));
        info.stressPatterns = [...new Set(info.pronunciations.map(p => p.filter(isVowel).map(phoneStress).join('')))].sort();
      }
      pronunciationCache.set(word, info);
      return info;
    }

    function pronunciationSequences(value) {
      const text = String(value == null ? '' : value).trim();
      const tokens = tokenize(text);
      if (!tokens.length || tokens.join(' ') !== text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z']+/g, ' ').trim().replace(/\s+/g, ' ')) return [];
      if (phraseCache.has(tokens.join(' '))) return phraseCache.get(tokens.join(' '));
      const options = tokens.map(token => getWordInfo(token).pronunciations);
      if (options.some(list => !list.length)) { phraseCache.set(tokens.join(' '), []); return []; }
      let combinations = [[]];
      for (const pronunciations of options) {
        const next = [];
        for (const prefix of combinations) {
          for (const pronunciation of pronunciations) {
            next.push(prefix.concat(pronunciation));
            if (next.length >= 64) break;
          }
          if (next.length >= 64) break;
        }
        combinations = next;
      }
      const result = combinations.map(phones => ({
        phones,
        confidence: Math.min(...tokens.map(token => getWordInfo(token).confidence)),
        source: tokens.map(token => getWordInfo(token).source).every(s => s === 'CMUdict') ? 'CMUdict' : 'pronunciation lookup'
      }));
      phraseCache.set(tokens.join(' '), result);
      if (phraseCache.size > 5000) phraseCache.delete(phraseCache.keys().next().value);
      return result;
    }

    function featureDistance(a, b) {
      if (a === b) return 0;
      const av = VOWEL_FEATURES[a], bv = VOWEL_FEATURES[b];
      if (av && bv) {
        const override = VOWEL_SIMILARITY.get([a, b].sort().join('|'));
        if (override != null) return 1 - override;
        const distance = Math.sqrt((av[0] - bv[0]) ** 2 + (av[1] - bv[1]) ** 2 + (av[2] - bv[2]) ** 2) / Math.sqrt(3);
        return clamp(.3 + distance * 1.4, .3, 1.1);
      }
      const ac = CONSONANTS[a], bc = CONSONANTS[b];
      if (ac && bc) {
        if (ac[0] === bc[0] && ac[1] === bc[1]) return ac[2] === bc[2] ? .12 : .3;
        if (ac[0] === bc[0] || ac[1] === bc[1]) return .62;
        return .98;
      }
      return .85;
    }

    function phoneWeight(phone) { return isVowel(phone) ? 1.15 : .9; }
    function weightedDistance(left, right) {
      const a = left.map(phoneBase), b = right.map(phoneBase);
      let previous = new Array(b.length + 1).fill(0);
      for (let j = 1; j <= b.length; j++) previous[j] = previous[j - 1] + phoneWeight(b[j - 1]);
      for (let i = 1; i <= a.length; i++) {
        const current = new Array(b.length + 1);
        current[0] = previous[0] + phoneWeight(a[i - 1]);
        for (let j = 1; j <= b.length; j++) {
          const leftWeight = phoneWeight(a[i - 1]), rightWeight = phoneWeight(b[j - 1]);
          const substitution = featureDistance(a[i - 1], b[j - 1]) * Math.max(leftWeight, rightWeight);
          current[j] = Math.min(
            previous[j] + leftWeight,
            current[j - 1] + rightWeight,
            previous[j - 1] + substitution
          );
        }
        previous = current;
      }
      return previous[b.length];
    }

    function editSimilarity(left, right) {
      if (!left.length && !right.length) return 1;
      const total = Math.max(left.reduce((sum, p) => sum + phoneWeight(p), 0), right.reduce((sum, p) => sum + phoneWeight(p), 0));
      return total ? clamp(1 - weightedDistance(left, right) / total, 0, 1) : 0;
    }

    function suffixCoverage(left, right) {
      const a = left.map(phoneBase), b = right.map(phoneBase);
      let weight = 0;
      while (weight < a.length && weight < b.length && a[a.length - weight - 1] === b[b.length - weight - 1]) weight++;
      const divisor = Math.max(1, Math.min(a.length, b.length));
      return { count: weight, ratio: weight / divisor };
    }

    function stressSimilarity(a, b) {
      if (!a.length && !b.length) return 1;
      const max = Math.max(a.length, b.length);
      let penalty = Math.abs(a.length - b.length) * .5;
      for (let i = 0; i < Math.min(a.length, b.length); i++) {
        if (a[i] !== b[i]) penalty += (a[i] === 0 || b[i] === 0) ? .35 : .2;
      }
      return clamp(1 - penalty / max, 0, 1);
    }

    function matchedVowelCount(a, b) {
      const av = a.filter(isVowel).map(phoneBase), bv = b.filter(isVowel).map(phoneBase);
      const grid = Array.from({ length: av.length + 1 }, () => new Array(bv.length + 1).fill(0));
      for (let i = 1; i <= av.length; i++) for (let j = 1; j <= bv.length; j++) {
        grid[i][j] = featureDistance(av[i - 1], bv[j - 1]) <= .58
          ? grid[i - 1][j - 1] + 1
          : Math.max(grid[i - 1][j], grid[i][j - 1]);
      }
      return grid[av.length][bv.length];
    }

    function compareTails(a, b, confidence) {
      if (a.phones.join(' ') === b.phones.join(' ')) {
        return { classification: 'exact', kind: 'exact', score: 100, rankingScore: Math.round(100 * confidence), matchedSyllables: Math.min(a.syllables, b.syllables), pronunciationConfidence: confidence, source: confidence === 1 ? 'CMUdict' : 'pronunciation lookup' };
      }
      const vowelSimilarity = 1 - featureDistance(a.vowel, b.vowel);
      const codaSimilarity = a.coda.length && b.coda.length ? editSimilarity(a.coda, b.coda) : 0;
      const phoneticSimilarity = editSimilarity(a.phones, b.phones);
      const stress = stressSimilarity(a.stress, b.stress);
      const suffix = suffixCoverage(a.phones, b.phones);
      const matchedSyllables = matchedVowelCount(a.phones, b.phones);
      const syllableAlignment = Math.max(a.syllables, b.syllables) ? matchedSyllables / Math.max(a.syllables, b.syllables) : 0;
      const score = Math.round(clamp((.45 * phoneticSimilarity + .22 * codaSimilarity + .13 * vowelSimilarity + .10 * stress + .10 * syllableAlignment) * 100, 0, 99));
      const sharesEnding = suffix.count > 0 || codaSimilarity >= .66;
      let classification = 'none';
      if (sharesEnding && codaSimilarity >= .5 && score >= 86) classification = 'strong-near';
      else if (sharesEnding && codaSimilarity >= .45 && score >= 79) classification = 'moderate-near';
      else if (score >= 48) classification = 'weak-association';
      return {
        classification,
        kind: classification === 'strong-near' || classification === 'moderate-near' ? 'near' : classification === 'weak-association' ? 'weak' : 'none',
        score,
        rankingScore: Math.round(score * confidence),
        matchedSyllables,
        pronunciationConfidence: confidence,
        source: confidence === 1 ? 'CMUdict' : 'pronunciation lookup',
        detail: { phoneticSimilarity, codaSimilarity, vowelSimilarity, stressAlignment: stress, syllableAlignment, sharedEndingRatio: suffix.ratio }
      };
    }

    function compare(left, right) {
      const aText = tokenize(left).join(' '), bText = tokenize(right).join(' ');
      if (!aText || !bText) return { classification: 'none', kind: 'none', score: 0, rankingScore: 0, matchedSyllables: 0, pronunciationConfidence: 0, source: 'none' };
      const key = aText < bText ? `${aText}\u0000${bText}` : `${bText}\u0000${aText}`;
      if (pairCache.has(key)) return pairCache.get(key);
      const a = pronunciationSequences(aText), b = pronunciationSequences(bText);
      if (!a.length || !b.length) {
        const missing = { classification: 'unavailable', kind: 'none', score: 0, rankingScore: 0, matchedSyllables: 0, pronunciationConfidence: 0, source: 'pronunciation unavailable' };
        rememberPair(key, missing); return missing;
      }
      let best = null;
      for (const pa of a) for (const pb of b) {
        const ta = getTail(pa.phones), tb = getTail(pb.phones);
        if (!ta || !tb) continue;
        const result = compareTails(ta, tb, Math.min(pa.confidence, pb.confidence, ta.confidence, tb.confidence));
        const rank = ({ exact: 5, 'strong-near': 4, 'moderate-near': 3, 'weak-association': 2, none: 1 })[result.classification] || 0;
        const bestRank = best ? (({ exact: 5, 'strong-near': 4, 'moderate-near': 3, 'weak-association': 2, none: 1 })[best.classification] || 0) : -1;
        if (!best || rank > bestRank || (rank === bestRank && result.rankingScore > best.rankingScore)) best = result;
      }
      best = best || { classification: 'none', kind: 'none', score: 0, rankingScore: 0, matchedSyllables: 0, pronunciationConfidence: 0, source: 'pronunciation unavailable' };
      rememberPair(key, best);
      return best;
    }

    function rememberPair(key, value) {
      pairCache.set(key, value);
      if (pairCache.size > pairCacheLimit) pairCache.delete(pairCache.keys().next().value);
    }

    function candidateWords(value) {
      const result = new Set();
      for (const sequence of pronunciationSequences(value)) {
        const tail = getTail(sequence.phones);
        if (!tail) continue;
        const variants = [{ ...tail, phones: tail.phones, coda: tail.coda }];
        const lastCoda = tail.coda[tail.coda.length - 1];
        if (['S', 'Z'].includes(lastCoda)) variants.push({ ...tail, phones: tail.phones.slice(0, -1), coda: tail.coda.slice(0, -1) });
        for (const variant of variants) {
          for (const word of exactIndex.get(variant.phones.join(' ')) || []) result.add(word);
          const minSize = variant.coda.length >= 2 ? 2 : 1;
          for (let size = minSize; size <= Math.min(3, variant.coda.length); size++) {
            const ending = variant.coda.slice(-size).join(' ');
            for (const word of codaIndex.get(`${size}|${ending}`) || []) result.add(word);
          }
          if (variant.coda.length === 1) {
            const last = variant.coda[0];
            for (const other of Object.keys(CONSONANTS)) if (featureDistance(last, other) <= .65) {
              for (const word of codaIndex.get(`1|${other}`) || []) result.add(word);
            }
          } else if (variant.coda.length >= 2) {
            const prefix = variant.coda[variant.coda.length - 2], last = variant.coda[variant.coda.length - 1];
            for (const other of Object.keys(CONSONANTS)) if (featureDistance(last, other) <= .65) {
              for (const word of codaIndex.get(`2|${prefix} ${other}`) || []) result.add(word);
            }
          }
        }
        const legacyExact = dictionary.exact && dictionary.exact[tail.phones.join(' ')];
        if (Array.isArray(legacyExact)) legacyExact.forEach(word => result.add(word));
        if (dictionary.near && tail.coda.length) {
          const legacyNear = dictionary.near[`${tail.vowel}|${tail.coda.slice(-2).join(' ')}`];
          if (Array.isArray(legacyNear)) legacyNear.forEach(word => result.add(word));
        }
      }
      return [...result];
    }

    function syllableCount(value) {
      const tokens = tokenize(value);
      if (!tokens.length) return 0;
      const sequences = pronunciationSequences(tokens.join(' '));
      if (!sequences.length) return 0;
      return Math.max(...sequences.map(sequence => sequence.phones.filter(isVowel).length));
    }

    function analyzeWord(value) {
      const tokens = tokenize(value);
      if (tokens.length !== 1) return { word: tokens.join(' '), known: false, syllables: 0, stressPatterns: [], pronunciations: [], source: 'phrase' };
      const info = getWordInfo(tokens[0]);
      return {
        word: info.word,
        known: !!info.pronunciations.length,
        syllables: info.syllables,
        stressPatterns: info.stressPatterns,
        pronunciations: info.pronunciations.map(p => p.join(' ')),
        source: info.source,
        confidence: info.confidence
      };
    }

    function findRhymes(value) {
      const query = tokenize(value).join(' ');
      const groups = { exact: [], near: [], multi: [], associations: [] };
      if (!query || !pronunciationSequences(query).length) return { query, ...groups, source: 'CMUdict', unavailable: true };
      const excluded = new Set(tokenize(query));
      for (const candidate of candidateWords(query)) {
        if (excluded.has(candidate)) continue;
        const result = compare(query, candidate);
        const item = { word: candidate, ...result, syllables: syllableCount(candidate) };
        if (result.classification === 'exact') groups.exact.push(item);
        else if (result.classification === 'strong-near' || result.classification === 'moderate-near') groups.near.push(item);
        else if (result.classification === 'weak-association') groups.associations.push(item);
        if ((result.classification === 'exact' || result.kind === 'near') && result.matchedSyllables >= 2) groups.multi.push(item);
      }
      const querySyllables = syllableCount(query);
      const sort = (a, b) => b.rankingScore - a.rankingScore || b.score - a.score || Math.abs(a.syllables - querySyllables) - Math.abs(b.syllables - querySyllables) || a.word.length - b.word.length || a.word.localeCompare(b.word);
      groups.exact.sort(sort); groups.near.sort(sort); groups.multi.sort(sort); groups.associations.sort(sort);
      return { query, ...groups, source: 'CMUdict', unavailable: false };
    }

    function findPhraseMatches(query, text, excluded) {
      const ignore = excluded instanceof Set ? excluded : new Set();
      const candidates = new Set();
      for (const line of String(text || '').split(/\r?\n/)) {
        const words = tokenize(line);
        for (let length = 2; length <= Math.min(4, words.length); length++) {
          for (let start = 0; start + length <= words.length; start++) {
            const phraseWords = words.slice(start, start + length);
            if (!phraseWords.some(word => word.length > 1 && !ignore.has(word))) continue;
            candidates.add(phraseWords.join(' '));
            if (candidates.size >= 5000) break;
          }
          if (candidates.size >= 5000) break;
        }
        if (candidates.size >= 5000) break;
      }
      const target = tokenize(query).join(' '), matches = [];
      for (const phrase of candidates) {
        if (phrase === target) continue;
        const relation = compare(target, phrase);
        if (relation.classification === 'exact' || relation.kind === 'near') matches.push({ phrase, ...relation });
      }
      return matches.sort((a, b) => b.rankingScore - a.rankingScore || b.score - a.score || a.phrase.localeCompare(b.phrase)).slice(0, 80);
    }

    function colorForSignature(signature) {
      const text = String(signature || '');
      if (familyColorBySignature.has(text)) return familyColorBySignature.get(text);
      let h1 = 2166136261, h2 = 0x9e3779b9;
      for (let i = 0; i < text.length; i++) {
        h1 ^= text.charCodeAt(i); h1 = Math.imul(h1, 16777619);
        h2 ^= text.charCodeAt(i) + i; h2 = Math.imul(h2, 2246822519);
      }
      for (let attempt = 0; attempt < 100000; attempt++) {
        const hue = ((h1 >>> 0) + attempt * 137) % 360;
        const saturation = 72 + (((h2 >>> 0) + attempt * 7) % 25);
        const lightness = 51 + ((((h1 >>> 9) ^ (h2 >>> 7)) + attempt * 11) % 20 + 20) % 20;
        const color = { h: hue, s: saturation, l: lightness };
        const key = `${hue}/${saturation}/${lightness}`;
        if (!usedFamilyColors.has(key)) {
          familyColorBySignature.set(text, color);usedFamilyColors.add(key);return color;
        }
      }
      throw new Error('Unable to allocate a distinct rhyme family color.');
    }

    function buildFamilies(inputWords, options) {
      const excluded = options && options.exclude instanceof Set ? options.exclude : new Set();
      const words = [...new Set((inputWords || []).map(normalize).filter(word => word.length > 1 && !excluded.has(word) && getWordInfo(word).pronunciations.length))].sort();
      const relation = options && typeof options.compare === 'function' ? options.compare : compare;
      const wordSetForLyric = new Set(words), links = new Map(), relationships = [];
      const edgeKey = (a, b) => a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`;
      for (const word of words) {
        const candidates = options && typeof options.compare === 'function' ? words : candidateWords(word);
        for (const candidate of candidates) {
          if (candidate <= word || !wordSetForLyric.has(candidate)) continue;
          const result = relation(word, candidate);
          if (result.classification !== 'exact' && result.classification !== 'strong-near' && result.classification !== 'moderate-near') continue;
          links.set(edgeKey(word, candidate), result);
          relationships.push({ a: word, b: candidate, ...result });
        }
      }
      const linked = (a, b) => links.has(edgeKey(a, b));
      const rawFamilies = [];
      for (const word of words) {
        const fitting = rawFamilies.filter(family => family.every(member => linked(word, member))).sort((a, b) => b.length - a.length || a.join('|').localeCompare(b.join('|')));
        if (fitting.length) fitting[0].push(word);
        else if (words.some(other => other !== word && linked(word, other))) rawFamilies.push([word]);
      }
      const families = rawFamilies.filter(family => family.length > 1).map(family => {
        const members = family.slice().sort();
        const signature = members.join('|');
        const edges = [];
        for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) edges.push(links.get(edgeKey(members[i], members[j])));
        return {
          words: members,
          signature,
          color: colorForSignature(signature),
          exactCount: edges.filter(edge => edge.classification === 'exact').length,
          nearCount: edges.filter(edge => edge.kind === 'near').length,
          multisyllabic: edges.some(edge => edge.matchedSyllables >= 2)
        };
      });
      return { families, relationships, eligibleWords: words, wordColor: Object.fromEntries(families.flatMap(family => family.words.map(word => [word, family.color]))) };
    }

    function analyzeLyrics(text, options) {
      const tokens = tokenize(text), counts = new Map();
      for (const word of tokens) counts.set(word, (counts.get(word) || 0) + 1);
      const excluded = options && options.exclude instanceof Set ? options.exclude : new Set();
      const candidates = [...counts.keys()].filter(word => word.length > 1 && !excluded.has(word));
      const built = buildFamilies(candidates, { exclude: excluded });
      const matched = new Set(built.families.flatMap(family => family.words));
      const sectionMap = new Map();
      let activeSection = 'Unlabeled';
      for (const line of String(text || '').split(/\r?\n/)) {
        const label = line.trim().match(/^\[?\s*(intro|verse(?:\s+\d+)?|pre[- ]?chorus|chorus|hook|bridge|breakdown|interlude|outro|refrain|post[- ]?chorus)\s*\]?$/i);
        if (label) { activeSection = label[1].replace(/^./, c => c.toUpperCase()); continue; }
        const lineWords = tokenize(line).filter(word => word.length > 1 && !excluded.has(word));
        if (!sectionMap.has(activeSection)) sectionMap.set(activeSection, { section: activeSection, words: 0, rhymingWords: 0 });
        const entry = sectionMap.get(activeSection);
        entry.words += lineWords.length;
        entry.rhymingWords += lineWords.filter(word => matched.has(word)).length;
      }
      const repeatedWords = [...counts.entries()].filter(([, count]) => count > 1).map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
      const unmatchedWords = candidates.filter(word => !getWordInfo(word).pronunciations.length).sort();
      return {
        ...built,
        tokenCount: tokens.length,
        familyCount: built.families.length,
        exactCount: built.relationships.filter(item => item.classification === 'exact').length,
        nearCount: built.relationships.filter(item => item.kind === 'near').length,
        multisyllabicCount: built.families.filter(family => family.multisyllabic).length,
        repeatedWords,
        unmatchedWords,
        sectionDensity: [...sectionMap.values()].map(entry => ({ ...entry, percent: entry.words ? Math.round(entry.rhymingWords / entry.words * 100) : 0 }))
      };
    }

    function addPronunciation(wordValue, pronunciations, metadata) {
      const word = normalize(wordValue);
      if (!word || !Array.isArray(pronunciations) || !pronunciations.length || pronunciations.some(p => !Array.isArray(p) || !p.some(isVowel))) return false;
      const entry = {
        pronunciations: pronunciations.map(p => p.map(String)),
        confidence: clamp(Number(metadata && metadata.confidence) || .78, .3, 1),
        source: String(metadata && metadata.source || 'pronunciation lookup')
      };
      dynamicPronunciations.set(word, entry);
      pronunciationCache.delete(word); phraseCache.clear();
      if (!wordSet.has(word)) wordSet.add(word);
      for (const pronunciation of entry.pronunciations) addToIndex(word, pronunciation);
      for (const key of [...pairCache.keys()]) if (key.split('\u0000').includes(word)) pairCache.delete(key);
      return true;
    }

    function getIndexStats() {
      return { wordCount: wordSet.size, exactEndingCount: exactIndex.size, codaEndingCount: codaIndex.size, pairComparisonsCached: pairCache.size };
    }

    return {
      normalize, tokenize, getWordInfo, analyzeWord, compare, findRhymes, findPhraseMatches, candidateWords,
      syllableCount, buildFamilies, analyzeLyrics, addPronunciation, getIndexStats,
      pronunciationSequences, colorForSignature
    };
  }

  return { createRhymeEngine, normalize, tokenize, ipaToArpabet };
});
