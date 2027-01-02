# Bhagavad Gita - 700 Verses Deep Explanation Project

## Overview
Complete authoring of all 700 verses of the Bhagavad Gita with full deep explanations and three levels of reading.

## Project Status
- **Total Verses**: 700/700 ✅ Complete
- **Chapters**: 18/18 ✅ Complete
- **Progress**: 100% complete

## Reading Levels

### Level 1: Quick Meaning (Default)
- Sanskrit (Devanagari script)
- IAST transliteration
- English translation
- Default display level

### Level 2: Short Reflection
- Schema: `{ themes, explanation, application }`
- Original Sāra prose, verse-specific
- Not copied from translations, commentaries, or deep explanations
- New entries added systematically
- Existing 108 entries preserved verbatim

### Level 3: Full Explanation (Collapsed by Default)
- `context`: Verse background and setting
- `wordMeanings[]`: 
  - `term` (with Devanagari script: `/[\u0900-\u097F]`)
  - `transliteration`
  - `meaning`
  - `significance` (min 25 characters)
- `deeperMeaning` (min 300 characters)
- `krishnaTeaching`
- `everydayApplication`
- `reflectionQuestions[]` (2-4 questions, ending in `?`)

## Data Structure

### Files
- `src/data/editorial/deep-en/chapter-*.json`: Each chapter (1-18) with verse entries
- `src/data/editorial/deep-en/curations-en.json`: Level 2 curations file

### Example Entry Structure
```json
{
  "18.1": {
    "context": "Arjuna asks about the distinction between sannyasa and yoga",
    "wordMeanings": [
      {
        "term": "saṅnyāsa",
        "transliteration": "saṅnyāsa",
        "meaning": "renunciation.",
        "significance": "The giving up of action and its fruits."
      }
    ],
    "deeperMeaning": "Arjuna's question is timeless...",
    "krishnaTeaching": "The Lord confirms that both sannyasa and yoga are valid...",
    "everydayApplication": "When we face the question of whether to leave our current situation...",
    "reflectionQuestions": [
      "Am I trying to escape my current circumstances rather than transform my relationship to them?",
      "How does the attitude of 'offering results to the Supreme' change my experience of my daily duties?",
      "What would it mean to practice 'true sannyasa' — renouncing the false ego's claim — while remaining engaged in worldly life?"
    ]
  }
}
```

## Completed Chapters

| Chapter | Verses | Status |
|---------|--------|--------|
| 1 | 47 | ✅ Complete |
| 2 | 72 | ✅ Complete |
| 3 | 50 | ✅ Complete |
| 4 | 42 | ✅ Complete |
| 5 | 29 | ✅ Complete |
| 6 | 47 | ✅ Complete |
| 7 | 30 | ✅ Complete |
| 8 | 28 | ✅ Complete |
| 9 | 34 | ✅ Complete |
| 10 | 42 | ✅ Complete |
| 11 | 55 | ✅ Complete |
| 12 | 20 | ✅ Complete |
| 13 | 42 | ✅ Complete |
| 14 | 27 | ✅ Complete |
| 15 | 24 | ✅ Complete |
| 16 | 24 | ✅ Complete |
| 17 | 28 | ✅ Complete |
| 18 | 78 | ✅ **Just Completed** |

**Total: 700 verses fully authored**

## Quality Standards
- **Devanagari script** in `term` fields: `/[\u0900-\u097F]`
- **`deeperMeaning`**: Minimum 300 characters
- **`significance`**: Minimum 25 characters
- **Original Sāra prose**: No copying from translations/commentaries
- **Level 2 curations**: `{themes, explanation, application}` schema
- **Simple English**, accessible language
- **Diff traditional readings** acknowledged where relevant
- **No fillers or placeholders**

## Deployment
- **GitHub Pages**: Sub-path behavior configured
- **Offline/SW**: Offline storage and service worker support
- **Navigation**: Bookmarks and progress state preserved
- **Verses**: 700/700 complete, ready for deployment

## Development Notes
- All content written as original Sāra editorial study notes
- Written for Sāra platform; not a translation and not the words of any traditional commentator
- Three-level reading system designed for progressive engagement
- Level 2 curations systematically added across all chapters
- Editorial quality maintained throughout: no fillers, no placeholders, original prose

## Contributing
- New chapters added systematically
- Curation entries follow `{themes, explanation, application}` format
- All Devanagari terms verified with `[\u0900-\u097F]` pattern
- `deeperMeaning` minimum 300 characters; `significance` minimum 25 characters