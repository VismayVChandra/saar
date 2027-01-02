// Rebuild chapter-11.json from scratch
const fs = require('fs');

let content = {
  "locale": "en",
  "languageName": "English",
  "chapter": 11,
  "note": "Original Sāra editorial study notes (Level 3). Written for Sāra; not a translation and not the words of any traditional commentator.",
  "entries": {
    "11.1": {
      "context": "Arjuna requests Krishna to show His universal form (Viśvarūpa), desiring to see the Supreme's opulence in a single vision beyond material limitations. He seeks divine permission to perceive the fullness of Krishna's divine powers.",
      "wordMeanings": [
        {"term": "विश्वरूपम्", "transliteration": "Viśvarūpaṁ", "meaning": "universal form", "significance": "The Supreme's form containing all creation and exhibiting His infinite opulence."},
        {"term": "दर्शय", "transliteration": "darśay", "meaning": "show", "significance": "The act of revealing the divine form to the devotee."},
        {"term": "मौह", "transliteration": "moha", "meaning": "delusion", "significance": "The material covering that obscures the Supreme's true nature."},
        {"term": "भुज्जते", "transliteration": "bhunjate", "meaning": "enjoys", "significance": "The Supreme as the enjoyer of all existence and the source of all satisfaction."},
        {"term": "सर्वेऽभ्य Upam", "transliteration": "sarve 'bhya upam", "meaning": "comparable to all", "significance": "The Supreme's presence and influence in all aspects of creation."}
      ],
      "deeperMeaning": "Arjuna's request for the Viśvarūpa is a sincere desire to perceive the Supreme's true nature beyond the limited conception of His human-like form. The teaching is that the Supreme's opulence is infinite and cannot be fully captured by any material form, but the sincere seeker can receive a glimpse of His cosmic dimension through divine grace. The request itself is a sign of Arjuna's purity of heart and his yearning for spiritual vision.",
      "krishnaTeaching": "Krishna grants Arjuna's request, revealing that the universal form is the manifestation of His infinite opulence. The teaching is that the Supreme reveals Himself to the extent the devotee can bear, and that true vision requires purity of heart and freedom from material desire (moha). The form shown is a partial manifestation of the Supreme's complete opulence, given according to the devotee's qualification.",
      "everydayApplication": "In our spiritual aspiration, we can seek the Supreme's vision with a pure heart, free from material desires. The practice is to cultivate the desire to see the Divine rather than seeking material gains, recognizing that the Supreme's appearance is according to the devotee's qualification and devotion. This shifts our life's priority from material success to spiritual realization.",
      "reflectionQuestions": ["What is my true motivation for seeking the Supreme's vision - love or personal desire?", "How do I reconcile the infinite nature of the Supreme with my limited perception?", "Am I willing to receive the Supreme's vision according to His timing and method, not my own?"]
    }
  }
};

fs.writeFileSync('src/data/editorial/deep-en/chapter-11.json', JSON.stringify(content, null, 2) + '\n', 'utf8');
console.log('Wrote file, entries:', Object.keys(content.entries).length);

// Validate
try {
  let parsed = JSON.parse(fs.readFileSync('src/data/editorial/deep-en/chapter-11.json', 'utf8'));
  console.log('JSON valid, entries:', Object.keys(parsed.entries).length);
} catch(e) {
  console.log('JSON Error:', e.message);
}