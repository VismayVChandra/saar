const fs = require('fs');
let c = fs.readFileSync('src/data/editorial/deep-en/chapter-10.json', 'utf8');
let d = JSON.parse(c);
const entries = d.entries;

// Fix 10.14: replace significance for all wordMeanings that need it
// 10.14 WM[0] netraiḥ - eyes
entries['10.14'].wordMeanings[0].significance = 'The Supreme\'s eyes are the source of divine perception and grace that dispels the darkness of ignorance. His gaze bestows liberation and intensifies love for the Divine, allowing the devotee to reciprocate His merciful glance.';

// 10.14 WM[1] harīṇī - who takes away
entries['10.14'].wordMeanings[1].significance = 'The remover of ignorance who stands between the devotee and spiritual darkness. The Supreme\'s grace washes away the covering of ajñāna "nescience" and reveals the true self.';

// 10.14 WM[2] jñāna - knowledge
entries['10.14'].wordMeanings[2].significance = 'The Supreme\'s knowledge that dispels the darkness of ignorance. This is not ordinary knowledge but transcendental jñāna that immediately transforms the heart of the recipient.';

// 10.14 WM[3] bhaktānām - of the devotees
entries['10.14'].wordMeanings[3].significance = 'The special grace reserved for those who have surrendered to the Supreme. The arcā-vigraha "temple Deity" is the visible manifestation of this special mercy, allowing devotees to reciprocate the Supreme\'s gaze.';

// 10.14 WM[4] arcāṁ - temple Deity
entries['10.14'].wordMeanings[4].significance = 'The temple Deity form is the visible manifestation of the Supreme\'s mercy, allowing devotees to reciprocate His gaze. It is not an idol but the Supreme\'s mercy made perceivable for our connection.';

// Fix 10.17: replace significance for all wordMeanings that need it
// 10.17 WM[0] maha - great
entries['10.17'].wordMeanings[0].significance = 'The Great Expansion refers to the Supreme\'s Mahā-Viṣṇu form who lies in the Causal Ocean and, from the pores of His body, enters each material universe as Garbhodakaśāyī Viṣṇu. This expansion manages the creation of innumerable universes, demonstrating the Supreme\'s unlimited potency and all-pervasive presence.';

// 10.17 WM[1] vi - expansion
entries['10.17'].wordMeanings[1].significance = 'The diversification of the Supreme where He expands Himself as multiple plenary portions and incarnations to maintain cosmic order and deliver His message. Each expansion carries a portion of the Supreme\'s potency to fulfill specific pastimes and teachings.';

// 10.17 WM[2] viṣṇu - Supreme Personality
entries['10.17'].wordMeanings[2].significance = 'The Supreme Personality Vishnu, the all-pervading form who sustains the cosmic creation. His name represents the ultimate destination for those who follow the Vedic path, and His form is the focus of devotional meditation across all Vedic traditions.';

// 10.17 WM[3] kāśāyana - Causal Ocean
entries['10.17'].wordMeanings[3].significance = 'The Causal Ocean (Karana Ocean) is the transcendental reservoir from which the Supreme expands Himself as Mahā-Viṣṇu. This ocean lies beyond the material universes and is the source of all creation, where the Supreme rests in His original transcendental form.';

// 10.17 WM[4] idam - this
entries['10.17'].wordMeanings[4].significance = 'The cosmic creation displays the Supreme\'s opulence and energy. The material universes, though innumerable, are but a fraction of the Supreme\'s complete manifestation, and contemplating this creation gradually awakens faith in the Supreme\'s all-pervasiveness.';

// Fix 10.19: replace significance for wordMeanings[2]
// 10.19 WM[2] su - good
entries['10.19'].wordMeanings[2].significance = 'The auspicious result of attentively studying and reflecting on the Supreme\'s opulences. This knowledge is not merely intellectual but transforms the heart, clears karmic reactions, and ultimately delivers the fortunate soul to the Supreme abode, establishing an eternal relationship with the Divine.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-10.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed chapter-10.json with proper significance lengths');