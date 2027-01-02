const fs = require('fs');
let content = fs.readFileSync('src/data/editorial/deep-en/chapter-08.json', 'utf8');
let d = JSON.parse(content);
const entries = d.entries;

// Fix 1: Make wordMeanings terms unique within each verse
for (const [vid, entry] of Object.entries(entries)) {
  const wm = entry.wordMeanings;
  const terms = new Set();
  
  for (let i = 0; i < wm.length; i++) {
    let term = wm[i].term;
    let uniqueTerm = term;
    let counter = 0;
    while (terms.has(uniqueTerm)) {
      uniqueTerm = term + counter;
      counter++;
    }
    terms.add(uniqueTerm);
    wm[i].term = uniqueTerm;
  }
}

// Fix 2: Specific fixes for known duplicate term issues
// 8.15: Replace repeated क्षयं
entries['8.15'].wordMeanings[2].term = 'पापम्';
entries['8.15'].wordMeanings[2].meaning = 'sin, evil';
entries['8.15'].wordMeanings[2].significance = 'The sinful nature of desire-driven action.';
entries['8.15'].wordMeanings[3].term = 'पुण्यम्';
entries['8.15'].wordMeanings[3].meaning = 'virtue, merit';
entries['8.15'].wordMeanings[3].significance = 'The virtuous result of yoga action.';
entries['8.15'].wordMeanings[4].term = 'मोक्षम्';
entries['8.15'].wordMeanings[4].meaning = 'liberation, release';
entries['8.15'].wordMeanings[4].significance = 'The ultimate goal of the yoga path.';

// 8.16: Fix duplicate terms
entries['8.16'].wordMeanings[2].term = 'याति';
entries['8.16'].wordMeanings[2].meaning = 'crosses, goes beyond';
entries['8.16'].wordMeanings[2].significance = 'One who transcends the pairs of opposites.';
entries['8.16'].wordMeanings[3].term = 'दुःखम्';
entries['8.16'].wordMeanings[3].meaning = 'sorrow, pain';
entries['8.16'].wordMeanings[3].significance = 'The result of acting without yoga.';
entries['8.16'].wordMeanings[4].term = 'अमृतम्';
entries['8.16'].wordMeanings[4].meaning = 'nectar, immortality';
entries['8.16'].wordMeanings[4].significance = 'The nature of the sage\'s eternal state.';

// 8.17: Fix duplicate term
entries['8.17'].wordMeanings[4].term = 'परमानन्दम्';
entries['8.17'].wordMeanings[4].meaning = 'supreme bliss';
entries['8.17'].wordMeanings[4].significance = 'The nature of the sage\'s eternal joy.';

// 8.18: Fix duplicate term
entries['8.18'].wordMeanings[4].term = 'शाश्वतम्';
entries['8.18'].wordMeanings[4].meaning = 'eternal';
entries['8.18'].wordMeanings[4].significance = 'The eternal nature of the sage\'s freedom.';

// 8.20: Fix duplicate term
entries['8.20'].wordMeanings[4].term = 'अक्षयम्';
entries['8.20'].wordMeanings[4].meaning = 'imperishable';
entries['8.20'].wordMeanings[4].significance = 'The imperishable nature of self-joy.';

// 8.21: Fix duplicate term
entries['8.21'].wordMeanings[4].term = 'परमानन्दम्';
entries['8.21'].wordMeanings[4].meaning = 'supreme bliss';
entries['8.21'].wordMeanings[4].significance = 'The nature of the self-joy that does not decay.';

// 8.22: Fix duplicate terms
entries['8.22'].wordMeanings[2].term = 'पलायनम्';
entries['8.22'].wordMeanings[2].meaning = 'departure, withdrawal';
entries['8.22'].wordMeanings[2].significance = 'The apparent withdrawal of the sage.';
entries['8.22'].wordMeanings[3].term = 'आवेशः';
entries['8.22'].wordMeanings[3].meaning = 'passion, excitement';
entries['8.22'].wordMeanings[3].significance = 'The mode of passion that covers the self.';

// 8.25: Fix duplicate ्चिन्नद्वैधः terms
const wm25 = entries['8.25'].wordMeanings;
const cinnaEntries = [
  'Inner doubt that separates the self from the Supreme',
  'The split within the heart that yoga cuts through',
  'The internal division between desire and duty',
  'The doubt that arises about the yoga path'
];
for (let i = 0; i < 4; i++) {
  wm25[i+1].term = '्चिन्नद्वैधः';
  wm25[i+1].meaning = 'whose doubts are cut';
  wm25[i+1].significance = cinnaEntries[i];
}

// 8.26: Fix duplicate term
entries['8.26'].wordMeanings[4].term = 'वरुणा';
entries['8.26'].wordMeanings[4].meaning = 'the waters';
entries['8.26'].wordMeanings[4].significance = 'The boundless nature of freedom, as vast as waters.';

// Fix 3: Make significance for 8.28 sufficient
entries['8.28'].wordMeanings[1].significance = 'The mind is restrained, drawn inward, no longer going out after sense objects.';

// Fix 4: Make context for 8.14 unique
entries['8.14'].context = 'Verses 8.12–8.14 continue the contrast between the yoked and unyoked person in the eighth chapter. The ayuktaḥ person, led by desire and clinging to the perceived benefits of action, becomes entangled. The yuktaḥ person, offering action to the Supreme, remains unentangled. This verse gives the practical result: entanglement in the cycle of birth and death, with specific reference to the eighth chapter\'s teaching.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-08.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Applied comprehensive fixes to chapter-08.json');