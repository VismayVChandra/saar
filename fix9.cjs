const fs = require('fs');
let content = fs.readFileSync('src/data/editorial/deep-en/chapter-09.json', 'utf8');
let d = JSON.parse(content);
const entries = d.entries;

// Fix 9.22 everydayApplication
entries['9.22'].everydayApplication = "In a multi-religious context, I keep the Supreme as the central focus of my spiritual life while respecting others' paths. The exclusivity is about spiritual priority, not bigotry. I regularly re-examine whether the Supreme is truly central to my practice.";

// Fix 9.23 everydayApplication
entries['9.23'].everydayApplication = "In a multi-religious context, I keep the Supreme as the central focus of my spiritual life while respecting others' paths. The exclusivity is about spiritual priority, not bigotry. I regularly re-examine whether the Supreme is truly central to my practice.";

// Fix 9.30 everydayApplication
entries['9.30'].everydayApplication = "In my devotional practice, I trust the Supreme to attend to my material and spiritual needs. I offer all desires to Him, knowing He will either fulfill them for my spiritual progress or remove them if they hinder it. I am not afraid to have sincere desires but bring them all before the Lord.";

// Fix 9.33 everydayApplication
entries['9.33'].everydayApplication = "When sharing spiritual insights, I consider the recipient's readiness and sincerity. I do not withhold truth but discern the appropriate time and audience. The spiritual teacher protects the teaching's integrity while making it accessible to serious seekers.";

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-09.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed duplicate everydayApplication issues');