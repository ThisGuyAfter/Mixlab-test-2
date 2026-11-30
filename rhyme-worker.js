importScripts('./rhyme-engine.js');

let engine = null;
let initialization = null;

async function initialize() {
  if (engine) return engine;
  if (initialization) return initialization;
  initialization = fetch('./rhyme-engine-dictionary-v2.json', { cache: 'force-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`Pronunciation dictionary request failed (${response.status}).`);
      return response.json();
    })
    .then(dictionary => {
      if (!dictionary || dictionary.version !== 2 || !dictionary.words) throw new Error('The pronunciation dictionary has an unsupported format.');
      engine = self.MixlabRhymeEngine.createRhymeEngine(dictionary);
      return engine;
    })
    .catch(error => {
      initialization = null;
      throw error;
    });
  return initialization;
}

function reply(id, data) { self.postMessage({ id, ...data }); }

async function lookupExternalPronunciation(word) {
  const normalized = self.MixlabRhymeEngine.normalize(word);
  if (!normalized || normalized.includes(' ')) return { ok: false, reason: 'Enter one word to look up its pronunciation.' };
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalized)}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('The pronunciation service did not return this word.');
    const entries = await response.json();
    const entry = entries && entries[0];
    const phonetics = (entry && entry.phonetics || []).map(item => item && item.text).filter(Boolean);
    if (entry && entry.phonetic) phonetics.unshift(entry.phonetic);
    const ipa = phonetics.find(text => /[ˈˌ]/u.test(text)) || phonetics[0] || '';
    if (!ipa) return { ok: false, reason: 'The pronunciation service returned no IPA transcription.' };
    const converted = self.MixlabRhymeEngine.ipaToArpabet(ipa);
    if (!converted.ok) return { ok: false, ipa, reason: converted.reason };
    const added = engine.addPronunciation(normalized, converted.pronunciations, { confidence: converted.confidence, source: 'dictionaryapi.dev IPA' });
    return added ? { ok: true, word: normalized, ipa, source: converted.source, confidence: converted.confidence } : { ok: false, ipa, reason: 'The returned IPA could not be used safely for rhyme analysis.' };
  } catch (error) {
    return { ok: false, reason: error.message || 'The online pronunciation lookup failed.' };
  }
}

self.addEventListener('message', async event => {
  const { id, type, payload = {} } = event.data || {};
  try {
    if (type === 'init') {
      await initialize();
      reply(id, { type: 'ready', stats: engine.getIndexStats() });
      return;
    }
    await initialize();
    if (type === 'lookup') reply(id, { type: 'lookup', result: engine.findRhymes(payload.query) });
    else if (type === 'compare') reply(id, { type: 'compare', result: engine.compare(payload.left, payload.right) });
    else if (type === 'analyze-word') reply(id, { type: 'analyze-word', result: engine.analyzeWord(payload.word) });
    else if (type === 'highlight') reply(id, { type: 'highlight', result: engine.analyzeLyrics(payload.text, { exclude: new Set(payload.exclude || []) }) });
    else if (type === 'phrase-matches') reply(id, { type: 'phrase-matches', result: engine.findPhraseMatches(payload.query, payload.text, new Set(payload.exclude || [])) });
    else if (type === 'external-pronunciation') reply(id, { type: 'external-pronunciation', result: await lookupExternalPronunciation(payload.word) });
    else reply(id, { type: 'error', error: `Unknown rhyme worker action: ${type}` });
  } catch (error) {
    reply(id, { type: 'error', error: error && error.message ? error.message : 'Rhyme analysis could not be completed.' });
  }
});
