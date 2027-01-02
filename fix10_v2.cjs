const fs = require('fs');
let c = fs.readFileSync('src/data/editorial/deep-en/chapter-10.json', 'utf8');
let d = JSON.parse(c);
const entries = d.entries;

// Fix 10.3: add significance for wordMeanings[3]
entries['10.3'].wordMeanings[3].significance = 'The unmanifest aspect beyond material perception, complementing the manifest.';

// Fix 10.8: add significance for wordMeanings[3]
entries['10.8'].wordMeanings[3].significance = 'The affirming particle that validates the teaching.';

// Fix 10.9: add significance for wordMeanings[3]
entries['10.9'].wordMeanings[3].significance = 'The logical consequence of connecting with the Supreme.';

// Fix 10.10: add significance for wordMeanings[4]
entries['10.10'].wordMeanings[4].significance = 'The possessive case indicating ownership.';

// Fix 10.11: add significance for wordMeanings[2] and [3]
entries['10.11'].wordMeanings[2].significance = 'The threefold function of the demigods.';
entries['10.11'].wordMeanings[3].significance = 'The demigods knowledge and role.';

// Fix 10.12: add significance for wordMeanings[4]
entries['10.12'].wordMeanings[4].significance = 'The Supreme as the origin of all causes.';

// Fix 10.13: add significance for wordMeanings[3]
entries['10.13'].wordMeanings[3].significance = 'The revealing of the Supreme s opulence.';

// Fix 10.14: add significance for wordMeanings[4]
entries['10.14'].wordMeanings[4].significance = 'The temple Deity form.';

// Fix 10.17: add significance for wordMeanings[0] and [4]
entries['10.17'].wordMeanings[0].significance = 'The Great Expansion.';
entries['10.17'].wordMeanings[4].significance = 'The comparative excellence.';

// 10.19: add significance for wordMeanings[2]
entries['10.19'].wordMeanings[2].significance = 'The auspicious result.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-10.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed chapter-10.json significance issues');