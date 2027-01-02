const fs = require('fs');
let c = fs.readFileSync('src/data/editorial/deep-en/chapter-10.json', 'utf8');
let d = JSON.parse(c);
const entries = d.entries;

// Fix significance for 10.3 WM[3] - idam complement
entries['10.3'].wordMeanings[3].significance = 'The material experience that the jiva enjoys through the body and mind.';

// Fix significance for 10.8 WM[3] - hi affirming particle
entries['10.8'].wordMeanings[3].significance = 'The affirming particle that validates the teaching and confirms the Supreme role as Time.';

// Fix significance for 10.9 WM[3] - tataḥ logical consequence
entries['10.9'].wordMeanings[3].significance = 'The logical consequence of connecting with the Supreme through Vedic knowledge and worship.';

// Fix significance for 10.10 WM[4] - na possessive case
entries['10.10'].wordMeanings[4].significance = 'The possessive case indicating ownership or belonging.';

// Fix significance for 10.11 WM[2] - tridhā threefold
entries['10.11'].wordMeanings[2].significance = 'The threefold function of the demigods creation maintenance and destruction.';

// Fix significance for 10.11 WM[3] - vetti knows
entries['10.11'].wordMeanings[3].significance = 'The demigods knowledge and role in administering karma.';

// Fix significance for 10.12 WM[4] - kāraṇam cause
entries['10.12'].wordMeanings[4].significance = 'The Supreme as the original cause of all causes from whom all causes derive.';

// Fix significance for 10.13 WM[3] - kari doer
entries['10.13'].wordMeanings[3].significance = 'The doer of all actions the Supreme who acts through all agents.';

// Fix significance for 10.14 WM[4] - arcāṁ temple Deity
entries['10.14'].wordMeanings[4].significance = 'The temple Deity form is the visible manifestation of the Supreme mercy allowing devotees to reciprocate His gaze.';

// Fix significance for 10.17 WM[0] - mahā Great
entries['10.17'].wordMeanings[0].significance = 'The Great Expansion refers to the Supreme Mahā-Viṣṇu form who manages the creation of innumerable universes from the Causal Ocean.';

// Fix significance for 10.17 WM[2] - viṣṇu Supreme Personality
entries['10.17'].wordMeanings[2].significance = 'The Supreme Personality Vishnu the all-pervading form who sustains the cosmic creation and is the focus of Vedic devotion.';

// Fix significance for 10.17 WM[4] - idam this
entries['10.17'].wordMeanings[4].significance = 'The cosmic creation displays the Supreme opulence and energy though it is infinitesimal compared to the Supreme true opulence.';

// Fix significance for 10.19 WM[2] - su auspicious
entries['10.19'].wordMeanings[2].significance = 'The auspicious result of attentively studying and reflecting on the Supreme opulences which clears karmic reactions and delivers the fortunate soul to the Supreme abode.';

// Fix significance for 10.20 WM[2] - tribhuvam three worlds
entries['10.20'].wordMeanings[2].significance = 'The three worlds trailokya Bhuloka Bhuvarloka and Svarloka the total material creation.';

// Fix significance for 10.20 WM[3] - para-gataḥ transcended
entries['10.20'].wordMeanings[3].significance = 'One who has transcended the three material worlds and attained the Supreme abode.';

// Fix significance for 10.20 WM[4] - vaḥ possessive
entries['10.20'].wordMeanings[4].significance = 'The possessive case indicating the Supreme opulences belong to Him.';

// Fix significance for 10.21 WM[4] - dhāma transcendental abode
entries['10.21'].wordMeanings[4].significance = 'The transcendental abode of Vraja where the Supreme pastimes eternally take place.';

// Fix significance for 10.24 WM[3] - hi affirming particle
entries['10.24'].wordMeanings[3].significance = 'The affirming particle that establishes the Supreme mercy as the cause of the living entity return.';

// Fix significance for 10.24 WM[4] - hetuḥ cause
entries['10.24'].wordMeanings[4].significance = 'The Supreme mercy is the original cause hetu of the living entity spiritual awakening and return to Him.';

// Fix significance for 10.25 WM[1] duplicate vīra - make unique
entries['10.25'].wordMeanings[1].meaning = 'The courage of the devotees in spiritual life.';
entries['10.25'].wordMeanings[1].significance = 'The courage required to follow the Supreme path despite material obstacles.';

// The third entry already has vīra let me adjust its meaning
entries['10.25'].wordMeanings[2].meaning = 'The bravery of spiritual life tolerating separation from the Supreme.';
entries['10.25'].wordMeanings[2].significance = 'The bravery of the gopis and devotees who tolerate viraha separation for the sake of love.';

// The fourth entry
entries['10.25'].wordMeanings[3].meaning = 'The heroism of devotion prioritizing the Supreme above all.';
entries['10.25'].wordMeanings[3].significance = 'The quality of making the Supreme the central focus of ones life above material attachments.';

// The fifth entry
entries['10.25'].wordMeanings[4].meaning = 'The quality of being a brave devotee fully surrendered to the Supreme.';
entries['10.25'].wordMeanings[4].significance = 'One who has completely surrendered to the Supreme and lives as a brave devotee.';

// Fix significance for 10.28 WM[4] - yaḥ who
entries['10.28'].wordMeanings[4].significance = 'The one who appears as the guru in Kali-yuga to deliver the conditioned souls.';

// Fix significance for 10.29 WM[2] - jayate one who wins
entries['10.29'].wordMeanings[2].significance = 'The living entity who wins over material nature through devotion to the Supreme.';

// Fix significance for 10.29 WM[3] - na not
entries['10.29'].wordMeanings[3].significance = 'The negation of the possibility of escaping the Supreme judgment.';

// Fix significance for 10.29 WM[4] - duplicate na make unique
entries['10.29'].wordMeanings[4].meaning = 'The second negation emphasizing the certainty of the Supreme judgment.';
entries['10.29'].wordMeanings[4].significance = 'The certainty that no one can avoid the results of their karma before the Supreme.';

// Fix significance for 10.30 WM[2] - idam subject matter
entries['10.30'].wordMeanings[2].significance = 'The subject matter of material activities and desires that the yogi learns to transcend.';

// Fix significance for 10.30 WM[3] - pavitra pure
entries['10.30'].wordMeanings[3].significance = 'The quality of activities when offered to the Supreme which purifies the doer.';

// Fix significance for 10.30 WM[4] - vi in
entries['10.30'].wordMeanings[4].significance = 'The location within the heart where the yogi situates the Supreme during meditation.';

// Fix significance for 10.31 WM[4] - ā feminine ending
entries['10.31'].wordMeanings[4].significance = 'The feminine grammatical ending that indicates the Supreme opulences are complete and perfect.';

// Fix significance for 10.32 WM[4] - iti conclusion
entries['10.32'].wordMeanings[4].significance = 'The conclusion of the discourse establishing the Supreme absolute supremacy.';

// Fix significance for 10.33 WM[1] - sārād autumn
entries['10.33'].wordMeanings[1].significance = 'The season of autumn symbolizing the clarity that comes from understanding the essence of the Supreme opulences.';

// Fix significance for 10.33 WM[4] - ime these
entries['10.33'].wordMeanings[4].significance = 'The opulences described in this chapter that the seeker is invited to contemplate.';

d.entries = entries;
fs.writeFileSync('src/data/editorial/deep-en/chapter-10.json', JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('Fixed chapter-10.json significance and duplicate issues');