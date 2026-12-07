/* WYHK MMCSS 2026/27 Winning-Paper Flashcards (v6) — Bite-Sized Micro-Cards
 * Classic global script (works offline on file:// and online on https://).
 */
(function (root) {
  'use strict';

  var FOLDERS = [
  {
    "id": "cuhk",
    "num": "00",
    "logo": "guide",
    "label": "CUHK · Guide",
    "caution": false,
    "stages": [
      "Blueprint",
      "Rubric",
      "HK Cases",
      "Visuals"
    ],
    "cards": [
      {
        "id": "cuhk_01",
        "num": 1,
        "stage": "Blueprint",
        "title": "Report Backbone",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1 · Slide 2",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_01.webp",
          "caption": "Official CUHK workshop slide on report sections"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Judges expect four clean parts: **Abstract**, **Main Body**, **References**, and optional **Appendices**."
          },
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "slate",
            "text": "Assign each teammate a section early so background text is never repeated."
          }
        ]
      },
      {
        "id": "cuhk_02",
        "num": 2,
        "stage": "Blueprint",
        "title": "Job of Page 1",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1 · Slide 2",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PAGE 1 · STAND-ALONE SUMMARY",
          "headline": "Your Abstract is the first page screening judges read.",
          "points": [
            "1 page max, stand-alone",
            "Name your models and datasets",
            "Report concrete final numbers"
          ]
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Stage 1 screening depends heavily on Page 1. State **methods**, **validation**, and **headline numbers** there — not vague promises."
          }
        ]
      },
      {
        "id": "cuhk_03",
        "num": 3,
        "stage": "Blueprint",
        "title": "The 21-Page Cap",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1 · Slide 2",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "MMCSS HARD FORMAT RULE",
          "headline": "21 pages total: 1-page Abstract plus up to 20 body pages.",
          "points": [
            "1p Abstract + ≤ 20p Body",
            "TOC counts inside 21 pp",
            "Exact font size 12 required"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Regs. 4 & 6:** Any Table of Contents counts **inside** the 21 pages. Keep **exact font size 12**. Only References and Appendices are excluded."
          }
        ]
      },
      {
        "id": "cuhk_04",
        "num": 4,
        "stage": "Blueprint",
        "title": "Omit Raw Code",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1 · Slide 2",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "APPENDICES · CODE POLICY",
          "headline": "General guides allow code dumps, but MMCSS restricts them.",
          "points": [
            "Never paste 30 pages of Python",
            "Keep equations and logic readable"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 7:** Omit raw computer code unless strictly necessary. Explain algorithms in clean flowcharts or concise steps instead."
          }
        ]
      },
      {
        "id": "cuhk_05",
        "num": 5,
        "stage": "Blueprint",
        "title": "Sharp Introduction",
        "page": 2,
        "isSlide": false,
        "pageLabel": "p. 2",
        "pageFull": "p. 2 · Slide 3",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 1 · INTRODUCTION",
          "headline": "Explain the real-world problem in your own words.",
          "points": [
            "Frame real-world stakes",
            "Restate tasks cleanly",
            "Skip filler history"
          ]
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Briefly cite prior context and end with a roadmap list of your goals."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Do not copy-paste long paragraphs from the competition prompt."
          }
        ]
      },
      {
        "id": "cuhk_06",
        "num": 6,
        "stage": "Blueprint",
        "title": "Ending With Honesty",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3 · Slide 4",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_06.webp",
          "caption": "CUHK slide on conclusions, charts, and limitations"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Naming real **strengths**, **weaknesses**, and **concrete fixes** proves scientific maturity instead of pretending your model is flawless."
          }
        ]
      },
      {
        "id": "cuhk_07",
        "num": 7,
        "stage": "Rubric",
        "title": "Criteria 1 & 2",
        "page": 4,
        "isSlide": false,
        "pageLabel": "p. 4",
        "pageFull": "p. 4 · Slide 5",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_07.webp",
          "caption": "CUHK rubric for understanding and formulation"
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Before grading algebra, judges ask: did you truly understand the problem, pick **key factors**, and justify every **assumption**?"
          }
        ]
      },
      {
        "id": "cuhk_08",
        "num": 8,
        "stage": "Rubric",
        "title": "Why Justify Assumptions",
        "page": 4,
        "isSlide": false,
        "pageLabel": "p. 4",
        "pageFull": "p. 4 · Slide 5",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "RUBRIC · ASSUMPTION CHECK",
          "headline": "Every assumption simplifies reality for a specific reason.",
          "points": [
            "Statement: what we assume",
            "Justification: why it is reasonable"
          ]
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "slate",
            "text": "Pair each assumption directly with a **one-line justification** and a note on when it holds."
          },
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Write assumptions right before equations so every dropped variable feels intentional."
          }
        ]
      },
      {
        "id": "cuhk_09",
        "num": 9,
        "stage": "Rubric",
        "title": "Criteria 3 & 4",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Slide 6",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_09.webp",
          "caption": "CUHK rubric for creativity and clarity"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "High marks combine **original thinking** with clear explanation — simple, well-verified models beat opaque formulas you cannot explain."
          }
        ]
      },
      {
        "id": "cuhk_10",
        "num": 10,
        "stage": "Rubric",
        "title": "Independent Work Rule",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Slide 6",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "MMCSS INTEGRITY RULE",
          "headline": "Zero outside human help during the 120-hour contest window.",
          "points": [
            "No teacher hints or editing",
            "No cross-talk with sibling squads",
            "Disqualification risk if breached"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 1:** Do not discuss the problem or get ideas from anyone outside your 4-student squad — **including the supervising teacher**."
          }
        ]
      },
      {
        "id": "cuhk_11",
        "num": 11,
        "stage": "Rubric",
        "title": "Tool & AI Disclosure",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Slide 6",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "MMCSS TRANSPARENCY RULE",
          "headline": "Log both AI assistants and standard software inside the report.",
          "points": [
            "Keep a live log from Day 1",
            "Verify every AI number independently"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Regs. 2 & 3:** Disclose **AI tools AND non-AI software** (Python, Excel, R Shiny) with exact sections assisted. Rewrite prose in your own words."
          }
        ]
      },
      {
        "id": "cuhk_12",
        "num": 12,
        "stage": "Rubric",
        "title": "File Size & Anonymity",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Slide 6",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "MMCSS SUBMISSION GATE",
          "headline": "Submit one clean, blind digital PDF under 10 MB.",
          "points": [
            "Digital PDF < 10 MB",
            "No student, teacher, or school names",
            "Spoken anonymity in Oral Finals too"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Regs. 8 & 9:** Use only your official **EDB Team ID** (strip PDF author metadata; no school/student names). Keep PDF **< 10 MB**, never scanned."
          }
        ]
      },
      {
        "id": "cuhk_13",
        "num": 13,
        "stage": "HK Cases",
        "title": "2023/24 HK EV Prompt",
        "page": 6,
        "isSlide": false,
        "pageLabel": "p. 6",
        "pageFull": "p. 6 · Slide 7",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_13.webp",
          "caption": "2023/24 Junior MMCSS: EV share in Hong Kong by 2030"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Past MMCSS Junior questions tackle real local policy using public Hong Kong datasets (such as Transport Department counts)."
          }
        ]
      },
      {
        "id": "cuhk_14",
        "num": 14,
        "stage": "HK Cases",
        "title": "Numerator vs. Denominator",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8 · Slide 9",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_14.webp",
          "caption": "CUHK setup separating EV count and total registered vehicles"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "slate",
            "text": "Define both parts before fitting curves: forecast EVs separately from **total registered vehicles**, rather than fitting one blind line."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Linear fits can shoot past 100% — Session 1 tests bounded Logistic S-curves."
          }
        ]
      },
      {
        "id": "cuhk_15",
        "num": 15,
        "stage": "HK Cases",
        "title": "Senior Carbon & Tourism",
        "page": 18,
        "isSlide": false,
        "pageLabel": "p. 18",
        "pageFull": "p. 18 · Slide 19",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PAST HK PROMPTS · 2023–2025",
          "headline": "Carbon emissions, infectious diseases, and tourism trends.",
          "points": [
            "2023/24 Sr: HK carbon emissions",
            "2024/25 Jr/Sr: Disease & tourism",
            "2024/25 HSMMC: Agricultural potential"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "When tracking noisy multi-year counts, combine **regression trends** with policy shocks and clearly separate fitted history from forecasts."
          }
        ]
      },
      {
        "id": "cuhk_16",
        "num": 16,
        "stage": "HK Cases",
        "title": "2025/26 Policy Shift",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21 · Slide 22",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_16.webp",
          "caption": "2025/26 prompt example: policies encouraging childbirth"
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Recent HK prompts (childbirth policy, low-altitude economy) ask **multi-task policy questions** — combine prediction with concrete resource or cost advice."
          }
        ]
      },
      {
        "id": "cuhk_17",
        "num": 17,
        "stage": "Visuals",
        "title": "M3C Visual Benchmark 1",
        "page": 25,
        "isSlide": false,
        "pageLabel": "p. 25",
        "pageFull": "p. 25 · Slide 26",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_17.webp",
          "caption": "CUHK workshop excerpt from M3C 2024 winning solution"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Look how winning M3C teams mix **one crisp graphic per page** with bold callout metrics so tired judges grasp findings immediately."
          }
        ]
      },
      {
        "id": "cuhk_18",
        "num": 18,
        "stage": "Visuals",
        "title": "M3C Visual Benchmark 2",
        "page": 28,
        "isSlide": false,
        "pageLabel": "p. 28",
        "pageFull": "p. 28 · Slide 29",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/cuhk_18.webp",
          "caption": "CUHK workshop excerpt from M3C 2025 winning solution"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Consistent colour hierarchy and clean axis labels make complex forecasts read like a briefing rather than raw homework output."
          }
        ]
      }
    ]
  },
  {
    "id": "pk2024",
    "num": "01",
    "logo": "cat",
    "label": "2024 · Paper 1",
    "caution": false,
    "stages": [
      "Abstract",
      "Setup",
      "Model",
      "Results",
      "Checks"
    ],
    "cards": [
      {
        "id": "pk_01",
        "num": 1,
        "stage": "Abstract",
        "title": "Word-Only Summary",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_01.webp",
          "caption": "Top of Page 1 Summary (#2024020)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Clear, readable motivation introducing pet homelessness on Page 1."
          },
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Opening relies on prose only — readers wait deep into the body for key scores."
          }
        ]
      },
      {
        "id": "pk_02",
        "num": 2,
        "stage": "Abstract",
        "title": "What Page 1 Missed",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PAGE 1 · ABSTRACT CONTENT",
          "headline": "Summary mentions 6 test households but hides their actual scores.",
          "points": [
            "Names method steps cleanly",
            "Omits numerical results table/bullets",
            "Compares poorly with #2026033 p. 1"
          ]
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Put **3–5 concrete headline numbers** right inside the Abstract: top household readiness score, cutoff threshold, and 5/10/15-year percentage change."
          }
        ]
      },
      {
        "id": "pk_03",
        "num": 3,
        "stage": "Abstract",
        "title": "Leftover Team ID",
        "page": 2,
        "isSlide": false,
        "pageLabel": "p. 2",
        "pageFull": "p. 2",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_03.webp",
          "caption": "Opening line of the Page 2 letter"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Notice the mismatched font on **`2024020`**: organisers painted over the line, yet **`team 24384887`** survives in the PDF text layer."
          },
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 8:** Run `Ctrl+F` before exporting so only your official **EDB Team ID** appears."
          }
        ]
      },
      {
        "id": "pk_04",
        "num": 4,
        "stage": "Setup",
        "title": "Numbered Assumptions",
        "page": 6,
        "isSlide": false,
        "pageLabel": "p. 6",
        "pageFull": "p. 6",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 1 · ASSUMPTIONS",
          "headline": "Assumptions are numbered inline right where each factor appears.",
          "points": [
            "Assumption 1: Community support data",
            "Assumption 2: Clinic visits proxy",
            "Justified inline beside graphs"
          ]
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Numbering (**Assumption 1, 2, 3...**) makes assumptions easy to cite during critique."
          },
          {
            "tag": "LIMITATION",
            "tone": "slate",
            "text": "Placing them near equations helps reading flow, but also gather a quick checklist table upfront."
          }
        ]
      },
      {
        "id": "pk_05",
        "num": 5,
        "stage": "Setup",
        "title": "Sigmoid Support Curve",
        "page": 6,
        "isSlide": false,
        "pageLabel": "p. 6",
        "pageFull": "p. 6",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_05.webp",
          "caption": "Figure 1: Community support score vs. pet-to-vet ratio R"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "A smooth **logistic (sigmoid) curve** maps pet-to-vet ratio `R` into a bounded score, showing steep drops when clinics get overcrowded."
          },
          {
            "tag": "WHEN TO USE",
            "tone": "slate",
            "text": "Use S-curves whenever extra supply helps strongly at first, then flattens out."
          }
        ]
      },
      {
        "id": "pk_06",
        "num": 6,
        "stage": "Setup",
        "title": "Income Ratio Curve",
        "page": 7,
        "isSlide": false,
        "pageLabel": "p. 7",
        "pageFull": "p. 7",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_06.webp",
          "caption": "Figure 2: Purchasing power score vs. income ratio I"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Converts raw annual salary into a **diminishing-returns curve** relative to cat care costs — billionaires do not score infinitely better than comfortable owners."
          }
        ]
      },
      {
        "id": "pk_07",
        "num": 7,
        "stage": "Setup",
        "title": "Beyond Raw Min-Max",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 1.2 · NORMALIZATION",
          "headline": "Raw min-max scaling breaks when one extreme outlier exists.",
          "formula": "z = (x − μ) / σ  →  mapped onto [0, 1]",
          "points": [
            "Protects against extreme outliers",
            "Allows fair cross-country comparison"
          ]
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "If one country is 20× richer than average, min-max squashes everyone else near zero. Nonlinear curves and `z`-scores preserve spread."
          }
        ]
      },
      {
        "id": "pk_08",
        "num": 8,
        "stage": "Setup",
        "title": "Z-Score Hygiene Map",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_08.webp",
          "caption": "Figure 3: Hygiene z-score distribution (Cameroon vs. France)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Plotting two contrasting countries (**Cameroon** vs. **France**) on the exact same bell curve turns abstract statistics into an instant visual story."
          }
        ]
      },
      {
        "id": "pk_09",
        "num": 9,
        "stage": "Model",
        "title": "7-Factor AHP Matrix",
        "page": 11,
        "isSlide": false,
        "pageLabel": "p. 11",
        "pageFull": "p. 11",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_09.webp",
          "caption": "Equation (14): 7×7 pairwise comparison matrix for cats"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Combines **seven household factors** using a `7×7` **AHP** pairwise matrix (`1` = equal, `3` = slight, `5` = strong, `9` = extreme preference)."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Check matrix size carefully — `7` factors create `21` independent pairwise judgements."
          }
        ]
      },
      {
        "id": "pk_10",
        "num": 10,
        "stage": "Model",
        "title": "AHP Flowchart & CR",
        "page": 12,
        "isSlide": false,
        "pageLabel": "p. 12",
        "pageFull": "p. 12",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_10.webp",
          "caption": "Figure 6: Summary of the cat-readiness model (CR = 0.094)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "A single summary diagram unifies all 7 inputs, AND the team checks consistency: **`CR = 0.094 < 0.10`** — just inside the standard validity threshold."
          }
        ]
      },
      {
        "id": "pk_11",
        "num": 11,
        "stage": "Model",
        "title": "Why CR Must Beat 0.10",
        "page": 12,
        "isSlide": false,
        "pageLabel": "p. 12",
        "pageFull": "p. 12",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "AHP VALIDATION",
          "headline": "Human pairwise ratings can contradict themselves (A > B > C > A).",
          "formula": "CR = CI / RI = 0.094 < 0.10",
          "points": [
            "RI = 1.32 for 7×7 matrix",
            "Always verify weights"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Always compute **Consistency Ratio (`CR`)** after writing an AHP matrix. If `CR >= 0.10`, revise your ratings before reporting weights."
          }
        ]
      },
      {
        "id": "pk_12",
        "num": 12,
        "stage": "Results",
        "title": "10,000-Household Sampling",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_12.webp",
          "caption": "Figure 8: UK income density with 10,000 synthetic samples"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Without private household micro-data, the team sampled **10,000 synthetic households** from fitted national income distributions (Monte Carlo thinking)."
          }
        ]
      },
      {
        "id": "pk_13",
        "num": 13,
        "stage": "Results",
        "title": "5-Species Weight Radar",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_13.webp",
          "caption": "Figure 9: Radar chart comparing weights across 5 pets"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Overlaying **five pet types** on one radar chart instantly shows which species needs more space, budget, or time — no multi-page table required."
          }
        ]
      },
      {
        "id": "pk_14",
        "num": 14,
        "stage": "Results",
        "title": "Radar Overlap Geometry",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/pk_14.webp",
          "caption": "Figure 11: Intersecting wedge of two radar polygons"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Creative multi-pet measure: compute the **intersecting polygon area** between two pets' radar charts using triangle trigonometry."
          }
        ]
      },
      {
        "id": "pk_15",
        "num": 15,
        "stage": "Checks",
        "title": "Copy-Paste Caption Slip",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_15.webp",
          "caption": "Figure 11 caption vs. body text mismatch on p. 21"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Caption says **\"with intersection\"**, yet the sentence right below still reads **\"with no intersection\"** (copied from Figure 10) and writes `X1` instead of matching the plot."
          },
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "slate",
            "text": "Have Seat 4 verify every figure caption against its paragraph before upload."
          }
        ]
      },
      {
        "id": "pk_16",
        "num": 16,
        "stage": "Checks",
        "title": "12 Decimal Places",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_16.webp",
          "caption": "Purchasing power regression equation on p. 22"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "`y = −437.196796015413t` displays **12 decimal places (15 significant digits)** copied raw from software — implies fake precision."
          },
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "slate",
            "text": "Keep full precision inside code, but **display 3–4 significant figures** (`−437.2t + 40,360`)."
          }
        ]
      },
      {
        "id": "pk_17",
        "num": 17,
        "stage": "Checks",
        "title": "Negative Slope, Positive %",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_17.webp",
          "caption": "Forecast percentage-change table on p. 22"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Slope is **negative (`−437.2`)**, yet the Purchasing Power (`PP`) forecast table reports **positive `+2.86%`, `+5.73%`, `+8.59%`** growth — a dropped minus sign."
          },
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Always run a 10-second **sign check** comparing equations to forecast tables."
          }
        ]
      },
      {
        "id": "pk_18",
        "num": 18,
        "stage": "Checks",
        "title": "Bare URL Bibliography",
        "page": 24,
        "isSlide": false,
        "pageLabel": "p. 24",
        "pageFull": "p. 24",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/pk_18.webp",
          "caption": "Excerpt from References on p. 24"
        },
        "back": [
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Listing raw `url: https://...` lines (including Yahoo Sports / Quora blogs) looks rushed and lacks author, year, title, and retrieval date."
          },
          {
            "tag": "GOOD MOVE",
            "tone": "slate",
            "text": "Include official statistics (e.g. `data.gov.hk`, World Bank) with complete APA/IEEE formatting."
          }
        ]
      }
    ]
  },
  {
    "id": "sz2024",
    "num": "02",
    "logo": "cat",
    "label": "2024 · Paper 2",
    "caution": false,
    "stages": [
      "Abstract",
      "Setup",
      "Model",
      "Validation",
      "Forecast"
    ],
    "cards": [
      {
        "id": "sz_01",
        "num": 1,
        "stage": "Abstract",
        "title": "Clean LaTeX Structure",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/sz_01.webp",
          "caption": "Top half of the Page 1 Abstract (#2024030)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Crisp LaTeX typography and separate paragraphs per problem make Page 1 effortless for a judge's eye to scan."
          }
        ]
      },
      {
        "id": "sz_02",
        "num": 2,
        "stage": "Abstract",
        "title": "Methods Without Numbers",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PAGE 1 · MISSING HEADLINE RESULTS",
          "headline": "Paragraphs explain Problem 1, 2, and 3 methods without reporting outputs.",
          "points": [
            "Strong flow across 3 problems",
            "Zero numerical results on Page 1",
            "Easy 5-minute upgrade before upload"
          ]
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Never stop at *\"we applied our model to diverse case studies\"*. Name the actual city percentages, cutoff (`0.6`), and projected pet counts."
          }
        ]
      },
      {
        "id": "sz_03",
        "num": 3,
        "stage": "Setup",
        "title": "TOC Page-Budget Cost",
        "page": 2,
        "isSlide": false,
        "pageLabel": "p. 2",
        "pageFull": "p. 2",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_03.webp",
          "caption": "Table of Contents occupying PDF p. 2"
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 6:** Under Hong Kong MMCSS, a Table of Contents **counts inside the 21-page total limit**. Keep it compact (half-page or omitted if tight)."
          }
        ]
      },
      {
        "id": "sz_04",
        "num": 4,
        "stage": "Setup",
        "title": "Assumptions + Reasons",
        "page": 4,
        "isSlide": false,
        "pageLabel": "p. 4",
        "pageFull": "p. 4 · Page 2",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 2 · ASSUMPTIONS",
          "headline": "Each assumption states a simplifying rule and defends it right away.",
          "points": [
            "Economic stability window",
            "Independent family indicators",
            "Consistent species baselines"
          ]
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Bullet format (`Bold Label: statement + justification`) lets judges verify your modelling scope in 30 seconds."
          }
        ]
      },
      {
        "id": "sz_05",
        "num": 5,
        "stage": "Setup",
        "title": "Central Notation Table",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Page 3",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_05.webp",
          "caption": "Table 3.1: Central Variables Table (PDF p. 5)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "A dedicated **Variables & Notations table** before equations acts as a glossary dictionary so readers never hunt backward for what `E`, `Al`, or `Qi` means."
          }
        ]
      },
      {
        "id": "sz_06",
        "num": 6,
        "stage": "Setup",
        "title": "Criteria Overview Diagram",
        "page": 7,
        "isSlide": false,
        "pageLabel": "p. 7",
        "pageFull": "p. 7 · Page 5",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_06.webp",
          "caption": "Figure 4.2: Key assessment criteria for pet ownership"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Translates bulleted criteria into a clean **single-glance visual map** showing how factors group before diving into algebra."
          }
        ]
      },
      {
        "id": "sz_07",
        "num": 7,
        "stage": "Model",
        "title": "Interval Suitability Score",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8 · Page 6",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4 · PIECEWISE SCALING",
          "headline": "Scores age using a sweet-spot band `[A_min, A_max]`.",
          "formula": "1 if A ∈ [A_min, A_max]; linear penalty outside",
          "points": [
            "Beats monotonic linear formulas",
            "Easy for F.2 students to graph"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Use piecewise trapezoidal scaling when **both too low AND too high are bad** (e.g. room temperature, age range, commute length)."
          }
        ]
      },
      {
        "id": "sz_08",
        "num": 8,
        "stage": "Model",
        "title": "Additive Binary Variable",
        "page": 9,
        "isSlide": false,
        "pageLabel": "p. 9",
        "pageFull": "p. 9 · Page 7",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4 · BINARY INPUT E ∈ {0, 1}",
          "headline": "Prior pet experience `E` enters as an **additive** 0/1 score term.",
          "formula": "E = 1 (experienced),  E = 0 (otherwise)"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "slate",
            "text": "Setting `E = 1` (experienced) vs. `0` (first-time) adds a small weighted bonus to readiness."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "An **additive** binary only nudges the score — never use addition for hard disqualifiers like severe allergies."
          }
        ]
      },
      {
        "id": "sz_09",
        "num": 9,
        "stage": "Model",
        "title": "5×5 AHP Weight Chart",
        "page": 11,
        "isSlide": false,
        "pageLabel": "p. 11",
        "pageFull": "p. 11 · Page 9",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_09.webp",
          "caption": "Figure 4.4: Distribution of five AHP readiness weights"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Visualizing the **five AHP weights** (`Space, Time, Finance, Age, Experience`) reveals immediately that Financial Resources dominates the readiness score."
          }
        ]
      },
      {
        "id": "sz_10",
        "num": 10,
        "stage": "Model",
        "title": "True Hard Reject Gate",
        "page": 13,
        "isSlide": false,
        "pageLabel": "p. 13",
        "pageFull": "p. 13 · Page 11",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_10.webp",
          "caption": "Figure 4.5: Dual-factor framework with hard reject gate"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Here on **p. 13** sits the real **dual-factor safety gate**: critical disqualifiers set unsuitability `US = +∞` (instant reject), while safe homes face a **`0.6` readiness cutoff**."
          }
        ]
      },
      {
        "id": "sz_11",
        "num": 11,
        "stage": "Validation",
        "title": "4-Family Radar Chart",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15 · Page 13",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_11.webp",
          "caption": "Figure 4.6: Readiness radar for Families 1, 2, 3, and 6"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "A **spider-web radar chart** compares **Families 1, 2, 3, and 6** across all five dimensions at once — instantly revealing why Family 6 drops to `0.241`."
          },
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Body prose above says **\"Figure 1\"** while the caption reads **\"Figure 4.6\"** — use LaTeX `\\ref{}`."
          }
        ]
      },
      {
        "id": "sz_12",
        "num": 12,
        "stage": "Validation",
        "title": "Diverse Test Profiles",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15 · Page 13",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4 · SANITY TESTING",
          "headline": "Six synthetic families stress-test extreme edges of the model.",
          "points": [
            "High income + tiny apartment",
            "Ample space/time + low budget (0.241)",
            "Confirms disqualifiers fire properly"
          ]
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Test your scoring formula on **contrasting edge cases** (wealthy-but-busy, spacious-but-allergic, balanced-middle) to prove the ranking matches common sense."
          }
        ]
      },
      {
        "id": "sz_13",
        "num": 13,
        "stage": "Validation",
        "title": "Adapting to 4 Other Pets",
        "page": 19,
        "isSlide": false,
        "pageLabel": "p. 19",
        "pageFull": "p. 19 · Page 17",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_13.webp",
          "caption": "Figure 5.1: Multi-species readiness across four households"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Keep the **exact same mathematical skeleton** and re-tune only species weights and thresholds for **Dog, Bird, Fish, and Rabbit** — modularity earns high marks."
          }
        ]
      },
      {
        "id": "sz_14",
        "num": 14,
        "stage": "Forecast",
        "title": "Why Straight Lines Fail",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20 · Page 18",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 6.1 · POPULATION LIMITS",
          "headline": "Linear or exponential curves grow toward infinity without stopping.",
          "points": [
            "Cities have finite households",
            "Links directly to Session 1 Curve Lab"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Whenever growth faces a **physical ceiling** (total households, carrying capacity `K`, 100% EV share), switch from linear to a **bounded Logistic S-curve**."
          }
        ]
      },
      {
        "id": "sz_15",
        "num": 15,
        "stage": "Forecast",
        "title": "Logistic S-Curve Setup",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20 · Page 18",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/sz_15.webp",
          "caption": "Section 6.1: Discrete Logistic Growth equation"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Shows both continuous intuition and the **discrete annual update form** so forecasts step cleanly year by year toward capacity `K`."
          }
        ]
      },
      {
        "id": "sz_16",
        "num": 16,
        "stage": "Forecast",
        "title": "Multi-City Projections",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21 · Page 19",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/sz_16.webp",
          "caption": "Figure 6.1: 5-, 10-, and 15-year pet population forecasts"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Projects **Shanghai, Shenzhen, and New York** across 5, 10, and 15 years side by side, combining household growth with suitability rate `P_{i,t}`."
          }
        ]
      },
      {
        "id": "sz_17",
        "num": 17,
        "stage": "Forecast",
        "title": "±20% Weight Perturbation",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22 · Page 20",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/sz_17.webp",
          "caption": "Section 7 / Eq. (7.3): ±20% OAT weight sensitivity"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Classic **One-at-a-Time (OAT)** sensitivity check: shift each AHP weight by **`−20%` and `+20%`** (`w'_S = 0.125 · [0.80, 1.20]`) and check if household verdicts flip."
          }
        ]
      },
      {
        "id": "sz_18",
        "num": 18,
        "stage": "Forecast",
        "title": "Unrescaled Weights Caveat",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22 · Page 20",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 7 & REFERENCES · CHECK",
          "headline": "Equation (7.3) changes one weight without re-normalizing the rest.",
          "formula": "w_new / Σ w_new = 1.00  (always re-normalize)"
        },
        "back": [
          {
            "tag": "LIMITATION",
            "tone": "crimson",
            "text": "Perturbing `w_S` alone means **weights no longer sum to 1** — re-scale remaining weights in our papers. Also format p. 24 references beyond bare URLs."
          }
        ]
      }
    ]
  },
  {
    "id": "nz2025",
    "num": "03",
    "logo": "sports",
    "label": "2025 · Paper 1",
    "caution": false,
    "stages": [
      "Overview",
      "Setup",
      "League",
      "Travel",
      "Polish & Oral"
    ],
    "cards": [
      {
        "id": "nz_01",
        "num": 1,
        "stage": "Overview",
        "title": "Finalist in Google Docs",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/nz_01.webp",
          "caption": "Page 1 Summary header & opening (#2025006)"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "This international finalist was written in **Google Docs**, not fancy LaTeX — **clear modelling logic and readability** win awards more than exotic software."
          }
        ]
      },
      {
        "id": "nz_02",
        "num": 2,
        "stage": "Overview",
        "title": "Decision-Maker Letter",
        "page": 2,
        "isSlide": false,
        "pageLabel": "p. 2",
        "pageFull": "p. 2",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PAGE 2 · EXECUTIVE LETTER",
          "headline": "Addresses league executives directly without heavy equations.",
          "points": [
            "Plain non-technical tone",
            "Summarises final football league plan",
            "Never just copy-paste Page 1"
          ]
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "When a prompt asks for a letter or policy memo, shift voice: lead with **recommended action**, **trade-offs**, and **costs**, leaving derivations in the body."
          }
        ]
      },
      {
        "id": "nz_03",
        "num": 3,
        "stage": "Overview",
        "title": "1-Page Visual Schedule",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_03.webp",
          "caption": "Full-page visual league schedule graphic (p. 3)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Meets the prompt's mandatory 1-page graphic requirement with a **complete visual calendar** showing groups, travel pods, and knockout months at a glance."
          }
        ]
      },
      {
        "id": "nz_04",
        "num": 4,
        "stage": "Setup",
        "title": "Tinted Assumption Boxes",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_04.webp",
          "caption": "Shaded Assumption 1 & 2 callout blocks (p. 8)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Wrapping each assumption in a **soft shaded 1×1 callout box** separates assumptions from prose so judges spot them while skimming."
          }
        ]
      },
      {
        "id": "nz_05",
        "num": 5,
        "stage": "Setup",
        "title": "Chain Simple Models",
        "page": 9,
        "isSlide": false,
        "pageLabel": "p. 9",
        "pageFull": "p. 9",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "ARCHITECTURE · MODEL PIPELINE",
          "headline": "Four simple, linked stages instead of one giant equation.",
          "formula": "Rank Countries → Pick Format → Cluster Pods → Match Months",
          "points": [
            "Each stage outputs clear inputs",
            "Easy to defend in Oral Finals Q&A"
          ]
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Breaking a massive scheduling task into **4 modular steps** prevents getting stuck and lets each teammate verify one stage independently."
          }
        ]
      },
      {
        "id": "nz_06",
        "num": 6,
        "stage": "League",
        "title": "Country Priority Index",
        "page": 9,
        "isSlide": false,
        "pageLabel": "p. 9",
        "pageFull": "p. 9",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "STAGE 1 · SELECTING TEAMS",
          "headline": "Combines 5 uniform 0–1 metrics to invite the best countries.",
          "points": [
            "5 normalized 0–1 sub-indices",
            "Produces ranked shortlist of 20 nations"
          ]
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Balances **competitive strength**, **fan support**, **growth potential**, and **environmental cost** inside one transparent weighted index."
          }
        ]
      },
      {
        "id": "nz_07",
        "num": 7,
        "stage": "League",
        "title": "Comparing League Formats",
        "page": 10,
        "isSlide": false,
        "pageLabel": "p. 10",
        "pageFull": "p. 10",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "STAGE 2 · TOURNAMENT STRUCTURE",
          "headline": "Tests competing structures instead of picking round-robin blindly.",
          "points": [
            "Full round-robin vs. pod groups",
            "Knockout finale preserves excitement"
          ]
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Judges reward **structured comparisons**: show *why* your chosen format beats 2–3 realistic alternatives on fairness, match count, and travel load."
          }
        ]
      },
      {
        "id": "nz_08",
        "num": 8,
        "stage": "League",
        "title": "Elo Win-Rate Simulation",
        "page": 14,
        "isSlide": false,
        "pageLabel": "p. 14",
        "pageFull": "p. 14",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "STAGE 2 · FAIRNESS CHECK",
          "headline": "Simulates whole seasons using Elo ratings to test accuracy.",
          "points": [
            "Quantifies luck vs. true skill",
            "Supports generalising beyond football"
          ]
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "slate",
            "text": "Runs repeated randomized seasons to measure how many games a team must play before the **true strongest team** reliably finishes on top."
          }
        ]
      },
      {
        "id": "nz_09",
        "num": 9,
        "stage": "League",
        "title": "Clustering Convergence",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_09.webp",
          "caption": "Figures B.2 & B.3: Iterative clustering centroid updates"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Showing consecutive **centroid-update snapshots** (`Fig. B.2` → `Fig. B.3`) proves the algorithm actually converged instead of treating `k-Means` as a black box."
          }
        ]
      },
      {
        "id": "nz_10",
        "num": 10,
        "stage": "Travel",
        "title": "Geographic Flight Pods",
        "page": 16,
        "isSlide": false,
        "pageLabel": "p. 16",
        "pageFull": "p. 16",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_10.webp",
          "caption": "Figure C: World map of group round-robin flight pods"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Grouping nearby countries with **`k-Means` clustering** shrinks long-haul flights and carbon emissions drastically during the group stage."
          }
        ]
      },
      {
        "id": "nz_11",
        "num": 11,
        "stage": "Travel",
        "title": "Avoiding Lopsided Games",
        "page": 17,
        "isSlide": false,
        "pageLabel": "p. 17",
        "pageFull": "p. 17",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "COMPETITIVE BALANCE CHECK",
          "headline": "Flags matchups with Elo gap > 190 as heavily one-sided.",
          "formula": "ΔElo > 190  ⇒  one-sided matchup warning",
          "points": [
            "Pairs nicely with travel pods",
            "Balances emissions vs. excitement"
          ]
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Translating vague fairness into a **concrete numeric threshold (`ΔElo > 190`)** makes competitiveness measurable and auditable."
          }
        ]
      },
      {
        "id": "nz_12",
        "num": 12,
        "stage": "Travel",
        "title": "Hungarian Climate Matching",
        "page": 18,
        "isSlide": false,
        "pageLabel": "p. 18",
        "pageFull": "p. 18",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "STAGE 4 · POD-TO-MONTH MATCHING",
          "headline": "Assigns each geographic pod to its best weather month (`~20°C`).",
          "formula": "Cost(pod, month) = |T_avg − 20°C|",
          "points": [
            "Exact optimal bipartite matching",
            "Avoids extreme winter/heat fixtures"
          ]
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Measures `|Temp − 20°C|` per pod and month, then applies the **Hungarian algorithm** to find the optimal 1-to-1 pod-to-month assignment (covered in Session 4)."
          }
        ]
      },
      {
        "id": "nz_13",
        "num": 13,
        "stage": "Travel",
        "title": "Concrete Matchup Example",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "VALIDATION · WORKED CASE",
          "headline": "Traces one concrete game: Uruguay (Home) vs. Italy (Away).",
          "points": [
            "Shows exact travel hours & recovery",
            "Turns abstract indices into reality"
          ]
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Walking readers through **one single concrete example** right after presenting a general formula makes judges instantly trust your math."
          }
        ]
      },
      {
        "id": "nz_14",
        "num": 14,
        "stage": "Travel",
        "title": "24-Team Expansion Test",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_14.webp",
          "caption": "Figure E: Re-clustered pods for a 24-country expansion"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Re-running the clustering map for **24 countries** (up from 20) visually proves the league scales gracefully without collapsing its travel structure."
          }
        ]
      },
      {
        "id": "nz_15",
        "num": 15,
        "stage": "Travel",
        "title": "Format Sensitivity Check",
        "page": 23,
        "isSlide": false,
        "pageLabel": "p. 23",
        "pageFull": "p. 23",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4.3.2 · SENSITIVITY",
          "headline": "Tests whether the chosen format still wins under shifted priorities.",
          "points": [
            "Checks robustness of format ranking",
            "Also outlines adapting Elo to basketball"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Whenever your model uses subjective weights, vary them and show **whether your top decision changes** — that distinguishes a strong paper from guesswork."
          }
        ]
      },
      {
        "id": "nz_16",
        "num": 16,
        "stage": "Polish & Oral",
        "title": "Hidden Metadata & URLs",
        "page": 26,
        "isSlide": false,
        "pageLabel": "p. 26",
        "pageFull": "p. 26",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "ANONYMITY CHECK · GOOGLE DOCS",
          "headline": "Exported PDF kept live `docs.google.com` links and author metadata.",
          "points": [
            "Inspect File → Properties before upload",
            "Slides PDF also kept author metadata"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 8:** Never leave live cloud-doc URLs or creator usernames inside PDF properties (our LaTeX template clears `pdfauthor={}` automatically)."
          }
        ]
      },
      {
        "id": "nz_17",
        "num": 17,
        "stage": "Polish & Oral",
        "title": "Academic Citation Format",
        "page": 28,
        "isSlide": false,
        "pageLabel": "p. 28",
        "pageFull": "p. 28",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/nz_17.webp",
          "caption": "Formatted academic reference on p. 28"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Citing peer-reviewed literature (`Bhattacharyya, 2016`, *Traveling Tournament Problem*) grounds your model in established mathematics — not just random blogs."
          }
        ]
      },
      {
        "id": "nz_18",
        "num": 18,
        "stage": "Polish & Oral",
        "title": "Candid AI Styling Log",
        "page": 28,
        "isSlide": false,
        "pageLabel": "p. 28",
        "pageFull": "p. 28",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/nz_18.webp",
          "caption": "AI use report logging table-box formatting advice (p. 28)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Even minor **Google Docs formatting help** (1×1 shaded assumption boxes) is honestly disclosed in the AI log — full transparency under **Prelim. Reg. 2**."
          }
        ]
      },
      {
        "id": "nz_19",
        "num": 19,
        "stage": "Polish & Oral",
        "title": "6,586-Char Dense Slide",
        "page": 13,
        "isSlide": true,
        "pageLabel": "Slide 13",
        "pageFull": "Slide 13",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/nz_19.webp",
          "caption": "Oral presentation Slide 13 (6,586 characters)"
        },
        "back": [
          {
            "tag": "ORAL FINALS TIP",
            "tone": "crimson",
            "text": "This single slide packs **6,586 characters** (deck mean `943`). Judges stop listening when forced to read a tiny wall of text — target **`~300` chars/slide**."
          }
        ]
      }
    ]
  },
  {
    "id": "kr2025",
    "num": "04",
    "logo": "sports",
    "label": "2025 · Paper 2",
    "caution": true,
    "stages": [
      "Overview",
      "Sport Choice",
      "Schedule",
      "Visuals",
      "Rule Traps"
    ],
    "cards": [
      {
        "id": "kr_01",
        "num": 1,
        "stage": "Overview",
        "title": "Excitement = Uncertainty",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/kr_01.webp",
          "caption": "Page 1 Summary opening (#2025017)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Smart central insight: a league is exciting when match outcomes are **unpredictable** — turns a fuzzy word into measurable probability."
          }
        ]
      },
      {
        "id": "kr_02",
        "num": 2,
        "stage": "Overview",
        "title": "Rule Slip 1: Missing Graphic",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_02.webp",
          "caption": "Page 3 jumps to TOC without the required 1p graphic"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "The 2025 prompt required a **1-page visual graphic** right before the body, yet Page 3 jumps straight to the Table of Contents."
          },
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "slate",
            "text": "Check every required deliverable off the prompt checklist on Day 4."
          }
        ]
      },
      {
        "id": "kr_03",
        "num": 3,
        "stage": "Overview",
        "title": "Rule Slip 2: Leftover ID",
        "page": 4,
        "isSlide": false,
        "pageLabel": "p. 4",
        "pageFull": "p. 4",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/kr_03.webp",
          "caption": "Unmasked Team 250048 inside Page 4 prose"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Internal regional ID **`250048`** was left inside the Introduction prose instead of the official blind ID **`2025017`**."
          },
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 8:** Use **only** the official EDB Team ID everywhere."
          }
        ]
      },
      {
        "id": "kr_04",
        "num": 4,
        "stage": "Overview",
        "title": "Determinant Flowchart",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_04.webp",
          "caption": "Figure 1: Flowchart of Determinant Analysis (p. 5)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "A compact horizontal **flowchart** links every factor to its sub-model before equations begin, keeping a 25-page report easy to navigate."
          }
        ]
      },
      {
        "id": "kr_05",
        "num": 5,
        "stage": "Sport Choice",
        "title": "Gini Equity Across Sports",
        "page": 7,
        "isSlide": false,
        "pageLabel": "p. 7",
        "pageFull": "p. 7",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_05.webp",
          "caption": "Figure 1 (renumbered): Gini coefficient by sport (p. 7)"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Borrows the **Gini coefficient** (economics inequality measure) to test which sport spreads top talent most evenly across countries."
          }
        ]
      },
      {
        "id": "kr_06",
        "num": 6,
        "stage": "Sport Choice",
        "title": "Combined SCS Ranking",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_06.webp",
          "caption": "Tables 3 & 4: Popularity and SCS index by sport (p. 8)"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Fuses Gini competitive equity with **Google Trends popularity** into one transparent `SCS` table ranking candidate sports objectively."
          }
        ]
      },
      {
        "id": "kr_07",
        "num": 7,
        "stage": "Sport Choice",
        "title": "Min-Max Normalization",
        "page": 9,
        "isSlide": false,
        "pageLabel": "p. 9",
        "pageFull": "p. 9",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4 · COMPARING UNITS",
          "headline": "Scales different sport indicators onto a common `0–1` range.",
          "formula": "x_norm = (x − x_min) / (x_max − x_min)",
          "points": [
            "Lets population & rank share one sum",
            "Simple and transparent"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "slate",
            "text": "Works cleanly when indicators have **bounded, outlier-free ranges**. Switch to `z`-scores or S-curves if one extreme country stretches the axis."
          }
        ]
      },
      {
        "id": "kr_08",
        "num": 8,
        "stage": "Schedule",
        "title": "Introducing Match Entropy",
        "page": 12,
        "isSlide": false,
        "pageLabel": "p. 12",
        "pageFull": "p. 12",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 5 · MEASURING SUSPENSE",
          "headline": "Entropy peaks when both teams have a 50% chance to win.",
          "formula": "H(p) = −p log₂(p) − (1 − p) log₂(1 − p)"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Given win probability `p` and loss `1 − p`, **Shannon Entropy** gives `1.0` bit for a coin-flip thriller and `0.0` bits for a guaranteed blowout."
          }
        ]
      },
      {
        "id": "kr_09",
        "num": 9,
        "stage": "Schedule",
        "title": "Jet-Lag Penalty Curve",
        "page": 13,
        "isSlide": false,
        "pageLabel": "p. 13",
        "pageFull": "p. 13",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_09.webp",
          "caption": "Figure 5: Travel-distance score curve S (p. 13)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Models flight distance and jet-lag drop-off with a smooth **piecewise decay curve** instead of an unrealistic cliff edge."
          }
        ]
      },
      {
        "id": "kr_10",
        "num": 10,
        "stage": "Schedule",
        "title": "Time-Zone Viewing Windows",
        "page": 16,
        "isSlide": false,
        "pageLabel": "p. 16",
        "pageFull": "p. 16",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_10.webp",
          "caption": "Figure 6: Overlapping live-viewing window diagram (p. 16)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Simple **linear inequalities** (`10 ≤ T_A ≤ 22`, `17 ≤ T_B ≤ 26`) visualize overlapping broadcast hours for two continents in one clean diagram."
          }
        ]
      },
      {
        "id": "kr_11",
        "num": 11,
        "stage": "Visuals",
        "title": "Multi-Round Gantt Chart",
        "page": 19,
        "isSlide": false,
        "pageLabel": "p. 19",
        "pageFull": "p. 19",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_11.webp",
          "caption": "Figure 9: Gantt chart for Rounds 1, 2, and 9 (p. 19)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "A **Gantt timeline** turns an abstract optimization output into a real schedule an organiser could hand straight to teams."
          }
        ]
      },
      {
        "id": "kr_12",
        "num": 12,
        "stage": "Visuals",
        "title": "Global Flight Path Map",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_12.webp",
          "caption": "Figure 10: Round 1 global travel paths map (p. 20)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Plotting Round 1 travel arcs on a world map immediately lets readers verify distance realism — notice the **duplicate \"Figure 10\" caption** below as a reminder to use LaTeX auto-numbering."
          }
        ]
      },
      {
        "id": "kr_13",
        "num": 13,
        "stage": "Visuals",
        "title": "Entropy vs. Win Prob.",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_13.webp",
          "caption": "Figure 11: Shannon Entropy vs. win probability (p. 21)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Plotting the symmetric arch `H(p)` peaking at `p = 0.5` explains information theory visually even to a judge from outside computer science."
          }
        ]
      },
      {
        "id": "kr_14",
        "num": 14,
        "stage": "Visuals",
        "title": "Linear Entropy Line",
        "page": 22,
        "isSlide": false,
        "pageLabel": "p. 22",
        "pageFull": "p. 22",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_14.webp",
          "caption": "Figure 12: Rounds vs. average Shannon Entropy (p. 22)"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Figure 12 is a **straight line sloping downward** (not a bent elbow curve). The team picked **`N = 9` rounds** from the **8–9 month calendar window**, not a kink in the graph."
          }
        ]
      },
      {
        "id": "kr_15",
        "num": 15,
        "stage": "Visuals",
        "title": "Cross-Sport Validation",
        "page": 24,
        "isSlide": false,
        "pageLabel": "p. 24",
        "pageFull": "p. 24",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_15.webp",
          "caption": "Figure 13: Prediction accuracy tested on football (p. 24)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Testing the model's `d`-value accuracy on **football, basketball, and baseball** proves the framework transfers beyond volleyball."
          }
        ]
      },
      {
        "id": "kr_16",
        "num": 16,
        "stage": "Rule Traps",
        "title": "Rule Slip 3: Over Page Cap",
        "page": 26,
        "isSlide": false,
        "pageLabel": "p. 26",
        "pageFull": "p. 26",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/kr_16.webp",
          "caption": "Conclusion still running on Page 26 of 43"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Body spills onto **Page 26** — **2 pages over** the 24-page IMMC cap (and far past **MMCSS's 21-page total limit** under **Prelim. Reg. 6**)."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Never ignore an overflow warning; excess pages risk penalty or being unread."
          }
        ]
      },
      {
        "id": "kr_17",
        "num": 17,
        "stage": "Rule Traps",
        "title": "Raster Code Screenshots",
        "page": 28,
        "isSlide": false,
        "pageLabel": "p. 28",
        "pageFull": "p. 28",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "APPENDICES · TRIMMED IN ARCHIVE",
          "headline": "Original submission pasted blurry image screenshots of raw code.",
          "points": [
            "15 appendix pages stripped locally",
            "Use clean vector charts & flowcharts"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Regs. 7 & 9:** Avoid raw code dumps and heavy raster screenshots — they inflate PDF size above `< 10 MB` without adding insight."
          }
        ]
      },
      {
        "id": "kr_18",
        "num": 18,
        "stage": "Rule Traps",
        "title": "Clean Slide & School Name",
        "page": 6,
        "isSlide": true,
        "pageLabel": "Slide 6",
        "pageFull": "Slide 6",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/kr_18.webp",
          "caption": "Oral presentation Slide 6 with bottom nav bar"
        },
        "back": [
          {
            "tag": "ORAL FINALS TIP",
            "tone": "navy",
            "text": "Strong visual slide (`~441` chars/slide mean) with a crisp **bottom progress bar** guiding listeners through the talk."
          },
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "Remove all **school names and logos** in Hong Kong MMCSS Oral Finals (**Briefing p. 21**)."
          }
        ]
      }
    ]
  },
  {
    "id": "s3_2026",
    "num": "05",
    "logo": "wildlife",
    "label": "2026 · Paper 1",
    "caution": false,
    "stages": [
      "Overview",
      "Spatial Triad",
      "Greedy Solver",
      "Stress Tests",
      "Transfer & Oral"
    ],
    "cards": [
      {
        "id": "s3_01",
        "num": 1,
        "stage": "Overview",
        "title": "Grade-9 Abstract Standard",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/s3_01.webp",
          "caption": "Abstract excerpt stating exact unit counts on p. 1"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Written by **three Grade-9 (F.3-equivalent) students**. Puts exact optimal numbers right on Page 1: **`39` patrol squads, `9` drones, `59` cameras, and `15` volunteer teams** (`122` total units)."
          }
        ]
      },
      {
        "id": "s3_02",
        "num": 2,
        "stage": "Overview",
        "title": "Threats & Assets Graphic",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3 · Page 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_02.webp",
          "caption": "Figure 1.1: Threats matched with deployable assets"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Maps park threats directly onto heterogeneous assets before any algebra, giving busy judges an instant mental picture of Etosha."
          }
        ]
      },
      {
        "id": "s3_03",
        "num": 3,
        "stage": "Overview",
        "title": "End-to-End Workflow",
        "page": 5,
        "isSlide": false,
        "pageLabel": "p. 5",
        "pageFull": "p. 5 · Page 3",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_03.webp",
          "caption": "Figure 1.2: Holistic modelling & optimization workflow"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "A **clean single-figure roadmap** showing how Risk Matrix → Spatial Triad → Greedy Solver → Dynamic Scenarios connect makes a 20-page paper effortless to follow."
          }
        ]
      },
      {
        "id": "s3_04",
        "num": 4,
        "stage": "Overview",
        "title": "Clean Notation Table",
        "page": 6,
        "isSlide": false,
        "pageLabel": "p. 6",
        "pageFull": "p. 6 · Page 4",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_04.webp",
          "caption": "Table 3.1: Key Mathematical Variables & Notations"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Groups variables by role (parameters vs. **Decision Variables** like `N_vol`) so readers never confuse fixed inputs with solver outputs."
          }
        ]
      },
      {
        "id": "s3_05",
        "num": 5,
        "stage": "Spatial Triad",
        "title": "Spatial Grid Discretization",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8 · Page 6",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_05.webp",
          "caption": "Figure 4.2: Spatial discretization of Etosha National Park"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Divides a vast `22,935 km²` park into manageable grid cells so every patch gets its own risk value and asset count."
          }
        ]
      },
      {
        "id": "s3_06",
        "num": 6,
        "stage": "Spatial Triad",
        "title": "Diminishing Returns Formula",
        "page": 9,
        "isSlide": false,
        "pageLabel": "p. 9",
        "pageFull": "p. 9 · Page 7",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "SECTION 4 · COVERAGE DECAY",
          "headline": "Adding a 1st ranger helps hugely; adding a 10th helps far less.",
          "formula": "Coverage(r, c) = 1 − exp(−S_ranger(r, c))",
          "points": [
            "Always bounded in [0, 1)",
            "Naturally spreads patrols across hotspots"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "Use `1 − e^(−S)` whenever doubling effort **never** pushes coverage past 100% — it guarantees smooth saturation between `0` and `1`."
          }
        ]
      },
      {
        "id": "s3_07",
        "num": 7,
        "stage": "Spatial Triad",
        "title": "Point–Area–Line Triad",
        "page": 10,
        "isSlide": false,
        "pageLabel": "p. 10",
        "pageFull": "p. 10 · Page 8",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_07.webp",
          "caption": "Figure 4.3: Point–Area–Line Spatial Triad framework"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Memorable naming: **Point** (waterholes), **Area** (habitat zones), and **Line** (perimeter fence). Clear metaphors help judges recall your model hours later."
          }
        ]
      },
      {
        "id": "s3_08",
        "num": 8,
        "stage": "Spatial Triad",
        "title": "Triad Metrics Summary",
        "page": 11,
        "isSlide": false,
        "pageLabel": "p. 11",
        "pageFull": "p. 11 · Page 9",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_08.webp",
          "caption": "Table 4.2: Summary of Spatial Triad protection metrics"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "A compact table putting each sub-index (`API`, `HPI`, `BII`), formula, and weight side by side saves readers from flipping backward through 4 pages."
          }
        ]
      },
      {
        "id": "s3_09",
        "num": 9,
        "stage": "Greedy Solver",
        "title": "Why Transparent Greedy Wins",
        "page": 13,
        "isSlide": false,
        "pageLabel": "p. 13",
        "pageFull": "p. 13 · Page 11",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "OPTIMIZATION · ALGORITHM CHOICE",
          "headline": "At each step, deploy whichever unit gives the highest gain per cost.",
          "formula": "Pick asset maximizing  ΔF / ΔCost",
          "points": [
            "Fast, deterministic, easy to explain",
            "Tracks exact diminishing returns"
          ]
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "A **transparent greedy heuristic** you fully understand and validate beats an unconverged black-box solver nobody on your team can defend in Q&A."
          }
        ]
      },
      {
        "id": "s3_10",
        "num": 10,
        "stage": "Greedy Solver",
        "title": "Grounded Field Parameters",
        "page": 14,
        "isSlide": false,
        "pageLabel": "p. 14",
        "pageFull": "p. 14 · Page 12",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "TABLE 5.2 · REALISTIC INPUTS",
          "headline": "Every speed, shift length, and unit cost is stated upfront.",
          "points": [
            "States exact code baseline values",
            "Prevents hidden hard-coded numbers"
          ]
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Explicit baseline settings (`2.0 km/h` patrol speed, `8.0 h` shifts, `4.0 h` volunteer shifts) make your optimization reproducible and ready for sensitivity testing."
          }
        ]
      },
      {
        "id": "s3_11",
        "num": 11,
        "stage": "Greedy Solver",
        "title": "122-Step Greedy Curve",
        "page": 14,
        "isSlide": false,
        "pageLabel": "p. 14",
        "pageFull": "p. 14 · Page 12",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_11.webp",
          "caption": "Figure 5.2 & Table 5.3: 122-step greedy evolution"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Forces the **first `6` baseline units**, then adds **`116` marginal steps** (`122` total), lifting overall score `F*` from **`0.110` to `0.787`**."
          }
        ]
      },
      {
        "id": "s3_12",
        "num": 12,
        "stage": "Greedy Solver",
        "title": "Optimal Deployment Map",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15 · Page 13",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_12.webp",
          "caption": "Figure 5.3: Optimal Etosha resource deployment map"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Places all four asset symbols directly on the park map so rangers can see *where* squads, drones, cameras, and volunteers actually go."
          }
        ]
      },
      {
        "id": "s3_13",
        "num": 13,
        "stage": "Stress Tests",
        "title": "Four Seasonal Scenarios",
        "page": 16,
        "isSlide": false,
        "pageLabel": "p. 16",
        "pageFull": "p. 16 · Page 14",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_13.webp",
          "caption": "Figure 6.1: Four temporal vulnerability scenarios"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Tests dry season (86 waterholes concentrating wildlife), wet season, wildfire, and high-poaching shocks instead of assuming static year-round risk."
          }
        ]
      },
      {
        "id": "s3_14",
        "num": 14,
        "stage": "Stress Tests",
        "title": "Inverse Optimization",
        "page": 17,
        "isSlide": false,
        "pageLabel": "p. 17",
        "pageFull": "p. 17 · Page 15",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_14.webp",
          "caption": "Figure 6.2: Minimizing active personnel for target F*"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Flipping the question — *\"what is the **minimum staff** needed to hit target score `F*`?\"* — produces actionable hiring advice for park budgets."
          }
        ]
      },
      {
        "id": "s3_15",
        "num": 15,
        "stage": "Stress Tests",
        "title": "Dual Tornado Sensitivity",
        "page": 18,
        "isSlide": false,
        "pageLabel": "p. 18",
        "pageFull": "p. 18 · Page 16",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_15.webp",
          "caption": "Figure 7.1: Tornado sensitivity (±10% to ±50% shifts)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Ranks parameters visually from widest swing to narrowest using **Tornado charts**."
          },
          {
            "tag": "TRAP TO AVOID",
            "tone": "crimson",
            "text": "Notice bars use **mixed `±10% to ±50%` shifts** — warn readers, because larger input shifts naturally look wider."
          }
        ]
      },
      {
        "id": "s3_16",
        "num": 16,
        "stage": "Stress Tests",
        "title": "Prose vs. Chart Slip",
        "page": 18,
        "isSlide": false,
        "pageLabel": "p. 18",
        "pageFull": "p. 18 · Page 16",
        "caution": true,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/s3_16.webp",
          "caption": "Prose line above Figure 7.1 contradicting the ±3.9% bar"
        },
        "back": [
          {
            "tag": "SPOT THE FLAW",
            "tone": "crimson",
            "text": "Text here claims impacts stay **\"strictly under 2%\"**, yet the top Tornado bar immediately below reads **`−3.9%` / `+3.4%`**."
          },
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "slate",
            "text": "Re-read prose after every chart regeneration — numbers drift after late re-runs."
          }
        ]
      },
      {
        "id": "s3_17",
        "num": 17,
        "stage": "Transfer & Oral",
        "title": "Cross-Continent Adaptation",
        "page": 21,
        "isSlide": false,
        "pageLabel": "p. 21",
        "pageFull": "p. 21 · Page 19",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_17.webp",
          "caption": "Figure 9.1: Adapting framework to a second national park"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Compares Etosha directly against a second park on another continent and maps changed parameters cleanly — proves the model is not single-site curve fitting."
          }
        ]
      },
      {
        "id": "s3_18",
        "num": 18,
        "stage": "Transfer & Oral",
        "title": "Strategic Triage Insight",
        "page": 24,
        "isSlide": false,
        "pageLabel": "p. 24",
        "pageFull": "p. 24 · Page 22",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "CONCLUSION · REAL-WORLD LOGIC",
          "headline": "The algorithm deliberately leaves vast low-risk salt pans empty.",
          "points": [
            "Concentrates scarce staff on hotspots",
            "Matches real conservation policy"
          ]
        },
        "back": [
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Translating solver output into **plain operational wisdom** (*triage beats spreading rangers thin*) elevates a math report into decision support."
          }
        ]
      },
      {
        "id": "s3_19",
        "num": 19,
        "stage": "Transfer & Oral",
        "title": "The 11.37 MiB PNG Trap",
        "page": 26,
        "isSlide": false,
        "pageLabel": "p. 26",
        "pageFull": "p. 26 · Page 24",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "MMCSS FILE-SIZE WARNING",
          "headline": "Just 5 uncompressed PNG images total `11.37 MiB` (PDF is `16.4 MB`).",
          "points": [
            "Top 5 PNGs alone = 11.37 MiB",
            "Also strip partial C++ code off p. 26"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 9:** MMCSS rejects files over **`10 MB`**. Export line charts as vector PDF/SVG and compress raster maps to JPEG/optimized PNG before compiling."
          }
        ]
      },
      {
        "id": "s3_20",
        "num": 20,
        "stage": "Transfer & Oral",
        "title": "307-Char Oral Benchmark",
        "page": 12,
        "isSlide": true,
        "pageLabel": "Slide 12",
        "pageFull": "Slide 12 · Slide 05/57",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/s3_20.webp",
          "caption": "Oral Slide 05/57 (~307 chars/slide deck average)"
        },
        "back": [
          {
            "tag": "ORAL FINALS TIP",
            "tone": "navy",
            "text": "Deck averages **`307` characters per slide** (less than a third of `#2025006`'s `943`). Let visuals fill the screen while your voice carries the story."
          }
        ]
      }
    ]
  },
  {
    "id": "w25_2026",
    "num": "06",
    "logo": "wildlife",
    "label": "2026 · Paper 2",
    "caution": false,
    "stages": [
      "Overview",
      "Spatial & Risk",
      "MILP Model",
      "Results",
      "Critique & AI"
    ],
    "cards": [
      {
        "id": "w25_01",
        "num": 1,
        "stage": "Overview",
        "title": "Blind Header & Key Numbers",
        "page": 1,
        "isSlide": false,
        "pageLabel": "p. 1",
        "pageFull": "p. 1",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/w25_01.webp",
          "caption": "Quantified baseline paragraph in Page 1 Summary"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Clean blind header (`1 of 72`, zero school name) plus exact Page-1 package counts: **`10` patrol routes, `4` drone sorties, and `12` sensor sites**."
          }
        ]
      },
      {
        "id": "w25_02",
        "num": 2,
        "stage": "Overview",
        "title": "Realistic Executive Memo",
        "page": 2,
        "isSlide": false,
        "pageLabel": "p. 2",
        "pageFull": "p. 2",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/w25_02.webp",
          "caption": "Staffing recommendation excerpt on Page 2"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Connects model outputs straight to **Etosha's 295 staff members** and contrasts what a bigger `417`-staff budget would gain — reads like a real consultancy brief."
          }
        ]
      },
      {
        "id": "w25_03",
        "num": 3,
        "stage": "Overview",
        "title": "Overview Infographic",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_03.webp",
          "caption": "Full-page Overview Infographic (p. 3)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "This full-page **Overview Infographic** synthesizes spatial inputs, joint detection, optimization, and headline scenarios so a judge grasps the whole paper in 20 seconds."
          }
        ]
      },
      {
        "id": "w25_04",
        "num": 4,
        "stage": "Overview",
        "title": "6.55 MiB Single Image Trap",
        "page": 3,
        "isSlide": false,
        "pageLabel": "p. 3",
        "pageFull": "p. 3",
        "caution": true,
        "cover": {
          "kind": "summary",
          "kicker": "FILE-SIZE AUDIT · PAGE 3 PNG",
          "headline": "Page 3's single `4133×5847` PNG weighs **`6.55 MiB`** on its own.",
          "points": [
            "4133×5847 uncompressed raster = 6.55 MiB",
            "Downscaling keeps sharp text under 1 MB"
          ]
        },
        "back": [
          {
            "tag": "MMCSS RULE",
            "tone": "crimson",
            "text": "**Prelim. Reg. 9:** One oversized PNG ate half of this `13.7 MB` PDF. Resize posters to **`~1800–2200 px` wide** so your whole report stays safely under `10 MB`."
          }
        ]
      },
      {
        "id": "w25_05",
        "num": 5,
        "stage": "Spatial & Risk",
        "title": "Detection ≠ Protection",
        "page": 6,
        "isSlide": false,
        "pageLabel": "p. 6",
        "pageFull": "p. 6",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PROBLEM FRAMING · KEY DISTINCTION",
          "headline": "Spotting a poacher helps only if rangers arrive in time.",
          "formula": "Protection = Detection × Response(travel time)"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Separating **detection probability** from **physical response probability** is what stops a solver from wasting cameras in unreachable wilderness."
          }
        ]
      },
      {
        "id": "w25_06",
        "num": 6,
        "stage": "Spatial & Risk",
        "title": "996 Cells + Road Graph",
        "page": 7,
        "isSlide": false,
        "pageLabel": "p. 7",
        "pageFull": "p. 7",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_06.webp",
          "caption": "Figure 1: Hybrid 5 km × 5 km grid and road network"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Hybrid spatial structure: **`996` square cells (`5 km × 5 km`)** store risk and wildlife value, while a **road network graph** drives travel speeds."
          },
          {
            "tag": "LIMITATION",
            "tone": "slate",
            "text": "Briefly explain *why* `5 km` beats `1 km` (runtime) or `20 km` (too blurry)."
          }
        ]
      },
      {
        "id": "w25_07",
        "num": 7,
        "stage": "Spatial & Risk",
        "title": "Dry vs. Wet Consequence",
        "page": 8,
        "isSlide": false,
        "pageLabel": "p. 8",
        "pageFull": "p. 8",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_07.webp",
          "caption": "Figure 2: Dry-season vs. wet-season consequence surfaces"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Side-by-side heatmaps show wildlife value collapsing tightly around **waterholes in the dry season** — immediately justifying seasonal redeployment."
          }
        ]
      },
      {
        "id": "w25_08",
        "num": 8,
        "stage": "Spatial & Risk",
        "title": "Terrain-Aware Mobility",
        "page": 11,
        "isSlide": false,
        "pageLabel": "p. 11",
        "pageFull": "p. 11",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_08.webp",
          "caption": "Figure 4: Elevation, slope, and travel-time surfaces"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Converts elevation and slope into **actual travel time** instead of flat Euclidean straight-line distance — realistic physics without heavy equations."
          }
        ]
      },
      {
        "id": "w25_09",
        "num": 9,
        "stage": "MILP Model",
        "title": "Why Probabilities Never Add",
        "page": 13,
        "isSlide": false,
        "pageLabel": "p. 13",
        "pageFull": "p. 13",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "PROBABILITY CHECK · COMMON ERROR",
          "headline": "Adding two chances (`0.6 + 0.7 = 1.3`) breaks probability > 100%.",
          "formula": "P(detect) = 1 − (1 − p_patrol)(1 − p_drone)(1 − p_sensor)",
          "points": [
            "Captures overlapping diminishing returns",
            "Assumes independent detection errors"
          ]
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Compute the chance that **all three assets miss**, then subtract from `1` — clean F.3 probability that guarantees values stay strictly inside `[0, 1]`."
          }
        ]
      },
      {
        "id": "w25_10",
        "num": 10,
        "stage": "MILP Model",
        "title": "Three Asset Footprints",
        "page": 13,
        "isSlide": false,
        "pageLabel": "p. 13",
        "pageFull": "p. 13",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_10.webp",
          "caption": "Figure 5: Patrol, drone, and sensor coverage libraries"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Showing patrol routes, drone sweeps, and fixed sensor rings together visually explains why mixing asset types beats buying only one kind."
          }
        ]
      },
      {
        "id": "w25_11",
        "num": 11,
        "stage": "MILP Model",
        "title": "Reachable Monitoring Map",
        "page": 14,
        "isSlide": false,
        "pageLabel": "p. 14",
        "pageFull": "p. 14",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_11.webp",
          "caption": "Figure 6: Monitoring discounted by response reachability"
        },
        "back": [
          {
            "tag": "KEY IDEA",
            "tone": "navy",
            "text": "Visual proof of `Detection × Response`: remote bright dots fade once multiplied by response probability when ranger camps are far away."
          }
        ]
      },
      {
        "id": "w25_12",
        "num": 12,
        "stage": "MILP Model",
        "title": "Whole-Number Decisions",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "OPTIMIZATION · INTEGER VARIABLES",
          "headline": "You cannot deploy `2.43` ranger trucks or `0.6` drones.",
          "points": [
            "Binary 0/1 route selection",
            "Respects exact budget & staffing caps"
          ]
        },
        "back": [
          {
            "tag": "WHEN TO USE",
            "tone": "navy",
            "text": "When items come in indivisible units or yes/no route choices (`y_r, z_d, x_s ∈ {0, 1}`), formulate an **Integer Program (MILP)** instead of continuous linear algebra."
          }
        ]
      },
      {
        "id": "w25_13",
        "num": 13,
        "stage": "MILP Model",
        "title": "Linearized Surrogate MILP",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/w25_13.webp",
          "caption": "Linearized MILP formulation constraints on p. 15"
        },
        "back": [
          {
            "tag": "HOW IT WORKS",
            "tone": "navy",
            "text": "Uses pre-built route libraries and **replaces the curved joint-detection formula with straight-line segments (`pp. 14–15`)** to obtain a tractable **linearized model** (MILP)."
          }
        ]
      },
      {
        "id": "w25_14",
        "num": 14,
        "stage": "MILP Model",
        "title": "Honest Optimality Scope",
        "page": 15,
        "isSlide": false,
        "pageLabel": "p. 15",
        "pageFull": "p. 15",
        "caution": false,
        "cover": {
          "kind": "summary",
          "kicker": "MILP VS. GREEDY · TRADE-OFF",
          "headline": "Exact optimality applies strictly to the linearized approximation.",
          "points": [
            "No model is exact to raw reality",
            "Always state what your solver optimizes"
          ]
        },
        "back": [
          {
            "tag": "LIMITATION",
            "tone": "crimson",
            "text": "A MILP solver guarantees the optimum of its **straight-line segments and pre-built route library** — not the untouched original curved product formula."
          },
          {
            "tag": "JUDGE VIEW",
            "tone": "navy",
            "text": "Contrast cleanly with `#2026033`'s simpler greedy loop."
          }
        ]
      },
      {
        "id": "w25_15",
        "num": 15,
        "stage": "Results",
        "title": "Scenario Scorecard Table",
        "page": 17,
        "isSlide": false,
        "pageLabel": "p. 17",
        "pageFull": "p. 17",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_15.webp",
          "caption": "Table 1: Scenario-level Etosha protection results (p. 17)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Clean, consistent 3-decimal rounding (**`0.148`**, **`0.136`**, **`0.129`**) lets judges compare Dry, Wet, and Combined regimes instantly."
          }
        ]
      },
      {
        "id": "w25_16",
        "num": 16,
        "stage": "Results",
        "title": "Optimal Asset Placement",
        "page": 17,
        "isSlide": false,
        "pageLabel": "p. 17",
        "pageFull": "p. 17",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_16.webp",
          "caption": "Figure 8: Optimal layered asset deployment maps (p. 17)"
        },
        "back": [
          {
            "tag": "WHY IT WORKS",
            "tone": "navy",
            "text": "Pairing Table 1 directly above Figure 8 connects *what score we achieved* with *exact physical placement* on one page."
          }
        ]
      },
      {
        "id": "w25_17",
        "num": 17,
        "stage": "Results",
        "title": "Fire-Year Stress Test",
        "page": 20,
        "isSlide": false,
        "pageLabel": "p. 20",
        "pageFull": "p. 20",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_17.webp",
          "caption": "Table 3: Combined-scenario stress-test ranking (p. 20)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Stress-testing extreme failure modes (**sensor dropout `−2.0%`**, **drone loss**, **fire year `−5.4%`**) reveals which resource hurts most when disrupted."
          },
          {
            "tag": "GOOD MOVE",
            "tone": "slate",
            "text": "Cite exact table numbers — Table 3 sits three pages after Table 1."
          }
        ]
      },
      {
        "id": "w25_18",
        "num": 18,
        "stage": "Critique & AI",
        "title": "Park Adaptation Table",
        "page": 23,
        "isSlide": false,
        "pageLabel": "p. 23",
        "pageFull": "p. 23",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "visual",
          "img": "pages/crops/w25_18.webp",
          "caption": "Table 4: Structured generalization checklist (p. 23)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "A **component-by-component adaptation table** makes transferring your model to a new city or park look engineered rather than improvised."
          }
        ]
      },
      {
        "id": "w25_19",
        "num": 19,
        "stage": "Critique & AI",
        "title": "Literature Citations Check",
        "page": 25,
        "isSlide": false,
        "pageLabel": "p. 25",
        "pageFull": "p. 25",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/w25_19.webp",
          "caption": "References excerpt showing DOIs and web entries (p. 25)"
        },
        "back": [
          {
            "tag": "GOOD MOVE",
            "tone": "navy",
            "text": "Blends peer-reviewed ecology journals (with DOIs) and NASA/Copernicus satellite datasets."
          },
          {
            "tag": "LIMITATION",
            "tone": "slate",
            "text": "Add consistent retrieval dates for every dynamic/undated webpage — some lines include `March 19, 2026`, others omit it."
          }
        ]
      },
      {
        "id": "w25_20",
        "num": 20,
        "stage": "Critique & AI",
        "title": "5-Page Transparent AI Log",
        "page": 27,
        "isSlide": false,
        "pageLabel": "p. 27",
        "pageFull": "p. 27",
        "caution": false,
        "cover": {
          "kind": "image",
          "subkind": "excerpt",
          "img": "pages/crops/w25_20.webp",
          "caption": "Opening of the 5-page AI Use Report (pp. 27–31)"
        },
        "back": [
          {
            "tag": "TRY THIS IN OUR PAPER",
            "tone": "navy",
            "text": "Logs exact AI model versions (**Perplexity AI GPT 5.4**, **Gemini 3.1 Pro**), actual prompts, and purpose — meets **MMCSS Prelim. Reg. 2** cleanly."
          }
        ]
      }
    ]
  }
];

  root.WYHK_DATA = Object.freeze({ FOLDERS: FOLDERS });
})(typeof window !== 'undefined' ? window : this);
