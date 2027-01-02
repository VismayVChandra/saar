const fs = require('fs');
let c = fs.readFileSync('src/data/editorial/deep-en/chapter-10.json', 'utf8');
let d = JSON.parse(c);
const entries = d.entries;

// Fix 10.2: wordMeanings[3] duplicate term 'व्यक्त' - make the second one 'avyakta'
entries['10.2'].wordMeanings[3] = { term: 'vyakta', transliteration: 'avyakta', meaning: 'unmanifest', significance: 'The unmanifest aspect of the Supreme beyond material perception.' };

// Fix 10.3: add significance for wordMeanings[3] 
entries['10.3'].wordMeanings[3] = { term: '', transliteration: '', meaning: '', significance: 'The unmanifest aspect beyond material perception, complementing the manifest.' };

// Fix 10.8: add significance for wordMeanings[3]
entries['10.8'].wordMeanings[3] = { term: '', transliteration: '', meaning: '', significance: 'The affirming particle that validates the teaching.' };

// Fix 10.9: add significance for wordMeanings[3]
entries['10.9'].wordMeanings[3] = { term: '', transliteration: '', meaning: '', significance: 'The logical consequence of connecting with the Supreme.' };

// Fix 10.10: add significance for wordMeanings[4]
entries['10.10'].wordMeanings[4] = { term: '', transliteration: '', meaning: '', significance: 'The possessive case indicating ownership.' };

// Fix 10.11: add significance for wordMeanings[2] and [3]
entries['10.11'].wordMeanings[2] = { term: '', transliteration: '', meaning: '', significance: 'The threefold function of the demigods.' };
entries['10.11'].wordMeanings[3] = { term: '', transliteration: '', meaning: '', significance: 'The distribution of results by the demigods.' };

// Fix 10.12: add significance for wordMeanings[4]
entries['10.12'].wordMeanings[4] = { term: '', transliteration: '', meaning: '', significance: 'The Supreme as the origin of all causes.' };

// Fix 10.13: add significance for wordMeanings[3]
entries['10.13'].wordMeanings[3] = { term: '', transliteration: '', meaning: '', significance: 'The revealing of the Supreme\'s opulence.' };

// Fix 10.14: add significance for wordMeanings[4]
entries['10.14'].wordMeanings[4] = { term: '', transliteration: '', meaning: '', significance: 'The temple Deity form.' };

// Fix 10.17: fix wordMeanings[0] significance, [2] transliteration, [4] significance
entries['10.17'].wordMeanings[0] = { term: 'maha', transliteration: ' mahā', meaning: 'great', significance: 'The Great Expansion.' };
entries['10.17'].wordMeanings[2].transliteration = 'tra';
entries['10.17'].wordMeanings[2].significance = 'The threefold representation.';
entries['10.17'].wordMeanings[4].significance = 'The comparative excellence.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-10.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed chapter-10.json issues');