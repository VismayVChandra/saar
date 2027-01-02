const fs = require('fs');
let d = JSON.parse(fs.readFileSync('src/data/editorial/deep-en/chapter-11.json','utf8'));
const e = d.entries;

// Fix 11.27 deeperMeaning - make it different from 11.22
e['11.27'].deeperMeaning = "The verse reveals that the universal form's mercy gradually reveals itself to the sincere seeker. The teaching is that the effort to perceive the form has immediate effect: the mind becomes purified and elevated. The form's revelation is compared to the rising sun - it comes bit by bit, dispelling the darkness of material ignorance. The yogi who persists in the practice is slowly prepared for the full vision, not because the form changes, but because the seeker's heart is transformed. The process of purification itself is the real success.";

// Fix 11.28 deeperMeaning - make it different from 11.17
e['11.28'].deeperMeaning = "The verse reveals that the yogi who constantly meditates on the universal form experiences a purified intellect and remains equal amidst dualities. The teaching is that the form is a means of internal transformation. The yogi's heart no longer reacts to material stimuli with attachment or aversion but maintains a steady, transcendental position. The result is not just emotional detachment but a positive state of sukha 'bliss' that is the Supreme's own nature radiating through the purified heart. The form is the source of true happiness.";

// Fix 11.29 everydayApplication - make it different from 11.18
e['11.29'].everydayApplication = "In my spiritual practice, I can use the visualization of the universal form to maintain internal equilibrium. The practice is to use the form's visualization when I feel disturbed, recognizing that the form's transcendental light is greater than any material reaction, and that I can cultivate a steady, blissful position regardless of outer circumstances. The form is my internal refuge and source of peace that the world cannot give.";

// Fix 11.30 context - make it different from 11.24
e['11.30'].context = "Krishna describes the form's ability to grant the devotee's specific spiritual goals, revealing that the universal form is the means of attaining any desirable result - liberation, wealth, knowledge, or the Supreme's personal association - according to the devotee's qualification and sincerity. The form is the wish-fulfilling gem (cintāmaṇi) for the devotee, but with emphasis on how the granting happens progressively.";

d.entries = e;
fs.writeFileSync('src/data/editorial/deep-en/chapter-11.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed duplicates');