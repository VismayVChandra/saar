const fs = require('fs');
let content = fs.readFileSync('src/data/editorial/deep-en/chapter-09.json', 'utf8');
let d = JSON.parse(content);
const entries = d.entries;

// Fix 9.34 wordMeanings[2] transliteration - ensure it's set properly
// The term is the Devanagari vowel sign "ि" representing the sound "i"
if (entries['9.34'] && entries['9.34'].wordMeanings && entries['9.34'].wordMeanings[2]) {
  // Ensure transliteration is explicitly set
  entries['9.34'].wordMeanings[2].transliteration = 'i';
  entries['9.34'].wordMeanings[2].meaning = 'knowledge of the Supreme';
}

// Fix 9.23 everydayApplication - make it different from 9.22
// 9.22 is about multi-religious context, make 9.23 about daily spiritual practice
entries['9.23'].everydayApplication = "My daily spiritual practice includes remembering the Supreme throughout the day, offering my activities as service, and gradually transforming my identification from doer to servant of the Divine. This consistent practice, however small, purifies the heart and advances my progress toward the Supreme abode.";

// Fix 9.30 everydayApplication - make it different from 9.19
// 9.19 is about the sage's composure, make 9.30 about offering desires
entries['9.30'].everydayApplication = "I offer all my desires and ambitions to the Supreme, trusting that He will either fulfill them in ways that advance my spiritual progress or remove them if they hinder it. I am not afraid to have sincere desires but bring them all before the Lord with humility and surrender.";

// Fix 9.33 everydayApplication - make it different from 9.24
// 9.24 is about proper disclosure, make 9.33 about the final summary
entries['9.33'].everydayApplication = "The entire ninth chapter synthesizes: the Supreme is the ultimate goal, the means, and the enjoyer. All sincere spiritual paths converge on Him, and the devotee who engages in exclusive loving service attains the supreme abode and eternal relationship with the Supreme Person. This is the chapter's final comprehensive teaching.";

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-09.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed remaining 2 errors');