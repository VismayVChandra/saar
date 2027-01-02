const fs = require('fs');
let c = fs.readFileSync('src/data/editorial/deep-en/chapter-10.json', 'utf8');
let d = JSON.parse(c);
const entries = d.entries;

// Fix 10.14: add significance for wordMeanings[4]
// 10.14 WM[4] is 'ॊ,' - arcā-vigraha
entries['10.14'].wordMeanings[4].significance = 'The temple Deity form.';

// Fix 10.17: add significance for wordMeanings[0]
// 10.17 WM[0] is 'महā' - great
entries['10.17'].wordMeanings[0].significance = 'The Great Expansion.';

// Fix 10.19: add significance for wordMeanings[2]
// 10.19 WM[2] is 'सु' - good
entries['10.19'].wordMeanings[2].significance = 'The auspicious result.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-10.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed chapter-10.json remaining significance issues');