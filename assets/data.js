/* WYHK MMCSS 2026/27 Holiday Winning-Papers Web App — Data Module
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

  var PRACTICES = [
  {
    "id": "prac-01",
    "code": "01",
    "icon": "abstract",
    "title": "Concrete Outputs on Page 1",
    "short": "Put model names, test errors, and headline numbers in your Abstract.",
    "ref": "#2026033 p. 1 · #2026025 p. 1",
    "station": "pair3",
    "stopId": "s3_1"
  },
  {
    "id": "prac-02",
    "code": "02",
    "icon": "flow",
    "title": "System Diagram & Checklist",
    "short": "Draw one clear workflow diagram mapping every prompt task to sections.",
    "ref": "#2026025 p. 3 · #2025006 p. 3",
    "station": "pair3",
    "stopId": "w25_2"
  },
  {
    "id": "prac-03",
    "code": "03",
    "icon": "chain",
    "title": "Justified Chained Models",
    "short": "Justify every assumption and chain two to three interpretable models.",
    "ref": "#2025006 pp. 8–10 (Google Docs)",
    "station": "pair2",
    "stopId": "nz3"
  },
  {
    "id": "prac-04",
    "code": "04",
    "icon": "check",
    "title": "Validation, Units & Sign Checks",
    "short": "Test on held-out data, round sensibly, and verify equation signs.",
    "ref": "Contrast: #2024020 p. 22",
    "station": "pair1",
    "stopId": "pk4"
  },
  {
    "id": "prac-05",
    "code": "05",
    "icon": "tornado",
    "title": "Quantified ±20% Sensitivity",
    "short": "Perturb weights by ±10–20% with Tornado charts and explicit tipping points.",
    "ref": "#2026033 p. 18 · #2024030 p. 22",
    "station": "pair3",
    "stopId": "s3_4"
  },
  {
    "id": "prac-06",
    "code": "06",
    "icon": "slides",
    "title": "Honest Limits & Oral Slides",
    "short": "Target ~300 chars per slide across ~15–18 blind single-language slides.",
    "ref": "#2026033 vs. #2025006 Slides",
    "station": "pair3",
    "stopId": "s3_6"
  }
];

  var RULES = [
  {
    "id": "reg-indep",
    "reg": "Prelim. Reg. 1",
    "icon": "shield",
    "title": "Independent Work",
    "short": "Work strictly inside your 4–6 student squad; zero external hints.",
    "immcShort": "Strictly blind team effort",
    "mmcssDetail": "Do not discuss the problem or obtain ideas from any external person, including the supervising teacher (disqualification risk).",
    "trapExample": "Work strictly inside your own 4–6 student squad during 25 Feb – 2 Mar 2027.",
    "caution": true,
    "station": "warmup",
    "stopId": "w2"
  },
  {
    "id": "reg-pages",
    "reg": "Prelim. Reg. 6",
    "icon": "pages",
    "title": "Page Limit (≤ 21 pp)",
    "short": "1-page Abstract plus ≤ 20-page Body, including any Table of Contents.",
    "immcShort": "23 pp (2024); 24 pp (2025–2026)",
    "mmcssDetail": "Maximum 21 pages total: 1-page Abstract (p. 1) plus up to 20-page Body (including any Table of Contents; excluding References and Appendices).",
    "trapExample": "#2025017 reached 26 pp (2 pp over 24p total cap; 3 pp over 20p body cap).",
    "caution": true,
    "station": "pair2",
    "stopId": "kr4"
  },
  {
    "id": "reg-font",
    "reg": "Prelim. Reg. 4",
    "icon": "type",
    "title": "Language & Font Size 12",
    "short": "Chinese or English; body font must stay exact size 12.",
    "immcShort": "English only; ≥ 12pt font",
    "mmcssDetail": "Write in Chinese or English. Body font size must be exact 12, with a page number on every page.",
    "trapExample": "Never shrink font size below 12 to squeeze extra pages under the cap.",
    "caution": false,
    "station": "pair1",
    "stopId": "sz2"
  },
  {
    "id": "reg-header",
    "reg": "Prelim. Reg. 5",
    "icon": "header",
    "title": "Page Header Format",
    "short": "Print TeamID Page X (of Y pages) on every page.",
    "immcShort": "Varies; some skip header on p. 1",
    "mmcssDetail": "Every page header must read TeamID Page X (of Y pages), for example: 27J101 Page 1 (of 18 pages).",
    "trapExample": "Automated in our Overleaf starter template; verify on p. 1 before upload.",
    "caution": false,
    "station": "pair3",
    "stopId": "w25_1"
  },
  {
    "id": "reg-size",
    "reg": "Prelim. Regs. 7 & 9",
    "icon": "file",
    "title": "PDF Size < 10 MB & No Scans",
    "short": "Submit a digital PDF under 10 MB; scanned files rejected.",
    "immcShort": "Often 13–16 MiB (large rasters)",
    "mmcssDetail": "Digital PDF must stay strictly under 10 MB (< 10,000,000 bytes safest; WYHK internal target < 6 MB). No scanned files.",
    "trapExample": "#2026025 is 13.72 MB (p. 3 PNG alone is 6.55 MiB); #2026033 is 16.41 MB.",
    "caution": true,
    "station": "pair3",
    "stopId": "w25_2"
  },
  {
    "id": "reg-code",
    "reg": "Prelim. Reg. 7",
    "icon": "code",
    "title": "Computer Code Policy",
    "short": "Omit raw code dumps unless strictly necessary for review.",
    "immcShort": "Often 6–39 pp of code appendices",
    "mmcssDetail": "Do not include computer programmes or software unless absolutely necessary (not executed during review).",
    "trapExample": "Overrides generic Slide 2 in 00_CUHK excerpt listing 'codes' in Appendix.",
    "caution": false,
    "station": "warmup",
    "stopId": "w1"
  },
  {
    "id": "reg-ai",
    "reg": "Prelim. Regs. 2 & 3",
    "icon": "ai",
    "title": "Tools, AI & Plagiarism",
    "short": "Acknowledge all data, software, and AI tools inside the PDF.",
    "immcShort": "0.6–5 pp narrative or AI logs",
    "mmcssDetail": "Quote all data, books, URLs, software (Excel, R Shiny, Python) and AI tools; specify assisted sections and how obtained. Plagiarism software checks every PDF.",
    "trapExample": "Use a concise 1-page Appendix A table with per-row human verification checks.",
    "caution": false,
    "station": "pair3",
    "stopId": "w25_6"
  },
  {
    "id": "reg-blind",
    "reg": "Prelim. Reg. 8 & p. 21",
    "icon": "blind",
    "title": "Blind Anonymity",
    "short": "Team ID only; zero school, teacher, or student names anywhere.",
    "immcShort": "Blind paper; school named on slides",
    "mmcssDetail": "Use assigned EDB Team ID only — zero student, teacher, or school names in PDF, metadata, live links, oral slides, or spoken talk.",
    "trapExample": "#2025017 p. 4 leftover ID, #2024020 p. 2 letter, #2025006 live Google Docs URLs, IMMC slide headers.",
    "caution": true,
    "station": "pair2",
    "stopId": "kr5"
  },
  {
    "id": "reg-oral",
    "reg": "Prelim. Reg. 10 & pp. 18–20",
    "icon": "clock",
    "title": "Cutoff & Oral Finals",
    "short": "Due Tue 2 Mar 09:00; Finals use one language throughout.",
    "immcShort": "41–64 international presentation slides",
    "mmcssDetail": "Preliminary cutoff: Tue 2 Mar 2027, 09:00 (WYHK target Mon 1 Mar evening). Top 8 Finals (Sat 10 Apr, CUHK ELB LT3): 1 chosen language for talk and Q&A; Jr 7m+3m, Sr 8m+5m.",
    "trapExample": "Email slides named <TeamID> by 9 Apr 12:00 noon. WYHK advice: ~15–18 visual slides.",
    "caution": false,
    "station": "pair3",
    "stopId": "s3_6"
  }
];

  var STATIONS = [
  {
    "id": "warmup",
    "stepNum": 0,
    "navLabel": "0. Warm-Up",
    "title": "Warm-Up: CUHK Criteria & Past Excerpts",
    "shortSub": "MMCSS 2024–26 shift & M3C benchmarks",
    "timeHint": "~10 min core",
    "model3dCaption": "Interactive 5-Step Modelling Cycle — drag to inspect how stages connect.",
    "promptPdf": null,
    "promptLabel": null,
    "verdictShort": "MMCSS shifted from single forecasts (2024) to multi-task policy and allocation problems (2025–2026).",
    "papers": [
      {
        "id": "cuhk",
        "docSlug": "cuhk",
        "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
        "title": "CUHK MMCSS 2024–2026 & M3C Excerpts",
        "shortTitle": "CUHK Deck",
        "badge": "Start Here",
        "caution": false,
        "metaShort": "28 pp · 4.90 MiB · All Squads",
        "provenanceShort": "Printed slide numbers equal PDF page + 1 (cover slide removed). Pages 24–28 are raster slides.",
        "largePdf": false,
        "renderedPages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          16,
          17,
          21,
          22,
          24,
          25,
          26,
          28
        ],
        "terms": [
          {
            "term": "Multi-task problem",
            "plain": "Breaking a policy prompt into 2–3 linked subtasks (forecast demand first, then allocate budget).",
            "thu": "Thu 6"
          },
          {
            "term": "VAR (Vector Autoregression)",
            "plain": "A linked trend model where several quantities evolve together, paired with risk maps and 1,000 trials.",
            "thu": "Thu 1 & 6"
          },
          {
            "term": "Numerator vs. Denominator",
            "plain": "Modelling EV count and total vehicle count separately is clearer than projecting a raw ratio alone.",
            "thu": "Thu 1 & 2"
          }
        ],
        "aiPrompt": "I am a secondary student preparing for Hong Kong MMCSS 2026/27. Open papers/00_CUHK_MMCSS_and_M3C_Excerpts.pdf (note: printed slide number = PDF page + 1). Compare the 2024 Junior EV problem (PDF p. 6 / slide 7) with the 2026 Junior Childbirth (PDF p. 21 / slide 22) and Senior Low-Altitude Economy (PDF p. 22 / slide 23) problems. In plain secondary-school English, list what math models connect them and give 3 practical tips for CUHK’s 4 judging criteria (PDF pp. 4–5).",
        "stops": [
          {
            "id": "w1",
            "docSlug": "cuhk",
            "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
            "page": 1,
            "printed": "Slides 2–4",
            "core": false,
            "caution": false,
            "title": "Report Structure Blueprint",
            "summary": "Overview of Abstract, Body, and Appendix (note Prelim. Reg. 7 overrides listing raw codes).",
            "pins": [
              {
                "num": 1,
                "x": 4.5,
                "y": 10.6,
                "w": 84.0,
                "h": 22.0,
                "tone": "navy",
                "label": "Page-1 Abstract Role",
                "tip": "Concise summary read first during Stage 1 screening; keep strictly on Page 1."
              },
              {
                "num": 2,
                "x": 4.5,
                "y": 66.6,
                "w": 64.0,
                "h": 14.0,
                "tone": "crimson",
                "label": "Code Rule Caveat",
                "tip": "Slide lists codes generically, but Prelim. Reg. 7 omits programmes unless strictly necessary."
              }
            ]
          },
          {
            "id": "w2",
            "docSlug": "cuhk",
            "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
            "page": 4,
            "printed": "Slides 5–6",
            "core": true,
            "caution": false,
            "title": "Four Official CUHK Judging Criteria",
            "summary": "Read p. 4 (Criteria 1–2) and p. 5 (Criteria 3–4) for grading questions.",
            "pins": [
              {
                "num": 1,
                "x": 4.5,
                "y": 12.1,
                "w": 85.0,
                "h": 27.0,
                "tone": "navy",
                "label": "Criterion 1: Problem Understanding",
                "tip": "Checks context, key factors, and whether every prompt question is addressed."
              },
              {
                "num": 2,
                "x": 4.5,
                "y": 49.4,
                "w": 86.0,
                "h": 32.0,
                "tone": "navy",
                "label": "Criterion 2: Modelling Principles",
                "tip": "Checks sound formulation, variable definitions, and validation. Flip to p. 5 for Criteria 3–4."
              }
            ]
          },
          {
            "id": "w3",
            "docSlug": "cuhk",
            "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
            "page": 6,
            "printed": "Slide 7",
            "core": true,
            "caution": false,
            "title": "J2024 HK 2030 EV Walkthrough",
            "summary": "Preview of Session 1 lab showing the 5-step modelling cycle on Hong Kong EVs.",
            "pins": [
              {
                "num": 1,
                "x": 4.5,
                "y": 16.3,
                "w": 54.0,
                "h": 9.0,
                "tone": "navy",
                "label": "2023/24 Junior EV Prompt",
                "tip": "Direct preview of Thursday Session 1 lab: model HK 2030 electric-vehicle share."
              },
              {
                "num": 2,
                "x": 50.9,
                "y": 26.8,
                "w": 45.1,
                "h": 69.6,
                "tone": "navy",
                "label": "5-Step Modelling Cycle",
                "tip": "Model EV count and total vehicle count separately; flip pp. 7–8 for full walkthrough."
              }
            ]
          },
          {
            "id": "w4",
            "docSlug": "cuhk",
            "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
            "page": 16,
            "printed": "Slides 17–23",
            "core": false,
            "caution": false,
            "title": "MMCSS 2025–26 Multi-Task Shift",
            "summary": "Browse pp. 16–22: diseases, tourism, births, and low-altitude drone routes.",
            "pins": [
              {
                "num": 1,
                "x": 4.0,
                "y": 4.0,
                "w": 88.0,
                "h": 11.5,
                "tone": "navy",
                "label": "Multi-Task Prompt Shift",
                "tip": "Recent 2025–26 prompts pair forecasting with resource, policy, or route planning."
              },
              {
                "num": 2,
                "x": 5.7,
                "y": 19.7,
                "w": 39.8,
                "h": 76.8,
                "tone": "navy",
                "label": "Browse pp. 17, 21 & 22",
                "tip": "Compare infectious disease, childbirth (p. 21), and low-altitude drone prompts (p. 22)."
              }
            ]
          },
          {
            "id": "w5",
            "docSlug": "cuhk",
            "pdfFile": "00_CUHK_MMCSS_and_M3C_Excerpts.pdf",
            "page": 24,
            "printed": "Slides 25–29",
            "core": false,
            "caution": false,
            "title": "M3C 2024–25 Winning Excerpts",
            "summary": "Flip pp. 24–28 for growth curves, 1,000-trial simulations, and vulnerability charts.",
            "pins": [
              {
                "num": 1,
                "x": 4.5,
                "y": 25.5,
                "w": 68.0,
                "h": 7.0,
                "tone": "navy",
                "label": "M3C 2024 Housing Prompt",
                "tip": "Secondary-school winning benchmark pairing growth curves with simulation."
              },
              {
                "num": 2,
                "x": 4.3,
                "y": 34.9,
                "w": 91.5,
                "h": 57.7,
                "tone": "navy",
                "label": "Inspect pp. 25–28 Next",
                "tip": "Flip forward to view 1,000-trial simulations and vulnerability charts."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "pair1",
    "stepNum": 1,
    "navLabel": "1. 2024 Pet",
    "title": "Pair 1: 2024 Picking the Perfect Pet",
    "shortSub": "HK #2024020 vs. Blind #2024030 (AHP & hygiene)",
    "timeHint": "~12 min core",
    "model3dCaption": "3D Household-Pet Radar Overlap — switch presets to compare species matching.",
    "promptPdf": "2024_Pet_Problem.pdf",
    "promptLabel": "2024 Pet Prompt (8 pp)",
    "verdictShort": "Pair #2024020's accessible geometry with #2024030's Notation Table and ±20% sensitivity; avoid 12-d.p. slopes and sign errors.",
    "papers": [
      {
        "id": "puiKiu",
        "docSlug": "pk2024",
        "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
        "title": "Team #2024020 — Pui Kiu College, HK",
        "shortTitle": "#2024020 HK",
        "badge": "Local HK Peer",
        "caution": false,
        "metaShort": "26 pp · 1.46 MiB · 2 pp code trimmed",
        "provenanceShort": "PDF is blind; school name is from archive record. Notice p. 2 letter leaves regional team number unmasked.",
        "largePdf": false,
        "renderedPages": [
          1,
          2,
          11,
          12,
          21,
          22,
          23,
          24,
          26
        ],
        "terms": [
          {
            "term": "AHP (Analytic Hierarchy Process)",
            "plain": "Comparing factors two at a time to compute balanced, consistent percentage weights.",
            "thu": "Thu 3"
          },
          {
            "term": "Normalization",
            "plain": "Scaling different units (dollars, square feet, decibels) onto one common 0–1 or 0–100 scale.",
            "thu": "Thu 3"
          },
          {
            "term": "10,000 Random Households",
            "plain": "Python random sampling under a distribution curve to test a model across varied profiles.",
            "thu": "Thu 6"
          },
          {
            "term": "Radar Polygon Overlap",
            "plain": "Using triangle areas to measure intersection between two spider-web polygons.",
            "thu": "F.1–F.3 Geom."
          }
        ],
        "aiPrompt": "I am an F.1–F.5 student preparing for Hong Kong MMCSS 2026/27. Look at papers/2024_Pet_PuiKiu_HK_2024020_Body.pdf. Explain in simple terms without calculus: (1) how their AHP weighting and matrix improvement work on pp. 11–12, (2) why the slope −437.196796015413 on p. 22 (12 decimal places / 15 significant digits) is false precision and why its negative sign conflicts with the positive percentage table below it, and (3) how to format the p. 24 reference list properly for MMCSS.",
        "stops": [
          {
            "id": "pk1",
            "docSlug": "pk2024",
            "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
            "page": 1,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Qualitative Page-1 Summary",
            "summary": "Readable task overview, but adding concrete headline numbers makes Page 1 stronger.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 17.8,
                "w": 85.0,
                "h": 13.0,
                "tone": "navy",
                "label": "Qualitative Task Overview",
                "tip": "Explains workflow clearly, though lacks concrete headline outputs on Page 1."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 57.3,
                "w": 85.0,
                "h": 6.5,
                "tone": "navy",
                "label": "Proofread Phrase Check",
                "tip": "Notice minor phrasing slip here; always allocate final-night editing time for Page 1."
              }
            ]
          },
          {
            "id": "pk2",
            "docSlug": "pk2024",
            "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
            "page": 11,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "AHP Weights & Matrix Check",
            "summary": "Pairwise comparison matrix on p. 11 with consistency adjustment on p. 12.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 31.6,
                "w": 60.0,
                "h": 5.0,
                "tone": "navy",
                "label": "AHP Weighting Section",
                "tip": "Replaces arbitrary guessed weights with structured pairwise comparisons."
              },
              {
                "num": 2,
                "x": 6.5,
                "y": 55.0,
                "w": 85.5,
                "h": 19.0,
                "tone": "navy",
                "label": "1–9 Pairwise Scale",
                "tip": "Check p. 12 next to see consistency checking and matrix adjustment."
              }
            ]
          },
          {
            "id": "pk3",
            "docSlug": "pk2024",
            "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
            "page": 21,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Radar-Chart Overlap (Figure 11)",
            "summary": "Accessible triangle geometry for pet matching; note the 'no intersection' proofread slip.",
            "pins": [
              {
                "num": 1,
                "x": 36.1,
                "y": 7.6,
                "w": 27.7,
                "h": 14.3,
                "tone": "navy",
                "label": "Radar Triangle Overlap",
                "tip": "Junior-secondary triangle geometry measures intersection across five pet species."
              },
              {
                "num": 2,
                "x": 6.5,
                "y": 24.9,
                "w": 85.5,
                "h": 6.8,
                "tone": "crimson",
                "label": "Caption Proofread Slip",
                "tip": "Caption says 'with intersection' while text directly below says 'no intersection'."
              }
            ]
          },
          {
            "id": "pk4",
            "docSlug": "pk2024",
            "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
            "page": 22,
            "printed": null,
            "core": true,
            "caution": true,
            "title": "12 Decimal Places & Sign Error",
            "summary": "Negative slope −437.196796015413 (15 sig. figs.) conflicts with +2.86% table below.",
            "pins": [
              {
                "num": 1,
                "x": 20.4,
                "y": 17.1,
                "w": 59.0,
                "h": 3.8,
                "tone": "crimson",
                "label": "12 Decimal Places",
                "tip": "Slope −437.196796015413 (15 sig. figs.) overstates precision; round displays to 3–4 sig. figs."
              },
              {
                "num": 2,
                "x": 38.4,
                "y": 41.8,
                "w": 9.2,
                "h": 8.5,
                "tone": "crimson",
                "label": "Sign Contradiction",
                "tip": "Slope above is negative (−437.2), yet the PP column shows +2.86%, +5.73%, and +8.59%."
              }
            ]
          },
          {
            "id": "pk5",
            "docSlug": "pk2024",
            "pdfFile": "2024_Pet_PuiKiu_HK_2024020_Body.pdf",
            "page": 24,
            "printed": null,
            "core": false,
            "caution": true,
            "title": "Bare URL Reference List",
            "summary": "Raw links without author, title, or retrieval date (starts p. 23).",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 7.7,
                "w": 85.0,
                "h": 12.0,
                "tone": "crimson",
                "label": "Bare URL Entries",
                "tip": "Raw links lack author, year, title, and retrieval date. Compare with #2026025 p. 25."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 38.2,
                "w": 84.0,
                "h": 4.2,
                "tone": "navy",
                "label": "Hong Kong Open Data",
                "tip": "Good local dataset choice (data.gov.hk) — cite with agency and access date."
              }
            ]
          }
        ]
      },
      {
        "id": "sz2024",
        "docSlug": "sz2024",
        "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
        "title": "Team #2024030 (Blind — SH, SZ & NY)",
        "shortTitle": "#2024030 Blind",
        "badge": "Clean Structure",
        "caution": false,
        "metaShort": "24 pp · 0.71 MiB · LaTeX",
        "provenanceShort": "Strictly blind PDF modelling Shanghai, Shenzhen, and New York. Printed headers equal PDF page − 2.",
        "largePdf": false,
        "renderedPages": [
          1,
          5,
          13,
          15,
          20,
          21,
          22
        ],
        "terms": [
          {
            "term": "Hard Filter + Soft Score",
            "plain": "Apply disqualifier checks first (severe allergy), then compute a weighted score.",
            "thu": "Thu 3"
          },
          {
            "term": "Logistic S-Curve Growth",
            "plain": "Bounded growth curve capping forecasts at realistic carrying capacity.",
            "thu": "Thu 1"
          },
          {
            "term": "OAT Sensitivity",
            "plain": "Varying one weight by −20% and +20% while holding others constant.",
            "thu": "Thu 3 & 6"
          }
        ],
        "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Look at papers/2024_Pet_SZ_2024030_Body.pdf (note: printed header page = PDF page − 2). Explain in plain secondary-school English: (1) why its PDF p. 5 Notation Table works well while its Page 1 Abstract lacks concrete numerical results, (2) how its ±20% weight sensitivity test on PDF p. 22 (printed Page 20) checks robustness, and (3) one quick sanity check to catch arithmetic slips in AHP tables.",
        "stops": [
          {
            "id": "sz1",
            "docSlug": "sz2024",
            "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
            "page": 1,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Structured Abstract Without Numbers",
            "summary": "Clean LaTeX layout naming methods, yet zero numerical city forecasts on p. 1.",
            "pins": [
              {
                "num": 1,
                "x": 11.0,
                "y": 14.9,
                "w": 78.0,
                "h": 29.0,
                "tone": "navy",
                "label": "Clean LaTeX Framing",
                "tip": "Well-structured problem overview and named methods, clearly typeset."
              },
              {
                "num": 2,
                "x": 11.0,
                "y": 79.9,
                "w": 78.0,
                "h": 9.5,
                "tone": "crimson",
                "label": "Missing Output Numbers",
                "tip": "Zero numerical city forecasts appear on Page 1; add headline results for MMCSS."
              }
            ]
          },
          {
            "id": "sz2",
            "docSlug": "sz2024",
            "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
            "page": 5,
            "printed": "Page 3",
            "core": true,
            "caution": false,
            "title": "Clean Notation Table (Table 3.1)",
            "summary": "Strong Overleaf template defining every model symbol clearly in one table.",
            "pins": [
              {
                "num": 1,
                "x": 11.5,
                "y": 15.2,
                "w": 77.0,
                "h": 43.0,
                "tone": "navy",
                "label": "Model Notation Table",
                "tip": "Strong template for Overleaf sections/02_assumptions_notation.tex — symbols defined in one place."
              }
            ]
          },
          {
            "id": "sz3",
            "docSlug": "sz2024",
            "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
            "page": 13,
            "printed": "Page 11",
            "core": false,
            "caution": false,
            "title": "5-Factor Hierarchy Diagram",
            "summary": "Figure 4.5 separates readiness from unsuitability in one glanceable chart.",
            "pins": [
              {
                "num": 1,
                "x": 11.0,
                "y": 8.4,
                "w": 78.0,
                "h": 44.0,
                "tone": "navy",
                "label": "5-Factor Hierarchy Diagram",
                "tip": "Shows visually how Readiness minus Unsuitability produces the combined evaluation score."
              },
              {
                "num": 2,
                "x": 13.4,
                "y": 65.1,
                "w": 72.0,
                "h": 14.0,
                "tone": "navy",
                "label": "Explicit Decision Threshold",
                "tip": "Clear binary rule turns a numerical score into an actionable household outcome."
              }
            ]
          },
          {
            "id": "sz4",
            "docSlug": "sz2024",
            "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
            "page": 20,
            "printed": "Page 18",
            "core": false,
            "caution": false,
            "title": "Logistic Growth Model (§6.1)",
            "summary": "Equations 6.1–6.2 match Session 1; flip to p. 21 for citywide projections.",
            "pins": [
              {
                "num": 1,
                "x": 10.5,
                "y": 39.9,
                "w": 76.0,
                "h": 15.0,
                "tone": "navy",
                "label": "Logistic S-Curve Model",
                "tip": "Connects directly to Session 1; flip to p. 21 for citywide total pet projections."
              }
            ]
          },
          {
            "id": "sz5",
            "docSlug": "sz2024",
            "pdfFile": "2024_Pet_SZ_2024030_Body.pdf",
            "page": 22,
            "printed": "Page 20",
            "core": true,
            "caution": false,
            "title": "±20% Weight Sensitivity Test",
            "summary": "Varies key weights by ±20% (from p. 21) to check if rankings change.",
            "pins": [
              {
                "num": 1,
                "x": 12.8,
                "y": 8.8,
                "w": 76.0,
                "h": 11.0,
                "tone": "navy",
                "label": "±20% Weight Perturbation",
                "tip": "Perturbs each weight to 0.80× and 1.20× baseline (continuing from bottom of p. 21)."
              },
              {
                "num": 2,
                "x": 15.4,
                "y": 59.4,
                "w": 72.0,
                "h": 10.5,
                "tone": "navy",
                "label": "Check If Rankings Flip",
                "tip": "Always state whether top recommendations stay stable after varying key weights."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "pair2",
    "stepNum": 2,
    "navLabel": "2. 2025 Sports",
    "title": "Pair 2: 2025 Global Sports League",
    "shortSub": "Chained models (#2025006) vs. 26p cap (#2025017)",
    "timeHint": "~12 min core",
    "model3dCaption": "3D Global League Pod Clustering — regional pods minimise athlete flight distance.",
    "promptPdf": "2025_Sports_Problem.pdf",
    "promptLabel": "2025 Sports Prompt (8 pp)",
    "verdictShort": "#2025006 wins on report design and compliance; #2025017 has cleaner slides (441 vs. 943 chars) but overshot the page cap.",
    "papers": [
      {
        "id": "nz2025",
        "docSlug": "nz2025",
        "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
        "title": "Team #2025006 — Macleans College, NZ",
        "shortTitle": "#2025006 NZ",
        "badge": "Chained Models",
        "caution": false,
        "metaShort": "30 pp · 3.36 MiB + 41 Slides",
        "provenanceShort": "Written in Google Docs; file kept live docs.google.com links — always strip live URLs before blind MMCSS submission.",
        "largePdf": false,
        "renderedPages": [
          1,
          3,
          8,
          9,
          10,
          22,
          23,
          28,
          29,
          30
        ],
        "slideSlug": "nz2025_sl",
        "slidePdf": "2025_Sports_NZ_2025006_Slides.pdf",
        "slideRenderedPages": [
          10,
          12,
          13,
          17
        ],
        "terms": [
          {
            "term": "Elo + 1,000-Run Simulation",
            "plain": "Elo measures relative strength; simulating 1,000 random seasons checks fairness.",
            "thu": "Thu 6"
          },
          {
            "term": "k-Means Clustering",
            "plain": "Grouping nearby countries into regional pods to shorten flight distances.",
            "thu": "Thu 5"
          },
          {
            "term": "Simulated Annealing",
            "plain": "Try schedule swaps that cut travel, occasionally accepting worse swaps early.",
            "thu": "Thu 4"
          },
          {
            "term": "Hungarian Matching",
            "plain": "Optimal one-to-one pairing between scheduled matches and broadcast slots.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Inspect papers/2025_Sports_NZ_2025006_Body.pdf. Draw a simple text flowchart showing how the team chained 4 separate models (AHP priority index -> 1,000-run simulation -> k-means clustering -> schedule optimization) from p. 8 to p. 23. Explain Simulated Annealing in 2 plain sentences for an F.2 student, and suggest how to combine 2–3 models on a Hong Kong transport or tourism topic.",
        "stops": [
          {
            "id": "nz1",
            "docSlug": "nz2025",
            "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
            "page": 1,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Google Docs Clarity First",
            "summary": "Logical structure, visuals, and validation carried a Google Docs paper to finals.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 13.1,
                "w": 85.0,
                "h": 24.0,
                "tone": "navy",
                "label": "Built in Google Docs",
                "tip": "Clear structure and validation matter more than typesetting software."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 4.0,
                "w": 84.0,
                "h": 3.9,
                "tone": "crimson",
                "label": "Trimmed Header Total",
                "tip": "Shows 'of 79' from original file; strip live Google Docs links before MMCSS upload."
              }
            ]
          },
          {
            "id": "nz2",
            "docSlug": "nz2025",
            "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
            "page": 3,
            "printed": null,
            "core": true,
            "caution": false,
            "title": "1-Page Visual Summary Graphic",
            "summary": "Judges grasp the entire 20-team global league format from one page.",
            "pins": [
              {
                "num": 1,
                "x": 6.4,
                "y": 7.4,
                "w": 87.6,
                "h": 87.4,
                "tone": "navy",
                "label": "1-Page Visual Schedule",
                "tip": "Judges grasp the entire 20-team league structure from one well-organized page."
              }
            ]
          },
          {
            "id": "nz3",
            "docSlug": "nz2025",
            "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
            "page": 9,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Model Chain: Index to Simulation",
            "summary": "AHP (p. 8), priority index (p. 9), and 1,000-run simulation (p. 10).",
            "pins": [
              {
                "num": 1,
                "x": 6.5,
                "y": 7.5,
                "w": 86.0,
                "h": 15.5,
                "tone": "navy",
                "label": "Priority Index Output",
                "tip": "Links AHP team selection (p. 8) directly into initial league scheduling."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 34.8,
                "w": 82.0,
                "h": 43.0,
                "tone": "navy",
                "label": "Chained Model Variables",
                "tip": "Defines air time and format adequacy before the 1,000-run simulation on p. 10."
              }
            ]
          },
          {
            "id": "nz4",
            "docSlug": "nz2025",
            "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
            "page": 22,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "k-Means Map & Sensitivity",
            "summary": "Geographic clusters cut flights, followed immediately by §4.3.1–4.3.2 sensitivity checks.",
            "pins": [
              {
                "num": 1,
                "x": 17.2,
                "y": 4.3,
                "w": 65.6,
                "h": 24.0,
                "tone": "navy",
                "label": "k-Means Country Clusters",
                "tip": "Geographic pods cut long-haul travel before schedule optimization."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 57.9,
                "w": 85.0,
                "h": 30.0,
                "tone": "navy",
                "label": "Immediate Sensitivity Check",
                "tip": "Tests 20-team selection stability (§4.3.1); flip to p. 23 for §4.3.2 format tests."
              }
            ]
          },
          {
            "id": "nz5",
            "docSlug": "nz2025",
            "pdfFile": "2025_Sports_NZ_2025006_Body.pdf",
            "page": 28,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Candid AI Disclosure Log",
            "summary": "Starts bottom of p. 28, including ChatGPT formatting prompts (pp. 28–30).",
            "pins": [
              {
                "num": 1,
                "x": 6.5,
                "y": 50.5,
                "w": 85.5,
                "h": 14.5,
                "tone": "navy",
                "label": "Coding Tool Disclosure",
                "tip": "Explicitly notes software version, date, and autocomplete role."
              },
              {
                "num": 2,
                "x": 6.5,
                "y": 68.9,
                "w": 78.0,
                "h": 22.0,
                "tone": "navy",
                "label": "Candid Formatting Prompt",
                "tip": "Discloses asking ChatGPT for Google Docs callout boxes; hex values appear on p. 30."
              }
            ]
          },
          {
            "id": "nz6",
            "docSlug": "nz2025_sl",
            "pdfFile": "2025_Sports_NZ_2025006_Slides.pdf",
            "page": 13,
            "printed": null,
            "core": true,
            "caution": true,
            "title": "Dense 6,586-Char Slide (Slide 13)",
            "summary": "Zero figures and 6,586 characters (943 deck mean) — too dense for live talk.",
            "pins": [
              {
                "num": 1,
                "x": 7.8,
                "y": 27.9,
                "w": 88.2,
                "h": 58.0,
                "tone": "crimson",
                "label": "6,586-Char Wall of Text",
                "tip": "Zero figures and tiny bullets — unreadable in a 7–8 minute CUHK oral defence."
              }
            ]
          }
        ]
      },
      {
        "id": "kr2025",
        "docSlug": "kr2025",
        "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
        "title": "Team #2025017 — KMLA, South Korea",
        "shortTitle": "#2025017 KMLA",
        "badge": "Rule Compliance Case",
        "caution": true,
        "metaShort": "28 pp · 3.66 MiB + 41 Slides",
        "provenanceShort": "Korean Minjok Leadership Academy (confirmed on slides pp. 1–2). Strong math paired with avoidable rule slips.",
        "largePdf": false,
        "renderedPages": [
          1,
          2,
          3,
          4,
          22,
          25,
          26
        ],
        "slideSlug": "kr2025_sl",
        "slidePdf": "2025_Sports_KR_2025017_Slides.pdf",
        "slideRenderedPages": [
          1,
          6
        ],
        "terms": [
          {
            "term": "Gini Coefficient",
            "plain": "Measures inequality from 0 (equal) to 1 (one dominant team) for sport selection.",
            "thu": "Thu 3"
          },
          {
            "term": "Shannon Entropy",
            "plain": "Measures unpredictability — higher entropy means more competitive matches.",
            "thu": "Thu 3"
          }
        ],
        "aiPrompt": "I am preparing for Hong Kong MMCSS 2026/27. Look at papers/2025_Sports_KR_2025017_Body.pdf. First explain Shannon Entropy on p. 22 in plain English (why does it measure match competitiveness?). Second, review the compliance issues visible in this trimmed report (missing required 1-page graphic at p. 3, leftover regional ID \"Team 250048\" on p. 4, and reaching p. 26 over the page cap) and write a 5-point final-night checklist for MMCSS 2026/27.",
        "stops": [
          {
            "id": "kr1",
            "docSlug": "kr2025",
            "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
            "page": 1,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Shannon Entropy Opening Metric",
            "summary": "Quantifies league excitement through match outcome unpredictability on Page 1.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 57.6,
                "w": 84.0,
                "h": 10.0,
                "tone": "navy",
                "label": "Original Excitement Metric",
                "tip": "Frames match competitiveness via unpredictability rather than win totals alone."
              }
            ]
          },
          {
            "id": "kr2",
            "docSlug": "kr2025",
            "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
            "page": 3,
            "printed": null,
            "core": false,
            "caution": true,
            "title": "Missing Mandatory Visual Graphic",
            "summary": "Jumps from Letter (p. 2) straight to TOC (p. 3), dropping required graphic.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 8.6,
                "w": 84.0,
                "h": 10.0,
                "tone": "crimson",
                "label": "Missing Required Graphic",
                "tip": "Jumps straight from Letter (p. 2) to TOC (p. 3), skipping the mandatory visual page."
              }
            ]
          },
          {
            "id": "kr3",
            "docSlug": "kr2025",
            "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
            "page": 22,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Stopping-Point Curve (Figure 12)",
            "summary": "Plots rounds vs. Shannon entropy to justify when extra matches add little value.",
            "pins": [
              {
                "num": 1,
                "x": 23.8,
                "y": 9.2,
                "w": 52.0,
                "h": 24.0,
                "tone": "navy",
                "label": "Stopping-Point Curve",
                "tip": "Figure 12 plots rounds vs. average Shannon entropy to justify tournament length."
              }
            ]
          },
          {
            "id": "kr4",
            "docSlug": "kr2025",
            "pdfFile": "2025_Sports_KR_2025017_Body.pdf",
            "page": 26,
            "printed": null,
            "core": true,
            "caution": true,
            "title": "Over Page Cap (p. 26)",
            "summary": "Conclusion ends on p. 26 (over 24p cap); MMCSS caps at 21 pp.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 5.8,
                "w": 85.0,
                "h": 4.5,
                "tone": "crimson",
                "label": "2 Pages Over 24p Cap",
                "tip": "Body finishes on p. 26 (23p body). In MMCSS, hard cap is 21 pages total."
              },
              {
                "num": 2,
                "x": 5.5,
                "y": 8.4,
                "w": 86.5,
                "h": 25.0,
                "tone": "crimson",
                "label": "Overflow Conclusion Bullets",
                "tip": "Tightening prose earlier prevents spillover past the binding page limit."
              }
            ]
          },
          {
            "id": "kr5",
            "docSlug": "kr2025_sl",
            "pdfFile": "2025_Sports_KR_2025017_Slides.pdf",
            "page": 6,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Bottom Navigation Bar (Slide 6)",
            "summary": "Clean 16:9 progress bar (441 mean chars); strip school header for MMCSS.",
            "pins": [
              {
                "num": 1,
                "x": 5.5,
                "y": 94.0,
                "w": 88.5,
                "h": 4.3,
                "tone": "navy",
                "label": "Bottom Navigation Bar",
                "tip": "Compact progress strip along the bottom keeps judges oriented (441 mean chars/slide)."
              },
              {
                "num": 2,
                "x": 5.0,
                "y": 4.0,
                "w": 85.0,
                "h": 5.1,
                "tone": "crimson",
                "label": "Omit School Name",
                "tip": "IMMC slides named the school here; MMCSS strictly forbids school names on oral slides."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "pair3",
    "stepNum": 3,
    "navLabel": "3. 2026 Wildlife",
    "title": "Pair 3: 2026 Protecting Wildlife at Scale",
    "shortSub": "Grade-9 greedy loop (#2026033) vs. MILP (#2026025)",
    "timeHint": "~15 min core",
    "model3dCaption": "3D Spatial Reserve Grid — adjust ±20% sensitivity slider to watch protection shift.",
    "promptPdf": "2026_Wildlife_Problem.pdf",
    "promptLabel": "2026 Wildlife Prompt (10 pp)",
    "verdictShort": "Adopt #2026033's greedy loop, Tornado plots, and 307-char slides plus #2026025's citations; compress PNGs under 10 MB.",
    "papers": [
      {
        "id": "shsid2026",
        "docSlug": "s3_2026",
        "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
        "title": "Team #2026033 — SHSID (3× Grade 9)",
        "shortTitle": "#2026033 Gr.9",
        "badge": "3× Grade-9 Team",
        "caution": false,
        "metaShort": "26 pp · 15.65 MiB (16.41 MB) + 64 Slides",
        "provenanceShort": "Three Grade-9 (F.3-equivalent) students from SHSID. Printed body headers = PDF page − 2; slide numbers = PDF page − 7.",
        "largePdf": true,
        "renderedPages": [
          1,
          11,
          13,
          14,
          15,
          18,
          19,
          20,
          21,
          22,
          26
        ],
        "slideSlug": "s3_2026_sl",
        "slidePdf": "2026_Wildlife_S3_2026033_Slides.pdf",
        "slideRenderedPages": [
          1,
          4,
          12
        ],
        "terms": [
          {
            "term": "Spatial Triad Index",
            "plain": "Combining poaching, fence breach, and wildfire threat scores on every grid square.",
            "thu": "Thu 3"
          },
          {
            "term": "Greedy Algorithm (122 steps)",
            "plain": "Repeatedly add whichever ranger, camera, or drone gives the largest gain per dollar.",
            "thu": "Thu 4"
          },
          {
            "term": "Elasticity & Tornado Chart",
            "plain": "Measures % output shift per % input change; horizontal bars rank key drivers.",
            "thu": "Thu 6"
          }
        ],
        "aiPrompt": "I am a secondary student preparing for Hong Kong MMCSS 2026/27. Read papers/2026_Wildlife_S3_2026033_Body.pdf (15.65 MiB; if direct reading is slow, use Python pymupdf to inspect PDF pages 13–20; note printed page = PDF page − 2). Explain in simple terms: (1) why a greedy heuristic (PDF pp. 13–15) is a sensible choice when an exact solver is too slow, (2) how their ±20% Tornado sensitivity analysis (PDF pp. 18–19) supports their recommendation, and (3) how to keep map-heavy MMCSS PDFs under 10 MB.",
        "stops": [
          {
            "id": "s3_1",
            "docSlug": "s3_2026",
            "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
            "page": 1,
            "printed": null,
            "core": true,
            "caution": false,
            "title": "Strong Grade-9 Page-1 Abstract",
            "summary": "Clear scope, named metrics, and concrete results (F* = 0.787, 39 squads, 59 cams).",
            "pins": [
              {
                "num": 1,
                "x": 8.0,
                "y": 46.2,
                "w": 84.0,
                "h": 6.5,
                "tone": "navy",
                "label": "Concrete Headline Outputs",
                "tip": "Grade-9 team puts exact results on p. 1: F* = 0.787, 39 squads, 9 UAVs, 59 cameras."
              },
              {
                "num": 2,
                "x": 8.0,
                "y": 68.9,
                "w": 84.0,
                "h": 10.5,
                "tone": "navy",
                "label": "Sensitivity Highlighted Early",
                "tip": "Summarises elasticity and Tornado findings directly inside the Page-1 Abstract."
              }
            ]
          },
          {
            "id": "s3_2",
            "docSlug": "s3_2026",
            "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
            "page": 11,
            "printed": "Page 9",
            "core": false,
            "caution": false,
            "title": "Summary Metrics Table (Table 4.2)",
            "summary": "Organizes Triad notation by symbol, spatial nature, and primary threat.",
            "pins": [
              {
                "num": 1,
                "x": 8.0,
                "y": 5.9,
                "w": 84.0,
                "h": 11.0,
                "tone": "navy",
                "label": "Triad Metrics Summary",
                "tip": "Maps API, HPI, and BII symbols to spatial type and primary threat in one table."
              },
              {
                "num": 2,
                "x": 8.0,
                "y": 67.3,
                "w": 84.0,
                "h": 15.0,
                "tone": "navy",
                "label": "Decision Variables Table",
                "tip": "Lists integer resource counts cleanly right above the objective equation."
              }
            ]
          },
          {
            "id": "s3_3",
            "docSlug": "s3_2026",
            "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
            "page": 14,
            "printed": "Page 12",
            "core": false,
            "caution": false,
            "title": "122-Step Greedy Curve (Fig. 5.2)",
            "summary": "Diminishing returns via gain-per-dollar loop; see deployment map on p. 15.",
            "pins": [
              {
                "num": 1,
                "x": 7.2,
                "y": 38.2,
                "w": 83.0,
                "h": 19.5,
                "tone": "navy",
                "label": "122-Step Greedy Curves",
                "tip": "Visualises diminishing returns per step; flip to p. 15 for the deployment map."
              },
              {
                "num": 2,
                "x": 8.6,
                "y": 60.3,
                "w": 83.0,
                "h": 32.0,
                "tone": "navy",
                "label": "Four Allocation Phases",
                "tip": "Tracks F* rising from 0.110 baseline to 0.787 across 122 transparent steps."
              }
            ]
          },
          {
            "id": "s3_4",
            "docSlug": "s3_2026",
            "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
            "page": 18,
            "printed": "Page 16",
            "core": true,
            "caution": false,
            "title": "±20% Tornado Sensitivity Analysis",
            "summary": "Figure 7.1 ranks parameter sensitivity and tracks budget migration across assets.",
            "pins": [
              {
                "num": 1,
                "x": 9.9,
                "y": 20.8,
                "w": 83.0,
                "h": 6.0,
                "tone": "navy",
                "label": "Elasticity Index Definition",
                "tip": "Quantifies percentage change in protection per percentage change in an input."
              },
              {
                "num": 2,
                "x": 9.7,
                "y": 33.4,
                "w": 83.0,
                "h": 27.0,
                "tone": "navy",
                "label": "Dual Tornado Charts",
                "tip": "Ranks which ±20% cost or budget shift moves F* and total budget most."
              }
            ]
          },
          {
            "id": "s3_5",
            "docSlug": "s3_2026",
            "pdfFile": "2026_Wildlife_S3_2026033_Body.pdf",
            "page": 21,
            "printed": "Page 19",
            "core": false,
            "caution": false,
            "title": "Adapting Model to New Parks",
            "summary": "Swaps spatial layers for second parks rather than rebuilding equations (§9).",
            "pins": [
              {
                "num": 1,
                "x": 57.1,
                "y": 20.4,
                "w": 23.3,
                "h": 17.4,
                "tone": "navy",
                "label": "Second-Park Adaptation",
                "tip": "Swaps spatial map layers for Lorentz & Yellowstone without rebuilding core equations."
              },
              {
                "num": 2,
                "x": 9.0,
                "y": 60.4,
                "w": 82.0,
                "h": 6.0,
                "tone": "navy",
                "label": "Portable Solver Logic",
                "tip": "Separates fixed algorithm structure from park-specific input parameters."
              }
            ]
          },
          {
            "id": "s3_6",
            "docSlug": "s3_2026_sl",
            "pdfFile": "2026_Wildlife_S3_2026033_Slides.pdf",
            "page": 12,
            "printed": "Slide 05/57",
            "core": true,
            "caution": false,
            "title": "Visual Slide Benchmark (~307 Chars)",
            "summary": "Clean spacing and focused visuals; omit Slides 1–7 school intro in MMCSS.",
            "pins": [
              {
                "num": 1,
                "x": 4.0,
                "y": 17.0,
                "w": 72.0,
                "h": 28.0,
                "tone": "navy",
                "label": "Clean ~307-Char Slide",
                "tip": "Focused single message with generous whitespace; target ~15–18 slides for MMCSS."
              },
              {
                "num": 2,
                "x": 10.0,
                "y": 56.5,
                "w": 46.0,
                "h": 28.0,
                "tone": "navy",
                "label": "Visual Threat Icons",
                "tip": "Compare with #2025006 Slide 13 (6,586 chars). Omit IMMC Slides 1–7 school intro."
              }
            ]
          }
        ]
      },
      {
        "id": "t2026025",
        "docSlug": "w25_2026",
        "pdfFile": "2026_Wildlife_2026025_Body.pdf",
        "title": "Team #2026025 — International Finalist (Blind)",
        "shortTitle": "#2026025 MILP",
        "badge": "Model Refs & AI Log",
        "caution": false,
        "metaShort": "31 pp · 13.08 MiB (13.72 MB)",
        "provenanceShort": "41 pp trimmed (35 pp appendices + 6 pp code). Page 3 architecture PNG alone accounts for 6.55 MiB.",
        "largePdf": true,
        "renderedPages": [
          1,
          2,
          3,
          13,
          14,
          15,
          17,
          20,
          21,
          25,
          27,
          31
        ],
        "terms": [
          {
            "term": "5 km × 5 km Grid + Graph",
            "plain": "Dividing a reserve into uniform squares linked by a road-speed network.",
            "thu": "Thu 5"
          },
          {
            "term": "Complementary Probability",
            "plain": "1 − (miss by patrol)(miss by drone)(miss by sensor) for joint detection.",
            "thu": "F.3 Prob."
          },
          {
            "term": "MILP Optimization",
            "plain": "Choosing exact whole numbers of patrols, drones, and sensors within budget.",
            "thu": "Thu 4"
          }
        ],
        "aiPrompt": "I am a senior student preparing for Hong Kong MMCSS 2026/27. Inspect papers/2026_Wildlife_2026025_Body.pdf (13.08 MiB; if direct reading is slow, use Python pymupdf to extract PDF pages 13–15 and 25–31). Explain (1) how the complementary detection probability on pp. 13–14 works using basic probability, (2) what makes the Reference List (pp. 25–26) well formatted, and (3) how to condense the 5-page AI report (pp. 27–31) into a crisp 1-page MMCSS Preliminary Reg. 2 table inside sections/06_references_and_ai.tex with per-row human verification.",
        "stops": [
          {
            "id": "w25_1",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 1,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Quantitative Page-1 Summary",
            "summary": "Headline protection indices (0.148 / 0.136 / 0.129) and staffing on Page 1.",
            "pins": [
              {
                "num": 1,
                "x": 5.9,
                "y": 4.0,
                "w": 84.0,
                "h": 3.4,
                "tone": "navy",
                "label": "Clean Team-ID Header",
                "tip": "Matches MMCSS blind-header idea; add '(of Y pages)' on every page for Reg. 5."
              },
              {
                "num": 2,
                "x": 7.5,
                "y": 67.9,
                "w": 84.0,
                "h": 11.8,
                "tone": "navy",
                "label": "Quantified Summary Outputs",
                "tip": "Reports protection indices (0.148 / 0.136 / 0.129) and staffing right on Page 1."
              }
            ]
          },
          {
            "id": "w25_2",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 3,
            "printed": null,
            "core": true,
            "caution": false,
            "title": "Full-Page System Architecture Diagram",
            "summary": "Immediate visual clarity; note this single PNG is 6.55 MiB (compress in MMCSS).",
            "pins": [
              {
                "num": 1,
                "x": 7.7,
                "y": 7.5,
                "w": 84.7,
                "h": 84.3,
                "tone": "navy",
                "label": "Full System Workflow",
                "tip": "Shows grid, road graph, and optimization chain together on a single page."
              },
              {
                "num": 2,
                "x": 12.0,
                "y": 82.0,
                "w": 76.0,
                "h": 8.0,
                "tone": "crimson",
                "label": "6.55 MiB Single PNG",
                "tip": "This 4133×5847 PNG is half the file — export vector PDF or downscaled PNG (<10 MB rule)."
              }
            ]
          },
          {
            "id": "w25_3",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 13,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Detection Probability & MILP",
            "summary": "Complementary detection rule (bottom p. 13) leading into MILP on p. 15.",
            "pins": [
              {
                "num": 1,
                "x": 15.1,
                "y": 4.0,
                "w": 69.8,
                "h": 21.0,
                "tone": "navy",
                "label": "Asset Coverage Libraries",
                "tip": "Visualises patrol, drone, and sensor footprints before writing equations."
              },
              {
                "num": 2,
                "x": 7.0,
                "y": 69.3,
                "w": 85.0,
                "h": 15.3,
                "tone": "navy",
                "label": "Complementary Probability",
                "tip": "1 − (miss by patrol)(miss by drone)(miss by sensor); see MILP on p. 15."
              }
            ]
          },
          {
            "id": "w25_4",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 17,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Scenario Scorecard (Table 1)",
            "summary": "Compares 3 poaching regimes; flip to p. 20 Table 3 for Fire year (−5.4%).",
            "pins": [
              {
                "num": 1,
                "x": 7.3,
                "y": 4.8,
                "w": 64.0,
                "h": 11.5,
                "tone": "navy",
                "label": "3-Regime Scenario Table",
                "tip": "Compares Dry, Wet, and Combined poaching; check p. 20 Table 3 for Fire year (−5.4%)."
              },
              {
                "num": 2,
                "x": 6.0,
                "y": 61.6,
                "w": 84.0,
                "h": 4.5,
                "tone": "navy",
                "label": "Spatial Asset Deployment",
                "tip": "Maps optimal patrol, drone, and sensor placement directly beneath Table 1."
              }
            ]
          },
          {
            "id": "w25_5",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 25,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "Retrieval-Dated Reference List",
            "summary": "Author, year, title, URL, and retrieval date — contrast with #2024020 p. 24.",
            "pins": [
              {
                "num": 1,
                "x": 6.0,
                "y": 7.1,
                "w": 84.0,
                "h": 6.5,
                "tone": "navy",
                "label": "Complete Citation Format",
                "tip": "Includes agency, year, dataset title, retrieval date, and exact URL."
              },
              {
                "num": 2,
                "x": 6.0,
                "y": 63.5,
                "w": 84.0,
                "h": 6.5,
                "tone": "navy",
                "label": "Open Scientific Sources",
                "tip": "Contrast directly with #2024020's bare URL reference list on p. 24."
              }
            ]
          },
          {
            "id": "w25_6",
            "docSlug": "w25_2026",
            "pdfFile": "2026_Wildlife_2026025_Body.pdf",
            "page": 27,
            "printed": null,
            "core": false,
            "caution": false,
            "title": "5-Page AI Use Report",
            "summary": "Transparent prompts (pp. 27–31); condense into 1-page Appendix A table for MMCSS.",
            "pins": [
              {
                "num": 1,
                "x": 7.0,
                "y": 4.0,
                "w": 85.0,
                "h": 14.8,
                "tone": "navy",
                "label": "Model & Scope Disclosure",
                "tip": "Names exact AI model and purpose upfront; flip to p. 31 for human verification note."
              },
              {
                "num": 2,
                "x": 6.0,
                "y": 17.9,
                "w": 82.0,
                "h": 27.0,
                "tone": "navy",
                "label": "Condense to 1-Page Table",
                "tip": "For MMCSS, summarise into a concise Appendix A table with per-row verification checks."
              }
            ]
          }
        ]
      }
    ]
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

  function makeCode(studentId, coreStops, totalStops, score, answered) {
    var raw = 'WYHK27-' + studentId + '-' + coreStops + '-' + totalStops + '-' + score + '-' + answered;
    var h = 2166136261;
    for (var i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'WY-' + (((h >>> 0) % 900000) + 100000);
  }

  root.WYHK_DATA = Object.freeze({
    PRACTICES: PRACTICES,
    RULES: RULES,
    STATIONS: STATIONS,
    QUIZ: QUIZ,
    SEATS: SEATS,
    ROSTER_PUBLIC: ROSTER_PUBLIC,
    unlockRoster: unlockRoster,
    makeCode: makeCode
  });
})(typeof window !== 'undefined' ? window : globalThis);
