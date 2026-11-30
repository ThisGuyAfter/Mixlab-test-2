const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRhymeEngine, ipaToArpabet, normalize } = require('../rhyme-engine.js');

const dictionary = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rhyme-engine-dictionary-v2.json'), 'utf8'));
const engine = createRhymeEngine(dictionary);
const filler = new Set(['a','an','the','to','of','in','on','at','for','from','by','with','and','or','but','if','as','is','am','are','was','were','be','been','being','do','does','did','have','has','had','that','this','these','those','it','its','i','im','ive','you','your','we','our','they','them','he','she','his','her','my','me','who','what','when','where','why','how','can','could','would','should','will','shall','not','no','so','than','then','there','here','all','any','each','every','some','much','many','more','most','very','just']);

test('required regression relationships use CMU pronunciations', () => {
  assert.equal(engine.compare('Organic', 'Heart').classification, 'none');
  assert.match(engine.compare('tragic', 'dramatic').classification, /near/);
  assert.equal(engine.compare('dramatic', 'problematic').classification, 'exact');
  assert.equal(engine.compare('heart', 'start').classification, 'exact');
  assert.equal(engine.compare('cat', 'hat').classification, 'exact');
  assert.equal(engine.compare('tough', 'rough').classification, 'exact');
  assert.equal(engine.compare('bear', 'stair').classification, 'exact');
  assert.match(engine.compare('bridge', 'grudge').classification, /near/);
  assert.match(engine.compare('mathematics', 'problematic').classification, /near/);
});

test('multiple pronunciations, silent letters and heteronyms are preserved', () => {
  assert.ok(engine.analyzeWord('read').pronunciations.length >= 2);
  assert.equal(engine.compare('read', 'reed').classification, 'exact');
  assert.equal(engine.compare('read', 'red').classification, 'exact');
  assert.equal(engine.compare('knight', 'night').classification, 'exact');
  assert.ok(engine.analyzeWord('dramatic').syllables >= 3);
  assert.ok(engine.analyzeWord('dramatic').stressPatterns.some(pattern => /1/.test(pattern) && /0/.test(pattern)));
  assert.ok(engine.analyzeWord('mathematics').stressPatterns.some(pattern => /2/.test(pattern) && /1/.test(pattern) && /0/.test(pattern)));
});

test('phrase comparison ignores word boundaries and exposes multisyllabic matches', () => {
  assert.equal(engine.compare('a bed', 'abed').classification, 'exact');
  assert.equal(engine.compare('broken heart', 'start').classification, 'exact');
  assert.ok(engine.findPhraseMatches('heart', 'I found a broken heart tonight').some(item => item.phrase === 'broken heart' && item.classification === 'exact'));
  const result = engine.compare('dramatic', 'problematic');
  assert.ok(result.matchedSyllables >= 2);
  assert.ok(result.score >= 90 && result.score <= 100);
});

test('normalization handles punctuation, case and curly apostrophes', () => {
  assert.equal(normalize('“HEART!”'), 'heart');
  assert.equal(normalize('DON’T'), "don't");
  assert.equal(engine.compare('Heart!!!', '(Start),').classification, 'exact');
});

test('weighted phonetic score rejects weak associations from rhyme results', () => {
  const unrelated = engine.compare('organic', 'heart');
  assert.ok(unrelated.score < 48);
  assert.equal(engine.findRhymes('heart').associations.some(item => item.classification === 'weak-association'), true);
  assert.equal(engine.findRhymes('bridge').near.some(item => item.word === 'grudge'), true);
  const matches = engine.findRhymes('heart');
  assert.ok(matches.exact.some(item => item.word === 'start'));
  assert.ok(matches.exact.every(item => item.score === 100));
});

test('online IPA fallback is explicit and refuses unsupported or unstressed input', () => {
  const converted = ipaToArpabet('/ˈbɹɪdʒ/');
  assert.equal(converted.ok, true);
  assert.deepEqual(converted.pronunciations[0], ['B', 'R', 'IH1', 'JH']);
  assert.equal(ipaToArpabet('/bɹɪdʒ/').ok, false);
  assert.equal(ipaToArpabet('/ˈx͡y/').ok, false);
  const missing = engine.findRhymes('qzxqzx');
  assert.equal(missing.unavailable, true);
  assert.equal(engine.addPronunciation('qzxqzx', converted.pronunciations, { source: 'test IPA', confidence: .78 }), true);
  assert.equal(engine.compare('qzxqzx', 'bridge').classification, 'exact');
});

test('function words such as “to” stay out of ordinary highlight analysis', () => {
  const report = engine.analyzeLyrics('To the cat, hat!\nTo start.', { exclude: filler });
  assert.equal(report.eligibleWords.includes('to'), false);
  assert.ok(report.families.some(family => family.words.includes('cat') && family.words.includes('hat')));
  assert.ok(report.repeatedWords.some(item => item.word === 'to' && item.count === 2));
});

test('complete-link family construction does not chain through a bridge word', () => {
  const fakeRelation = (a, b) => {
    const pair = [a, b].sort().join('|');
    if (pair === 'cat|hat') return { classification: 'exact', kind: 'exact', score: 100, matchedSyllables: 1 };
    if (pair === 'hat|hot') return { classification: 'moderate-near', kind: 'near', score: 70, matchedSyllables: 1 };
    return { classification: 'none', kind: 'none', score: 0, matchedSyllables: 0 };
  };
  const result = engine.buildFamilies(['cat', 'hat', 'hot'], { compare: fakeRelation });
  assert.deepEqual(result.families.map(family => family.words), [['cat', 'hat']]);
  assert.equal(result.relationships.some(link => link.a === 'hat' && link.b === 'hot'), true);
});

function selectIndependentExactPairs(target) {
  const byTail = new Map();
  const vowels = new Set(['AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW']);
  for (const [word, pronunciations] of Object.entries(dictionary.words)) {
    if (!/^[a-z]{3,12}$/.test(word) || filler.has(word)) continue;
    for (const pronunciation of pronunciations) {
      let anchor = -1;
      for (let i = 0; i < pronunciation.length; i++) {
        const base = pronunciation[i].replace(/[012]$/, '');
        if (vowels.has(base) && /1$|2$/.test(pronunciation[i])) anchor = i;
      }
      if (anchor < 0) continue;
      const key = pronunciation.slice(anchor).map(phone => phone.replace(/[012]$/, '')).join(' ');
      if (!byTail.has(key)) byTail.set(key, new Set());
      byTail.get(key).add(word);
    }
  }
  const pairs = [], used = new Set();
  for (const words of byTail.values()) {
    const options = [...words].sort().filter(word => !used.has(word) && ![...used].some(other => {
      const relation = engine.compare(word, other);
      return relation.kind === 'near' || relation.kind === 'exact';
    }));
    let pair = null;
    for (let i = 0; i < options.length - 1; i++) {
      const second = options.slice(i + 1).find(word => engine.compare(options[i], word).classification === 'exact');
      if (second) { pair = [options[i], second]; break; }
    }
    if (pair) { pairs.push(pair);pair.forEach(word => used.add(word)); }
    if (pairs.length >= target) break;
  }
  return pairs;
}

test('at least 30 independent rhyme families receive stable unique colors', () => {
  const pairs = selectIndependentExactPairs(35);
  assert.ok(pairs.length >= 30, `found ${pairs.length} independent exact pairs`);
  const words = pairs.flat();
  const report = engine.buildFamilies(words);
  assert.ok(report.families.length >= 30, `built ${report.families.length} families`);
  const colors = report.families.map(family => `${family.color.h}/${family.color.s}/${family.color.l}`);
  assert.equal(new Set(colors).size, colors.length);
  const signature = report.families[0].signature;
  assert.deepEqual(engine.colorForSignature(signature), engine.colorForSignature(signature));
  const expandedColors = [...colors, ...Array.from({ length: 70 }, (_, index) => engine.colorForSignature(`additional-family-${index}`)).map(color => `${color.h}/${color.s}/${color.l}`)];
  assert.equal(new Set(expandedColors).size, expandedColors.length);
  assert.deepEqual(engine.buildFamilies(words).families[0].color, report.families[0].color);
});

test('large lyric documents analyze with repeated words and section density', () => {
  const verse = Array.from({ length: 350 }, (_, index) => index % 2 ? 'night light in the city' : 'heart start through the dark').join('\n');
  const report = engine.analyzeLyrics(`[Verse 1]\n${verse}\n[Chorus]\ncat hat cat hat` , { exclude: filler });
  assert.ok(report.tokenCount > 1500);
  assert.ok(report.sectionDensity.some(section => section.section === 'Verse 1'));
  assert.ok(report.repeatedWords.some(item => item.word === 'cat' && item.count === 2));
  assert.ok(report.families.length >= 3);
});
