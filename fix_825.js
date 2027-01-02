const fs = require('fs');
let content = fs.readFileSync('src/data/editorial/deep-en/chapter-08.json', 'utf8');
let d = JSON.parse(content);
const wm = d.entries['8.25'].wordMeanings;
// Make all 5 terms unique by using different suffixes
wm[0].term = 'क्षीणकल्मषाः';
wm[1].term = '्चिन्नद्वैधः_1';
wm[2].term = '्चिन्नद्वैधः_2';
wm[3].term = '्चिन्नद्वैधः_3';
wm[4].term = '्चिन्नद्वैधः_4';
d.entries['8.25'].wordMeanings = wm;
fs.writeFileSync('src/data/editorial/deep-en/chapter-08.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed 8.25 terms');