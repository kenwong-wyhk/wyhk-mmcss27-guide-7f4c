/* WYHK MMCSS 2026/27 Holiday Winning-Papers Flashcard Guide (v4) — Data Module
 * Classic global script (works offline on file:// and online on https://).
 * Student names are encrypted with SHA-256 CTR keystream; zero plaintext names stored.
 */
(function (root) {
  'use strict';

  var PASSCODE_VERIFY_SHA256 = "9a8fef20ad878af2023aa72d20c780d5328fddad3ea54af3f484098ddb23eeee";

  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8ToBytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
      }
      if (c < 0x80) {
        bytes.push(c);
      } else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c < 0x10000) {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      } else {
        bytes.push(
          0xf0 | (c >> 18),
          0x80 | ((c >> 12) & 0x3f),
          0x80 | ((c >> 6) & 0x3f),
          0x80 | (c & 0x3f)
        );
      }
    }
    return bytes;
  }

  function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
    }
    var out = '';
    var i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++];
      if (b0 < 0x80) {
        out += String.fromCharCode(b0);
      } else if ((b0 & 0xe0) === 0xc0) {
        out += String.fromCharCode(((b0 & 0x1f) << 6) | (bytes[i++] & 0x3f));
      } else if ((b0 & 0xf0) === 0xe0) {
        out += String.fromCharCode(
          ((b0 & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f)
        );
      } else {
        var cp =
          ((b0 & 0x07) << 18) |
          ((bytes[i++] & 0x3f) << 12) |
          ((bytes[i++] & 0x3f) << 6) |
          (bytes[i++] & 0x3f);
        cp -= 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function sha256Bytes(str) {
    var msg = utf8ToBytes(str);
    var bitLen = msg.length * 8;
    msg.push(0x80);
    while (msg.length % 64 !== 56) msg.push(0);
    var hi = Math.floor(bitLen / 0x100000000);
    var lo = bitLen >>> 0;
    msg.push(
      (hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff,
      (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff
    );

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    var w = new Array(64);

    for (var offset = 0; offset < msg.length; offset += 64) {
      var j;
      for (j = 0; j < 16; j++) {
        var o = offset + j * 4;
        w[j] = ((msg[o] << 24) | (msg[o + 1] << 16) | (msg[o + 2] << 8) | msg[o + 3]) >>> 0;
      }
      for (j = 16; j < 64; j++) {
        var s0 = ((w[j - 15] >>> 7) | (w[j - 15] << 25)) ^ ((w[j - 15] >>> 18) | (w[j - 15] << 14)) ^ (w[j - 15] >>> 3);
        var s1 = ((w[j - 2] >>> 17) | (w[j - 2] << 15)) ^ ((w[j - 2] >>> 19) | (w[j - 2] << 13)) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (j = 0; j < 64; j++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + SHA256_K[j] + w[j]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    var words = [h0, h1, h2, h3, h4, h5, h6, h7];
    var out = [];
    for (var k = 0; k < 8; k++) {
      out.push((words[k] >>> 24) & 0xff, (words[k] >>> 16) & 0xff, (words[k] >>> 8) & 0xff, words[k] & 0xff);
    }
    return out;
  }

  function sha256Hex(str) {
    var bytes = sha256Bytes(str);
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    }
    return hex;
  }

  function hexToBytes(hex) {
    var out = [];
    for (var i = 0; i < hex.length; i += 2) {
      out.push(parseInt(hex.slice(i, i + 2), 16));
    }
    return out;
  }

  var DOCS = {
  "cuhk": {
    "title": "CUHK MMCSS & M3C Excerpts",
    "file": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
    "offsetType": "plus1_slide",
    "sizeLabel": "4.90 MiB",
    "pages": 28
  },
  "pet_prompt": {
    "title": "2024 Picking the Perfect Pet — Official Prompt",
    "file": "2024_Pet_Problem.pdf",
    "offsetType": "none",
    "sizeLabel": "0.65 MiB",
    "pages": 8
  },
  "pk2024": {
    "title": "Team #2024020 (Pui Kiu, HK) — Report Body",
    "file": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
    "offsetType": "none",
    "sizeLabel": "1.46 MiB",
    "pages": 26
  },
  "sz2024": {
    "title": "Team #2024030 (Blind — SH, SZ & NY) — Report Body",
    "file": "2024_Pet_SZ_2024030_Body.pdf",
    "offsetType": "minus2_from3",
    "sizeLabel": "0.71 MiB",
    "pages": 24
  },
  "sports_prompt": {
    "title": "2025 Global Sports League — Official Prompt",
    "file": "2025_Sports_Problem.pdf",
    "offsetType": "none",
    "sizeLabel": "0.67 MiB",
    "pages": 8
  },
  "nz2025": {
    "title": "Team #2025006 (Macleans, NZ) — Report Body",
    "file": "2025_Sports_NZ_2025006_Body.pdf",
    "offsetType": "none",
    "sizeLabel": "3.36 MiB",
    "pages": 30
  },
  "nz2025_sl": {
    "title": "Team #2025006 (Macleans, NZ) — Oral Slides",
    "file": "2025_Sports_NZ_2025006_Slides.pdf",
    "offsetType": "none",
    "sizeLabel": "1.52 MiB",
    "pages": 41
  },
  "kr2025": {
    "title": "Team #2025017 (KMLA, Korea) — Report Body",
    "file": "2025_Sports_KR_2025017_Body.pdf",
    "offsetType": "none",
    "sizeLabel": "3.66 MiB",
    "pages": 28
  },
  "kr2025_sl": {
    "title": "Team #2025017 (KMLA, Korea) — Oral Slides",
    "file": "2025_Sports_KR_2025017_Slides.pdf",
    "offsetType": "none",
    "sizeLabel": "1.30 MiB",
    "pages": 41
  },
  "wildlife_prompt": {
    "title": "2026 Protecting Wildlife at Scale — Official Prompt",
    "file": "2026_Wildlife_Problem.pdf",
    "offsetType": "none",
    "sizeLabel": "4.09 MiB",
    "pages": 10
  },
  "s3_2026": {
    "title": "Team #2026033 (SHSID, Grade 9) — Report Body",
    "file": "2026_Wildlife_S3_2026033_Body.pdf",
    "offsetType": "minus2_from3",
    "sizeLabel": "15.65 MiB (16.41 MB)",
    "pages": 26
  },
  "s3_2026_sl": {
    "title": "Team #2026033 (SHSID, Grade 9) — Oral Slides",
    "file": "2026_Wildlife_S3_2026033_Slides.pdf",
    "offsetType": "s3_slide",
    "sizeLabel": "8.29 MiB",
    "pages": 64
  },
  "w25_2026": {
    "title": "Team #2026025 (Blind Finalist) — Report Body",
    "file": "2026_Wildlife_2026025_Body.pdf",
    "offsetType": "none",
    "sizeLabel": "13.08 MiB (13.72 MB)",
    "pages": 31
  }
};

  var GROUPS = [
  {
    "id": "grp_warmup",
    "code": "0",
    "title": "Warm-Up: Judging Criteria & Past HK Excerpts",
    "requirement": "Required (complete Folder 00)",
    "reqType": "all",
    "promptSlug": null,
    "promptLabel": null,
    "subtitle": "Learn how CUHK judges grade every report before opening a full student paper.",
    "folderIds": [
      "cuhk"
    ]
  },
  {
    "id": "grp_2024",
    "code": "1",
    "title": "2024 · Picking the Perfect Pet",
    "requirement": "Complete at least 1 folder",
    "reqType": "any1",
    "promptSlug": "pet_prompt",
    "promptLabel": "Read 2024 Prompt (8 pp)",
    "subtitle": "Compare a local Hong Kong team using triangle geometry with an anonymous LaTeX report.",
    "folderIds": [
      "pk2024",
      "sz2024"
    ]
  },
  {
    "id": "grp_2025",
    "code": "2",
    "title": "2025 · Global Sports League",
    "requirement": "Complete at least 1 folder",
    "reqType": "any1",
    "promptSlug": "sports_prompt",
    "promptLabel": "Read 2025 Prompt (8 pp)",
    "subtitle": "Compare linked models written in Google Docs against a strong math report with rule slips.",
    "folderIds": [
      "nz2025",
      "kr2025"
    ]
  },
  {
    "id": "grp_2026",
    "code": "3",
    "title": "2026 · Protecting Wildlife at Scale",
    "requirement": "Complete at least 1 folder",
    "reqType": "any1",
    "promptSlug": "wildlife_prompt",
    "promptLabel": "Read 2026 Prompt (10 pp)",
    "subtitle": "Compare three Grade-9 students using a step-by-step greedy loop against an exact grid optimization report.",
    "folderIds": [
      "s3_2026",
      "w25_2026"
    ]
  }
];

  var FOLDERS = [
  {
    "id": "cuhk",
    "groupId": "grp_warmup",
    "tabCode": "FOLDER 00",
    "year": "2024–2026",
    "title": "CUHK Criteria & Past HK Excerpts",
    "shortTitle": "CUHK Guide",
    "tag": "Start Here",
    "caution": false,
    "docSlug": "cuhk",
    "slideSlug": null,
    "promptSlug": null,
    "pageSpan": "Slides 2–29 · 28 pp",
    "metaLine": "28 pp · 4.90 MiB · Official Reference",
    "focusLine": "Official report sections, 4 grading criteria, HK EV walkthrough, and M3C benchmarks.",
    "provenance": "Printed slide number equals PDF page + 1 (cover slide removed). Teacher wrapper slides were omitted.",
    "aiPrompt": "I am a secondary student preparing for Hong Kong MMCSS 2026/27. Open papers/00_CUHK_MMCSS_and_M3C_Excerpts.pdf (printed slide = PDF page + 1). Compare the 2024 Junior EV problem (PDF p. 6) with the 2026 Junior Childbirth (PDF p. 21) and Senior Low-Altitude Economy (PDF p. 22) problems. In plain secondary-school English, list what modelling tools connect them and give 3 practical habits for CUHK's four judging criteria (PDF pp. 4–5).",
    "cards": [
      {
        "id": "cuhk_1",
        "num": 1,
        "stageTag": "Structure",
        "title": "Report Blueprint & Abstract Role",
        "docSlug": "cuhk",
        "page": 1,
        "printed": "Slide 2",
        "caution": false,
        "ruleRef": "Prelim. Reg. 7",
        "why": "Shows the exact backbone judges expect: a stand-alone Page-1 Abstract, a logical main body, References, and optional Appendices.",
        "how": "Separates summary overview from detailed modelling steps so Stage 1 screening judges can read Page 1 quickly before grading deeper.",
        "pro": "Clear roadmap for dividing work across four teammates without repeating background text across sections.",
        "con": "Lists computer code inside Appendices generically, whereas MMCSS Prelim. Reg. 7 says to omit raw code unless strictly necessary.",
        "readNext": "Skim PDF p. 2 (Slide 3, Introduction & Proposed Method), then move to Card 2 (p. 3).",
        "deeperNote": "Treat your Page-1 Abstract as the front door of the entire paper. CUHK runs two-stage judging: Stage 1 reads Page 1 first to screen reports before Stage 2 checks full equations and validation. Always override generic slide advice with the binding Preliminary Regulations when they differ.",
        "terms": [
          {
            "term": "Abstract",
            "plain": "A strict 1-page executive summary on Page 1 giving problem context, methods, headline numbers, and limits.",
            "thu": "Thu 6"
          },
          {
            "term": "Prelim. Reg. 7",
            "plain": "MMCSS rule capping the digital PDF under 10 MB and discouraging unnecessary raw code dumps.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Explain the difference between a descriptive Abstract (only listing section topics) and an informative mathematical modelling Abstract for MMCSS Page 1, using a short 5-sentence example.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_1.webp",
        "fullImg": "pages/full/cuhk/p1.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_2",
        "num": 2,
        "stageTag": "Conclusion",
        "title": "Conclusion, Visuals & Limitations",
        "docSlug": "cuhk",
        "page": 3,
        "printed": "Slide 4",
        "caution": false,
        "ruleRef": null,
        "why": "Reminds teams that ending with honest strengths, weaknesses, and future improvements earns credibility instead of pretending a model is perfect.",
        "how": "Pairs a short concluding summary with a direct reminder to communicate via charts, flowcharts, and tables alongside concise prose.",
        "pro": "Encourages scannable figures and balanced critique, both rewarded directly in CUHK's evaluation rubric.",
        "con": "Too brief on its own — students often write vague flaws like 'more data needed' instead of pinpointing one exact assumption.",
        "readNext": "Turn directly to PDF p. 4 (Slide 5) for the first two official CUHK judging criteria.",
        "deeperNote": "Strong conclusions connect weaknesses to concrete fixes: name which assumption had the largest uncertainty (for instance, uniform clinic density) and state what specific Hong Kong dataset would relax it next.",
        "terms": [
          {
            "term": "Limitations",
            "plain": "Conditions or assumptions under which your mathematical model becomes less accurate.",
            "thu": "Thu 1–6"
          }
        ],
        "aiPrompt": "Rewrite this weak limitation into a strong mathematical modelling critique: 'Our model is limited because we lacked data and made simplifications.'",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_2.webp",
        "fullImg": "pages/full/cuhk/p3.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_3",
        "num": 3,
        "stageTag": "Criteria 1–2",
        "title": "Judging Criteria 1 & 2",
        "docSlug": "cuhk",
        "page": 4,
        "printed": "Slide 5",
        "caution": false,
        "ruleRef": null,
        "why": "Reveals the exact questions CUHK professors ask when marking problem understanding and mathematical formulation.",
        "how": "Breaks grading into concrete checks: clear background, key influencing factors, justified assumptions, defined variables, and sound equations.",
        "pro": "Double-functions as a checklist on Day 1 and Day 4 before writing any final paragraphs.",
        "con": "Does not print numeric point percentages, so teams must keep all four criteria strong rather than betting only on hard formulas.",
        "readNext": "Advance immediately to PDF p. 5 (Slide 6) to inspect Criteria 3 and 4.",
        "deeperNote": "Notice that 'Are the assumptions well-justified?' sits right inside Criterion 1. Never write a bare assumption list without stating both why it simplifies the math and why it stays reasonable in Hong Kong reality.",
        "terms": [
          {
            "term": "Variable Definition",
            "plain": "Stating every symbol's plain name, meaning, and measurement unit (e.g., HKD, km, %) before using it in equations.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Give a 4-column template (Assumption, Real-World Reason, Effect on Model, When It Breaks) with one example for Hong Kong public transport.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_3.webp",
        "fullImg": "pages/full/cuhk/p4.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_4",
        "num": 4,
        "stageTag": "Criteria 3–4",
        "title": "Judging Criteria 3 & 4",
        "docSlug": "cuhk",
        "page": 5,
        "printed": "Slide 6",
        "caution": false,
        "ruleRef": "Prelim. Regs. 2 & 3",
        "why": "Proves that creativity, critical evaluation, and clear writing count alongside getting numerical answers from equations.",
        "how": "Checks whether teams validate results against real data, test parameter changes, explain steps logically, and cite every source and tool.",
        "pro": "Empowers F.1–F.3 students: clear reasoning with transparent secondary-school math can outscore opaque advanced formulas.",
        "con": "Teams rushing on the final night often skip validation and proofreading, dropping easy marks on Criteria 3 and 4.",
        "readNext": "Move to PDF p. 6 (Slide 7) to see a real past Hong Kong MMCSS problem walkthrough.",
        "deeperNote": "Critical thinking in mathematical modelling means actively trying to break your own model: checking edge cases, testing on held-out historical years, and shifting key weights by ±10% to ±20% to check whether conclusions flip.",
        "terms": [
          {
            "term": "Held-Out Data",
            "plain": "Recent real observations kept out of parameter fitting so you can measure true forecast error honestly.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Explain why checking a forecast model on 3 unseen recent years is much more convincing to judges than only reporting fit on all years combined.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_4.webp",
        "fullImg": "pages/full/cuhk/p5.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_5",
        "num": 5,
        "stageTag": "HK Example",
        "title": "2023/24 Junior HK EV Prompt",
        "docSlug": "cuhk",
        "page": 6,
        "printed": "Slide 7",
        "caution": false,
        "ruleRef": null,
        "why": "Shows a real past MMCSS Junior task — estimating electric-vehicle share in Hong Kong in 2030 — previewing our Thursday Session 1 lab.",
        "how": "Connects the open-ended policy question directly to the standard 5-step modelling cycle shown in the right-hand diagram.",
        "pro": "Grounds abstract modelling steps in familiar Hong Kong policy targets and public Transport Department numbers.",
        "con": "2023/24 asked for a single forecast figure; newer 2025/26 prompts are broader multi-task design problems.",
        "readNext": "Skim PDF p. 7 (Slide 8, policy context), then flip to Card 6 (p. 8) for variable setup.",
        "deeperNote": "Notice the 5-step cycle is a loop, not a one-way arrow. When Step 5 (Evaluation) exposes unrealistic behavior — such as an exponential curve predicting 150% electric vehicles — you loop back to refine Step 2.",
        "terms": [
          {
            "term": "5-Step Modelling Cycle",
            "plain": "Analyze problem -> Formulate model -> Solve -> Interpret -> Evaluate (and repeat if flawed).",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "For predicting Hong Kong electric-vehicle percentage in 2030, list 4 factors that push EV adoption up and 3 real constraints that slow it down.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_5.webp",
        "fullImg": "pages/full/cuhk/p6.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_6",
        "num": 6,
        "stageTag": "Formulation",
        "title": "Numerator vs. Denominator Setup",
        "docSlug": "cuhk",
        "page": 8,
        "printed": "Slide 9",
        "caution": false,
        "ruleRef": null,
        "why": "Demonstrates a clean formulation habit: break a percentage into its separate top (numerator) and bottom (denominator) quantities.",
        "how": "Models the number of electric vehicles (EVs) and total registered vehicles separately over time before dividing them to get the EV share.",
        "pro": "Lets you explain whether EV share rises because EVs grow faster or because petrol cars shrink, and catches impossible percentages.",
        "con": "This introductory slide only fits basic curves (pp. 8–10); real reports must also compare bounded S-curves so shares stay under 100%.",
        "readNext": "Skim PDF pp. 9–20 for solving/evaluation steps and 2024/25 prompts, then slide to Card 7 (p. 21).",
        "deeperNote": "Always ask whether a target ratio hides two separate mechanisms. In Session 1 we will compare linear, exponential, polynomial, and bounded logistic S-curves on Hong Kong's Transport Department vehicle counts.",
        "terms": [
          {
            "term": "Numerator / Denominator",
            "plain": "Modelling EV count and total vehicle count separately instead of only fitting one raw percentage.",
            "thu": "Thu 1 & 2"
          }
        ],
        "aiPrompt": "Give a simple numerical example showing how forecasting a ratio directly can exceed 100%, whereas modelling numerator and denominator carefully avoids nonsense.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_6.webp",
        "fullImg": "pages/full/cuhk/p8.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_7",
        "num": 7,
        "stageTag": "2025/26 Shift",
        "title": "Multi-Task HK Policy Prompts",
        "docSlug": "cuhk",
        "page": 21,
        "printed": "Slide 22",
        "caution": false,
        "ruleRef": null,
        "why": "Highlights how recent MMCSS topics shifted from single-number forecasts to open policy design in Hong Kong.",
        "how": "Pairs 2025/26 Junior (policies for encouraging childbirth, p. 21) with Senior (low-altitude drone economy, p. 22), each needing linked subtasks.",
        "pro": "Directly motivates learning our five Thursday model families (curves, flows, ranking, optimization, spatial networks).",
        "con": "Teams that stop after a single trendline miss the policy-allocation and recommendation halves of modern prompts.",
        "readNext": "Check PDF p. 22 (Slide 23, Low-Altitude Economy) and p. 24, then move to Card 8 (p. 25).",
        "deeperNote": "On multi-task prompts, chain 2 to 3 simple, interpretable models rather than hunting for one giant formula. For example: forecast demand first (Model 1), rank districts or policies second (Model 2), and allocate a fixed budget third (Model 3).",
        "terms": [
          {
            "term": "Multi-Task Problem",
            "plain": "A prompt requiring 2–3 linked stages (e.g., forecast first, then rank or allocate resources).",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Break 'Policies for encouraging childbirth in Hong Kong' into 3 linked mathematical modelling subtasks suitable for a Junior secondary team.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_7.webp",
        "fullImg": "pages/full/cuhk/p21.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      },
      {
        "id": "cuhk_8",
        "num": 8,
        "stageTag": "Benchmarks",
        "title": "M3C (MathWorks) Winning Visuals",
        "docSlug": "cuhk",
        "page": 25,
        "printed": "Slide 26",
        "caution": false,
        "ruleRef": null,
        "why": "Shows what top international secondary-school teams produce visually under tight time pressure.",
        "how": "Combines clean growth curves with uncertainty bands from 1,000 random trials and linked trend models across pp. 25–28.",
        "pro": "Proves that readable multi-panel figures communicate uncertainty far better than dense paragraphs of numbers.",
        "con": "Pages 24–28 are embedded pixel-based screenshots — keep image resolution balanced in your own PDF so total size stays under 10 MB.",
        "readNext": "Folder 00 complete. Return to All Folders and open at least one 2024 Pet paper next.",
        "deeperNote": "Pay attention to how uncertainty is plotted: instead of one razor-thin forecast line for 2035, top papers show a central forecast band from repeated random trials (introduced in our Thursday Session 6 sprint).",
        "terms": [
          {
            "term": "1,000-Trial Simulation",
            "plain": "Running a model 1,000 times with slightly varied random inputs to see the range of likely outcomes.",
            "thu": "Thu 6"
          },
          {
            "term": "VAR Model",
            "plain": "Vector Autoregression — a linked trend model where several quantities evolve together over time.",
            "thu": "Thu 1 & 6"
          }
        ],
        "aiPrompt": "In plain F.3 English, explain what a 90% forecast uncertainty band shows on a chart and why policy makers prefer it over one exact number.",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "cropImg": "pages/crops/cuhk_8.webp",
        "fullImg": "pages/full/cuhk/p25.webp",
        "cropBox": {
          "x": 0.0,
          "y": 0.5,
          "w": 100.0,
          "h": 99.0
        },
        "cropAspect": 1.79
      }
    ]
  },
  {
    "id": "pk2024",
    "groupId": "grp_2024",
    "tabCode": "FOLDER 01",
    "year": "2024 Pet",
    "title": "Team #2024020 — Pui Kiu College, HK",
    "shortTitle": "#2024020 HK",
    "tag": "Local HK Peer",
    "caution": false,
    "docSlug": "pk2024",
    "slideSlug": null,
    "promptSlug": "pet_prompt",
    "pageSpan": "pp. 1–26 · 2 pp code trimmed",
    "metaLine": "26 pp · 1.46 MiB · LaTeX",
    "focusLine": "Accessible triangle geometry & 10,000-home sampling, plus real precision and sign traps.",
    "provenance": "PDF is blind; school name is from the external archive record. Note p. 2 letter leaves regional team number in prose; partial Python block at bottom of p. 26 masked.",
    "aiPrompt": "I am an F.1–F.5 student preparing for Hong Kong MMCSS 2026/27. Look at papers/2024_Pet_PuiKiu_HK_2024020_Body.pdf. Explain without calculus: (1) how their pairwise comparison weights work on pp. 11–12, (2) why the slope −437.196796015413 on p. 22 is false precision and conflicts with the positive percentage table below it, and (3) how to fix the bare URL references on p. 24.",
    "cards": [
      {
        "id": "pk_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Word-Only Page-1 Summary",
        "docSlug": "pk2024",
        "page": 1,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Reg. 6",
        "why": "Introduces the full problem in one page so judges immediately know what subtasks the Hong Kong squad tackled.",
        "how": "Walks sequentially through cat readiness, multi-species matching, and future projections in plain narrative paragraphs.",
        "pro": "Easy to follow from first line to last, proving local secondary students can write clear English reports.",
        "con": "Gives zero concrete numerical outputs on Page 1 and contains small phrasing slips — reserve final-night time to polish Page 1.",
        "readNext": "Turn to PDF p. 2 (Decision-Maker Letter) to spot an easy blind-submission oversight.",
        "deeperNote": "Compare this page directly with Team #2026033 p. 1 (Folder 05). Adding just three concrete output figures (e.g., percentage of ready HK households, top matched species, and sensitivity margin) transforms a decent summary into a winning Stage 1 abstract.",
        "terms": [
          {
            "term": "Qualitative vs. Quantitative",
            "plain": "Qualitative describes ideas in words; quantitative includes specific numbers, percentages, and error values.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Read p. 1 of Team #2024020 and draft 2 additional sentences that insert placeholder numerical results to make the Abstract stronger for MMCSS Stage 1.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_1.webp",
        "fullImg": "pages/full/pk2024/p1.webp",
        "cropBox": {
          "x": 5.0,
          "y": 11.0,
          "w": 90.0,
          "h": 51.0
        },
        "cropAspect": 1.25
      },
      {
        "id": "pk_2",
        "num": 2,
        "stageTag": "Letter & Blind",
        "title": "Letter & Leftover Team Number",
        "docSlug": "pk2024",
        "page": 2,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 8",
        "why": "Many prompts ask for a 1-page non-technical letter so a mayor, NGO, or school principal can act on your findings.",
        "how": "Addresses the competition committee warmly and summarises recommendations without heavy algebra or symbols.",
        "pro": "Strong audience awareness: separates executive advice from technical derivation inside the main body.",
        "con": "Leaves 'team 24384887' inside the opening sentence even though organisers masked the header ID — always run Ctrl+F for IDs and names.",
        "readNext": "Skim PDF pp. 3–5 (Table of Contents and factor list), then advance to Card 3 (p. 6) for assumptions.",
        "deeperNote": "Under MMCSS Preliminary Reg. 8 and Final Round Rules (Briefing p. 21), only your assigned EDB Team ID may appear. Check body prose, letters, code comments, chart titles, PDF author metadata, and live links before submitting.",
        "terms": [
          {
            "term": "Blind Judging",
            "plain": "Removing school, student, teacher, and prior regional names/IDs so judges evaluate only the work.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Write a 6-item pre-submission anonymity search checklist for a LaTeX PDF built on Overleaf.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_2.webp",
        "fullImg": "pages/full/pk2024/p2.webp",
        "cropBox": {
          "x": 5.0,
          "y": 7.0,
          "w": 90.0,
          "h": 41.0
        },
        "cropAspect": 1.55
      },
      {
        "id": "pk_3",
        "num": 3,
        "stageTag": "Assumptions",
        "title": "Explicit Numbered Assumptions",
        "docSlug": "pk2024",
        "page": 6,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "No real-world problem has perfect street-level data, so assumptions bridge what you need and what datasets exist.",
        "how": "Places each assumption in a numbered callout block followed immediately by a 'why' explanation and a community-support curve (Fig. 1).",
        "pro": "Clear visual formatting lets judges verify every simplification quickly without hunting through long paragraphs.",
        "con": "Assuming uniform vet-clinic and cat density misses sharp differences between dense Kowloon flats and rural suburbs.",
        "readNext": "Skim PDF p. 7 (cost adjustment across countries), then open Card 4 (p. 8) for scaling.",
        "deeperNote": "Every assumption should state a limitation trigger too: if Assumption 1 fails in real life (clinics cluster in urban centres), explain in your Limitations section how splitting a city into districts would fix it.",
        "terms": [
          {
            "term": "Uniform Density",
            "plain": "Simplifying assumption that items (people, pets, or clinics) are spread evenly across a region.",
            "thu": "Thu 5"
          }
        ],
        "aiPrompt": "How could a Hong Kong team test whether vet clinics are uniformly distributed across the 18 districts instead of simply assuming so?",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_3.webp",
        "fullImg": "pages/full/pk2024/p6.webp",
        "cropBox": {
          "x": 5.0,
          "y": 7.0,
          "w": 90.0,
          "h": 59.0
        },
        "cropAspect": 1.08
      },
      {
        "id": "pk_4",
        "num": 4,
        "stageTag": "Scaling",
        "title": "Smart Factor Scaling vs. Min-Max",
        "docSlug": "pk2024",
        "page": 8,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Dollars, square feet, and hygiene scores have different units and must be put on one shared scale before adding them.",
        "how": "Rejects simple 0–1 (min-max) scaling and uses z-scores (spread from the average) so extreme values (outliers) do not crush ordinary homes.",
        "pro": "Shows critical judgement by explicitly explaining why a naive textbook formula was rejected before adopting a better one.",
        "con": "Small sub-figures (Fig. 4) pack tight labels — always check readability when printed or viewed at normal zoom.",
        "readNext": "Skim PDF pp. 9–10 (time at home and noise score), then move to Card 5 (p. 11).",
        "deeperNote": "In a city with billionaires and low-income families, plain min-max normalization `(x - min)/(max - min)` pushes almost all ordinary households near 0.01. Using z-scores or capped diminishing-return curves preserves meaningful separation.",
        "terms": [
          {
            "term": "Normalization",
            "plain": "Converting values with different units (dollars, noise, space) onto one comparable 0–1 or 0–100 scale.",
            "thu": "Thu 3"
          },
          {
            "term": "z-Score",
            "plain": "How many standard deviations a number sits above or below the average.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Show with 5 sample incomes (including one billionaire) why min-max scaling distorts scores, and compare it with a capped or log scale.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_4.webp",
        "fullImg": "pages/full/pk2024/p8.webp",
        "cropBox": {
          "x": 5.0,
          "y": 48.0,
          "w": 90.0,
          "h": 47.0
        },
        "cropAspect": 1.35
      },
      {
        "id": "pk_5",
        "num": 5,
        "stageTag": "Weights (AHP)",
        "title": "Pairwise Comparison Weights",
        "docSlug": "pk2024",
        "page": 11,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Replaces arbitrary 'we guessed 30%' weights with a transparent, repeatable weighting procedure judges trust.",
        "how": "Uses the Analytic Hierarchy Process (AHP): compares seven household factors two at a time on a 1–9 importance scale (7×7 matrix) to compute weights.",
        "pro": "Follows through on p. 12 with a mathematical consistency check so contradictory ratings get spotted and adjusted.",
        "con": "Pairwise inputs are still human judgements, so weights must always be followed by ±20% sensitivity testing later.",
        "readNext": "Skim PDF pp. 12–14 (matrix adjustment and 6 HK test homes), then slide to Card 6 (p. 15).",
        "deeperNote": "Suppose you say Space is more important than Noise, Noise beats Cost, yet Cost beats Space — that loop is inconsistent. AHP computes a Consistency Ratio (CR); in Session 3 you will verify CR < 0.10 automatically in Python.",
        "terms": [
          {
            "term": "AHP Weighting",
            "plain": "Analytic Hierarchy Process — comparing factors two at a time (1–9 scale) to derive consistent percentage weights.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Walk an F.2 student through a 3-factor AHP matrix (Cost, Space, Time) to compute percentage weights without using advanced linear algebra jargon.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_5.webp",
        "fullImg": "pages/full/pk2024/p11.webp",
        "cropBox": {
          "x": 5.0,
          "y": 41.5,
          "w": 90.0,
          "h": 55.0
        },
        "cropAspect": 1.16
      },
      {
        "id": "pk_6",
        "num": 6,
        "stageTag": "Simulation",
        "title": "10,000-Household Country Sampling",
        "docSlug": "pk2024",
        "page": 15,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Testing only one 'average family' hides huge diversity; sampling estimates what fraction of an entire country passes the readiness bar.",
        "how": "Generates 10,000 simulated households randomly from national income and area curves (green dots in Fig. 8) and scores every home.",
        "pro": "Turns an individual scoring formula into a citywide or nationwide population forecast cleanly using basic Python.",
        "con": "Sampling income and living space separately ignores that wealthier families usually live in larger homes (they rise together).",
        "readNext": "Skim PDF pp. 16–20 (species scaling and 5-pet radar chart), then move to Card 7 (p. 21).",
        "deeperNote": "This is a practical secondary-school use of Monte Carlo simulation (Session 6). Even when national micro-data are unavailable, published means and standard deviations let you simulate synthetic populations and note correlation as a limitation.",
        "terms": [
          {
            "term": "Probability Distribution",
            "plain": "A curve describing how common small, typical, and large values (like household income) are in a population.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Explain why sampling household income and flat area independently might slightly misestimate the fraction of wealthy households living in large flats.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_6.webp",
        "fullImg": "pages/full/pk2024/p15.webp",
        "cropBox": {
          "x": 5.0,
          "y": 6.0,
          "w": 90.0,
          "h": 46.0
        },
        "cropAspect": 1.38
      },
      {
        "id": "pk_7",
        "num": 7,
        "stageTag": "Geometry",
        "title": "Radar Polygon Overlap & Caption Slip",
        "docSlug": "pk2024",
        "page": 21,
        "printed": null,
        "caution": true,
        "ruleRef": null,
        "why": "Provides an intuitive visual and numerical way to measure how well a specific household matches five different pet species.",
        "how": "Overlays two spider-web (radar) polygons and computes their shared overlap area slice-by-slice using triangle geometry.",
        "pro": "Creative secondary-school math: proves familiar triangle area geometry can compete cleanly in international finals.",
        "con": "Proofreading contradiction: Figure 11's caption says 'with intersection', while the sentence right beneath says 'no intersection'.",
        "readNext": "Advance immediately to PDF p. 22 (Card 8) for the biggest numerical sanity-check lesson in this pack.",
        "deeperNote": "Also remember a subtle math property of radar charts: reordering the axes around the circle changes adjacent triangle areas. Mentioning why axis order was fixed (or comparing with cosine/distance similarity) impresses judges.",
        "terms": [
          {
            "term": "Radar Polygon Overlap",
            "plain": "Measuring similarity by computing the overlapping triangle areas of two spider-web charts.",
            "thu": "F.1–F.3 Geom."
          }
        ],
        "aiPrompt": "In a 5-axis radar chart, explain how triangle area 0.5*a*b*sin(72°) gives one wedge area, and mention one geometric weakness of relying on radar area.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_7.webp",
        "fullImg": "pages/full/pk2024/p21.webp",
        "cropBox": {
          "x": 5.0,
          "y": 7.6,
          "w": 90.0,
          "h": 37.2
        },
        "cropAspect": 1.71
      },
      {
        "id": "pk_8",
        "num": 8,
        "stageTag": "Sanity Check",
        "title": "12 Decimal Places & Sign Error",
        "docSlug": "pk2024",
        "page": 22,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 2",
        "why": "Shows two common final-night slips that immediately catch every math judge's eye during Stage 2 grading.",
        "how": "Copies raw computer line-fit output directly into a summary table (slope −437.196796015413) above projected percentage-change rows.",
        "pro": "Attempts forward time projections across multiple factors rather than keeping household profiles frozen forever.",
        "con": "12 decimal places (15 significant digits) is false precision, the negative slope contradicts +2.86% / +5.73% / +8.59% below, and p. 24 lists bare URLs.",
        "readNext": "Skim PDF pp. 23–24 (Conclusion & bare URL references). Folder 01 complete — try #2024030 or move to 2025 Sports.",
        "deeperNote": "Golden rule for reporting numbers: keep full floating-point precision INSIDE Python code, display 3–4 significant figures in tables (e.g., −437.2t + 40,360), and manually check whether every forecast goes in the same direction as its equation sign. Compare p. 24 references with #2026025 p. 25.",
        "terms": [
          {
            "term": "False Precision",
            "plain": "Printing 10–12 decimal places from noisy real data, implying impossible measurement accuracy.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Given y = −437.196796015413t + 40355.78875, explain why reporting −437.2t + 40,360 is appropriate and how to spot a sign contradiction in a table.",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "cropImg": "pages/crops/pk_8.webp",
        "fullImg": "pages/full/pk2024/p22.webp",
        "cropBox": {
          "x": 4.0,
          "y": 8.5,
          "w": 92.0,
          "h": 48.0
        },
        "cropAspect": 1.35
      }
    ]
  },
  {
    "id": "sz2024",
    "groupId": "grp_2024",
    "tabCode": "FOLDER 02",
    "year": "2024 Pet",
    "title": "Team #2024030 — Blind (SH, SZ & NY)",
    "shortTitle": "#2024030 Blind",
    "tag": "Clean Structure",
    "caution": false,
    "docSlug": "sz2024",
    "slideSlug": null,
    "promptSlug": "pet_prompt",
    "pageSpan": "pp. 1–24 · 6 pp code trimmed",
    "metaLine": "24 pp · 0.71 MiB · LaTeX",
    "focusLine": "Clean notation table, 0/1 hard safety filters, bounded S-curve, and ±20% weight tests.",
    "provenance": "Strictly blind PDF (filename code SZ only; models Shanghai, Shenzhen, and New York). From PDF p. 3 onward, printed header page equals PDF page − 2.",
    "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Look at papers/2024_Pet_SZ_2024030_Body.pdf (printed page = PDF page − 2 from p. 3). Explain in plain English: (1) why PDF p. 5 Notation Table works well while Page 1 lacks numeric outputs, (2) how hard 0/1 filters on p. 9 protect against unsafe matches, and (3) how the ±20% weight sensitivity test on p. 22 checks stability.",
    "cards": [
      {
        "id": "sz_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Clean LaTeX Abstract Without Numbers",
        "docSlug": "sz2024",
        "page": 1,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 6",
        "why": "Sets a calm, academic first impression using disciplined LaTeX spacing, bold keywords, and crisp task organisation.",
        "how": "Summarises readiness scoring, dual-factor evaluation, and logistic projections in clear paragraphs with zero clutter.",
        "pro": "Strictly blind Team Control Number header and polished 12-point typography — tiny 0.71 MiB total file size.",
        "con": "Contains zero numerical city forecasts or readiness scores on Page 1 — judges must flip 15 pages to learn the actual results.",
        "readNext": "Skim PDF pp. 2–3 (Table of Contents and Introduction), then move to Card 2 (p. 4 / Printed Page 2).",
        "deeperNote": "A polished layout never substitutes for headline outputs on Page 1. Whenever you finish Section 5, go back and insert your top 3 numerical takeaways (plus one sensitivity statement) directly into the Abstract.",
        "terms": [
          {
            "term": "LaTeX Typesetting",
            "plain": "Document language (used in Overleaf) that produces crisp equations, numbered tables, and small vector PDFs.",
            "thu": "All"
          }
        ],
        "aiPrompt": "What makes a Page-1 Abstract feel complete to a judge reading 30 reports in one evening? List 5 concrete elements.",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_1.webp",
        "fullImg": "pages/full/sz2024/p1.webp",
        "cropBox": {
          "x": 9.0,
          "y": 14.0,
          "w": 82.0,
          "h": 54.0
        },
        "cropAspect": 1.07
      },
      {
        "id": "sz_2",
        "num": 2,
        "stageTag": "Assumptions",
        "title": "Assumptions & the TOC Page Cost",
        "docSlug": "sz2024",
        "page": 4,
        "printed": "Page 2",
        "caution": false,
        "ruleRef": "Prelim. Reg. 6",
        "why": "Locks down the exact boundaries of the model before any formula is written so judges know what is held fixed.",
        "how": "Lists numbered assumptions (independence, attribute stability, fixed scoring thresholds) paired with concise written justifications.",
        "pro": "Compact and readable — puts core scope rules upfront on one dedicated section instead of hiding them mid-report.",
        "con": "Their full-page Table of Contents (PDF p. 2) counts inside MMCSS's 21-page total cap (1p Abstract + up to 20p Body incl. TOC).",
        "readNext": "Advance right to PDF p. 5 (Printed Page 3) to inspect their standout Notation Table.",
        "deeperNote": "Notice the printed page header shift: PDF p. 1 is Abstract, PDF p. 2 is Contents, so PDF p. 3 prints 'Page 1 of 28'. In MMCSS (Prelim. Reg. 5), number sequentially from Page 1 onward as `TeamID Page X (of Y pages)` on every single page including the Abstract.",
        "terms": [
          {
            "term": "MMCSS Page Cap",
            "plain": "Maximum 21 pages total: 1-page Abstract + up to 20-page Body, INCLUDING any Table of Contents.",
            "thu": "All"
          }
        ],
        "aiPrompt": "When should a team keep a Table of Contents versus drop it under a strict 21-page total limit (where TOC counts inside 21 pages)?",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_2.webp",
        "fullImg": "pages/full/sz2024/p4.webp",
        "cropBox": {
          "x": 9.0,
          "y": 19.0,
          "w": 82.0,
          "h": 51.0
        },
        "cropAspect": 1.14
      },
      {
        "id": "sz_3",
        "num": 3,
        "stageTag": "Notation",
        "title": "Central Notation Table (Table 3.1)",
        "docSlug": "sz2024",
        "page": 5,
        "printed": "Page 3",
        "caution": false,
        "ruleRef": null,
        "why": "Gives judges a single glossary dictionary so they never forget what letter S, T, F, or E means mid-equation.",
        "how": "Places every recurring mathematical symbol in one clean horizontal-rule LaTeX table before the modelling chapters begin.",
        "pro": "Excellent template for Wah Yan's Overleaf `sections/02_assumptions_notation.tex` — keeps equations clutter-free.",
        "con": "Omits a 'Unit / Range' column (e.g., 0–1 score, sq. m, HKD/year) and repeats wording ('additional, other specific symbols').",
        "readNext": "Skim PDF pp. 6–8 (describing factors S, T, F, A, E), then move to Card 4 (p. 9 / Page 7).",
        "deeperNote": "Upgrade this design by adding a third column titled `Units / Range` (for instance, `0 to 1 (dimensionless)`, `km/h`, `vehicles`). That single column catches unit-mismatch errors before you code.",
        "terms": [
          {
            "term": "Notation Table",
            "plain": "A central table defining each variable symbol, plain-English meaning, and measurement unit.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Create a clean 3-column LaTeX booktabs notation table (Symbol, Description, Units/Range) for a 5-variable school shuttle model.",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_3.webp",
        "fullImg": "pages/full/sz2024/p5.webp",
        "cropBox": {
          "x": 9.0,
          "y": 7.8,
          "w": 82.0,
          "h": 52.2
        },
        "cropAspect": 1.11
      },
      {
        "id": "sz_4",
        "num": 4,
        "stageTag": "Binary Input",
        "title": "Yes/No (0/1) Experience Variable",
        "docSlug": "sz2024",
        "page": 9,
        "printed": "Page 7",
        "caution": false,
        "ruleRef": null,
        "why": "Not every factor is a continuous number like income; yes/no traits (such as prior pet experience) need a simple numeric rule.",
        "how": "Uses a binary 0-or-1 variable E (Eq. 4.5: 1 = has experience, 0 = none) added into Readiness Score RS with its weight w_E.",
        "pro": "Cleanly mixes yes/no survey facts with numeric data inside one weighted formula.",
        "con": "Adding E only shifts the score slightly — true safety disqualifiers (allergies, pet bans) need a hard reject gate (seen next on p. 13).",
        "readNext": "Skim PDF pp. 10–12 (AHP weight equations), then open Card 5 (p. 13 / Page 11) for hard unsuitability disqualifiers.",
        "deeperNote": "Distinguish an additive 0/1 indicator (like prior pet experience E on p. 9, where E = 0 still lets a strong family pass) from a hard disqualifier (like Unsuitability Score US = +∞ in Fig. 4.5 on p. 13, where a severe allergy blocks adoption immediately).",
        "terms": [
          {
            "term": "Binary Variable (0/1)",
            "plain": "A switch equal to 1 if a condition holds (allowed/safe) and 0 if it fails (banned/unsafe).",
            "thu": "Thu 3 & 4"
          }
        ],
        "aiPrompt": "Give two Hong Kong examples where a weighted-average score fails without a 0/1 hard filter (e.g., drone flight zones or elderly care beds).",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_4.webp",
        "fullImg": "pages/full/sz2024/p9.webp",
        "cropBox": {
          "x": 9.0,
          "y": 7.0,
          "w": 82.0,
          "h": 49.0
        },
        "cropAspect": 1.18
      },
      {
        "id": "sz_5",
        "num": 5,
        "stageTag": "Framework",
        "title": "Dual-Factor Hierarchy & 0.6 Cutoff",
        "docSlug": "sz2024",
        "page": 13,
        "printed": "Page 11",
        "caution": false,
        "ruleRef": null,
        "why": "Separating positive readiness factors from negative risk factors avoids mixing benefits and hazards in one confusing sum.",
        "how": "Draws a clean hierarchy diagram (Fig. 4.5) subtracting Unsuitability from Readiness, paired with an explicit 0.6 suitability cutoff.",
        "pro": "One diagram summarizes an entire chapter in five seconds and translates a continuous score into a clear yes/no decision.",
        "con": "The chosen 0.6 threshold needs sensitivity checking (e.g., how many homes still qualify if the cutoff shifts to 0.55 or 0.65?).",
        "readNext": "Skim PDF p. 14 (6 family descriptions), then slide to Card 6 (p. 15 / Page 13).",
        "deeperNote": "Whenever your model uses a human-chosen cutoff (like 0.6 or top 20%), treat it as a tunable parameter: show how outcomes change across nearby cutoffs so judges see the threshold is justified, not arbitrary.",
        "terms": [
          {
            "term": "Decision Threshold",
            "plain": "A numerical cutoff turning a continuous score (0 to 1) into a concrete action (suitable vs. unsuitable).",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "How does a dual-factor model (Readiness − Unsuitability) differ from combining all factors into a single positive weighted average?",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_5.webp",
        "fullImg": "pages/full/sz2024/p13.webp",
        "cropBox": {
          "x": 8.0,
          "y": 6.0,
          "w": 84.0,
          "h": 59.0
        },
        "cropAspect": 1.01
      },
      {
        "id": "sz_6",
        "num": 6,
        "stageTag": "Validation",
        "title": "Six Diverse Family Test Cases",
        "docSlug": "sz2024",
        "page": 15,
        "printed": "Page 13",
        "caution": false,
        "ruleRef": null,
        "why": "Sanity-checking equations on concrete human stories proves the math matches common sense before scaling to millions of homes.",
        "how": "Runs six contrasting families through the formula and plots four of them (Families 1, 2, 3, and 6) on a 5-axis radar (spider-web) chart (Fig. 4.6).",
        "pro": "Concrete test cases make abstract weights tangible and reveal immediately if an extreme case behaves strangely.",
        "con": "Prints 8 decimal places (0.79045688) right inside prose text and mislabels Fig. 4.6 as 'Figure 1' in the text above — round to 0.790.",
        "readNext": "Skim PDF pp. 16–19 (city totals and other pet species), then open Card 7 (p. 20 / Page 18).",
        "deeperNote": "Always build a small suite of extreme sanity checks too: an 'ideal' household should score near 1, an 'unsafe' household should drop to 0, and a borderline household should sit right near the cutoff.",
        "terms": [
          {
            "term": "Significant Figures",
            "plain": "Meaningful digits kept when displaying a result (typically 3–4 sig. figs. for noisy survey models).",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Design 3 synthetic extreme test cases (ideal, borderline, failing) to sanity-check a household pet-readiness score between 0 and 1.",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_6.webp",
        "fullImg": "pages/full/sz2024/p15.webp",
        "cropBox": {
          "x": 8.0,
          "y": 7.0,
          "w": 84.0,
          "h": 56.0
        },
        "cropAspect": 1.06
      },
      {
        "id": "sz_7",
        "num": 7,
        "stageTag": "Forecasting",
        "title": "Bounded Logistic S-Curve (§6.1)",
        "docSlug": "sz2024",
        "page": 20,
        "printed": "Page 18",
        "caution": false,
        "ruleRef": null,
        "why": "Unbounded exponential lines eventually predict more pet-owning homes than total families in a city; S-curves stay realistic.",
        "how": "Applies a Logistic growth curve (direct preview of Thursday Session 1) that rises quickly early on, then levels off at a ceiling K.",
        "pro": "Respects real-world physical saturation limits across Shanghai, Shenzhen, and New York (plotted on p. 21).",
        "con": "Long-range forecasts depend heavily on the ceiling K — always cite real evidence for K and test nearby ceiling values.",
        "readNext": "Skim PDF p. 21 (citywide pet projections), then move to Card 8 (p. 22 / Page 20).",
        "deeperNote": "The Logistic S-curve `P(t) = K / (1 + A·exp(-rt))` appears in EV adoption (Session 1), disease spread, pet ownership, and technology uptake. Its carrying capacity K should always be explained in real-world terms.",
        "terms": [
          {
            "term": "Logistic S-Curve",
            "plain": "A bounded growth curve that speeds up initially and slows smoothly toward a realistic ceiling K.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Explain the 3 parts of a Logistic S-curve (ceiling K, growth rate r, midpoint) using Hong Kong electric-vehicle adoption as an everyday analogy.",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_7.webp",
        "fullImg": "pages/full/sz2024/p20.webp",
        "cropBox": {
          "x": 9.0,
          "y": 38.0,
          "w": 82.0,
          "h": 44.0
        },
        "cropAspect": 1.32
      },
      {
        "id": "sz_8",
        "num": 8,
        "stageTag": "Sensitivity",
        "title": "±20% Weight Shift (Sensitivity) Check",
        "docSlug": "sz2024",
        "page": 22,
        "printed": "Page 20",
        "caution": false,
        "ruleRef": "Prelim. Reg. 2",
        "why": "Shows judges your final recommendations stay stable rather than collapsing if one subjective weight shifts slightly.",
        "how": "Tests one weight at a time at −20% (0.80×) and +20% (1.20×) of its baseline value while holding other weights unchanged (Eq. 7.3).",
        "pro": "Clean, reproducible stability check that any squad can run in 15 lines of Python or Excel.",
        "con": "Does not rescale the remaining weights back to sum to 1 (see Deeper Note), and p. 24 references rely mostly on bare URLs.",
        "readNext": "Skim PDF pp. 23–24 (Closing Letter & References). Folder 02 complete — advance to 2025 Sports League.",
        "deeperNote": "Remember that when weights sum to 1, bumping one weight up by +20% requires rescaling the remaining weights so the total still equals 1. State clearly whether the top-ranked choice stayed identical under every perturbation.",
        "terms": [
          {
            "term": "OAT Sensitivity",
            "plain": "One-At-a-Time testing — shifting one input by −20% and +20% while keeping other inputs fixed to check output change.",
            "thu": "Thu 3 & 6"
          }
        ],
        "aiPrompt": "If 3 weights are 0.50, 0.30, and 0.20 (sum = 1), show how to increase the first weight by 20% relative (to 0.60) and rescale the other two proportionally so they still sum to 1.",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "cropImg": "pages/crops/sz_8.webp",
        "fullImg": "pages/full/sz2024/p22.webp",
        "cropBox": {
          "x": 9.0,
          "y": 7.0,
          "w": 82.0,
          "h": 51.0
        },
        "cropAspect": 1.14
      }
    ]
  },
  {
    "id": "nz2025",
    "groupId": "grp_2025",
    "tabCode": "FOLDER 03",
    "year": "2025 Sports",
    "title": "Team #2025006 — Macleans College, NZ",
    "shortTitle": "#2025006 NZ",
    "tag": "Chained Models",
    "caution": false,
    "docSlug": "nz2025",
    "slideSlug": "nz2025_sl",
    "promptSlug": "sports_prompt",
    "pageSpan": "pp. 1–30 + 41 Slides · 49 pp trimmed",
    "metaLine": "30 pp · 3.36 MiB · Google Docs",
    "focusLine": "Reached international finals using Google Docs by chaining 4 clear models; compare dense Slide 13.",
    "provenance": "Macleans College, New Zealand. Built in Google Docs and kept live docs.google.com links — always remove live links before blind MMCSS submission.",
    "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Inspect papers/2025_Sports_NZ_2025006_Body.pdf. Draw a simple text flowchart showing how the team chained 4 separate models (country priority index -> 1,000-run simulation -> geographic clustering -> schedule optimization) from p. 8 to p. 23, and explain how to chain 2–3 models on a Hong Kong transport topic.",
    "cards": [
      {
        "id": "nz_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Google Docs Finalist Abstract",
        "docSlug": "nz2025",
        "page": 1,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Reg. 8",
        "why": "Proves that disciplined reasoning, clear layout, and verified results — not fancy typesetting tools — win judges over.",
        "how": "Written in everyday Google Docs with structured subheadings, clean tables, and a cohesive headline summary of the annual global league.",
        "pro": "Boosts team confidence: even though we provide an Overleaf template, clarity of thinking always comes first.",
        "con": "Export kept clickable `docs.google.com` links inside the PDF — live cloud links can leak owner names and break blind rules.",
        "readNext": "Skim PDF p. 2 (Letter to Decision Makers), then advance to Card 2 (p. 3) for the 1-page visual.",
        "deeperNote": "Note the header prints `1 of 79` because 49 pages of raw code and tables were trimmed from our reading pack. For MMCSS, never paste raw 39-page code dumps into your PDF (Prelim. Reg. 7).",
        "terms": [
          {
            "term": "Chained Models",
            "plain": "Feeding the numeric output of Model 1 directly as the input of Model 2 to solve a multi-part problem.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Before uploading a PDF exported from Google Docs or Overleaf to a blind contest, what hidden metadata or links should a team strip?",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_1.webp",
        "fullImg": "pages/full/nz2025/p1.webp",
        "cropBox": {
          "x": 4.0,
          "y": 11.0,
          "w": 92.0,
          "h": 51.0
        },
        "cropAspect": 1.28
      },
      {
        "id": "nz_2",
        "num": 2,
        "stageTag": "Visual Graphic",
        "title": "1-Page Visual League Schedule",
        "docSlug": "nz2025",
        "page": 3,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Lets a busy judge grasp a complex 20-nation, 9-month tournament calendar in under ten seconds on one clean page.",
        "how": "Combines qualifier rounds, group pods, rest windows, and final playoffs into one visual graphic diagram with colour-coded blocks.",
        "pro": "Packs high visual clarity onto one page — a strong summary figure makes every downstream section easier to understand.",
        "con": "Watch text size on printed A4: tiny calendar labels lose legibility if crammed too tightly; always test at 100% zoom.",
        "readNext": "Skim PDF pp. 4–7 (Table of Contents, Introduction, athlete goals), then move to Card 3 (p. 8).",
        "deeperNote": "IMMC 2025 explicitly required a 1-page visual graphic. Even when MMCSS does not require a standalone graphic page, placing a crisp half-page or full-page system flowchart near Section 2 immediately raises Criterion 4 clarity scores.",
        "terms": [
          {
            "term": "System Flowchart",
            "plain": "A visual map linking data inputs, sub-models, and final outputs so readers see the whole pipeline at once.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Outline 5 boxes to include in a clean 1-page visual diagram summarizing a Hong Kong school-shuttle scheduling solution.",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_2.webp",
        "fullImg": "pages/full/nz2025/p3.webp",
        "cropBox": {
          "x": 5.0,
          "y": 6.5,
          "w": 90.0,
          "h": 88.0
        },
        "cropAspect": 0.72
      },
      {
        "id": "nz_3",
        "num": 3,
        "stageTag": "Assumptions",
        "title": "Tinted Assumption Callout Boxes",
        "docSlug": "nz2025",
        "page": 8,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Prevents assumptions from getting buried inside long essays by turning each one into a scannable rule box.",
        "how": "Places bold assumption statements in shaded 1×1 tables paired directly beneath with practical justifications (built in Google Docs).",
        "pro": "Remarkably tidy, effortless for judges to reference while marking equations later in the report.",
        "con": "Some bold claims (like uniform green energy across all stadiums in a nation) are strong approximations needing later critique.",
        "readNext": "Advance straight to PDF p. 9 (Card 4) to see the first link in their 4-model chain.",
        "deeperNote": "Notable disclosure detail on PDF p. 28: they candidly disclosed asking ChatGPT how to style callout boxes inside Google Docs using a padded 1×1 table. Keep callout palettes restrained (soft cool-slate + navy border, no bright rainbow boxes).",
        "terms": [
          {
            "term": "Assumption Justification",
            "plain": "Explaining both why a simplification is mathematically needed and why its distortion is acceptable.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Critique the assumption 'all stadiums in a country use the same share of green energy' — when is it acceptable, and when might it mislead carbon estimates?",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_3.webp",
        "fullImg": "pages/full/nz2025/p8.webp",
        "cropBox": {
          "x": 4.0,
          "y": 9.0,
          "w": 92.0,
          "h": 49.0
        },
        "cropAspect": 1.33
      },
      {
        "id": "nz_4",
        "num": 4,
        "stageTag": "Model Chain 1",
        "title": "Priority Index & Season Simulation",
        "docSlug": "nz2025",
        "page": 9,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Splits an overwhelming question ('build a global league') into two simpler steps: first pick the teams, then test tournament fairness.",
        "how": "Scores each country with a weighted priority index (p. 9), then simulates 1,000 random seasons using strength ratings (pp. 10–14).",
        "pro": "Textbook modular modelling — judges can check the country shortlist independently before examining the tournament format.",
        "con": "Spanning pp. 9–15 packs many symbols; adding a short mini-summary table after each stage helps readers stay oriented.",
        "readNext": "Skim PDF pp. 10–15 (simulation fairness graphs), then move to Card 5 (p. 16).",
        "deeperNote": "Elo ratings estimate the probability that Team A beats Team B from their rating difference. Running 1,000 simulated seasons checks how often the truly strongest team actually wins the trophy under different formats.",
        "terms": [
          {
            "term": "Elo Rating",
            "plain": "A numerical strength score where a larger rating gap predicts a higher win probability.",
            "thu": "Thu 6"
          },
          {
            "term": "Priority Index",
            "plain": "A combined weighted score ranking countries or districts from highest to lowest priority.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Explain in plain F.2 English how simulating a tournament 1,000 times checks whether a knockout bracket or a round-robin league is fairer.",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_4.webp",
        "fullImg": "pages/full/nz2025/p9.webp",
        "cropBox": {
          "x": 4.0,
          "y": 6.0,
          "w": 92.0,
          "h": 52.0
        },
        "cropAspect": 1.25
      },
      {
        "id": "nz_5",
        "num": 5,
        "stageTag": "Model Chain 2",
        "title": "Geographic Flight Pods (k-Means)",
        "docSlug": "nz2025",
        "page": 16,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Having teams fly randomly across oceans every week causes huge carbon emissions and athlete fatigue.",
        "how": "Groups nearby countries into regional pods via k-means clustering (Fig. C), then optimizes match dates, weather, and TV time zones (pp. 17–20).",
        "pro": "Geographic maps communicate travel savings instantly — links directly to our Thursday Session 5 clustering workshop.",
        "con": "Pure distance clustering can put two isolated nations in awkward pods; balancing skill levels across pods adds a real trade-off.",
        "readNext": "Skim PDF pp. 17–21 (climate, TV times, match swaps), then slide to Card 6 (p. 22).",
        "deeperNote": "In the scheduling stage (pp. 17–20), they applied Simulated Annealing to cut travel, used the Hungarian matching algorithm (p. 18) to assign the 5 regional pods to 5 months (Feb–Jun) closest to 20°C, and scored 24 hourly broadcast windows via weighted sums (pp. 19–20). Both are great extensions of Session 4.",
        "terms": [
          {
            "term": "k-Means Clustering",
            "plain": "Algorithm that groups nearby locations into k compact clusters around shared centre points.",
            "thu": "Thu 5"
          },
          {
            "term": "Simulated Annealing",
            "plain": "Search method that swaps schedule entries to lower cost, rarely accepting worse swaps early to escape local traps.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "Explain k-means clustering in 3 sentences using the example of grouping Hong Kong's 18 districts into 4 drone-delivery zones.",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_5.webp",
        "fullImg": "pages/full/nz2025/p16.webp",
        "cropBox": {
          "x": 4.0,
          "y": 6.0,
          "w": 92.0,
          "h": 50.0
        },
        "cropAspect": 1.3
      },
      {
        "id": "nz_6",
        "num": 6,
        "stageTag": "Stress & Sens.",
        "title": "24-Team Expansion & Sensitivity",
        "docSlug": "nz2025",
        "page": 22,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Real leagues grow over time, so judges test whether your model adapts smoothly or breaks when conditions change.",
        "how": "Re-runs clustering for 24 countries (Fig. E) and places parameter sensitivity checks (§4.3.1–4.3.2) immediately beneath the expansion results.",
        "pro": "Integrates expansion and weight-shift tests smoothly into one strong evaluation chapter.",
        "con": "Keep sensitivity conclusions quantified — always state exact numbers (e.g., how many teams entered or exited the top 20).",
        "readNext": "Skim PDF pp. 23–27 (format sensitivity & author-year references), then advance to Card 7 (p. 28).",
        "deeperNote": "Look at §4.3.1 on p. 22 and §4.3.2 on p. 23: testing both team-selection weights AND tournament-format weights shows the team didn't just perturb one trivial constant.",
        "terms": [
          {
            "term": "Scenario Stress Test",
            "plain": "Re-running your model under a major structural shift (e.g., +4 extra teams or −20% budget) to test adaptability.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "What is the difference between a ±20% parameter sensitivity test and a structural scenario stress test?",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_6.webp",
        "fullImg": "pages/full/nz2025/p22.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.0,
          "w": 92.0,
          "h": 58.0
        },
        "cropAspect": 1.12
      },
      {
        "id": "nz_7",
        "num": 7,
        "stageTag": "Refs & AI Log",
        "title": "Academic Citations & Candid AI Log",
        "docSlug": "nz2025",
        "page": 28,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Regs. 2 & 3",
        "why": "MMCSS Preliminary Regulations 2 and 3 require transparent acknowledgement of every dataset, software package, and AI tool used.",
        "how": "Lists complete author-year references (pp. 25–28) followed by a candid AI log disclosing coding tools and exact Google Docs table-styling queries.",
        "pro": "Refreshingly honest disclosure — proves disclosing normal AI formatting/coding help is good scientific practice, not something to hide.",
        "con": "Pasting multi-page raw chat transcripts bloats Appendices; for MMCSS condense into a crisp 1-page verified table.",
        "readNext": "Skim PDF pp. 29–30 if curious, then move to Card 8 (Oral Slide 13) for a key presentation contrast.",
        "deeperNote": "For MMCSS, remember to disclose NON-AI software too (Excel, Python, CUHK R Shiny web apps) alongside Google Gemini, stating which report section was assisted and how your squad verified the output.",
        "terms": [
          {
            "term": "AI Disclosure Table",
            "plain": "A concise 1-page appendix table listing Tool, Date, Assisted Section, Prompt Goal, and Human Verification Check.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Draft a 4-row MMCSS-compliant Appendix A AI & Tools disclosure table covering Python, CUHK R Shiny, Overleaf, and Google Gemini.",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "cropImg": "pages/crops/nz_7.webp",
        "fullImg": "pages/full/nz2025/p28.webp",
        "cropBox": {
          "x": 4.0,
          "y": 44.0,
          "w": 92.0,
          "h": 50.0
        },
        "cropAspect": 1.3
      },
      {
        "id": "nz_8",
        "num": 8,
        "stageTag": "Oral Slides",
        "title": "Caution: 6,586-Char Dense Slide",
        "docSlug": "nz2025_sl",
        "page": 13,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 10 & pp. 18–20",
        "why": "Top 8 MMCSS finalists must pitch live in 7 minutes (Junior) or 8 minutes (Senior) — slide readability directly shapes oral scores.",
        "how": "Here the team pasted full paragraphs onto Slide 13 (6,586 characters; deck average 943 chars/slide) with zero figures.",
        "pro": "Shows thorough underlying detail inside the written report — all facts exist, just in the wrong medium.",
        "con": "Judges cannot read 6,586 characters in 20 seconds while listening; target ~300 chars/slide across ~15–18 visual slides (like #2026033).",
        "readNext": "Folder 03 complete. Click Browse Slides to compare Slide 10 (466 chars), or return to All Folders for #2025017.",
        "deeperNote": "Remember CUHK's Oral Finals language rule (Briefing p. 19): pick ONE language (Cantonese, Putonghua, or English) and stay in that same language for both the presentation and Q&A. Email blind slides named `<TeamID>` by 12:00 noon on Fri 9 Apr 2027.",
        "terms": [
          {
            "term": "Slide Text Density",
            "plain": "Average characters per slide; ~300 chars with one clear chart is ideal for a 7–8 minute oral defence.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Condense a 250-word model explanation paragraph into 1 visual slide title and 3 concise bullets (total under 220 characters).",
        "pdfFile": "2025_Sports_NZ_2025006_Slides.pdf",
        "cropImg": "pages/crops/nz_8.webp",
        "fullImg": "pages/full/nz2025_sl/p13.webp",
        "cropBox": {
          "x": 1.5,
          "y": 2.0,
          "w": 97.0,
          "h": 95.0
        },
        "cropAspect": 1.32
      }
    ]
  },
  {
    "id": "kr2025",
    "groupId": "grp_2025",
    "tabCode": "FOLDER 04",
    "year": "2025 Sports",
    "title": "Team #2025017 — KMLA, South Korea",
    "shortTitle": "#2025017 KMLA",
    "tag": "Rule Compliance Case",
    "caution": true,
    "docSlug": "kr2025",
    "slideSlug": "kr2025_sl",
    "promptSlug": "sports_prompt",
    "pageSpan": "pp. 1–28 + 41 Slides · 15 pp trimmed",
    "metaLine": "28 pp · 3.66 MiB · Rule Study",
    "focusLine": "Creative unpredictability metric & clean slides, paired with avoidable page-cap and ID slips.",
    "provenance": "Korean Minjok Leadership Academy (confirmed on public IMMC presentation slides pp. 1–2). Strong mathematics paired with three avoidable compliance slips.",
    "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Look at papers/2025_Sports_KR_2025017_Body.pdf. First explain Shannon Entropy as defined on p. 11 (and plotted across rounds on p. 22) in plain secondary-school English. Second, list the three avoidable compliance slips (missing required 1-page graphic at p. 3, leftover 'Team 250048' on p. 4, and reaching p. 26 over the page cap) and turn them into a final-night checklist.",
    "cards": [
      {
        "id": "kr_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Excitement via Unpredictability",
        "docSlug": "kr2025",
        "page": 1,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Every memorable modelling paper needs one crisp idea turning a vague word like 'excitement' into a measurable quantity.",
        "how": "Defines match excitement using Shannon entropy (an unpredictability score peaking when both teams have a 50–50 chance to win).",
        "pro": "Original, scientifically grounded core concept clearly framed right inside the Page-1 Summary.",
        "con": "Names advanced-sounding acronyms (like E-BIMM) quickly — always define every acronym in plain words on first use.",
        "readNext": "Skim PDF p. 2 (Letter), then advance to Card 2 (p. 3) to catch two compliance errors.",
        "deeperNote": "When both teams have 50% win probability, a match is maximally uncertain (`entropy = 1 bit`). When one powerhouse has 99% win chance, entropy drops near `0` — a boring blowout.",
        "terms": [
          {
            "term": "Shannon Entropy",
            "plain": "A measure of unpredictability; highest when outcomes are evenly matched (50–50) and zero when certain.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Calculate and compare Shannon entropy for a close 50–50 match versus a lopsided 90–10 match in simple steps for an F.3 student.",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_1.webp",
        "fullImg": "pages/full/kr2025/p1.webp",
        "cropBox": {
          "x": 4.0,
          "y": 9.0,
          "w": 92.0,
          "h": 55.0
        },
        "cropAspect": 1.18
      },
      {
        "id": "kr_2",
        "num": 2,
        "stageTag": "Rule Slip 1",
        "title": "Missing Graphic & Leftover ID",
        "docSlug": "kr2025",
        "page": 3,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 8",
        "why": "Shows how a tiny requirement-checklist miss can hurt even a mathematically creative team.",
        "how": "Jumps directly from the Letter (p. 2) to the Table of Contents (p. 3), skipping IMMC's required 1-page visual graphic; p. 4 leaves 'Team 250048'.",
        "pro": "The Table of Contents itself is clearly numbered and structured for easy navigation.",
        "con": "Omitted a mandatory deliverable and left an old regional team ID in prose — assign one teammate (Writer / Fact-Checker) to verify every rule on Day 4.",
        "readNext": "Inspect PDF p. 4 for 'Team 250048' and pp. 5–6 for assumptions, then open Card 3 (p. 7).",
        "deeperNote": "On Day 1 of MMCSS, copy every bullet of the prompt into a checklist table mapping `Prompt Requirement -> Report Section -> Owner`. Re-check every single row 12 hours before upload.",
        "terms": [
          {
            "term": "Deliverable Checklist",
            "plain": "A Day-1 table tracking every mandatory output required by the contest prompt and regulations.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Write a 5-point final-night compliance checklist covering MMCSS Preliminary Regs. 1–10 before clicking submit.",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_2.webp",
        "fullImg": "pages/full/kr2025/p3.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.5,
          "w": 92.0,
          "h": 50.2
        },
        "cropAspect": 1.3
      },
      {
        "id": "kr_3",
        "num": 3,
        "stageTag": "Sport Choice",
        "title": "Gini Inequality for Choosing a Sport",
        "docSlug": "kr2025",
        "page": 7,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Justifies choosing volleyball with data instead of writing 'our team likes volleyball best'.",
        "how": "Computes each sport's Gini coefficient (0 = all nations equally strong, 1 = one dominant country) alongside normalized ranking scores (pp. 7–9).",
        "pro": "Clean bar chart (Fig. 1) turns a subjective choice into an objective, defensible mathematical argument.",
        "con": "Verify whether ranking point scales differ across sports federations before directly comparing their Gini values.",
        "readNext": "Skim PDF pp. 8–12 (sport scoring tables & entropy example), then move to Card 4 (p. 13).",
        "deeperNote": "The Gini coefficient comes from economics (measuring income inequality) — borrowing a familiar index cleanly into a new domain (sports parity or healthcare access) is a classic way to score on Criterion 3 (innovation).",
        "terms": [
          {
            "term": "Gini Coefficient",
            "plain": "An inequality score from 0 (perfectly equal) to 1 (completely concentrated in one leader).",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Give a simple 4-team numerical example contrasting a low Gini coefficient (competitive league) with a high Gini coefficient (one dominant team).",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_3.webp",
        "fullImg": "pages/full/kr2025/p7.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.5,
          "w": 92.0,
          "h": 50.0
        },
        "cropAspect": 1.3
      },
      {
        "id": "kr_4",
        "num": 4,
        "stageTag": "Scoring Rule",
        "title": "Match Compatibility & Jet Lag",
        "docSlug": "kr2025",
        "page": 13,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "When multiple pairings have equal excitement, a tie-breaker rule lets the scheduler balance emissions against audience appeal.",
        "how": "Defines Match Compatibility Metric (MCM) = 0.7 × (distance score) + 0.3 × (hit/rivalry score), adding a >6-hour jet-lag penalty on p. 15.",
        "pro": "Translates real athlete body-clock recovery and flight distance into clear, step-by-step graphs (Fig. 5).",
        "con": "Choosing 0.70 vs. 0.30 weights requires a quick sensitivity test showing how total flight km change under 0.50 / 0.50.",
        "readNext": "Skim PDF pp. 14–18 (jet lag, TV windows, Elo prediction), then slide to Card 5 (p. 19).",
        "deeperNote": "Whenever you hard-code weights like `0.7` and `0.3`, judges immediately ask 'Why 0.7 instead of 0.6?'. Always pair fixed trade-off weights with either AHP derivation or a trade-off sweep across 0.3, 0.5, 0.7, and 0.9.",
        "terms": [
          {
            "term": "Trade-Off Weight",
            "plain": "Percentage multipliers (summing to 1) expressing how strongly one goal (less travel) outweighs another (audience appeal).",
            "thu": "Thu 3 & 4"
          }
        ],
        "aiPrompt": "What is a Pareto trade-off curve? Explain it using flight distance versus match excitement in a global sports league.",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_4.webp",
        "fullImg": "pages/full/kr2025/p13.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.5,
          "w": 92.0,
          "h": 50.0
        },
        "cropAspect": 1.3
      },
      {
        "id": "kr_5",
        "num": 5,
        "stageTag": "Schedule Visual",
        "title": "Gantt Timeline & Global Flight Map",
        "docSlug": "kr2025",
        "page": 19,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Raw text fixture lists bury patterns; timelines and maps prove instantly that matches do not overlap and travel stays sensible.",
        "how": "Displays match blocks along a shared time axis in a Gantt chart (Fig. 9), paired with a world flight-path map on p. 20 (Fig. 10).",
        "pro": "Strong visual storytelling — judges can verify rest windows and regional routes at a single glance.",
        "con": "Make sure axes, units, and legends use readable font size even when scaled to half-page width.",
        "readNext": "Check PDF p. 20 (Fig. 10 map) and p. 21 (season length), then move to Card 6 (p. 22).",
        "deeperNote": "In transport, shuttle, or staffing problems (Session 4), a Gantt chart created cleanly in Python matplotlib immediately proves your schedule respects rest times, vehicle capacity, and opening hours.",
        "terms": [
          {
            "term": "Gantt Chart",
            "plain": "A horizontal bar timeline showing start time, duration, and gaps for every scheduled match or vehicle trip.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "What 4 labels must every Gantt chart include so a reader can interpret a shuttle or match schedule in 5 seconds?",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_5.webp",
        "fullImg": "pages/full/kr2025/p19.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.5,
          "w": 92.0,
          "h": 71.5
        },
        "cropAspect": 0.91
      },
      {
        "id": "kr_6",
        "num": 6,
        "stageTag": "Season Length",
        "title": "Rounds vs. Entropy Line (Figure 12)",
        "docSlug": "kr2025",
        "page": 22,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Checks how many rounds a season needs before uncertainty drops low enough to distinguish strong teams from weak ones.",
        "how": "Simulates season lengths N = 1 to 12 and plots average Shannon entropy (Fig. 12), which declines almost along a straight line (~0.94 down to ~0.37).",
        "pro": "Validates the framework across football and basketball too (pp. 24–25) instead of testing only volleyball.",
        "con": "Because Fig. 12 is nearly linear with no sharp bend, choosing N = 9 relies mostly on the 8–9 month prompt window (win-rate curvature is in Fig. 11, p. 21).",
        "readNext": "Check Fig. 11 (p. 21) for the curved link, skim pp. 23–25 (multi-sport checks), then open Card 7 (p. 26).",
        "deeperNote": "Always look closely at the actual shape of a plot before calling it an 'elbow curve'. Here the authors themselves note directly below Fig. 12 that average entropy versus rounds appears linear; N = 9 matches one round per month inside the 8–9 month season.",
        "terms": [
          {
            "term": "Linear Trend",
            "plain": "A straight-line relationship where each extra round lowers average entropy by roughly the same steady amount.",
            "thu": "Thu 1"
          }
        ],
        "aiPrompt": "Inspect Figure 12 on p. 22 vs. Figure 11 on p. 21 of #2025017. Explain why a straight downward line has no single mathematical 'elbow' point and how external constraints (8–9 months) pick N = 9.",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_6.webp",
        "fullImg": "pages/full/kr2025/p22.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.5,
          "w": 92.0,
          "h": 47.5
        },
        "cropAspect": 1.37
      },
      {
        "id": "kr_7",
        "num": 7,
        "stageTag": "Rule Slip 2",
        "title": "Spilling Past the Hard Page Cap",
        "docSlug": "kr2025",
        "page": 26,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Reg. 6",
        "why": "Illustrates one of the costliest last-minute mistakes: overflowing the strict contest page limit by just a page or two.",
        "how": "Their Strengths & Weaknesses conclusion extends onto PDF p. 26 — two pages over IMMC's 24-page total cap (23 body pages).",
        "pro": "The weaknesses listed here are genuinely thoughtful and specific (constant environmental scores, single host city).",
        "con": "In MMCSS (Prelim. Reg. 6), hard cap is 21 pages total (1p Abstract + up to 20p Body incl. TOC), keeping exact font size 12 (Reg. 4).",
        "readNext": "Skim PDF pp. 27–28 (References & AI report), then finish with Card 8 (Oral Slide 6).",
        "deeperNote": "Never shrink body font size from 12 to 11 to hide overflow (that breaks Prelim. Reg. 4). Instead, tighten redundant sentences, combine small tables, or drop an optional Table of Contents to stay comfortably at 19–20 pages.",
        "terms": [
          {
            "term": "Hard Page Cap",
            "plain": "Judges may penalise or ignore pages beyond 21 total pages before References (MMCSS Prelim. Reg. 6).",
            "thu": "All"
          }
        ],
        "aiPrompt": "Our draft report is 23 pages before References (1p Abstract + 1p TOC + 21p Body). Suggest 4 rule-compliant ways to trim to 21 pages without shrinking font size 12.",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "cropImg": "pages/crops/kr_7.webp",
        "fullImg": "pages/full/kr2025/p26.webp",
        "cropBox": {
          "x": 4.0,
          "y": 4.0,
          "w": 92.0,
          "h": 44.0
        },
        "cropAspect": 1.48
      },
      {
        "id": "kr_8",
        "num": 8,
        "stageTag": "Oral Slides",
        "title": "Clean Slide & Bottom Progress Bar",
        "docSlug": "kr2025_sl",
        "page": 6,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Reg. 8 & p. 21",
        "why": "Strong slide layout keeps judges oriented during a fast 7–8 minute talk so they never get lost between sections.",
        "how": "Uses a compact bottom navigation strip marking the active section (Slide 6 has 491 chars; full-deck average is 441 chars/slide).",
        "pro": "Clean visual hierarchy and readable bullet lengths ideal for live projection at CUHK Oral Finals.",
        "con": "Displays the school name along the top banner — allowed at IMMC Finals, but strictly forbidden on MMCSS oral slides and speech.",
        "readNext": "Folder 04 complete. Return to All Folders and open at least one 2026 Wildlife paper next.",
        "deeperNote": "Compare single slides vs. deck averages accurately: Slide 6 here has 491 chars (deck mean 441), #2026033 Slide 12 has 221 chars (deck mean 307), while #2025006 Slide 13 has 6,586 chars (deck mean 943). Even our MMCSS slide filename must be strictly `<TeamID>` with zero school name.",
        "terms": [
          {
            "term": "Progress Bar",
            "plain": "A slim strip along the slide bottom highlighting which stage of the talk the speaker is currently presenting.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Design a 16-slide outline for an 8-minute MMCSS Oral Final presentation with approximate seconds per slide.",
        "pdfFile": "2025_Sports_KR_2025017_Slides.pdf",
        "cropImg": "pages/crops/kr_8.webp",
        "fullImg": "pages/full/kr2025_sl/p6.webp",
        "cropBox": {
          "x": 1.5,
          "y": 1.5,
          "w": 97.0,
          "h": 97.0
        },
        "cropAspect": 1.78
      }
    ]
  },
  {
    "id": "s3_2026",
    "groupId": "grp_2026",
    "tabCode": "FOLDER 05",
    "year": "2026 Wildlife",
    "title": "Team #2026033 — Grade-9 Team (SHSID)",
    "shortTitle": "#2026033 Gr.9",
    "tag": "3× Grade-9 Team",
    "caution": false,
    "docSlug": "s3_2026",
    "slideSlug": "s3_2026_sl",
    "promptSlug": "wildlife_prompt",
    "pageSpan": "pp. 1–26 + 64 Slides · 21 pp trimmed",
    "metaLine": "26 pp · 15.65 MiB (16.41 MB) · LaTeX",
    "focusLine": "Three F.3-equivalent students winning with a step-by-step greedy loop, Tornado plots, and crisp slides.",
    "provenance": "Three Grade-9 (F.3-equivalent) students from Shanghai High School International Division (SHSID, slides pp. 4–6). Body printed page = PDF page − 2 (from p. 3); slide 12 prints 05/57. Partial C++ block at bottom of p. 26 masked.",
    "aiPrompt": "I am a secondary student preparing for Hong Kong MMCSS 2026/27. Read papers/2026_Wildlife_S3_2026033_Body.pdf (15.65 MiB; printed page = PDF page − 2). Explain in plain words: (1) why a step-by-step greedy heuristic (pp. 13–15) is a sensible choice when exact solvers are too slow, (2) how dual Tornado sensitivity charts (p. 18) defend their recommendation, and (3) how to keep map-heavy PDFs under 10 MB.",
    "cards": [
      {
        "id": "s3_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Grade-9 Quantitative Abstract",
        "docSlug": "s3_2026",
        "page": 1,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Reg. 6",
        "why": "Our best example of a Stage 1 Page-1 Abstract — written by three Grade-9 (F.3-equivalent) students, proving juniors can reach high international quality.",
        "how": "Reports every subtask alongside exact results: best overall score F* = 0.787, 39 ranger squads, 9 drones (UAVs), 59 cameras, and 15 volunteer teams (90 people).",
        "pro": "Judges learn the model, exact resource plan (122 total units), headline score, and sensitivity verdict without leaving Page 1.",
        "con": "Dense paragraph blocks — adding bold metric callouts or tight bullet spacing can make scanning even faster.",
        "readNext": "Skim PDF pp. 2–4 (Table of Contents, Background, Problem Restatement), then open Card 2 (p. 5 / Page 3).",
        "deeperNote": "Look at how optimal score `F* = 0.787` (the asterisk `*` denotes best achieved value) is paired immediately with physical action counts (`39 + 9 + 59 + 15 = 122` total allocation steps). Policy makers never act on an abstract score alone.",
        "terms": [
          {
            "term": "Composite Index (F*)",
            "plain": "A single 0–1 overall protection score combining poaching, fire, and fence-breach coverage.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "Compare #2026033's Page-1 Abstract with #2024030's Page-1 Abstract and list 3 specific reasons #2026033 passes Stage 1 screening faster.",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_1.webp",
        "fullImg": "pages/full/s3_2026/p1.webp",
        "cropBox": {
          "x": 6.0,
          "y": 15.0,
          "w": 88.0,
          "h": 72.0
        },
        "cropAspect": 0.86
      },
      {
        "id": "s3_2",
        "num": 2,
        "stageTag": "Workflow",
        "title": "System Roadmap & Assumptions",
        "docSlug": "s3_2026",
        "page": 5,
        "printed": "Page 3",
        "caution": false,
        "ruleRef": null,
        "why": "Shows judges how six linked competition prompts lock together into one unified pipeline instead of six disconnected mini-essays.",
        "how": "Draws a clean horizontal workflow diagram (Fig. 1.2) linking data inputs to allocation and adaptation, followed immediately by §2 Assumptions.",
        "pro": "Places roadmap and core assumptions back-to-back on Page 3 before heavy equations begin.",
        "con": "High-resolution pixel-based maps across this paper pushed the compiled PDF to 16.41 MB — export diagrams as scalable vector PDFs.",
        "readNext": "Skim PDF pp. 6–10 (Assumptions & Threat equations), then advance to Card 3 (p. 11 / Page 9).",
        "deeperNote": "When creating workflow diagrams in Overleaf (TikZ), draw.io, or slides, export as **vector PDF/SVG** rather than giant PNG screenshots: lines stay razor-sharp at 400% zoom and file size drops from megabytes to kilobytes.",
        "terms": [
          {
            "term": "Vector Diagram",
            "plain": "A graphic stored as mathematical lines and text (PDF/SVG) that stays crisp at any zoom with tiny file size.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Why do vector PDF charts stay sharper and much smaller than 4000-pixel PNG exports inside an Overleaf LaTeX report?",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_2.webp",
        "fullImg": "pages/full/s3_2026/p5.webp",
        "cropBox": {
          "x": 6.0,
          "y": 9.0,
          "w": 88.0,
          "h": 53.0
        },
        "cropAspect": 1.17
      },
      {
        "id": "s3_3",
        "num": 3,
        "stageTag": "Metrics Table",
        "title": "Spatial Triad Metrics (Table 4.2)",
        "docSlug": "s3_2026",
        "page": 11,
        "printed": "Page 9",
        "caution": false,
        "ruleRef": null,
        "why": "Protects the reader from symbol overload after introducing three separate wildlife threats on a park map.",
        "how": "Summarises all three sub-metrics (poaching, fence breach, wildfire) by symbol, spatial geometry, and threat target in one summary table.",
        "pro": "Bridges Problem 1 (defining protection) cleanly into Problem 2 (Table 5.1 integer decision variables directly below).",
        "con": "Acronyms like API, HPI, and BII look dense — pairing each acronym with its plain label inside captions prevents confusion.",
        "readNext": "Skim PDF pp. 12–13 (weights & why exact solvers stall), then move to Card 4 (p. 14 / Page 12).",
        "deeperNote": "Read PDF p. 13 briefly before Card 4: notice how maturely these Grade-9 students explain that an exact Branch-and-Bound solver explodes in runtime on fine map grids, justifying their fast greedy heuristic.",
        "terms": [
          {
            "term": "Spatial Triad Index",
            "plain": "Combining three map-based threat scores (poaching, fence breach, wildfire) on every grid square.",
            "thu": "Thu 3"
          },
          {
            "term": "Decision Variable",
            "plain": "The unknown quantity your model is allowed to choose (e.g., how many rangers, drones, or cameras to deploy).",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "Define the 3 parts of every optimization problem (Decision Variables, Objective Function, Constraints) using a Hong Kong school budget example.",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_3.webp",
        "fullImg": "pages/full/s3_2026/p11.webp",
        "cropBox": {
          "x": 6.0,
          "y": 5.5,
          "w": 88.0,
          "h": 44.5
        },
        "cropAspect": 1.4
      },
      {
        "id": "s3_4",
        "num": 4,
        "stageTag": "Greedy Solver",
        "title": "122-Step Greedy Curve (Figure 5.2)",
        "docSlug": "s3_2026",
        "page": 14,
        "printed": "Page 12",
        "caution": false,
        "ruleRef": null,
        "why": "Shows that a transparent, fast step-by-step algorithm beats an exact solver that freezes without producing answers.",
        "how": "Forces 6 initial volunteer steps (36 volunteers) to activate fence coverage, then repeatedly buys whichever single unit gives the best gain per dollar (122 steps total).",
        "pro": "Visualises all 4 phases clearly as F* climbs from 0.110 to 0.787 — and every teammate can explain the logic in oral Q&A.",
        "con": "A step-by-step greedy rule may miss the exact global optimum (called an optimality gap) — always state that limit honestly.",
        "readNext": "View PDF p. 15 (Fig. 5.3 optimal deployment map), then slide to Card 5 (p. 16 / Page 14).",
        "deeperNote": "Note an important Senior subtlety: naive gain-per-dollar greedy does not automatically guarantee near-optimality when minimum thresholds or asset synergies (p. 20) exist; check Algorithm 1 on p. 13 and test a small case against an exact solver when possible. Senior exercise: code a 20-line Python greedy knapsack loop and compare with `scipy.optimize.milp`.",
        "terms": [
          {
            "term": "Greedy Heuristic",
            "plain": "Step-by-step rule that always picks the single best value-for-money addition next until the budget runs out.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "Give a simple 4-item knapsack example (cost and benefit) where picking highest benefit-per-dollar works well, and one example where it misses the exact best combo.",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_4.webp",
        "fullImg": "pages/full/s3_2026/p14.webp",
        "cropBox": {
          "x": 5.0,
          "y": 35.5,
          "w": 90.0,
          "h": 59.0
        },
        "cropAspect": 1.08
      },
      {
        "id": "s3_5",
        "num": 5,
        "stageTag": "Dynamics",
        "title": "Seasonal Protection Over Time",
        "docSlug": "s3_2026",
        "page": 16,
        "printed": "Page 14",
        "caution": false,
        "ruleRef": null,
        "why": "Real reserves change between dry season (animals cluster at waterholes) and wet season (animals disperse); static plans waste budget.",
        "how": "Models four seasonal patterns visually (Fig. 6.1) and updates staffing levels across the year to stay above a strict safety threshold.",
        "pro": "Upgrades a single snapshot model into an operational year-round roster park managers can actually run.",
        "con": "Shifting equipment rapidly between seasons incurs real transport and training costs that static unit prices ignore.",
        "readNext": "Skim PDF p. 17 (minimum protection constraint), then move to Card 6 (p. 18 / Page 16).",
        "deeperNote": "Look for time variation in every HK problem too: weekday rush hour vs. Sunday leisure, summer typhoon season vs. winter dry season, or exam month vs. summer holidays.",
        "terms": [
          {
            "term": "Static vs. Dynamic Model",
            "plain": "Static takes one fixed snapshot; dynamic updates decisions across seasons, days, or years as conditions change.",
            "thu": "Thu 2"
          }
        ],
        "aiPrompt": "How would a Hong Kong low-altitude drone delivery plan change between a calm Tuesday morning and a rainy typhoon-signal afternoon?",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_5.webp",
        "fullImg": "pages/full/s3_2026/p16.webp",
        "cropBox": {
          "x": 6.0,
          "y": 24.0,
          "w": 88.0,
          "h": 44.0
        },
        "cropAspect": 1.41
      },
      {
        "id": "s3_6",
        "num": 6,
        "stageTag": "Sensitivity",
        "title": "Dual Tornado Sensitivity (±10% to ±50%)",
        "docSlug": "s3_2026",
        "page": 18,
        "printed": "Page 16",
        "caution": false,
        "ruleRef": null,
        "why": "Our strongest visual example for sensitivity analysis: shows immediately which uncertain inputs actually move the final score.",
        "how": "Plots dual horizontal Tornado bars comparing mixed shifts (±10% budget, ±20% patrol/costs, ±50% drone/camera limits, ±0.10 weight β) sorted widest first.",
        "pro": "Clear visual ranking paired with Table 7.1 (p. 19) showing how budget shifts smoothly from rangers to drones when fire risk rises.",
        "con": "Spot their prose slip: text claims 'max F* fluctuations strictly under 2%' right above the ±10% budget bar showing −3.9% to +3.4%.",
        "readNext": "Skim PDF pp. 19–20 (Tables 7.1–7.2 stress tests), then slide to Card 7 (p. 21 / Page 19).",
        "deeperNote": "Mixing ±10%, ±20%, and ±50% on one Tornado chart requires carefully labelling each bar so readers do not assume equal percentage shifts. Always verify your prose matches your plotted numbers before submitting (`matplotlib` horizontal `barh` builds this chart in 15 lines).",
        "terms": [
          {
            "term": "Tornado Chart",
            "plain": "Horizontal bar chart ranking inputs from largest output impact (top) to smallest (bottom) under ±20% shifts.",
            "thu": "Thu 6"
          },
          {
            "term": "Elasticity",
            "plain": "Percentage change in model output divided by percentage change in one input parameter.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "If increasing drone cost by +20% drops overall protection from 0.787 to 0.771, compute the percentage drop and elasticity in plain steps.",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_6.webp",
        "fullImg": "pages/full/s3_2026/p18.webp",
        "cropBox": {
          "x": 6.0,
          "y": 34.8,
          "w": 88.0,
          "h": 43.2
        },
        "cropAspect": 1.44
      },
      {
        "id": "s3_7",
        "num": 7,
        "stageTag": "Generalization",
        "title": "Adapting to New Parks & File Size",
        "docSlug": "s3_2026",
        "page": 21,
        "printed": "Page 19",
        "caution": true,
        "ruleRef": "Prelim. Regs. 7 & 9",
        "why": "Separating fixed algorithm rules from location-specific map inputs proves your model is portable beyond one case study.",
        "how": "Swaps Etosha's spatial data layers for Lorentz (tropical rainforest) and Yellowstone (mountain park) without rewriting core equations (§9).",
        "pro": "Side-by-side park comparison visuals (Fig. 9.1) demonstrate genuine generality rather than hand-waving.",
        "con": "Uncompressed map PNGs drove this PDF to 16.41 MB (top 5 images = 11.37 MiB) — MMCSS strictly rejects PDFs ≥ 10 MB.",
        "readNext": "Skim PDF pp. 22–26 (Executive Letter & References), then open Card 8 (Oral Slide 12).",
        "deeperNote": "Remember Windows File Explorer reports binary `MiB` (`15.65 MiB`), whereas macOS Finder and the MMCSS webform check decimal `MB` (`16.41 MB`). Target under **6 MB** internally so you always have safe headroom below 10,000,000 bytes.",
        "terms": [
          {
            "term": "Portable Model",
            "plain": "Separating the reusable mathematical formula from local data inputs so it transfers easily to new cities or parks.",
            "thu": "All"
          }
        ],
        "aiPrompt": "How can a student team compress a 16 MB Overleaf PDF down below 6 MB while keeping text razor-sharp and maps clearly readable?",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "cropImg": "pages/crops/s3_7.webp",
        "fullImg": "pages/full/s3_2026/p21.webp",
        "cropBox": {
          "x": 6.0,
          "y": 14.0,
          "w": 88.0,
          "h": 54.0
        },
        "cropAspect": 1.15
      },
      {
        "id": "s3_8",
        "num": 8,
        "stageTag": "Oral Slides",
        "title": "Clean ~307-Char Slide Benchmark",
        "docSlug": "s3_2026_sl",
        "page": 12,
        "printed": "Slide 05/57",
        "caution": false,
        "ruleRef": "Prelim. Reg. 8 & p. 21",
        "why": "Provides a clean visual benchmark for CUHK Top 8 Oral Finals — open spacing lets judges listen to the speaker instead of reading essays.",
        "how": "Focuses each slide on one core idea with simple icons and wide margins (Slide 12 has 221 chars; full 64-slide deck averages ~307 chars/slide).",
        "pro": "Effortless to scan in 3 seconds from the back row at CUHK — contrast with #2025006 Slide 13 (6,586 chars; deck mean 943).",
        "con": "At 64 total slides (plus unblinded school intro on Slides 1–7), trim to ~15–18 blind slides for MMCSS's 7–8 minute clock.",
        "readNext": "Folder 05 complete. Return to All Folders to inspect #2026025 (MILP & model citations) or start the Judge Quiz.",
        "deeperNote": "Notice Slide 12 prints `05/57` because Slides 1–7 are an unnumbered international team introduction (`PDF page − 7`). Also remember their public file kept an author name in PDF metadata — always use `\\hypersetup{pdfauthor={}}` in Overleaf.",
        "terms": [
          {
            "term": "PDF Metadata",
            "plain": "Hidden file properties (Author, Title, Creator) embedded inside a PDF that must stay blank for blind judging.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Why does CUHK advise one single message per presentation slide during a 7-minute oral defence with a 3-minute Q&A?",
        "pdfFile": "2026_Wildlife_S3_2026033_Slides.pdf",
        "cropImg": "pages/crops/s3_8.webp",
        "fullImg": "pages/full/s3_2026_sl/p12.webp",
        "cropBox": {
          "x": 1.5,
          "y": 1.5,
          "w": 97.0,
          "h": 97.0
        },
        "cropAspect": 1.78
      }
    ]
  },
  {
    "id": "w25_2026",
    "groupId": "grp_2026",
    "tabCode": "FOLDER 06",
    "year": "2026 Wildlife",
    "title": "Team #2026025 — International Finalist",
    "shortTitle": "#2026025 Blind",
    "tag": "Model Refs & AI Log",
    "caution": false,
    "docSlug": "w25_2026",
    "slideSlug": null,
    "promptSlug": "wildlife_prompt",
    "pageSpan": "pp. 1–31 · 41 pp trimmed",
    "metaLine": "31 pp · 13.08 MiB (13.72 MB) · LaTeX",
    "focusLine": "Exact grid optimization, F.3 complementary probability, exemplary citations, and a 6.55 MiB PNG lesson.",
    "provenance": "Strictly blind 3-student finalist PDF. 41 pages trimmed (35 pp non-code appendices + 6 pp code). Page 3 overview infographic PNG alone is 6.55 MiB (half of the PDF).",
    "aiPrompt": "I am a senior student preparing for Hong Kong MMCSS 2026/27. Inspect papers/2026_Wildlife_2026025_Body.pdf (13.08 MiB). Explain: (1) how complementary detection probability on pp. 13–14 works using F.3 probability, (2) why the Reference list on pp. 25–26 is exemplary, and (3) how to condense the 5-page AI report (pp. 27–31) into a 1-page MMCSS Appendix table with per-row verification.",
    "cards": [
      {
        "id": "w25_1",
        "num": 1,
        "stageTag": "Abstract",
        "title": "Blind Header & Quantified Summary",
        "docSlug": "w25_2026",
        "page": 1,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Reg. 5",
        "why": "Combines strict anonymity with crisp headline numbers right on Page 1 so screening judges immediately see results.",
        "how": "Places `Team ID: 2026025` cleanly in the running header and summarizes Dry, Wet, and Combined protection indices (0.148 / 0.136 / 0.129).",
        "pro": "Disciplined academic prose stating the central objective, operational staffing plateau, and robustness findings upfront.",
        "con": "Header prints `1 of 72`; for MMCSS Prelim. Reg. 5 format every page strictly as `TeamID Page X (of Y pages)`.",
        "readNext": "Skim PDF p. 2 (Letter to IMMC), then open Card 2 (p. 3) to inspect the overview infographic and size trap.",
        "deeperNote": "Look closely at the two 2026 wildlife papers: `#2026033` reported `F* = 0.787` while `#2026025` reported `PI = 0.129–0.148` — totally different scales because each team defined protection differently. Never compare raw index numbers across papers without checking definitions.",
        "terms": [
          {
            "term": "Page Header Rule",
            "plain": "MMCSS Prelim. Reg. 5 requires `TeamID Page X (of Y pages)` on every page including Page 1.",
            "thu": "All"
          }
        ],
        "aiPrompt": "Why can two strong winning papers on the exact same park report protection scores of 0.787 and 0.136 without either team being wrong?",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_1.webp",
        "fullImg": "pages/full/w25_2026/p1.webp",
        "cropBox": {
          "x": 5.0,
          "y": 1.0,
          "w": 90.0,
          "h": 81.5
        },
        "cropAspect": 0.78
      },
      {
        "id": "w25_2",
        "num": 2,
        "stageTag": "Size Trap",
        "title": "Overview Infographic (6.55 MiB PNG)",
        "docSlug": "w25_2026",
        "page": 3,
        "printed": null,
        "caution": true,
        "ruleRef": "Prelim. Regs. 7 & 9",
        "why": "Teaches both executive visual summary design AND a real-world PDF file-size trap in a single page.",
        "how": "Summarises the baseline deployment map, 83-staff package, protection outcomes (0.129–0.148), staffing tiers, and one-minute message on one page.",
        "pro": "Exceptional executive clarity — a busy judge sees exact deployment recommendations before reading Section 1.",
        "con": "Saved as one 4133×5847 uncompressed PNG (`6.55 MiB` / `6.87 MB` alone), pushing the PDF to 13.72 MB — over MMCSS's 10 MB limit.",
        "readNext": "Skim PDF pp. 4–6 (Table of Contents, Intro, Central Idea), then slide to Card 3 (p. 7).",
        "deeperNote": "Checking image sizes inside your PDF takes two seconds in Python (`pymupdf`). Downscaling a 4133px PNG to 1600px JPEG/PNG or exporting a vector PDF cuts 6.55 MiB down to ~0.35 MiB with zero visible blur on screen or paper.",
        "terms": [
          {
            "term": "MiB vs. MB",
            "plain": "Windows shows binary MiB (1,048,576 B); upload caps often use decimal MB (1,000,000 B). Keep PDFs under 10,000,000 bytes.",
            "thu": "All"
          }
        ],
        "aiPrompt": "A single page-3 diagram PNG is 6.55 MiB (4133×5847 pixels). Estimate its pixel count reduction if resized to 1600×2263 pixels.",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_2.webp",
        "fullImg": "pages/full/w25_2026/p3.webp",
        "cropBox": {
          "x": 6.0,
          "y": 6.0,
          "w": 88.0,
          "h": 87.0
        },
        "cropAspect": 0.72
      },
      {
        "id": "w25_3",
        "num": 3,
        "stageTag": "Spatial Grid",
        "title": "5 km × 5 km Grid & Road Network",
        "docSlug": "w25_2026",
        "page": 7,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Continuous maps are too messy for equations directly; splitting a park into equal squares plus a road network (graph) makes it solvable.",
        "how": "Subdivides Etosha into 5 km × 5 km cells linked by road-speed routes (Fig. 1), adding dry/wet seasonal heatmaps on pp. 8–9.",
        "pro": "Clean hybrid design: grid squares store animal risk while the road network measures realistic ranger driving times.",
        "con": "Coarser 5 km cells blur narrow rivers or fences; briefly explaining why 5 km beats 1 km (runtime) or 20 km (too blurry) adds rigor.",
        "readNext": "Skim PDF pp. 8–12 (Dry/Wet heatmaps, response curves, patrol routes), then open Card 4 (p. 13).",
        "deeperNote": "This 'grid + road graph' idea translates directly to Hong Kong problems: dividing Hong Kong into 1 km squares or 18 districts connected by MTR/road travel times (Thursday Session 5).",
        "terms": [
          {
            "term": "Grid Discretization",
            "plain": "Covering a continuous map with equal squares so each square holds a single risk number.",
            "thu": "Thu 5"
          },
          {
            "term": "Graph Network",
            "plain": "Nodes (junctions/camps) linked by weighted edges (roads with travel time or distance).",
            "thu": "Thu 5"
          }
        ],
        "aiPrompt": "Explain the trade-off between choosing 1 km × 1 km squares versus 10 km × 10 km squares when modelling a 22,000 km² national park.",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_3.webp",
        "fullImg": "pages/full/w25_2026/p7.webp",
        "cropBox": {
          "x": 5.0,
          "y": 14.0,
          "w": 90.0,
          "h": 42.0
        },
        "cropAspect": 1.52
      },
      {
        "id": "w25_4",
        "num": 4,
        "stageTag": "Probability",
        "title": "Complementary Joint Detection",
        "docSlug": "w25_2026",
        "page": 13,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Adding two detection chances directly (`0.6 + 0.7 = 1.3`) produces impossible probabilities over 100%.",
        "how": "Visualises asset coverage footprints (Fig. 5), then uses F.3 probability: `1 − (miss by patrol)(miss by drone)(miss by sensor)`.",
        "pro": "Always stays strictly between 0 and 1, captures natural diminishing returns of overlapping patrols, and is accessible to F.3 students.",
        "con": "Assumes patrol, drone, and sensor detections are independent — thick fog or heavy rain could degrade all three simultaneously.",
        "readNext": "Check the expanded formula on PDF p. 14, then advance to Card 5 (p. 15).",
        "deeperNote": "Compute a quick mental check: if patrol detects with `0.5` chance and drone detects with `0.4` chance independently, joint detection is `1 − (1−0.5)(1−0.4) = 1 − 0.30 = 0.70`, NOT `0.90`. Beautiful, simple math.",
        "terms": [
          {
            "term": "Complementary Probability",
            "plain": "Probability of 'at least one detects' = 1 minus the probability that ALL sensors miss simultaneously.",
            "thu": "F.3 Prob."
          }
        ],
        "aiPrompt": "If a patrol has 40% detection chance, a drone 35%, and a camera 25% independently, compute the chance that at least one detects an intruder.",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_4.webp",
        "fullImg": "pages/full/w25_2026/p13.webp",
        "cropBox": {
          "x": 5.0,
          "y": 4.0,
          "w": 90.0,
          "h": 48.0
        },
        "cropAspect": 1.32
      },
      {
        "id": "w25_5",
        "num": 5,
        "stageTag": "Optimization",
        "title": "Whole-Number Grid Optimization (MILP)",
        "docSlug": "w25_2026",
        "page": 15,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "You cannot deploy 2.43 ranger trucks; whole-number optimization picks exact counts maximizing protection within budget.",
        "how": "Uses pre-built route libraries and replaces the curved joint-detection formula with straight-line segments (pp. 14–15) to get a Mixed-Integer Linear Program (MILP).",
        "pro": "Solved to exact optimality on that linearized model — an illuminating contrast with #2026033's simpler step-by-step greedy loop.",
        "con": "Exact optimality applies only to the straight-line approximation and pre-built route library, not the original curved product formula.",
        "readNext": "Skim PDF p. 16 (standardized operating units), then slide to Card 6 (p. 17).",
        "deeperNote": "On pp. 14–15 the authors aggregate intensity linearly into `M_g` and approximate cubic `D_exact` with a concave piecewise-linear upper envelope `S_g <= u_l(M_g)`. Senior squads (`S1`) can test small MILP formulations in Python (`scipy.optimize.milp` or `pulp`) during Session 4; Junior squads (`J1/J2`) can match high marks with `#2026033`'s transparent greedy loop.",
        "terms": [
          {
            "term": "MILP",
            "plain": "Mixed-Integer Linear Program — exact optimization finding best whole-number counts subject to linear budget limits.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "In plain secondary-school English, compare solving a resource-allocation problem with a Greedy loop versus a Mixed-Integer Linear Program (MILP).",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_5.webp",
        "fullImg": "pages/full/w25_2026/p15.webp",
        "cropBox": {
          "x": 5.0,
          "y": 4.5,
          "w": 90.0,
          "h": 49.5
        },
        "cropAspect": 1.29
      },
      {
        "id": "w25_6",
        "num": 6,
        "stageTag": "Scorecard",
        "title": "Scenario Table & Deployment Maps",
        "docSlug": "w25_2026",
        "page": 17,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Puts numerical trade-offs and physical map placement side by side so judges can verify both what and where resources go.",
        "how": "Reports Dry, Wet, and Combined protection scores in Table 1 directly above the optimal spatial placement maps (Fig. 8).",
        "pro": "Clean, consistent rounding (`0.148`, `0.136`, `0.129`) paired on p. 20 (Table 3) with a Fire-year stress test (−5.4%).",
        "con": "Notice Table 1 covers the 3 poaching regimes only — Fire year sits three pages later (Table 3, p. 20), so cite exact table numbers.",
        "readNext": "Skim PDF pp. 18–21 (budget scaling, Table 3 Fire year −5.4%, stability band), then move to Card 7 (p. 22).",
        "deeperNote": "Presenting a compact executive scorecard table (Scenario · Budget · Key Counts · Headline Score · Worst-Case Drop) directly above a deployment map is one of the cleanest page layouts in mathematical modelling.",
        "terms": [
          {
            "term": "Scenario Scorecard",
            "plain": "A side-by-side summary table comparing optimal outcomes across different weather, policy, or risk regimes.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "What columns belong in a 4-row Scenario Scorecard comparing Baseline, Dry, Wet, and Extreme-Weather operations?",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_6.webp",
        "fullImg": "pages/full/w25_2026/p17.webp",
        "cropBox": {
          "x": 5.0,
          "y": 4.5,
          "w": 90.0,
          "h": 64.0
        },
        "cropAspect": 0.99
      },
      {
        "id": "w25_7",
        "num": 7,
        "stageTag": "Critique",
        "title": "Candid Limits & Park Adaptation",
        "docSlug": "w25_2026",
        "page": 22,
        "printed": null,
        "caution": false,
        "ruleRef": null,
        "why": "Demonstrates mature scientific thinking: explains honestly where the model connects to reality and where approximations remain.",
        "how": "Lists strengths and explicit operational caveats on p. 22, followed by Table 4 (p. 23) mapping component-by-component edits for other parks.",
        "pro": "Structured adaptation table (p. 23) makes transferring the model feel engineered rather than improvised.",
        "con": "Long bullet points read denser than compact 2-column tables pairing `Limitation -> Concrete Fix`.",
        "readNext": "Inspect PDF p. 23 (Table 4 generalization steps) and p. 24, then move to Card 8 (p. 25).",
        "deeperNote": "When judges ask tough oral Q&A questions ('What if a road floods?'), they almost always probe the assumptions you forgot to critique. Naming your top 3 limitations honestly on Page 19–20 removes surprise attacks in Q&A.",
        "terms": [
          {
            "term": "Generalization",
            "plain": "Testing or describing step-by-step how a model adapts to a different city, reserve, or time period.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "Turn 'roads may flood in the wet season' into a concise two-column Limitation and Concrete Model Fix entry.",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_7.webp",
        "fullImg": "pages/full/w25_2026/p22.webp",
        "cropBox": {
          "x": 5.0,
          "y": 6.0,
          "w": 90.0,
          "h": 50.0
        },
        "cropAspect": 1.27
      },
      {
        "id": "w25_8",
        "num": 8,
        "stageTag": "Refs & AI Log",
        "title": "Model Citations & 5-Page AI Log",
        "docSlug": "w25_2026",
        "page": 25,
        "printed": null,
        "caution": false,
        "ruleRef": "Prelim. Regs. 2 & 3",
        "why": "Sets the clearest reference-formatting standard in our entire holiday pack — contrast directly with #2024020's bare URLs.",
        "how": "Lists Agency/Author, Year, Title, Source, and URL (with retrieval dates on undated/dynamic online datasets, pp. 25–26), plus AI report (pp. 27–31).",
        "pro": "Every scientific dataset (Copernicus elevation map, OpenStreetMap) is fully traceable and verifiable by any judge.",
        "con": "Their 5-page AI log (pp. 27–31) has only one generic closing verification line (p. 31) and zero inline references — add per-row checks.",
        "readNext": "Skim PDF pp. 27–31 to inspect the AI report. Folder 06 complete — head to the Judge Quiz tab when ready.",
        "deeperNote": "In MMCSS Preliminary Reg. 2, cite both AI tools and regular software (`Python`, `Excel`, `CUHK R Shiny`) inside the PDF. Add one short `How We Verified It` column per row (e.g., 'Recalculated table sums independently in Excel').",
        "terms": [
          {
            "term": "Retrieval Date",
            "plain": "The exact date you downloaded an online dataset or webpage (essential because open data change over time).",
            "thu": "All"
          }
        ],
        "aiPrompt": "Convert the bare URL `https://data.gov.hk/en-data/dataset/hk-td-tis_21-vehicle-registration` into a proper academic citation with agency, title, and retrieval date.",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "cropImg": "pages/crops/w25_8.webp",
        "fullImg": "pages/full/w25_2026/p25.webp",
        "cropBox": {
          "x": 5.0,
          "y": 4.0,
          "w": 90.0,
          "h": 48.6
        },
        "cropAspect": 1.31
      }
    ]
  }
];

  var PRACTICES = [
  {
    "id": "prac-01",
    "code": "01",
    "title": "Concrete Outputs on Page 1",
    "short": "Put named models, test errors, and headline numbers directly inside your 1-page Abstract.",
    "ref": "#2026033 p. 1 · #2026025 p. 1",
    "folderId": "s3_2026",
    "cardId": "s3_1"
  },
  {
    "id": "prac-02",
    "code": "02",
    "title": "System Diagram & Overview Visual",
    "short": "Draw one clear vector workflow diagram mapping every prompt task to your sections.",
    "ref": "#2026033 p. 5 · #2025006 p. 3",
    "folderId": "s3_2026",
    "cardId": "s3_2"
  },
  {
    "id": "prac-03",
    "code": "03",
    "title": "Justified Chained Models",
    "short": "Justify every assumption in plain words and chain two to three interpretable models.",
    "ref": "#2025006 pp. 8–16 (Google Docs)",
    "folderId": "nz2025",
    "cardId": "nz_4"
  },
  {
    "id": "prac-04",
    "code": "04",
    "title": "Validation, Rounding & Sign Checks",
    "short": "Test on unseen years, display 3–4 sig. figs., and verify forecast signs match slopes.",
    "ref": "Contrast: #2024020 p. 22",
    "folderId": "pk2024",
    "cardId": "pk_8"
  },
  {
    "id": "prac-05",
    "code": "05",
    "title": "Quantified ±20% Sensitivity",
    "short": "Vary weights by ±10–20% with Tornado charts and state explicit tipping points.",
    "ref": "#2026033 p. 18 · #2024030 p. 22",
    "folderId": "s3_2026",
    "cardId": "s3_6"
  },
  {
    "id": "prac-06",
    "code": "06",
    "title": "Honest Limits & Oral Slides",
    "short": "Target ~300 chars per slide across ~15–18 blind single-language slides for Oral Finals.",
    "ref": "#2026033 Slide 12 vs. #2025006 Slide 13",
    "folderId": "s3_2026",
    "cardId": "s3_8"
  }
];

  var RULES = [
  {
    "id": "reg-indep",
    "reg": "Prelim. Reg. 1",
    "title": "Independent Squad Work",
    "short": "Work strictly inside your 4–6 student squad; zero external human hints.",
    "immcShort": "Strictly blind team effort",
    "mmcssDetail": "Do not discuss the problem or obtain ideas from any external person, including the supervising teacher and sibling school squads (disqualification risk).",
    "trapExample": "Work strictly inside your own 4–6 student squad during 25 Feb – 2 Mar 2027.",
    "caution": true,
    "folderId": "cuhk",
    "cardId": "cuhk_3"
  },
  {
    "id": "reg-pages",
    "reg": "Prelim. Reg. 6",
    "title": "Page Limit (21 pp Total)",
    "short": "1-page Abstract plus up to 20-page Body, including any Table of Contents.",
    "immcShort": "23 pp (2024); 24 pp (2025–2026)",
    "mmcssDetail": "Maximum 21 pages total: 1-page Abstract (p. 1) plus up to 20-page Body (including any Table of Contents; excluding References and Appendices).",
    "trapExample": "#2025017 reached 26 pp (2 pp over 24p IMMC cap; 3 pp over 20p body cap).",
    "caution": true,
    "folderId": "kr2025",
    "cardId": "kr_7"
  },
  {
    "id": "reg-font",
    "reg": "Prelim. Reg. 4",
    "title": "Language & Exact Font Size 12",
    "short": "Write in Chinese or English; body font must stay exact size 12.",
    "immcShort": "English only; at least 12pt font",
    "mmcssDetail": "Write in Chinese or English. Body font size must be exact 12, with a page number on every page.",
    "trapExample": "Never shrink font size below 12 to squeeze extra text under the 21-page total cap.",
    "caution": false,
    "folderId": "sz2024",
    "cardId": "sz_3"
  },
  {
    "id": "reg-header",
    "reg": "Prelim. Reg. 5",
    "title": "Page Header Format",
    "short": "Print TeamID Page X (of Y pages) on every page including Page 1.",
    "immcShort": "Varies; some skip header on p. 1",
    "mmcssDetail": "Every page header must read TeamID Page X (of Y pages), for example: 27J101 Page 1 (of 18 pages).",
    "trapExample": "Automated in our Overleaf starter template; verify on Page 1 before upload.",
    "caution": false,
    "folderId": "w25_2026",
    "cardId": "w25_1"
  },
  {
    "id": "reg-size",
    "reg": "Prelim. Regs. 7 & 9",
    "title": "PDF Size < 10 MB & No Scans",
    "short": "Submit one digital PDF under 10 MB; scanned files are rejected.",
    "immcShort": "Often 13–16 MiB (large PNGs)",
    "mmcssDetail": "Digital PDF must stay strictly under 10 MB (< 10,000,000 bytes safest; WYHK internal target < 6 MB). No scanned files.",
    "trapExample": "#2026025 is 13.72 MB (p. 3 PNG alone is 6.55 MiB); #2026033 is 16.41 MB.",
    "caution": true,
    "folderId": "w25_2026",
    "cardId": "w25_2"
  },
  {
    "id": "reg-code",
    "reg": "Prelim. Reg. 7",
    "title": "Computer Code Policy",
    "short": "Omit raw code dumps unless strictly necessary for review.",
    "immcShort": "Often 6–39 pp of code appendices",
    "mmcssDetail": "Do not include computer programmes or software unless absolutely necessary (code is not executed during review).",
    "trapExample": "Overrides generic Slide 2 in 00_CUHK excerpt listing 'codes' in Appendix.",
    "caution": false,
    "folderId": "cuhk",
    "cardId": "cuhk_1"
  },
  {
    "id": "reg-ai",
    "reg": "Prelim. Regs. 2 & 3",
    "title": "Tools, AI & Plagiarism Check",
    "short": "Acknowledge all data, software, and AI tools inside the submitted PDF.",
    "immcShort": "0.6–5 pp narrative or AI logs",
    "mmcssDetail": "Quote all data, books, URLs, software (Excel, R Shiny, Python) and AI tools; specify assisted sections and how obtained. Plagiarism software scans every PDF.",
    "trapExample": "Use a concise 1-page Appendix A table with per-row human verification checks.",
    "caution": false,
    "folderId": "w25_2026",
    "cardId": "w25_8"
  },
  {
    "id": "reg-blind",
    "reg": "Prelim. Reg. 8 & p. 21",
    "title": "Blind Anonymity (PDF & Oral)",
    "short": "Team ID only; zero school, teacher, or student names anywhere.",
    "immcShort": "Blind paper; school named on slides",
    "mmcssDetail": "Use assigned EDB Team ID only — zero student, teacher, or school names in PDF, metadata, live links, oral slides, or spoken remarks.",
    "trapExample": "#2024020 p. 2 letter, #2025017 p. 4 leftover ID, #2025006 live Google Docs URLs, IMMC slide banners.",
    "caution": true,
    "folderId": "pk2024",
    "cardId": "pk_2"
  },
  {
    "id": "reg-oral",
    "reg": "Prelim. Reg. 10 & pp. 18–20",
    "title": "Cutoff & Oral Finals",
    "short": "Due Tue 2 Mar 09:00; Finals use one language throughout.",
    "immcShort": "41–64 international presentation slides",
    "mmcssDetail": "Preliminary cutoff: Tue 2 Mar 2027, 09:00 (WYHK target Mon 1 Mar evening). Top 8 Finals (Sat 10 Apr, CUHK ELB LT3): 1 chosen language for talk and Q&A; Jr 7m+3m, Sr 8m+5m.",
    "trapExample": "Email slides named <TeamID> by 9 Apr 12:00 noon. WYHK advice: ~15–18 visual slides.",
    "caution": false,
    "folderId": "s3_2026",
    "cardId": "s3_8"
  }
];

  var QUIZ = [
  {
    "id": "q1",
    "num": 1,
    "src": "CUHK Briefing p. 16; #2026033 & #2026025 p. 1",
    "img": "pages/quiz/q1.webp",
    "q": "1. During Stage 1 screening, CUHK judges decide from Page 1 alone whether to grade the full report. Which 1-page Abstract meets this standard?",
    "opts": [
      "States the problem context, names the Logistic model (K = 95%), reports unseen test error (1.49 percentage points), and gives 2030/2035 forecasts.",
      "Clearly names every mathematical method used across Sections 2 to 6 in polished prose, while saving all numerical forecasts and errors for Section 5.",
      "Presents full step-by-step algebraic derivations and two short Python functions, extending four lines onto the top of Page 2 before stating conclusions."
    ],
    "ans": 0,
    "ok": "CUHK judges look for clear methods, the most important conclusions, and concrete headline results within a strict 1-page Abstract (Preliminary Reg. 6).",
    "bad": "A method-only abstract (like #2024030 p. 1) omits key conclusions, and spilling onto Page 2 violates the 1-page Abstract rule (Preliminary Reg. 6). Put named methods and headline numbers on Page 1."
  },
  {
    "id": "q2",
    "num": 2,
    "src": "Prelim. Regs. 4 & 6; KMLA #2025017 p. 26",
    "img": "pages/quiz/q2.webp",
    "q": "2. On the night before submission, your report has a 1-page Abstract, a 1-page Table of Contents, and a 20-page Main Body (22 pages before References). What is the right fix?",
    "opts": [
      "Keep all 22 pages as written, assuming the Table of Contents is excluded just like the References and Appendices under Preliminary Regulation 6.",
      "Reduce the body font size from 12 to 11 so the text compresses to 19 pages, or move Section 4’s core result tables into Appendix B without summary.",
      "Keep font size 12, drop the optional Table of Contents (or tighten prose), so Abstract plus Main Body stays within 21 pages total."
    ],
    "ans": 2,
    "ok": "Preliminary Reg. 6 caps the report at 21 pages total (including the 1-page Abstract and any Table of Contents; excluding References & Appendices), and Reg. 4 requires exact font size 12.",
    "bad": "Only References and Appendices are excluded from the 21-page limit — a Table of Contents counts inside the 21 pages. Never reduce font size below 12 (Prelim. Reg. 4) or hide main results in an appendix."
  },
  {
    "id": "q3",
    "num": 3,
    "src": "Team #2024020 p. 22 (12 d.p. & sign check)",
    "img": "pages/quiz/q3.webp",
    "q": "3. Regression on noisy annual household data outputs slope = −437.196796015413 and intercept = 40355.78875. How should your team handle these numbers?",
    "opts": [
      "Round both numbers to −437 and 40,400 first, then hard-code those rounded integers back into Python to compute 15-year compound household projections.",
      "Keep full precision inside code, report sensible rounding (such as −437.2t + 40,360), and check forecast signs match the negative slope.",
      "Print all 12 decimal places (−437.196796015413t + 40355.78875) in the main report table to demonstrate maximum computational accuracy to the judges."
    ],
    "ans": 1,
    "ok": "Rounding inside computation creates cumulative drift, while printing 12 decimal places (15 significant digits) on noisy data creates false precision. Report 3–4 significant figures (−437.2 and 40,360) and verify signs.",
    "bad": "Keep exact floating-point numbers inside Python scripts, display sensible 3–4 significant figures in tables (−437.2t + 40,360), and confirm forecast directions match the fitted sign (unlike #2024020 p. 22)."
  },
  {
    "id": "q4",
    "num": 4,
    "src": "Prelim. Reg. 1 (CUHK Briefing p. 7)",
    "img": "pages/quiz/q4.webp",
    "q": "4. On Day 2 of the MMCSS contest window (25 Feb – 2 Mar), your squad cannot decide between two weighting schemes. Which action complies with Preliminary Regulation 1?",
    "opts": [
      "Debate the trade-off strictly among your own squad members, test both schemes on historical data, and justify your chosen weights inside Section 3.",
      "Message your supervising teacher for a quick 5-minute hint on which weighting method CUHK judges prefer, without asking the teacher to edit any text.",
      "Compare modelling approaches with Wah Yan’s other squad during lunch to align core assumptions, then write up separate equations and code independently."
    ],
    "ans": 0,
    "ok": "Preliminary Reg. 1 prohibits discussing the problem or obtaining ideas from any person outside your own team — including your supervising teacher and sibling school squads. Breaches risk disqualification.",
    "bad": "Under Preliminary Reg. 1, you must NOT seek hints or compare ideas with your supervising teacher, tutors, parents, or other squads during the contest window (disqualification risk)."
  },
  {
    "id": "q5",
    "num": 5,
    "src": "Prelim. Regs. 7 & 9; #2026025 p. 3 & #2025006",
    "img": "pages/quiz/q5.webp",
    "q": "5. Your compiled PDF reaches 13.4 MB due to high-resolution map PNGs and 18 pages of Python scripts in Appendix B. How should you prepare the final PDF?",
    "opts": [
      "Keep all 18 pages of Python code so judges can verify your work, and compress the file by printing and re-scanning the map pages at lower resolution.",
      "Omit raw code unless necessary (use clean equations and flowcharts instead), compress raster figures, and keep the digital PDF under 10 MB.",
      "Upload the 13.4 MB PDF as-is and paste a Google Drive folder link in the header so judges can download your Python scripts and uncompressed park maps."
    ],
    "ans": 1,
    "ok": "Preliminary Reg. 7 states not to include computer programmes unless absolutely necessary and caps the report below 10 MB (< 10,000,000 bytes safest); Reg. 9 prohibits scanned files.",
    "bad": "Preliminary Reg. 7 discourages raw code dumps (judges do not run them) and requires a PDF under 10 MB. Reg. 9 strictly rejects scanned PDFs."
  },
  {
    "id": "q6",
    "num": 6,
    "src": "#2026033 p. 18 & #2024030 p. 22",
    "img": "pages/quiz/q6.webp",
    "q": "6. Which statement provides credible model evaluation and sensitivity evidence for CUHK’s Stage 2 judging criteria?",
    "opts": [
      "Re-running our deterministic Python script 1,000 times produced identical 2035 values, and our training R² of 0.991 confirms parameter sensitivity is low.",
      "Our AHP pairwise weights were carefully discussed by all four squad members, and visual inspection of the smooth curve confirms our forecast is reliable.",
      "Varying each weight by ±20% shifts 2035 EV share by at most ±3.1 percentage points without changing the top-ranked district; only K < 80% flips our choice."
    ],
    "ans": 2,
    "ok": "Quantified sensitivity testing (±10–20% parameter perturbation plus explicit tipping points) demonstrates critical thinking. Re-running a deterministic script without changing inputs proves nothing about stability.",
    "bad": "A deterministic rerun gives identical outputs by definition, and high training R² can reflect overfitting rather than stability. Always quantify ±10–20% shifts and identify tipping points."
  },
  {
    "id": "q7",
    "num": 7,
    "src": "Prelim. Regs. 5 & 8; Briefing p. 21; #2025006",
    "img": "pages/quiz/q7.webp",
    "q": "7. Which submission detail complies with MMCSS blind-judging rules across both the Preliminary PDF report and the 10 April Oral Finals?",
    "opts": [
      "Using header “27J101 Page 1 (of 19 pages)” while leaving a student’s name in the PDF author metadata and a live Google Docs edit link in a footnote.",
      "Marking every page header with only the assigned EDB Team ID, clearing metadata, and naming no student, teacher, or school in files or spoken talk.",
      "Keeping the written PDF anonymous, then opening the Oral Finals slide deck with a team introduction slide showing your school name and members’ forms."
    ],
    "ans": 1,
    "ok": "Preliminary Reg. 8 governs the written report, and Final Round rules (CUHK Briefing p. 21) extend strict anonymity to both presentation files and spoken remarks (strip PDF metadata and live Google Docs links too).",
    "bad": "Unlike IMMC international finals, MMCSS prohibits student, supervising teacher, and school names in both the written PDF (Reg. 8) and the Oral Finals slides and speech (Briefing p. 21), including metadata and live document URLs."
  },
  {
    "id": "q8",
    "num": 8,
    "src": "Prelim. Regs. 2 & 3 (Briefing pp. 7–8); #2026025",
    "img": "pages/quiz/q8.webp",
    "q": "8. Your squad used Google Gemini to brainstorm candidate factors, CUHK’s R Shiny app to test curves, and Python for plots. How do you comply with Regulations 2 and 3?",
    "opts": [
      "Rewrite all prose in your own words, verify every calculation, and specify both AI and software tools (with assisted sections and how obtained) in the report.",
      "List Google Gemini in the Reference list, paste its background paragraph directly to avoid grammar mistakes, and omit R Shiny and Python as standard tools.",
      "Record every prompt and output carefully inside your local workspace log file for team records, while omitting AI acknowledgement from the submitted PDF."
    ],
    "ans": 0,
    "ok": "Preliminary Reg. 2 requires acknowledging all sources, assistive software (such as Python and R Shiny), AND AI tools inside the submitted report, specifying which contents were assisted and how obtained.",
    "bad": "All reports undergo plagiarism detection (Reg. 3; marks deducted or disqualification). Copying AI text verbatim, hiding disclosure in a private file, or omitting software tools fails Preliminary Regs. 2 and 3."
  },
  {
    "id": "q9",
    "num": 9,
    "src": "CUHK Briefing pp. 18–21; #2026033 vs. #2025006",
    "img": "pages/quiz/q9.webp",
    "q": "9. Your squad reaches the Top 8 Oral Finals at CUHK (Junior: 7 min talk + 3 min Q&A; Senior: 8 min + 5 min Q&A). Which presentation plan is strongest?",
    "opts": [
      "Deliver the 7-minute slide presentation in English using 16 visual slides, then switch to Cantonese during the 3-minute Q&A so teammates answer faster.",
      "Prepare 55 slides matching #2026033’s full international deck, or place your full 900-character spoken script onto 12 slides so nothing is forgotten.",
      "Use one chosen language for both talk and Q&A, with ~15–18 visual slides (~300 characters/slide) emailed under your Team ID by noon on 9 April."
    ],
    "ans": 2,
    "ok": "Finalists must choose ONE language (Cantonese, Putonghua, or English) for both presentation and Q&A, and submit slides named with their Team ID by 12:00 noon on Fri 9 Apr 2027 (note: ~15–18 slides is WYHK coaching advice).",
    "bad": "CUHK Briefing p. 19 requires one single language for both talk and Q&A. Dense 900-character slides or 55-slide decks hurt pacing in a 7–8 minute talk."
  },
  {
    "id": "q10",
    "num": 10,
    "src": "SHSID Grade-9 #2026033 pp. 13–15 & #2025006",
    "img": "pages/quiz/q10.webp",
    "q": "10. On Day 3, an exact integer solver fails to converge on your 1,000-cell Hong Kong grid, while a clear step-by-step greedy loop finishes in two seconds. What is best?",
    "opts": [
      "Submit the exact integer-programming equations without numerical Hong Kong outputs, arguing in Section 5 that theoretical sophistication matters most.",
      "Implement and validate the step-by-step greedy heuristic (adding highest gain per dollar next), state its optimality gap honestly, and report HK results.",
      "Copy a neural-network formulation from a graduate research paper even if teammates cannot explain its parameters during the 3–5 minute oral Q&A round."
    ],
    "ans": 1,
    "ok": "A transparent, validated heuristic with concrete numerical results and honest discussion of limitations aligns with every CUHK criterion — and teammates can defend every step during oral Q&A.",
    "bad": "Never submit equations without numerical results or mathematics that teammates cannot explain under Q&A questioning. Three Grade-9 students (#2026033) succeeded using an honest, validated greedy algorithm."
  }
];

  var SEATS = [
  {
    "id": "Undecided",
    "title": "Undecided / Open to any",
    "desc": "Optional — decide together on 7 Jan",
    "full": true
  },
  {
    "id": "Seat 1",
    "title": "Seat 1: Modeller",
    "desc": "Assumptions, equations, sensitivity"
  },
  {
    "id": "Seat 2",
    "title": "Seat 2: Data & Charts",
    "desc": "HK data files, Python/Shiny, plots"
  },
  {
    "id": "Seat 3",
    "title": "Seat 3: LaTeX & Layout",
    "desc": "Overleaf, diagrams, <10 MB PDF"
  },
  {
    "id": "Seat 4",
    "title": "Seat 4: Writer & Oral",
    "desc": "Page-1 Abstract, AI log, pitch"
  }
];

  var ROSTER_PUBLIC = [
  {
    "id": "2H31",
    "squad": "J1",
    "grade": "F.2",
    "cipherHex": "7ba7cba42605cbbbace66f9a2823"
  },
  {
    "id": "2H36",
    "squad": "J1",
    "grade": "F.2",
    "cipherHex": "6653054b6e854a52c09b268a"
  },
  {
    "id": "2K18",
    "squad": "J1",
    "grade": "F.2",
    "cipherHex": "2e161eee030e663705d836e1bbd380abce0b4985"
  },
  {
    "id": "2Y03",
    "squad": "J1",
    "grade": "F.2",
    "cipherHex": "62580245409abc15077c5ddd03c5eade8867d5"
  },
  {
    "id": "3H31",
    "squad": "J2",
    "grade": "F.3 (Capt.)",
    "cipherHex": "f67b7bd6128f3e170885a933ca71b1b2"
  },
  {
    "id": "1H33",
    "squad": "J2",
    "grade": "F.1",
    "cipherHex": "ad3af729581cfb734af4d35d667264db80fa1747"
  },
  {
    "id": "1K26",
    "squad": "J2",
    "grade": "F.1",
    "cipherHex": "30150c7ba1413edddf92026d57195af174181b"
  },
  {
    "id": "1W05",
    "squad": "J2",
    "grade": "F.1",
    "cipherHex": "b190d260045cd7253b5bb5be66cfd05830801a79"
  },
  {
    "id": "4Y24",
    "squad": "S1",
    "grade": "F.4",
    "cipherHex": "d578a35257aca7"
  },
  {
    "id": "4Y29",
    "squad": "S1",
    "grade": "F.4",
    "cipherHex": "7b0999fca025c71c2a691f031bb1"
  },
  {
    "id": "5W08",
    "squad": "S1",
    "grade": "F.5",
    "cipherHex": "111702ee316a6fd23c409a9ceef912294d61c023"
  },
  {
    "id": "S1-4",
    "squad": "S1",
    "grade": "F.4/F.5",
    "cipherHex": "f1975d18f5defd94462b6d60077b1347f6"
  }
];

  function printedLabel(docSlug, pdfPage) {
    var info = DOCS[docSlug];
    if (!info) return null;
    if (info.offsetType === 'plus1_slide') {
      return 'Slide ' + (pdfPage + 1);
    }
    if (info.offsetType === 'minus2_from3' && pdfPage >= 3) {
      return 'Page ' + (pdfPage - 2);
    }
    if (info.offsetType === 's3_slide' && pdfPage >= 8) {
      var n = pdfPage - 7;
      return 'Slide ' + (n < 10 ? '0' + n : '' + n) + '/57';
    }
    return null;
  }

  function unlockRoster(passcode) {
    var pw = String(passcode == null ? '' : passcode).trim();
    if (!pw || sha256Hex('WYHK27-VERIFY:' + pw) !== PASSCODE_VERIFY_SHA256) {
      return { ok: false };
    }
    var roster = [];
    for (var i = 0; i < ROSTER_PUBLIC.length; i++) {
      var rec = ROSTER_PUBLIC[i];
      var cipher = hexToBytes(rec.cipherHex);
      var plain = new Array(cipher.length);
      var counter = 0;
      var pos = 0;
      while (pos < cipher.length) {
        var keyBlock = sha256Bytes('WYHK27-KEY:' + pw + ':' + rec.id + ':' + counter);
        var take = Math.min(keyBlock.length, cipher.length - pos);
        for (var j = 0; j < take; j++) {
          plain[pos + j] = cipher[pos + j] ^ keyBlock[j];
        }
        pos += take;
        counter++;
      }
      roster.push({
        id: rec.id,
        squad: rec.squad,
        grade: rec.grade,
        name: bytesToUtf8(plain)
      });
    }
    return { ok: true, roster: roster };
  }

  function makeCode(studentId, foldersDone, cardsFlipped, score, answered) {
    var raw = 'WYHK27-' + studentId + '-' + foldersDone + '-' + cardsFlipped + '-' + score + '-' + answered;
    var h = 2166136261;
    for (var i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'WY-' + (((h >>> 0) % 900000) + 100000);
  }

  root.WYHK_DATA = Object.freeze({
    DOCS: DOCS,
    GROUPS: GROUPS,
    FOLDERS: FOLDERS,
    PRACTICES: PRACTICES,
    RULES: RULES,
    QUIZ: QUIZ,
    SEATS: SEATS,
    ROSTER_PUBLIC: ROSTER_PUBLIC,
    printedLabel: printedLabel,
    unlockRoster: unlockRoster,
    makeCode: makeCode
  });
})(typeof window !== 'undefined' ? window : globalThis);
