/* ==========================================================================
   Wah Yan College, Hong Kong — MMCSS 2026/27 Holiday Winning-Papers Studio
   Classic browser script (zero ES module imports, zero external CDN URLs,
   zero plain-text student names, zero exclamation marks in UI copy).
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'wyhk_mmcss_holiday_v3';
  var PASSCODE_KEY = 'wyhk_mmcss_pk';
  var RING_CIRC = 2 * Math.PI * 11; // 69.115
  var STATION_IDS = ['warmup', 'pair1', 'pair2', 'pair3'];
  var ALL_VIEWS = ['overview', 'warmup', 'pair1', 'pair2', 'pair3', 'judge', 'badge'];
  var LETTERS = ['A', 'B', 'C'];

  var DATA = window.WYHK_DATA || {
    PRACTICES: [],
    RULES: [],
    STATIONS: [],
    QUIZ: [],
    SEATS: [
      { id: 'Undecided', title: 'Undecided / Open to any', desc: 'Optional — decide together on 7 Jan', full: true }
    ],
    ROSTER_PUBLIC: [],
    unlockRoster: function () { return { ok: false }; },
    makeCode: function (studentId, coreStops, totalStops, score, answered) {
      var raw = 'WYHK27-' + studentId + '-' + coreStops + '-' + totalStops + '-' + score + '-' + answered;
      var h = 2166136261;
      for (var i = 0; i < raw.length; i++) {
        h ^= raw.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return 'WY-' + (((h >>> 0) % 900000) + 100000);
    }
  };

  var CYCLE_STEPS = [
    {
      label: 'Analyze',
      text: 'Define the real-world objective, constraints, and decision criteria before writing equations.',
      station: 'warmup',
      stopId: 'w2'
    },
    {
      label: 'Formulate',
      text: 'State testable assumptions, define every variable with units, and match model structure to the task.',
      station: 'pair1',
      stopId: 'sz2'
    },
    {
      label: 'Solve',
      text: 'Compute transparent quantitative outputs using verifiable algorithms and clear tables.',
      station: 'pair3',
      stopId: 's3_4'
    },
    {
      label: 'Interpret',
      text: 'Verify signs, magnitudes, and physical realism before reporting headline recommendations.',
      station: 'pair1',
      stopId: 'pk4'
    },
    {
      label: 'Evaluate',
      text: 'Test parameter sensitivity (±20%), measure unseen error, and explain limitations honestly.',
      station: 'pair3',
      stopId: 'w25_2'
    }
  ];

  var TORNADO_ITEMS = [
    { factor: 0.57, maxRange: 14 },   // up to +/-11.4%
    { factor: -0.26, maxRange: 14 },  // up to -/+5.2%
    { factor: 0.105, maxRange: 14 }   // up to +/-2.1%
  ];

  // Static trusted inline SVG line icons (strictly currentColor stroke)
  var ICONS = {
    abstract: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="2.5" width="13" height="15" rx="2"/><line x1="6.5" y1="6.5" x2="13.5" y2="6.5"/><line x1="6.5" y1="10" x2="13.5" y2="10"/><line x1="6.5" y1="13.5" x2="10.5" y2="13.5"/></svg>',
    flow: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="5" height="4" rx="1"/><rect x="12.5" y="3.5" width="5" height="4" rx="1"/><rect x="7.5" y="12.5" width="5" height="4" rx="1"/><path d="M7.5 5.5h5M15 7.5v2.2a1.3 1.3 0 0 1-1.3 1.3H10v1.5"/></svg>',
    chain: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="10" r="2.5"/><circle cx="15" cy="5.5" r="2.5"/><circle cx="15" cy="14.5" r="2.5"/><path d="M7.3 8.9l5.4-2.3M7.3 11.1l5.4 2.3"/></svg>',
    check: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><path d="M6.8 10.2l2.2 2.2 4.4-4.6"/></svg>',
    tornado: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="10" y1="2.5" x2="10" y2="17.5"/><rect x="3" y="4.5" width="14" height="2.6" rx="0.8"/><rect x="5.2" y="8.7" width="9.6" height="2.6" rx="0.8"/><rect x="7.4" y="12.9" width="5.2" height="2.6" rx="0.8"/></svg>',
    slides: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="10" rx="1.6"/><path d="M10 13.5v3.5M6.5 17h7M6 8.5h3.5M12 7v3.5M14.2 8.8v1.7"/></svg>',
    team: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="7" r="2.5"/><circle cx="13.5" cy="7.8" r="2"/><path d="M3 16c0-2.6 2-4.2 4.5-4.2S12 13.4 12 16M12.2 12.2c1.8.2 3.8 1.4 3.8 3.8"/></svg>',
    clock: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.8V10l2.8 1.8"/></svg>',
    font: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15.5L8.2 4.5h.6L13 15.5M5.5 12h6M14.5 9.5h3M16 8v7.5"/></svg>',
    page: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5h7l3.5 3.5v11.5h-10.5z"/><path d="M12 2.5V6h3.5M7.5 10h5M7.5 13h5"/></svg>',
    size: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="14" height="11" rx="2"/><path d="M6.5 12V8.5M10 12V7M13.5 12V10"/></svg>',
    shield: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5l6 2.5v4.8c0 3.8-2.5 6.3-6 7.7-3.5-1.4-6-3.9-6-7.7V5l6-2.5z"/><path d="M7.5 10l1.8 1.8 3.4-3.6"/></svg>',
    ai: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="9" height="9" rx="1.6"/><path d="M8 2.5v3M12 2.5v3M8 14.5v3M12 14.5v3M2.5 8h3M2.5 12h3M14.5 8h3M14.5 12h3"/></svg>',
    book: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.5h5a2 2 0 0 1 2 2v10a1.5 1.5 0 0 0-1.5-1.5h-5.5zM16.5 4.5h-5a2 2 0 0 0-2 2v10a1.5 1.5 0 0 1 1.5-1.5h5.5z"/></svg>',
    alert: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3l7.2 13H2.8L10 3z"/><line x1="10" y1="8" x2="10" y2="11.8"/><circle cx="10" cy="14" r="0.6" fill="currentColor"/></svg>',
    globe: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.5"/><ellipse cx="10" cy="10" rx="3.5" ry="7.5"/><line x1="2.8" y1="10" x2="17.2" y2="10"/></svg>',
    header: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="2.5" width="14" height="15" rx="2"/><line x1="3" y1="7" x2="17" y2="7"/><line x1="6" y1="4.8" x2="10.5" y2="4.8"/><line x1="6" y1="11" x2="14" y2="11"/><line x1="6" y1="14" x2="11.5" y2="14"/></svg>',
    code: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 6.5L3 10l3.8 3.5M13.2 6.5L17 10l-3.8 3.5M11.4 4.5l-2.8 11"/></svg>',
    blind: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10s3-5 7.5-5 7.5 5 7.5 5-3 5-7.5 5-7.5-5-7.5-5z"/><circle cx="10" cy="10" r="2.2"/><line x1="3.5" y1="16.5" x2="16.5" y2="3.5"/></svg>',
    lock: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="12" height="8" rx="1.8"/><path d="M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9"/></svg>'
  };

  function getIconSvg(name) {
    var key = String(name || '').toLowerCase();
    if (ICONS[key]) return ICONS[key];
    if (key.indexOf('user') >= 0 || key.indexOf('squad') >= 0 || key.indexOf('group') >= 0 || key.indexOf('solo') >= 0) return ICONS.team;
    if (key.indexOf('time') >= 0 || key.indexOf('cal') >= 0 || key.indexOf('date') >= 0 || key.indexOf('hour') >= 0) return ICONS.clock;
    if (key.indexOf('type') >= 0 || key.indexOf('text') >= 0 || key.indexOf('format') >= 0) return ICONS.font;
    if (key.indexOf('page') >= 0 || key.indexOf('limit') >= 0 || key.indexOf('doc') >= 0 || key.indexOf('pdf') >= 0) return ICONS.page;
    if (key.indexOf('file') >= 0 || key.indexOf('mb') >= 0 || key.indexOf('weight') >= 0 || key.indexOf('chart') >= 0) return ICONS.size;
    if (key.indexOf('blind') >= 0 || key.indexOf('anon') >= 0 || key.indexOf('eye') >= 0 || key.indexOf('id') >= 0) return ICONS.shield;
    if (key.indexOf('cpu') >= 0 || key.indexOf('bot') >= 0 || key.indexOf('log') >= 0 || key.indexOf('tool') >= 0 || key.indexOf('code') >= 0) return ICONS.ai;
    if (key.indexOf('ref') >= 0 || key.indexOf('cite') >= 0 || key.indexOf('bib') >= 0 || key.indexOf('award') >= 0) return ICONS.book;
    if (key.indexOf('slide') >= 0 || key.indexOf('oral') >= 0 || key.indexOf('deck') >= 0) return ICONS.slides;
    if (key.indexOf('warn') >= 0 || key.indexOf('caut') >= 0 || key.indexOf('ban') >= 0) return ICONS.alert;
    if (key.indexOf('world') >= 0 || key.indexOf('lang') >= 0) return ICONS.globe;
    if (key.indexOf('priv') >= 0 || key.indexOf('sec') >= 0 || key.indexOf('rule') >= 0) return ICONS.lock;
    return ICONS.abstract;
  }

  var PAUSE_GLYPH = '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><rect x="3" y="2.5" width="3.5" height="11" rx="0.8"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="0.8"/></svg>';
  var PLAY_GLYPH = '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.6l9.5 5.4L4 13.4V2.6z"/></svg>';
  var CHECK_GLYPH = '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 6.2L4.9 9 9.8 3.2"/></svg>';

  // =========================================================================
  // Indexed Stop & Station Helpers
  // =========================================================================
  var stationMap = {};
  var stopIndex = {}; // stopId -> { station, paper, stop }
  var allStops = [];
  var coreStopsOrder = [];

  (DATA.STATIONS || []).forEach(function (st) {
    stationMap[st.id] = st;
    (st.papers || []).forEach(function (paper) {
      (paper.stops || []).forEach(function (stop) {
        var rec = { station: st, paper: paper, stop: stop };
        stopIndex[stop.id] = rec;
        allStops.push(rec);
        if (stop.core) coreStopsOrder.push(rec);
      });
    });
  });

  function isStationView(viewId) {
    return STATION_IDS.indexOf(viewId) >= 0;
  }

  function pad2(n) {
    var num = Number(n) || 1;
    return num < 10 ? '0' + num : String(num);
  }

  function clamp(val, lo, hi) {
    return Math.max(lo, Math.min(hi, val));
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function getLocalDate() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  // =========================================================================
  // Persisted Application State
  // =========================================================================
  var defaultSeat = (DATA.SEATS && DATA.SEATS[0] && DATA.SEATS[0].id) || 'Undecided';
  var state = {
    view: 'overview',
    station: 'warmup',
    stationPapers: {},
    filter: 'core',
    readStops: {},
    zoom: 'fit',
    pinsOn: true,
    quizIdx: 0,
    quizAnswers: {},
    studentId: '',
    customMember: '',
    seat: defaultSeat,
    radarPreset: 0,
    sensDelta: 0
  };

  // Runtime (non-persisted) UI state
  var activeDeck = 'body';
  var activePage = 1;
  var activeStopId = null;
  var activePinIndex = -1;
  var activeCycleIdx = 0;
  var activeRuleObj = null;
  var pendingConfirmAction = null;
  var unlockedRosterMap = null; // { [id]: { id, squad, grade, name } }
  var is3DPaused = prefersReducedMotion();
  var activeStageCtrl = null;
  var activeStageCanvasId = null;
  var copyResetTimer = null;
  var activeTransitionNames = [];

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (ALL_VIEWS.indexOf(parsed.view) >= 0) state.view = parsed.view;
      if (isStationView(parsed.station)) state.station = parsed.station;
      if (parsed.stationPapers && typeof parsed.stationPapers === 'object') {
        state.stationPapers = parsed.stationPapers;
      }
      if (parsed.filter === 'core' || parsed.filter === 'all') state.filter = parsed.filter;
      if (parsed.readStops && typeof parsed.readStops === 'object') state.readStops = parsed.readStops;
      if (parsed.zoom === 'fit' || parsed.zoom === '135' || parsed.zoom === '175') state.zoom = parsed.zoom;
      if (typeof parsed.pinsOn === 'boolean') state.pinsOn = parsed.pinsOn;
      if (typeof parsed.quizIdx === 'number' && parsed.quizIdx >= 0 && parsed.quizIdx < (DATA.QUIZ || []).length) {
        state.quizIdx = Math.floor(parsed.quizIdx);
      }
      if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object') state.quizAnswers = parsed.quizAnswers;
      if (typeof parsed.studentId === 'string') state.studentId = parsed.studentId;
      if (typeof parsed.customMember === 'string') state.customMember = parsed.customMember;
      if (typeof parsed.seat === 'string') state.seat = parsed.seat;
      if (parsed.radarPreset === 0 || parsed.radarPreset === 1 || parsed.radarPreset === 2) {
        state.radarPreset = parsed.radarPreset;
      }
      if (typeof parsed.sensDelta === 'number' && isFinite(parsed.sensDelta)) {
        state.sensDelta = clamp(Math.round(parsed.sensDelta), -20, 20);
      }
    } catch (_) {
      // Ignore storage read restrictions
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota or private mode restrictions
    }
  }

  // =========================================================================
  // Progress & Stats
  // =========================================================================
  function getStopStats() {
    var coreTotal = coreStopsOrder.length || 12;
    var totalAll = allStops.length;
    var optTotal = Math.max(0, totalAll - coreTotal);
    var coreRead = 0;
    var optRead = 0;
    allStops.forEach(function (rec) {
      if (state.readStops[rec.stop.id]) {
        if (rec.stop.core) coreRead++;
        else optRead++;
      }
    });
    return {
      core: coreRead,
      coreTotal: coreTotal,
      opt: optRead,
      optTotal: optTotal,
      total: coreRead + optRead,
      totalAll: totalAll
    };
  }

  function getQuizStats() {
    var quiz = DATA.QUIZ || [];
    var total = quiz.length || 10;
    var answered = 0;
    var correct = 0;
    quiz.forEach(function (q) {
      var pick = state.quizAnswers[q.id];
      if (typeof pick === 'number') {
        answered++;
        if (pick === q.ans) correct++;
      }
    });
    return { answered: answered, correct: correct, total: total };
  }

  function getQuizRank(correct, answered) {
    if (answered === 0) return 'Not started yet';
    if (answered < (DATA.QUIZ || []).length) return 'Quiz in progress';
    if (correct >= 9) return 'Lead Judge Standard';
    if (correct >= 8) return 'Competition Ready';
    if (correct >= 6) return 'Solid Foundation';
    return 'Review Rule Cards';
  }

  function updateProgressUI() {
    var ss = getStopStats();
    var qs = getQuizStats();
    var denom = ss.coreTotal + qs.total;
    var pct = denom > 0 ? Math.round(((ss.core + qs.answered) / denom) * 100) : 0;
    pct = clamp(pct, 0, 100);

    var textEl = document.getElementById('progressText');
    var pctEl = document.getElementById('progressPct');
    var ringEl = document.getElementById('progressRingFill');
    var pillEl = document.getElementById('progressPill');

    if (textEl) textEl.textContent = 'Core ' + ss.core + '/' + ss.coreTotal + ' · Quiz ' + qs.answered + '/' + qs.total;
    if (pctEl) pctEl.textContent = pct + '%';
    if (ringEl) {
      ringEl.style.strokeDasharray = String(RING_CIRC.toFixed(3));
      ringEl.style.strokeDashoffset = String((RING_CIRC * (1 - pct / 100)).toFixed(3));
    }
    if (pillEl) pillEl.classList.toggle('is-complete', pct === 100);

    var badgePct = document.getElementById('badgeReadyPct');
    var badgeSub = document.getElementById('badgeReadySub');
    if (badgePct) badgePct.textContent = pct + '%';
    if (badgeSub) badgeSub.textContent = ss.core + '/' + ss.coreTotal + ' core · ' + qs.answered + '/' + qs.total + ' quiz';

    var qScore = document.getElementById('quizScoreSummary');
    var qAns = document.getElementById('quizAnsweredSummary');
    if (qScore) qScore.textContent = qs.correct + ' / ' + qs.total;
    if (qAns) qAns.textContent = qs.answered + ' answered';
  }

  // =========================================================================
  // View Transitions Helper (cleans temporary view-transition-name + routes focus)
  // =========================================================================
  function clearActiveTransitionNames() {
    while (activeTransitionNames.length > 0) {
      var el = activeTransitionNames.pop();
      if (el && el.style) el.style.viewTransitionName = '';
    }
  }

  function focusElementSafe(target) {
    if (!target) return;
    var el = typeof target === 'string' ? document.getElementById(target) : target;
    if (el && typeof el.focus === 'function') {
      try {
        el.focus({ preventScroll: true });
      } catch (_) {
        el.focus();
      }
    }
  }

  function runTransition(updateFn, opts) {
    var options = opts || {};
    var immediate = Boolean(options.immediate);
    var named = options.named || [];
    var focusTarget = options.focusTarget || null;

    clearActiveTransitionNames();

    if (immediate || typeof document.startViewTransition !== 'function') {
      updateFn();
      if (focusTarget) focusElementSafe(focusTarget);
      return;
    }

    named.forEach(function (item) {
      if (item && item.el && item.name) {
        item.el.style.viewTransitionName = item.name;
        activeTransitionNames.push(item.el);
      }
    });

    try {
      var transition = document.startViewTransition(function () {
        updateFn();
      });
      if (transition && transition.finished && typeof transition.finished.finally === 'function') {
        transition.finished.catch(function () {}).finally(function () {
          clearActiveTransitionNames();
          if (focusTarget) focusElementSafe(focusTarget);
        });
      } else {
        clearActiveTransitionNames();
        if (focusTarget) focusElementSafe(focusTarget);
      }
    } catch (_) {
      clearActiveTransitionNames();
      updateFn();
      if (focusTarget) focusElementSafe(focusTarget);
    }
  }

  // =========================================================================
  // 3D Stage Controller (1 live WebGL context at a time for smooth performance)
  // =========================================================================
  function updatePauseButtonUI() {
    var btn = document.getElementById('btnPause3D');
    var lbl = document.getElementById('pauseLabel');
    var icon = document.getElementById('pauseIcon');
    if (!btn || !lbl || !icon) return;
    lbl.textContent = is3DPaused ? 'Play 3D' : 'Pause 3D';
    icon.innerHTML = is3DPaused ? PLAY_GLYPH : PAUSE_GLYPH;
    btn.classList.toggle('is-paused', is3DPaused);
  }

  function destroyActiveStage() {
    if (activeStageCtrl && typeof activeStageCtrl.destroy === 'function') {
      try {
        activeStageCtrl.destroy();
      } catch (_) {
        // Ignore teardown errors
      }
    }
    activeStageCtrl = null;
    activeStageCanvasId = null;
  }

  function syncStageForView(viewId, immediate) {
    var stageApi = window.WYHK_STAGE3D;
    if (!stageApi || typeof stageApi.create !== 'function') return;

    var canvasId = 'heroStageCanvas';
    var mode = 'hero';
    var stationKey = viewId;

    if (viewId === 'overview') {
      canvasId = 'heroStageCanvas';
      mode = 'hero';
      stationKey = 'overview';
    } else if (isStationView(viewId)) {
      canvasId = 'miniStageCanvas';
      mode = 'mini';
      stationKey = viewId;
    } else if (viewId === 'judge') {
      canvasId = 'judgeStageCanvas';
      mode = 'mini';
      stationKey = 'judge';
    } else if (viewId === 'badge') {
      canvasId = 'badgeStageCanvas';
      mode = 'mini';
      stationKey = 'badge';
    }

    var canvasEl = document.getElementById(canvasId);
    if (!canvasEl) {
      destroyActiveStage();
      return;
    }

    // Reuse existing controller when moving between Studio stations
    if (activeStageCtrl && activeStageCanvasId === canvasId) {
      try {
        if (typeof activeStageCtrl.setStation === 'function') {
          activeStageCtrl.setStation(stationKey, Boolean(immediate));
        }
        if (typeof activeStageCtrl.setPaused === 'function') {
          activeStageCtrl.setPaused(is3DPaused);
        }
        if (stationKey === 'pair1' && typeof activeStageCtrl.setRadarPreset === 'function') {
          activeStageCtrl.setRadarPreset(state.radarPreset);
        }
        if ((stationKey === 'pair3' || stationKey === 'overview') && typeof activeStageCtrl.setSensitivity === 'function') {
          activeStageCtrl.setSensitivity(state.sensDelta);
        }
        if (typeof activeStageCtrl.resize === 'function') {
          activeStageCtrl.resize();
        }
      } catch (_) {
        // Keep UI responsive
      }
      return;
    }

    destroyActiveStage();

    try {
      activeStageCtrl = stageApi.create(canvasEl, {
        mode: mode,
        initialStation: stationKey,
        onAction: function (payload) {
          if (payload && payload.type === 'step' && typeof payload.index === 'number') {
            setCycleStep(payload.index);
          }
        }
      });
      activeStageCanvasId = canvasId;
      if (activeStageCtrl) {
        if (typeof activeStageCtrl.setPaused === 'function') {
          activeStageCtrl.setPaused(is3DPaused);
        }
        if (typeof activeStageCtrl.isPaused === 'function') {
          is3DPaused = Boolean(activeStageCtrl.isPaused());
          updatePauseButtonUI();
        }
        if (stationKey === 'pair1' && typeof activeStageCtrl.setRadarPreset === 'function') {
          activeStageCtrl.setRadarPreset(state.radarPreset);
        }
        if ((stationKey === 'pair3' || stationKey === 'overview') && typeof activeStageCtrl.setSensitivity === 'function') {
          activeStageCtrl.setSensitivity(state.sensDelta);
        }
        window.requestAnimationFrame(function () {
          if (activeStageCtrl && typeof activeStageCtrl.resize === 'function') {
            try { activeStageCtrl.resize(); } catch (_) {}
          }
        });
      }
    } catch (_) {
      activeStageCtrl = null;
      activeStageCanvasId = null;
    }
  }

  // =========================================================================
  // Native <dialog> Helper (Safari outside-bounds fallback + returnValue reset)
  // =========================================================================
  function bindDialogDismiss(dialog, onCloseCallback) {
    if (!dialog) return;
    var startedOutside = false;

    dialog.addEventListener('pointerdown', function (e) {
      if (e.target !== dialog) {
        startedOutside = false;
        return;
      }
      var r = dialog.getBoundingClientRect();
      startedOutside =
        e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top || e.clientY > r.bottom;
    });

    dialog.addEventListener('pointerup', function (e) {
      if (!startedOutside) return;
      startedOutside = false;
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      var endedOutside =
        e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top || e.clientY > r.bottom;
      if (endedOutside && dialog.open) {
        dialog.close('backdrop');
      }
    });

    dialog.addEventListener('pointercancel', function () {
      startedOutside = false;
    });

    dialog.addEventListener('close', function () {
      var rv = dialog.returnValue;
      dialog.returnValue = '';
      if (typeof onCloseCallback === 'function') {
        onCloseCallback(rv);
      }
    });
  }

  function anyDialogOpen() {
    return Boolean(document.querySelector('dialog[open]'));
  }

  function showModalSafe(dialog) {
    if (!dialog || dialog.open) return;
    dialog.returnValue = '';
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  // =========================================================================
  // Overview Rendering & Interactive Widgets
  // =========================================================================
  function setCycleStep(idx) {
    var safeIdx = ((idx % CYCLE_STEPS.length) + CYCLE_STEPS.length) % CYCLE_STEPS.length;
    activeCycleIdx = safeIdx;
    var step = CYCLE_STEPS[safeIdx];

    var btns = document.querySelectorAll('#cycleStrip .cycle-step');
    btns.forEach(function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-step')) === safeIdx);
    });

    var readout = document.getElementById('cycleReadoutText');
    if (readout) {
      readout.textContent = '';
      var strong = document.createElement('strong');
      strong.textContent = step.label + ': ';
      readout.appendChild(strong);
      readout.appendChild(document.createTextNode(step.text));
    }
  }

  function setTocMode(withToc) {
    var btnNo = document.getElementById('btnTocNo');
    var btnYes = document.getElementById('btnTocYes');
    var tocBar = document.getElementById('tocSegBar');
    var bodyBar = document.getElementById('bodySegBar');
    var valEl = document.getElementById('tocLimitVal');
    var capEl = document.getElementById('tocCaption');

    if (btnNo) btnNo.classList.toggle('is-active', !withToc);
    if (btnYes) btnYes.classList.toggle('is-active', withToc);

    if (withToc) {
      if (tocBar) { tocBar.style.display = 'flex'; tocBar.style.width = '3.57%'; }
      if (bodyBar) { bodyBar.style.width = '67.86%'; bodyBar.textContent = '≤ 19p Body'; }
      if (valEl) valEl.textContent = '1p + 1p + 19p = 21p MAX';
      if (capEl) capEl.textContent = 'Including a 1-page TOC reduces the main body to 19 pages. References and Appendices remain outside.';
    } else {
      if (tocBar) { tocBar.style.display = 'none'; tocBar.style.width = '0%'; }
      if (bodyBar) { bodyBar.style.width = '71.43%'; bodyBar.textContent = '≤ 20p Body'; }
      if (valEl) valEl.textContent = '1p + 20p = 21p MAX';
      if (capEl) capEl.textContent = 'Optional TOC counts inside the 21-page limit. References and Appendices sit outside.';
    }
  }

  function setDensityMode(mode) {
    var isDense = mode === 'dense';
    var btnClean = document.getElementById('btnDensityClean');
    var btnDense = document.getElementById('btnDensityDense');
    var thumbClean = document.getElementById('thumbClean');
    var thumbDense = document.getElementById('thumbDense');
    var titleEl = document.getElementById('densityTitle');
    var countEl = document.getElementById('densityCount');
    var barEl = document.getElementById('densityBar');
    var capEl = document.getElementById('densityCaption');
    var jumpBtn = document.getElementById('btnDensityJump');

    if (btnClean) btnClean.classList.toggle('is-active', !isDense);
    if (btnDense) btnDense.classList.toggle('is-active', isDense);
    if (thumbClean) thumbClean.classList.toggle('is-active', !isDense);
    if (thumbDense) thumbDense.classList.toggle('is-active', isDense);

    if (isDense) {
      if (titleEl) titleEl.textContent = '#2025006 Slide 13 · Dense Text (21.5× heavier)';
      if (countEl) {
        countEl.textContent = '6,586 chars / slide';
        countEl.classList.add('text-crimson');
      }
      if (barEl) {
        barEl.style.width = '100%';
        barEl.classList.remove('seg-navy');
        barEl.classList.add('seg-crimson');
      }
      if (capEl) capEl.textContent = 'Wall of text on a single slide obscures the headline insight during timed oral Q&A.';
      if (jumpBtn) {
        jumpBtn.setAttribute('data-jump-station', 'pair2');
        jumpBtn.setAttribute('data-jump-stop', 'nz6');
      }
    } else {
      if (titleEl) titleEl.textContent = '#2026033 · Clean Visual Layout';
      if (countEl) {
        countEl.textContent = '307 chars / slide';
        countEl.classList.remove('text-crimson');
      }
      if (barEl) {
        barEl.style.width = '4.66%';
        barEl.classList.remove('seg-crimson');
        barEl.classList.add('seg-navy');
      }
      if (capEl) capEl.textContent = 'Concise callouts and charts let judges scan key findings in seconds.';
      if (jumpBtn) {
        jumpBtn.setAttribute('data-jump-station', 'pair3');
        jumpBtn.setAttribute('data-jump-stop', 's3_6');
      }
    }
  }

  function applySensitivity(deltaPct, persist) {
    var val = clamp(Math.round(Number(deltaPct) || 0), -20, 20);
    state.sensDelta = val;

    var ovSlider = document.getElementById('overviewSensSlider');
    var miniSlider = document.getElementById('miniSensSlider');
    var badgeSpan = document.getElementById('sensValBadge');
    var badgeBtn = document.getElementById('btnSensReset');
    var miniVal = document.getElementById('miniSensVal');
    var statusEl = document.getElementById('sensStatusText');

    var formatted = (val > 0 ? '+' : val < 0 ? '−' : '') + Math.abs(val) + '%';
    if (ovSlider && Number(ovSlider.value) !== val) ovSlider.value = String(val);
    if (miniSlider && Number(miniSlider.value) !== val) miniSlider.value = String(val);
    if (badgeSpan) badgeSpan.textContent = formatted;
    if (miniVal) miniVal.textContent = formatted;
    if (badgeBtn) badgeBtn.classList.toggle('is-high', Math.abs(val) >= 16);

    TORNADO_ITEMS.forEach(function (item, idx) {
      var shift = val * item.factor;
      var numEl = document.getElementById('tornadoNum' + idx);
      var barEl = document.getElementById('tornadoBar' + idx);
      var sign = shift > 0.04 ? '+' : shift < -0.04 ? '−' : '';
      if (numEl) numEl.textContent = sign + Math.abs(shift).toFixed(1) + '%';
      if (barEl) {
        var halfPct = Math.min(49, (Math.abs(shift) / item.maxRange) * 50);
        if (shift >= 0) {
          barEl.style.left = '50%';
          barEl.style.width = halfPct.toFixed(2) + '%';
        } else {
          barEl.style.left = (50 - halfPct).toFixed(2) + '%';
          barEl.style.width = halfPct.toFixed(2) + '%';
        }
      }
    });

    if (statusEl) {
      if (val === 0) {
        statusEl.textContent = 'Baseline equilibrium. Drag slider to observe Tornado response and 3D stage heights.';
        statusEl.classList.remove('text-crimson');
      } else if (Math.abs(val) >= 16) {
        statusEl.textContent = 'High perturbation (' + formatted + '): top hotspot priority approaches a ranking switch. Report tipping points.';
        statusEl.classList.add('text-crimson');
      } else {
        statusEl.textContent = 'Perturbation ' + formatted + ': primary ranking remains stable; threat weight dominates response variance.';
        statusEl.classList.remove('text-crimson');
      }
    }

    if (activeStageCtrl && typeof activeStageCtrl.setSensitivity === 'function') {
      try {
        activeStageCtrl.setSensitivity(val);
      } catch (_) {}
    }

    if (persist) saveState();
  }

  function renderOverviewCards() {
    var pGrid = document.getElementById('practiceGrid');
    if (pGrid) {
      pGrid.textContent = '';
      (DATA.PRACTICES || []).forEach(function (p) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'micro-card';

        var top = document.createElement('div');
        top.className = 'micro-card-top';
        var iconWrap = document.createElement('span');
        iconWrap.className = 'micro-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.innerHTML = getIconSvg(p.icon);
        var code = document.createElement('span');
        code.className = 'micro-code';
        code.textContent = p.code || '';
        top.appendChild(iconWrap);
        top.appendChild(code);

        var title = document.createElement('h3');
        title.className = 'micro-title';
        title.textContent = p.title || '';

        var shortP = document.createElement('p');
        shortP.className = 'micro-short';
        shortP.textContent = p.short || '';

        var foot = document.createElement('div');
        foot.className = 'micro-foot';
        var refSpan = document.createElement('span');
        refSpan.textContent = p.ref || '';
        var actSpan = document.createElement('span');
        actSpan.className = 'micro-action';
        actSpan.textContent = 'Inspect →';
        foot.appendChild(refSpan);
        foot.appendChild(actSpan);

        btn.appendChild(top);
        btn.appendChild(title);
        btn.appendChild(shortP);
        btn.appendChild(foot);

        btn.addEventListener('click', function () {
          jumpToStop(p.station, p.stopId);
        });
        pGrid.appendChild(btn);
      });
    }

    var rGrid = document.getElementById('ruleGrid');
    if (rGrid) {
      rGrid.textContent = '';
      (DATA.RULES || []).forEach(function (r) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'micro-card' + (r.caution ? ' is-caution' : '');

        var top = document.createElement('div');
        top.className = 'micro-card-top';
        var iconWrap = document.createElement('span');
        iconWrap.className = 'micro-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.innerHTML = getIconSvg(r.icon);
        var regPill = document.createElement('span');
        regPill.className = 'badge-mini mono ' + (r.caution ? 'badge-caution' : 'badge-navy');
        regPill.textContent = r.reg || '';
        top.appendChild(iconWrap);
        top.appendChild(regPill);

        var title = document.createElement('h3');
        title.className = 'micro-title';
        title.textContent = r.title || '';

        var shortP = document.createElement('p');
        shortP.className = 'micro-short';
        shortP.textContent = r.short || '';

        var foot = document.createElement('div');
        foot.className = 'micro-foot';
        var leftMeta = document.createElement('span');
        leftMeta.textContent = r.caution ? 'Key distinction' : 'Official requirement';
        var actSpan = document.createElement('span');
        actSpan.className = 'micro-action';
        actSpan.textContent = 'Details →';
        foot.appendChild(leftMeta);
        foot.appendChild(actSpan);

        btn.appendChild(top);
        btn.appendChild(title);
        btn.appendChild(shortP);
        btn.appendChild(foot);

        btn.addEventListener('click', function () {
          openRuleDialog(r);
        });
        rGrid.appendChild(btn);
      });
    }
  }

  function openRuleDialog(rule) {
    var dlg = document.getElementById('ruleDialog');
    if (!dlg || !rule) return;
    activeRuleObj = rule;
    dlg.classList.toggle('is-caution', Boolean(rule.caution));

    var regEl = document.getElementById('ruleDialogReg');
    var titleEl = document.getElementById('ruleDialogTitle');
    var shortEl = document.getElementById('ruleDialogShort');
    var immcEl = document.getElementById('ruleDialogImmc');
    var mmcssEl = document.getElementById('ruleDialogMmcss');
    var exWrap = document.getElementById('ruleDialogExampleWrap');
    var exEl = document.getElementById('ruleDialogExample');
    var jumpBtn = document.getElementById('btnRuleJump');

    if (regEl) {
      regEl.textContent = rule.reg || '';
      regEl.className = 'badge-mini mono ' + (rule.caution ? 'badge-caution' : 'badge-navy');
    }
    if (titleEl) titleEl.textContent = rule.title || '';
    if (shortEl) shortEl.textContent = rule.short || '';
    if (immcEl) immcEl.textContent = rule.immcShort || 'Follows international IMMC format.';
    if (mmcssEl) mmcssEl.textContent = rule.mmcssDetail || '';

    var exampleTxt = rule.trapExample || '';
    if (exWrap && exEl) {
      exWrap.hidden = !exampleTxt;
      exEl.textContent = exampleTxt;
    }

    if (jumpBtn) {
      jumpBtn.hidden = !(rule.station && (stationMap[rule.station] || stopIndex[rule.stopId]));
    }

    showModalSafe(dlg);
  }

  // =========================================================================
  // Split-Screen Paper Studio Logic
  // =========================================================================
  function getCurrentStation() {
    return stationMap[state.station] || (DATA.STATIONS && DATA.STATIONS[0]) || null;
  }

  function getCurrentPaper(station) {
    var st = station || getCurrentStation();
    if (!st || !st.papers || st.papers.length === 0) return null;
    var savedId = state.stationPapers[st.id];
    var found = st.papers.find(function (p) { return p.id === savedId; });
    return found || st.papers[0];
  }

  function getDeckForStop(paper, stop) {
    if (paper && stop && paper.slideSlug && stop.docSlug === paper.slideSlug) {
      return 'slides';
    }
    return 'body';
  }

  function getDeckInfo(paper, deck) {
    if (!paper) return { docSlug: '', pdfFile: '', pages: [] };
    if (deck === 'slides' && paper.slideSlug) {
      return {
        docSlug: paper.slideSlug,
        pdfFile: paper.slidePdf || paper.pdfFile || '',
        pages: Array.isArray(paper.slideRenderedPages) ? paper.slideRenderedPages : []
      };
    }
    return {
      docSlug: paper.docSlug || '',
      pdfFile: paper.pdfFile || '',
      pages: Array.isArray(paper.renderedPages) ? paper.renderedPages : []
    };
  }

  function getStopDocSlug(paper, stop) {
    return (stop && stop.docSlug) || (paper && paper.docSlug) || '';
  }

  function getStopsOnPage(paper, docSlug, pageNum) {
    if (!paper || !paper.stops) return [];
    return paper.stops.filter(function (s) {
      return getStopDocSlug(paper, s) === docSlug && Number(s.page) === Number(pageNum);
    });
  }

  function getVisibleStops(paper) {
    if (!paper || !paper.stops) return [];
    if (state.filter === 'core') {
      return paper.stops.filter(function (s) { return Boolean(s.core); });
    }
    return paper.stops.slice();
  }

  function pickDefaultStopForPaper(paper) {
    if (!paper || !paper.stops || paper.stops.length === 0) return null;
    var visible = getVisibleStops(paper);
    if (visible.length > 0) return visible[0];
    return paper.stops[0];
  }

  function activateStop(stop, paper) {
    var p = paper || getCurrentPaper();
    if (!p) return;
    closePinPopover();
    if (stop) {
      activeStopId = stop.id;
      activeDeck = getDeckForStop(p, stop);
      activePage = Number(stop.page) || 1;
    } else {
      activeStopId = null;
      activeDeck = 'body';
      var info = getDeckInfo(p, 'body');
      activePage = (info.pages && info.pages[0]) || 1;
    }
  }

  function renderStudio() {
    var st = getCurrentStation();
    if (!st) return;
    var paper = getCurrentPaper(st);
    if (!paper) return;

    state.stationPapers[st.id] = paper.id;

    // Ensure activeStopId / activePage are valid for current paper
    var currentStopObj = (paper.stops || []).find(function (s) { return s.id === activeStopId; });
    var currentDeckInfo = getDeckInfo(paper, activeDeck);
    if (!currentStopObj && currentDeckInfo.pages.indexOf(activePage) < 0) {
      activateStop(pickDefaultStopForPaper(paper), paper);
    }

    // Banner
    var stepEl = document.getElementById('studioStepBadge');
    var timeEl = document.getElementById('studioTimeHint');
    var headEl = document.getElementById('studioHeading');
    var subEl = document.getElementById('studioSub');
    var verdEl = document.getElementById('studioVerdictText');
    var verdBox = document.getElementById('studioVerdictBox');

    if (stepEl) stepEl.textContent = st.stepNum !== undefined ? 'STATION ' + st.stepNum : (st.navLabel || '').toUpperCase();
    if (timeEl) timeEl.textContent = st.timeHint || '';
    if (headEl) headEl.textContent = st.title || '';
    if (subEl) subEl.textContent = st.shortSub || '';
    if (verdEl && verdBox) {
      verdBox.hidden = !st.verdictShort;
      verdEl.textContent = st.verdictShort || '';
    }

    // Mini 3D stage caption & station-specific controls
    var miniTag = document.getElementById('miniStageTag');
    var miniCap = document.getElementById('miniStageCaption');
    var radarCtrl = document.getElementById('radarControls');
    var sensCtrl = document.getElementById('miniSensControls');
    if (miniTag) miniTag.textContent = (st.navLabel || '3D Model') + ' · 3D';
    if (miniCap) miniCap.textContent = st.model3dCaption || 'Interactive geometric model for this station.';
    if (radarCtrl) {
      radarCtrl.hidden = st.id !== 'pair1';
      if (st.id === 'pair1') {
        radarCtrl.querySelectorAll('[data-radar]').forEach(function (b) {
          b.classList.toggle('is-active', Number(b.getAttribute('data-radar')) === state.radarPreset);
        });
      }
    }
    if (sensCtrl) {
      sensCtrl.hidden = st.id !== 'pair3';
    }

    // Paper Switcher Tabs + Prompt PDF
    var pTabs = document.getElementById('paperTabs');
    if (pTabs) {
      pTabs.textContent = '';
      st.papers.forEach(function (p) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'paper-tab';
        btn.setAttribute('role', 'tab');
        var isSel = p.id === paper.id;
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        btn.tabIndex = isSel ? 0 : -1;
        btn.title = p.title || p.shortTitle || '';

        if (p.caution) {
          var dot = document.createElement('span');
          dot.className = 'dot-caution';
          dot.setAttribute('aria-hidden', 'true');
          btn.appendChild(dot);
        }
        var label = document.createElement('span');
        label.textContent = p.shortTitle || p.badge || p.title || p.id;
        btn.appendChild(label);

        btn.addEventListener('click', function () {
          if (state.stationPapers[st.id] === p.id) return;
          state.stationPapers[st.id] = p.id;
          activateStop(pickDefaultStopForPaper(p), p);
          saveState();
          renderStudio();
        });
        pTabs.appendChild(btn);
      });
    }

    var promptLink = document.getElementById('promptPdfLink');
    if (promptLink) {
      if (st.promptPdf) {
        promptLink.hidden = false;
        promptLink.href = 'papers/' + st.promptPdf;
        promptLink.textContent = (st.promptLabel || 'Prompt PDF') + ' ↗';
      } else {
        promptLink.hidden = true;
      }
    }

    // Paper Meta Strip
    var metaEl = document.getElementById('paperMetaStrip');
    if (metaEl) {
      metaEl.textContent = '';
      var tLine = document.createElement('div');
      tLine.className = 'paper-meta-title';
      tLine.textContent = paper.title || '';
      metaEl.appendChild(tLine);

      var mLine = document.createElement('div');
      mLine.className = 'paper-meta-line';
      if (paper.metaShort) {
        var mTxt = document.createElement('span');
        mTxt.textContent = paper.metaShort;
        mLine.appendChild(mTxt);
      }
      if (paper.largePdf) {
        var lg = document.createElement('span');
        lg.className = 'badge-mini badge-caution mono';
        lg.textContent = 'Over 10 MB PDF';
        mLine.appendChild(lg);
      }
      if (mLine.childNodes.length > 0) metaEl.appendChild(mLine);

      if (paper.provenanceShort) {
        var prov = document.createElement('div');
        prov.textContent = paper.provenanceShort;
        metaEl.appendChild(prov);
      }
    }

    // Filter buttons & count
    var btnCore = document.getElementById('btnFilterCore');
    var btnAll = document.getElementById('btnFilterAll');
    if (btnCore) btnCore.classList.toggle('is-active', state.filter === 'core');
    if (btnAll) btnAll.classList.toggle('is-active', state.filter === 'all');

    renderStopList(paper);
    renderReader(paper);
  }

  function renderStopList(paper) {
    var listEl = document.getElementById('stopList');
    var countEl = document.getElementById('stopsCountLabel');
    if (!listEl || !paper) return;

    var visible = getVisibleStops(paper);
    var readInList = visible.filter(function (s) { return Boolean(state.readStops[s.id]); }).length;
    if (countEl) countEl.textContent = readInList + '/' + visible.length + ' read';

    listEl.textContent = '';

    if (visible.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'stop-empty';
      var p = document.createElement('p');
      p.style.margin = '0 0 8px';
      p.textContent = 'No core stops on this paper.';
      var sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'btn btn-sm btn-ghost';
      sw.textContent = 'Show All Stops';
      sw.addEventListener('click', function () {
        state.filter = 'all';
        saveState();
        renderStudio();
      });
      empty.appendChild(p);
      empty.appendChild(sw);
      listEl.appendChild(empty);
      return;
    }

    visible.forEach(function (stop) {
      var isRead = Boolean(state.readStops[stop.id]);
      var isActive = stop.id === activeStopId;
      var isSlide = Boolean(paper.slideSlug && stop.docSlug === paper.slideSlug);

      var row = document.createElement('div');
      row.className = 'stop-item' +
        (isActive ? ' is-active' : '') +
        (isRead ? ' is-read' : '') +
        (stop.caution ? ' is-caution' : '');
      row.setAttribute('role', 'listitem');

      var chkBtn = document.createElement('button');
      chkBtn.type = 'button';
      chkBtn.className = 'stop-check-btn';
      chkBtn.setAttribute('aria-label', (isRead ? 'Unmark read: ' : 'Mark read: ') + (stop.title || stop.id));
      var chkBox = document.createElement('span');
      chkBox.className = 'stop-check-box';
      chkBox.setAttribute('aria-hidden', 'true');
      if (isRead) chkBox.innerHTML = CHECK_GLYPH;
      chkBtn.appendChild(chkBox);
      chkBtn.addEventListener('click', function () {
        toggleStopRead(stop.id);
      });

      var selBtn = document.createElement('button');
      selBtn.type = 'button';
      selBtn.className = 'stop-select-btn';
      if (isActive) selBtn.setAttribute('aria-current', 'true');

      var mainCol = document.createElement('div');
      mainCol.className = 'stop-select-main';

      var pills = document.createElement('div');
      pills.className = 'stop-pills-row';
      var tier = document.createElement('span');
      tier.className = 'stop-tag ' + (stop.core ? 'stop-tag-core' : 'stop-tag-opt');
      tier.textContent = stop.core ? 'CORE' : 'OPT';
      pills.appendChild(tier);

      if (stop.caution) {
        var caut = document.createElement('span');
        caut.className = 'stop-tag stop-tag-caution';
        var cDot = document.createElement('span');
        cDot.className = 'dot-caution';
        caut.appendChild(cDot);
        caut.appendChild(document.createTextNode('Caution'));
        pills.appendChild(caut);
      }

      if (isSlide) {
        var sl = document.createElement('span');
        sl.className = 'stop-tag stop-tag-slide';
        sl.textContent = 'Slide';
        pills.appendChild(sl);
      }

      var titleSpan = document.createElement('span');
      titleSpan.className = 'stop-title';
      titleSpan.textContent = stop.title || '';

      mainCol.appendChild(pills);
      mainCol.appendChild(titleSpan);

      var pageCol = document.createElement('div');
      pageCol.className = 'stop-page-col';
      var pNum = document.createElement('span');
      pNum.className = 'stop-page-num';
      pNum.textContent = (isSlide ? 's.' : 'p.') + stop.page;
      pageCol.appendChild(pNum);

      if (stop.printed) {
        var pr = document.createElement('span');
        pr.className = 'stop-printed';
        pr.textContent = 'prints ' + stop.printed;
        pageCol.appendChild(pr);
      }

      selBtn.appendChild(mainCol);
      selBtn.appendChild(pageCol);
      selBtn.addEventListener('click', function () {
        activateStop(stop, paper);
        renderStopList(paper);
        renderReader(paper);
      });

      row.appendChild(chkBtn);
      row.appendChild(selBtn);
      listEl.appendChild(row);
    });
  }

  function renderReader(paper) {
    if (!paper) return;
    var deckInfo = getDeckInfo(paper, activeDeck);
    var pages = deckInfo.pages;
    if (pages.length > 0 && pages.indexOf(activePage) < 0) {
      activePage = pages[0];
    }

    // Paper badge & Body/Slides deck toggle
    var badgeEl = document.getElementById('readerPaperBadge');
    if (badgeEl) {
      badgeEl.textContent = paper.badge || paper.shortTitle || 'Paper';
      badgeEl.className = 'badge-mini ' + (paper.caution ? 'badge-caution' : 'badge-navy');
    }

    var deckGroup = document.getElementById('deckToggleGroup');
    var btnBody = document.getElementById('btnDeckBody');
    var btnSlides = document.getElementById('btnDeckSlides');
    if (deckGroup) {
      var hasSlides = Boolean(paper.slideSlug && Array.isArray(paper.slideRenderedPages) && paper.slideRenderedPages.length > 0);
      deckGroup.hidden = !hasSlides;
      if (hasSlides) {
        if (btnBody) btnBody.classList.toggle('is-active', activeDeck === 'body');
        if (btnSlides) btnSlides.classList.toggle('is-active', activeDeck === 'slides');
      }
    }

    // Page Pills
    var pillsEl = document.getElementById('pagePills');
    var prevBtn = document.getElementById('btnPrevPage');
    var nextBtn = document.getElementById('btnNextPage');
    var pIdx = pages.indexOf(activePage);
    if (prevBtn) prevBtn.disabled = pIdx <= 0;
    if (nextBtn) nextBtn.disabled = pIdx < 0 || pIdx >= pages.length - 1;

    if (pillsEl) {
      pillsEl.textContent = '';
      pages.forEach(function (pg) {
        var pageStops = getStopsOnPage(paper, deckInfo.docSlug, pg);
        var hasCore = pageStops.some(function (s) { return s.core; });
        var hasCaution = pageStops.some(function (s) { return s.caution; });

        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'page-pill' +
          (pageStops.length > 0 ? ' has-stop' : '') +
          (hasCore ? ' has-core' : '') +
          (hasCaution ? ' has-caution' : '') +
          (pg === activePage ? ' is-active' : '');
        b.textContent = (activeDeck === 'slides' ? 's' : 'p') + pg;
        if (pageStops.length > 0) {
          b.title = 'Page ' + pg + ': ' + pageStops.map(function (s) { return s.title; }).join(' / ');
        } else {
          b.title = 'Context page ' + pg;
        }
        if (pg === activePage) b.setAttribute('aria-current', 'page');

        b.addEventListener('click', function () {
          goToPage(paper, pg);
        });
        pillsEl.appendChild(b);
      });

      var actPill = pillsEl.querySelector('.page-pill.is-active');
      if (actPill && typeof actPill.scrollIntoView === 'function') {
        try {
          actPill.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } catch (_) {}
      }
    }

    // Zoom & Pins buttons
    document.querySelectorAll('[data-zoom]').forEach(function (b) {
      if (b.tagName === 'BUTTON') {
        b.classList.toggle('is-active', b.getAttribute('data-zoom') === state.zoom);
      }
    });
    var frameEl = document.getElementById('pageFrame');
    if (frameEl) frameEl.setAttribute('data-zoom', state.zoom);

    var pinsBtn = document.getElementById('btnTogglePins');
    if (pinsBtn) {
      pinsBtn.textContent = state.pinsOn ? 'Pins: On' : 'Pins: Off';
      pinsBtn.classList.toggle('is-off', !state.pinsOn);
    }

    // Active stop on current page
    var stopsHere = getStopsOnPage(paper, deckInfo.docSlug, activePage);
    var activeStop = stopsHere.find(function (s) { return s.id === activeStopId; }) || stopsHere[0] || null;
    if (activeStop && activeStop.id !== activeStopId) {
      activeStopId = activeStop.id;
    }

    // Full PDF Link
    var pdfLink = document.getElementById('btnFullPdf');
    if (pdfLink) {
      var targetPdf = (activeStop && activeStop.pdfFile) || deckInfo.pdfFile;
      pdfLink.href = targetPdf ? ('papers/' + targetPdf + '#page=' + activePage) : '#';
      pdfLink.hidden = !targetPdf;
    }

    // Active Stop Strip
    renderActiveStopStrip(paper, activeStop, stopsHere);

    // Page Image + Pin Overlay
    var imgEl = document.getElementById('pageImg');
    var fbEl = document.getElementById('pageFallback');
    var fbSub = document.getElementById('pageFallbackSub');
    var imgSrc = deckInfo.docSlug ? ('pages/' + deckInfo.docSlug + '/p' + pad2(activePage) + '.webp') : '';

    if (imgEl) {
      if (fbEl) fbEl.hidden = true;
      imgEl.hidden = false;
      imgEl.alt = (paper.shortTitle || paper.title || 'Paper') + ' ' +
        (activeDeck === 'slides' ? 'slide ' : 'page ') + activePage +
        (activeStop ? ' — ' + activeStop.title : ' (context page)');

      if (imgEl.getAttribute('data-src') !== imgSrc) {
        imgEl.setAttribute('data-src', imgSrc);
        imgEl.src = imgSrc;
      }
      if (fbSub) {
        fbSub.textContent = 'Expected ' + imgSrc + '. Use Full PDF ↗ in the toolbar to view page ' + activePage + '.';
      }
    }

    renderPins(activeStop);

    // Footer caption
    var footNote = document.getElementById('readerFooterNote');
    if (footNote) {
      if (activeStop && activeStop.printed) {
        footNote.textContent = 'PDF page ' + activePage + ' prints ' + activeStop.printed + '. Some offline PDF viewers display "of 79" from compiled booklet headers; rely on the toolbar page pills above.';
      } else {
        footNote.textContent = 'Some offline PDF viewers display "of 79" from compiled booklet headers; use the toolbar page pills or Full PDF ↗ to navigate directly.';
      }
    }
  }

  function renderActiveStopStrip(paper, activeStop, stopsHere) {
    var strip = document.getElementById('activeStopStrip');
    var badgesEl = document.getElementById('stopStripBadges');
    var sumEl = document.getElementById('stopStripSummary');
    var markBtn = document.getElementById('btnMarkRead');
    var nextCoreBtn = document.getElementById('btnNextCore');
    if (!strip || !badgesEl || !sumEl) return;

    badgesEl.textContent = '';

    var ss = getStopStats();
    if (nextCoreBtn) {
      if (ss.core >= ss.coreTotal) {
        nextCoreBtn.textContent = 'Go to Judge Quiz →';
      } else {
        nextCoreBtn.textContent = 'Next Core Stop →';
      }
    }

    if (!activeStop) {
      strip.className = 'stop-strip is-context';
      var ctxBadge = document.createElement('span');
      ctxBadge.className = 'badge-mini badge-slate mono';
      ctxBadge.textContent = (activeDeck === 'slides' ? 'SLIDE ' : 'PAGE ') + activePage + ' · CONTEXT';
      badgesEl.appendChild(ctxBadge);
      sumEl.textContent = 'Adjacent context page — inspect surrounding layout, or select a marked stop in the left rail.';

      if (markBtn) {
        markBtn.textContent = 'Return to Stop';
        markBtn.classList.remove('is-read');
        markBtn.setAttribute('data-mode', 'return');
      }
      return;
    }

    strip.className = 'stop-strip' + (activeStop.caution ? ' is-caution' : '');

    var tier = document.createElement('span');
    tier.className = 'badge-mini ' + (activeStop.core ? 'badge-navy' : 'badge-slate');
    tier.textContent = activeStop.core ? 'Core Stop' : 'Optional Stop';
    badgesEl.appendChild(tier);

    if (activeStop.caution) {
      var caut = document.createElement('span');
      caut.className = 'badge-mini badge-caution';
      caut.textContent = 'Caution Example';
      badgesEl.appendChild(caut);
    }

    var pgTag = document.createElement('span');
    pgTag.className = 'badge-mini badge-slate mono';
    pgTag.textContent = (activeDeck === 'slides' ? 's.' : 'p.') + activeStop.page +
      (activeStop.printed ? ' (prints ' + activeStop.printed + ')' : '');
    badgesEl.appendChild(pgTag);

    var pinCount = Array.isArray(activeStop.pins) ? activeStop.pins.length : 0;
    if (pinCount > 0) {
      var pHint = document.createElement('span');
      pHint.className = 'badge-mini badge-slate';
      pHint.textContent = pinCount === 1 ? '1 callout pin' : pinCount + ' callout pins';
      badgesEl.appendChild(pHint);
    }

    // If multiple stops share the exact same page, show compact switch chips
    if (stopsHere && stopsHere.length > 1) {
      stopsHere.forEach(function (s, idx) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'stop-chip-switch' + (s.id === activeStop.id ? ' is-active' : '');
        chip.textContent = 'Stop ' + (idx + 1) + ': ' + s.title;
        chip.addEventListener('click', function () {
          activeStopId = s.id;
          closePinPopover();
          renderStopList(paper);
          renderReader(paper);
        });
        badgesEl.appendChild(chip);
      });
    }

    sumEl.textContent = activeStop.summary || activeStop.title || '';

    if (markBtn) {
      var isRead = Boolean(state.readStops[activeStop.id]);
      markBtn.textContent = isRead ? 'Read ✓' : 'Mark Read ✓';
      markBtn.classList.toggle('is-read', isRead);
      markBtn.setAttribute('data-mode', 'toggle');
      markBtn.setAttribute('data-stop-id', activeStop.id);
    }
  }

  function renderPins(activeStop) {
    var layer = document.getElementById('pinLayer');
    if (!layer) return;
    layer.textContent = '';
    layer.classList.toggle('is-hidden', !state.pinsOn);

    if (!state.pinsOn || !activeStop || !Array.isArray(activeStop.pins) || activeStop.pins.length === 0) {
      closePinPopover();
      return;
    }

    var placedDots = [];

    activeStop.pins.forEach(function (pin, idx) {
      var x = clamp(Number(pin.x) || 10, 1, 95);
      var y = clamp(Number(pin.y) || 10, 1, 95);
      var w = clamp(Number(pin.w) || 20, 3, 99 - x);
      var h = clamp(Number(pin.h) || 8, 2.5, 99 - y);
      var isCrimson = pin.tone === 'crimson';

      var rect = document.createElement('div');
      rect.className = 'pin-rect' + (isCrimson ? ' tone-crimson' : '') + (idx === activePinIndex ? ' is-active' : '');
      rect.style.left = x + '%';
      rect.style.top = y + '%';
      rect.style.width = w + '%';
      rect.style.height = h + '%';
      rect.setAttribute('title', pin.label || ('Pin ' + (pin.num || idx + 1)));
      rect.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePinPopover(activeStop, idx);
      });

      var dotX = clamp(x, 3.2, 96.2);
      var dotY = clamp(y, 3.2, 96.2);
      placedDots.forEach(function (prev) {
        if (Math.abs(prev.x - dotX) < 3.5 && Math.abs(prev.y - dotY) < 3.5) {
          dotX = clamp(dotX + 4.4, 3.2, 96.2);
        }
      });
      placedDots.push({ x: dotX, y: dotY });

      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'pin-dot' + (isCrimson ? ' tone-crimson' : '') + (idx === activePinIndex ? ' is-active' : '');
      dot.style.left = dotX + '%';
      dot.style.top = dotY + '%';
      dot.textContent = String(pin.num || (idx + 1));
      dot.setAttribute('aria-label', 'Callout ' + (pin.num || (idx + 1)) + ': ' + (pin.label || ''));
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePinPopover(activeStop, idx);
      });

      layer.appendChild(rect);
      layer.appendChild(dot);
    });

    if (activePinIndex >= 0 && activePinIndex < activeStop.pins.length) {
      showPinPopover(activeStop.pins[activePinIndex], activePinIndex);
    } else {
      closePinPopover();
    }
  }

  function togglePinPopover(activeStop, idx) {
    if (activePinIndex === idx) {
      closePinPopover();
      renderPins(activeStop);
      return;
    }
    activePinIndex = idx;
    renderPins(activeStop);
  }

  function showPinPopover(pin, idx) {
    var pop = document.getElementById('pinPopover');
    var numEl = document.getElementById('popoverNum');
    var lblEl = document.getElementById('popoverLabel');
    var tipEl = document.getElementById('popoverTip');
    if (!pop || !pin) return;

    var isCrimson = pin.tone === 'crimson';
    pop.className = 'pin-popover' + (isCrimson ? ' tone-crimson' : '');
    if (numEl) numEl.textContent = String(pin.num || (idx + 1));
    if (lblEl) lblEl.textContent = pin.label || '';
    if (tipEl) tipEl.textContent = pin.tip || '';
    pop.hidden = false;
    positionPinPopover(pin);
  }

  function positionPinPopover(pin) {
    var pop = document.getElementById('pinPopover');
    var frame = document.getElementById('pageFrame');
    if (!pop || !frame || pop.hidden || !pin) return;

    var fw = frame.offsetWidth || 600;
    var fh = frame.offsetHeight || 800;
    var pw = pop.offsetWidth || 280;
    var ph = pop.offsetHeight || 96;
    var pad = 10;

    var x = clamp(Number(pin.x) || 10, 1, 95);
    var y = clamp(Number(pin.y) || 10, 1, 95);
    var w = clamp(Number(pin.w) || 20, 3, 99 - x);
    var h = clamp(Number(pin.h) || 8, 2.5, 99 - y);

    var anchorX = (x / 100) * fw;
    var boxBottom = ((y + h) / 100) * fh;
    var boxTop = (y / 100) * fh;

    // Prefer centering near pin horizontally, clamped inside pageFrame bounds
    var leftPx = anchorX - 24;
    if (anchorX > fw * 0.6) {
      leftPx = anchorX + (w / 100) * fw - pw;
    }
    leftPx = clamp(leftPx, pad, Math.max(pad, fw - pw - pad));

    // Place below highlight rect unless near bottom (e.g. kr5 nav bar at y ~ 94%)
    var topPx = boxBottom + 10;
    if (topPx + ph > fh - pad || y > 64) {
      topPx = boxTop - ph - 14;
    }
    topPx = clamp(topPx, pad, Math.max(pad, fh - ph - pad));

    pop.style.left = Math.round(leftPx) + 'px';
    pop.style.top = Math.round(topPx) + 'px';
  }

  function closePinPopover() {
    activePinIndex = -1;
    var pop = document.getElementById('pinPopover');
    if (pop) pop.hidden = true;
  }

  function goToPage(paper, pageNum) {
    if (!paper) return;
    closePinPopover();
    activePage = Number(pageNum);
    var deckInfo = getDeckInfo(paper, activeDeck);
    var matches = getStopsOnPage(paper, deckInfo.docSlug, activePage);
    if (matches.length > 0) {
      activeStopId = matches[0].id;
    }
    renderStopList(paper);
    renderReader(paper);
  }

  function stepPage(delta) {
    var paper = getCurrentPaper();
    if (!paper) return;
    var deckInfo = getDeckInfo(paper, activeDeck);
    var idx = deckInfo.pages.indexOf(activePage);
    if (idx < 0) return;
    var nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < deckInfo.pages.length) {
      goToPage(paper, deckInfo.pages[nextIdx]);
    }
  }

  function toggleStopRead(stopId) {
    if (!stopId) return;
    if (state.readStops[stopId]) {
      delete state.readStops[stopId];
    } else {
      state.readStops[stopId] = true;
    }
    saveState();
    updateProgressUI();
    var paper = getCurrentPaper();
    if (paper && isStationView(state.view)) {
      renderStopList(paper);
      renderReader(paper);
    }
    drawBadge();
  }

  function jumpToStop(stationId, stopId) {
    var rec = stopId ? stopIndex[stopId] : null;
    var targetStation = (rec && rec.station.id) || (stationMap[stationId] ? stationId : 'warmup');
    var targetPaper = (rec && rec.paper) || (stationMap[targetStation] && stationMap[targetStation].papers[0]);
    var targetStop = (rec && rec.stop) || (targetPaper && targetPaper.stops && targetPaper.stops[0]);

    if (targetStop && !targetStop.core && state.filter === 'core') {
      state.filter = 'all';
    }
    if (targetPaper) {
      state.stationPapers[targetStation] = targetPaper.id;
    }
    state.station = targetStation;
    activateStop(targetStop, targetPaper);
    saveState();

    switchView(targetStation, { focusHeading: true });
  }

  function goToNextCoreStop() {
    var ss = getStopStats();
    if (ss.core >= ss.coreTotal || coreStopsOrder.length === 0) {
      switchView('judge', { focusHeading: true });
      return;
    }

    var curIdx = coreStopsOrder.findIndex(function (r) { return r.stop.id === activeStopId; });
    var chosen = null;

    // Look for next unread core stop after current index, wrapping around
    for (var offset = 1; offset <= coreStopsOrder.length; offset++) {
      var cand = coreStopsOrder[(curIdx + offset) % coreStopsOrder.length];
      if (!state.readStops[cand.stop.id]) {
        chosen = cand;
        break;
      }
    }

    if (!chosen) {
      chosen = coreStopsOrder[(curIdx + 1) % coreStopsOrder.length];
    }
    jumpToStop(chosen.station.id, chosen.stop.id);
  }

  function openTermsDialog() {
    var paper = getCurrentPaper();
    var dlg = document.getElementById('termsDialog');
    var titleEl = document.getElementById('termsDialogTitle');
    var subEl = document.getElementById('termsDialogSub');
    var listEl = document.getElementById('termsList');
    if (!dlg || !paper || !listEl) return;

    if (titleEl) titleEl.textContent = 'Key Terms · ' + (paper.shortTitle || paper.badge || '');
    if (subEl) subEl.textContent = 'Plain-English mathematical definitions linked to Thursday training sessions (Thu 1–6).';
    listEl.textContent = '';

    var terms = Array.isArray(paper.terms) ? paper.terms : [];
    if (terms.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'dialog-lead';
      empty.textContent = 'No glossary entries recorded for this document.';
      listEl.appendChild(empty);
    } else {
      terms.forEach(function (t) {
        var card = document.createElement('div');
        card.className = 'term-item';
        var head = document.createElement('div');
        head.className = 'term-item-head';
        var word = document.createElement('span');
        word.className = 'term-word';
        word.textContent = t.term || '';
        head.appendChild(word);

        if (t.thu) {
          var thuPill = document.createElement('span');
          thuPill.className = 'badge-mini badge-navy mono';
          thuPill.textContent = t.thu;
          head.appendChild(thuPill);
        }

        var plain = document.createElement('p');
        plain.className = 'term-plain';
        plain.textContent = t.plain || '';

        card.appendChild(head);
        card.appendChild(plain);
        listEl.appendChild(card);
      });
    }

    showModalSafe(dlg);
  }

  function openPromptDialog() {
    var paper = getCurrentPaper();
    var dlg = document.getElementById('promptDialog');
    var titleEl = document.getElementById('promptDialogTitle');
    var preEl = document.getElementById('promptPre');
    var copyBtn = document.getElementById('btnCopyPrompt');
    if (!dlg || !paper || !preEl) return;

    if (titleEl) titleEl.textContent = 'AI Study Prompt · ' + (paper.shortTitle || paper.badge || '');
    // Safe textContent escaping (never innerHTML)
    preEl.textContent = paper.aiPrompt || 'No study prompt template available for this document.';

    if (copyBtn) {
      if (copyResetTimer) {
        window.clearTimeout(copyResetTimer);
        copyResetTimer = null;
      }
      if (!copyBtn.dataset.orig) copyBtn.dataset.orig = copyBtn.textContent || 'Copy Prompt';
      copyBtn.textContent = copyBtn.dataset.orig;
    }

    showModalSafe(dlg);
  }

  function copyPromptText() {
    var preEl = document.getElementById('promptPre');
    var btn = document.getElementById('btnCopyPrompt');
    if (!preEl || !btn) return;
    var text = preEl.textContent || '';
    if (!btn.dataset.orig) btn.dataset.orig = btn.textContent || 'Copy Prompt';

    function flashLabel(msg) {
      btn.textContent = msg;
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(function () {
        btn.textContent = btn.dataset.orig;
        copyResetTimer = null;
      }, 2200);
    }

    function fallbackExecCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = Boolean(document.execCommand('copy'));
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
      flashLabel(ok ? 'Copied ✓' : 'Select text to copy');
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        flashLabel('Copied ✓');
      }, function () {
        fallbackExecCopy();
      });
    } else {
      fallbackExecCopy();
    }
  }

  function openConfirmDialog(title, message, confirmLabel, onConfirm) {
    var dlg = document.getElementById('confirmDialog');
    var titleEl = document.getElementById('confirmDialogTitle');
    var msgEl = document.getElementById('confirmDialogMessage');
    var okBtn = document.getElementById('btnConfirmOk');
    if (!dlg) return;

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (okBtn) okBtn.textContent = confirmLabel || 'Confirm';
    pendingConfirmAction = typeof onConfirm === 'function' ? onConfirm : null;
    showModalSafe(dlg);
  }

  // =========================================================================
  // Judge Quiz (1-Case-at-a-Time Visual Card Deck)
  // =========================================================================
  function renderQuiz() {
    var quiz = DATA.QUIZ || [];
    if (quiz.length === 0) return;
    state.quizIdx = clamp(state.quizIdx, 0, quiz.length - 1);
    var q = quiz[state.quizIdx];
    var qs = getQuizStats();

    var fillEl = document.getElementById('quizProgressFill');
    if (fillEl) fillEl.style.width = ((qs.answered / qs.total) * 100).toFixed(1) + '%';

    // 1..10 pill dots
    var dotsEl = document.getElementById('quizDots');
    if (dotsEl) {
      dotsEl.textContent = '';
      quiz.forEach(function (item, idx) {
        var pick = state.quizAnswers[item.id];
        var answered = typeof pick === 'number';
        var isRight = answered && pick === item.ans;

        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-dot' +
          (idx === state.quizIdx ? ' is-current' : '') +
          (answered ? (isRight ? ' is-correct' : ' is-wrong') : '');
        b.textContent = String(item.num || (idx + 1));
        b.setAttribute('aria-label', 'Case ' + (idx + 1) + (answered ? (isRight ? ', correct' : ', review note') : ', unanswered'));
        if (idx === state.quizIdx) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', function () {
          if (state.quizIdx === idx) return;
          navigateQuizCard(idx);
        });
        dotsEl.appendChild(b);
      });
    }

    var caseTag = document.getElementById('quizCaseTag');
    var srcTag = document.getElementById('quizSourceTag');
    var imgEl = document.getElementById('quizCaseImg');
    var imgFb = document.getElementById('quizImgFallback');
    var stemEl = document.getElementById('quizStem');
    var optsEl = document.getElementById('quizOptions');
    var fbBox = document.getElementById('quizFeedback');
    var fbTag = document.getElementById('quizFeedbackTag');
    var fbBody = document.getElementById('quizFeedbackBody');
    var prevBtn = document.getElementById('btnQuizPrev');
    var nextBtn = document.getElementById('btnQuizNext');
    var badgeBtn = document.getElementById('btnQuizToBadge');
    var hintEl = document.getElementById('quizFootHint');

    if (caseTag) caseTag.textContent = 'Case ' + (q.num || (state.quizIdx + 1)) + ' of ' + quiz.length;
    if (srcTag) srcTag.textContent = q.src || '';

    var imgPath = q.img || ('pages/quiz/q' + (q.num || (state.quizIdx + 1)) + '.webp');
    if (imgEl) {
      if (imgFb) imgFb.hidden = true;
      imgEl.hidden = false;
      imgEl.alt = 'Visual evidence illustration for Case ' + (q.num || (state.quizIdx + 1));
      if (imgEl.getAttribute('data-src') !== imgPath) {
        imgEl.setAttribute('data-src', imgPath);
        imgEl.src = imgPath;
      }
    }

    if (stemEl) stemEl.textContent = q.q || '';

    var picked = state.quizAnswers[q.id];
    var isAnswered = typeof picked === 'number';
    var isCorrect = isAnswered && picked === q.ans;

    if (optsEl) {
      optsEl.textContent = '';
      (q.opts || []).forEach(function (optText, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt';
        btn.disabled = isAnswered;

        var stateLabel = '';
        if (isAnswered) {
          if (idx === picked && isCorrect) {
            btn.classList.add('is-picked-ok');
            stateLabel = 'Correct';
          } else if (idx === picked && !isCorrect) {
            btn.classList.add('is-picked-bad');
            stateLabel = 'Selected';
          } else if (idx === q.ans) {
            btn.classList.add('is-reveal-ok');
            stateLabel = 'Best Answer';
          }
        }

        var letter = document.createElement('span');
        letter.className = 'quiz-opt-letter';
        letter.textContent = LETTERS[idx] || String(idx + 1);

        var body = document.createElement('span');
        body.className = 'quiz-opt-body';
        // Avoid double-prefixing if option string already begins with "A. "
        var cleaned = String(optText || '').replace(/^[A-C][.)]\s+/, '');
        body.textContent = cleaned;

        btn.appendChild(letter);
        btn.appendChild(body);

        if (stateLabel) {
          var badge = document.createElement('span');
          badge.className = 'quiz-opt-state';
          badge.textContent = stateLabel;
          btn.appendChild(badge);
        }

        btn.addEventListener('click', function () {
          answerQuizCase(q.id, idx);
        });
        optsEl.appendChild(btn);
      });
    }

    if (fbBox && fbTag && fbBody) {
      if (isAnswered) {
        fbBox.hidden = false;
        fbBox.classList.toggle('is-wrong', !isCorrect);
        fbTag.textContent = isCorrect ? 'CORRECT —' : 'JUDGE NOTE —';
        fbBody.textContent = isCorrect ? (q.ok || '') : (q.bad || '');
      } else {
        fbBox.hidden = true;
      }
    }

    if (prevBtn) prevBtn.disabled = state.quizIdx <= 0;
    var isLast = state.quizIdx >= quiz.length - 1;
    if (nextBtn) {
      nextBtn.hidden = isLast && qs.answered === quiz.length;
      nextBtn.disabled = isLast;
    }
    if (badgeBtn) {
      badgeBtn.hidden = !(qs.answered === quiz.length || (isLast && isAnswered));
    }
    if (hintEl) {
      hintEl.textContent = isAnswered
        ? (qs.answered + ' / ' + qs.total + ' completed · Score ' + qs.correct + '/' + qs.total)
        : 'Select A, B, or C';
    }

    updateProgressUI();
  }

  function answerQuizCase(qId, optIdx) {
    if (typeof state.quizAnswers[qId] === 'number') return;
    state.quizAnswers[qId] = optIdx;
    saveState();
    renderQuiz();
    drawBadge();
  }

  function navigateQuizCard(nextIdx) {
    var quiz = DATA.QUIZ || [];
    var clamped = clamp(nextIdx, 0, Math.max(0, quiz.length - 1));
    var card = document.getElementById('quizCard');
    runTransition(function () {
      state.quizIdx = clamped;
      saveState();
      renderQuiz();
    }, {
      named: card ? [{ el: card, name: 'quiz-card' }] : [],
      focusTarget: 'quizStem'
    });
  }

  // =========================================================================
  // Encrypted Roster & 2.5x High-DPI Badge Canvas
  // =========================================================================
  function tryUnlockWithPasscode(passcode, fromSession) {
    var statusEl = document.getElementById('passcodeStatus');
    var trimmed = String(passcode || '').trim();
    if (!trimmed) {
      if (!fromSession && statusEl) {
        statusEl.textContent = 'Enter the team passcode above to reveal full names.';
        statusEl.className = 'status-line is-err';
      }
      return false;
    }

    var res = { ok: false };
    try {
      res = DATA.unlockRoster(trimmed);
    } catch (_) {
      res = { ok: false };
    }

    if (res && res.ok && Array.isArray(res.roster)) {
      unlockedRosterMap = {};
      res.roster.forEach(function (entry) {
        unlockedRosterMap[entry.id] = entry;
      });
      try {
        window.sessionStorage.setItem(PASSCODE_KEY, trimmed);
      } catch (_) {}

      var inputEl = document.getElementById('passcodeInput');
      if (inputEl && !fromSession) inputEl.value = '';
      if (statusEl) {
        statusEl.textContent = 'Full names unlocked for this session (' + res.roster.length + ' roster entries).';
        statusEl.className = 'status-line is-ok';
      }
      populateStudentSelect();
      drawBadge();
      return true;
    }

    if (fromSession) {
      try {
        window.sessionStorage.removeItem(PASSCODE_KEY);
      } catch (_) {}
    } else if (statusEl) {
      statusEl.textContent = 'Passcode not recognised. Check the CUHK E-book password or continue with class numbers below.';
      statusEl.className = 'status-line is-err';
    }
    return false;
  }

  function populateStudentSelect() {
    var sel = document.getElementById('studentSelect');
    if (!sel) return;
    var pub = Array.isArray(DATA.ROSTER_PUBLIC) ? DATA.ROSTER_PUBLIC : [];
    sel.textContent = '';

    var blank = document.createElement('option');
    blank.value = '';
    blank.textContent = '— Select your name / class no. —';
    sel.appendChild(blank);

    var squads = {};
    var squadOrder = [];
    pub.forEach(function (entry) {
      var sq = entry.squad || 'Team';
      if (!squads[sq]) {
        squads[sq] = [];
        squadOrder.push(sq);
      }
      squads[sq].push(entry);
    });

    squadOrder.forEach(function (sq) {
      var grp = document.createElement('optgroup');
      grp.label = 'Squad ' + sq;
      squads[sq].forEach(function (entry) {
        var opt = document.createElement('option');
        opt.value = entry.id;
        var dec = unlockedRosterMap && unlockedRosterMap[entry.id];
        if (dec && dec.name) {
          opt.textContent = entry.id + ' — ' + dec.name + (entry.grade ? ' (' + entry.grade + ')' : '');
        } else {
          opt.textContent = sq + ' • ' + entry.id + ' — Unlock name above';
        }
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    });

    sel.value = state.studentId || '';
    syncCustomMemberVisibility();
  }

  function syncCustomMemberVisibility() {
    var wrap = document.getElementById('customMemberWrap');
    var input = document.getElementById('customMemberInput');
    var isS14 = state.studentId === 'S1-4';
    if (wrap) wrap.hidden = !isS14;
    if (input && input.value !== state.customMember) input.value = state.customMember;

    var dlBtn = document.getElementById('btnDownloadBadge');
    if (dlBtn) dlBtn.disabled = !getSelectedStudent();
  }

  function getSelectedStudent() {
    if (!state.studentId) return null;
    var pub = (DATA.ROSTER_PUBLIC || []).find(function (r) { return r.id === state.studentId; });
    if (!pub) return null;

    var dec = unlockedRosterMap && unlockedRosterMap[pub.id];
    var custom = (pub.id === 'S1-4') ? String(state.customMember || '').trim() : '';

    var displayLine = '';
    var fileTag = pub.id.replace(/[^A-Za-z0-9]+/g, '_');

    if (custom) {
      displayLine = custom;
      var safeCustom = custom.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28);
      if (safeCustom) fileTag = safeCustom;
    } else if (dec && dec.name) {
      displayLine = pub.id + ' · ' + dec.name;
    } else {
      displayLine = pub.squad + ' · ' + pub.id;
    }

    return {
      id: pub.id,
      squad: pub.squad,
      grade: pub.grade || 'Form TBD',
      displayLine: displayLine,
      fileTag: fileTag,
      isUnlocked: Boolean(dec && dec.name)
    };
  }

  function renderSeats() {
    var grid = document.getElementById('seatGrid');
    if (!grid) return;
    grid.textContent = '';

    var seats = Array.isArray(DATA.SEATS) ? DATA.SEATS : [];
    var hasMatch = seats.some(function (s) { return s.id === state.seat; });
    if (!hasMatch && seats.length > 0) state.seat = seats[0].id;

    seats.forEach(function (seat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isSelected = seat.id === state.seat;
      btn.className = 'seat-pill' + (seat.full ? ' is-full' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');

      var t = document.createElement('span');
      t.className = 'seat-title';
      t.textContent = seat.title || seat.id;

      var d = document.createElement('span');
      d.className = 'seat-desc';
      d.textContent = seat.desc || '';

      btn.appendChild(t);
      btn.appendChild(d);

      btn.addEventListener('click', function () {
        state.seat = seat.id;
        saveState();
        renderSeats();
        drawBadge();
      });

      grid.appendChild(btn);
    });
  }

  function drawBadge() {
    var canvas = document.getElementById('badgeCanvas');
    if (!canvas || !canvas.getContext) return;

    var stu = getSelectedStudent();
    var folderName = stu ? ('Team_' + stu.squad + '_Folder') : 'Team_J1 / J2 / S1_Folder';
    var folderLbl = document.getElementById('targetFolderLbl');
    if (folderLbl) folderLbl.textContent = folderName;

    var dlBtn = document.getElementById('btnDownloadBadge');
    if (dlBtn) dlBtn.disabled = !stu;

    var ss = getStopStats();
    var qs = getQuizStats();
    var rank = getQuizRank(qs.correct, qs.answered);
    var seatObj = (DATA.SEATS || []).find(function (s) { return s.id === state.seat; }) ||
      { id: 'Undecided', title: 'Undecided / Open to any' };
    var today = getLocalDate();
    var code = stu ? DATA.makeCode(stu.id, ss.core, ss.total, qs.correct, qs.answered) : 'SELECT NAME';

    var W = 820;
    var H = 430;
    var scale = 2.5;
    canvas.width = W * scale;
    canvas.height = H * scale;

    var ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // Pure white backing
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Deep Navy architectural header
    var grad = ctx.createLinearGradient(0, 0, W, 140);
    grad.addColorStop(0, '#102442');
    grad.addColorStop(1, '#1B365D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 132);

    // Subtle geometric grid texture inside header
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (var gx = 32; gx < W; gx += 36) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 132); ctx.stroke();
    }
    for (var gy = 32; gy < 132; gy += 36) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Crimson rule bar
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(0, 132, W, 6);

    // Outer frame
    ctx.strokeStyle = '#1B365D';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    // Subtle geometric W emblem
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(34, 28, 34, 34);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(34, 28, 34, 34);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(40, 52);
    ctx.lineTo(45, 37);
    ctx.lineTo(51, 48);
    ctx.lineTo(57, 37);
    ctx.lineTo(62, 52);
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(40, 55, 22, 2.5);

    var sans = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    var mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FECACA';
    ctx.font = '700 11.5px ' + sans;
    ctx.fillText('WAH YAN COLLEGE, HONG KONG  •  MATH MODELLING TEAM (MMCSS 2026/27)', 80, 42, 570);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 25px ' + sans;
    ctx.fillText('HOLIDAY READING COMPLETION BADGE', 80, 74, 570);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 12.5px ' + sans;
    ctx.fillText('Winning-Papers Studio (6 IMMC Papers + CUHK Excerpts) & 10-Case Judge Quiz', 34, 107, 616);

    // Squad box (top right)
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(W - 146, 34, 112, 64);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W - 146, 34, 112, 64);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 10.5px ' + sans;
    ctx.fillText('SQUAD', W - 90, 55, 98);
    ctx.font = '800 26px ' + sans;
    ctx.fillText(stu ? stu.squad : '—', W - 90, 86, 98);

    // Student identity block
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '700 11px ' + sans;
    ctx.fillText('TEAM MEMBER', 34, 173, 300);

    ctx.fillStyle = stu ? '#102442' : '#94A3B8';
    ctx.font = '800 26px ' + sans;
    ctx.fillText(stu ? stu.displayLine : 'Select your name or class no. in Step 1', 34, 206, 752);

    ctx.fillStyle = '#475569';
    ctx.font = '600 13px ' + sans;
    var gradeTxt = stu ? stu.grade : 'Form TBD';
    ctx.fillText('Form: ' + gradeTxt + '   •   Preferred Candidate Role: ' + seatObj.title, 34, 230, 752);

    // 3 KPI tiles
    var statusVal = qs.answered === qs.total ? (qs.correct >= 8 ? 'READY' : 'COMPLETE') : 'IN PROGRESS';
    var statusGood = qs.answered === qs.total && qs.correct >= 8;

    var kpis = [
      {
        label: 'JUDGE QUIZ SCORE',
        val: qs.correct + ' / ' + qs.total,
        sub: qs.answered + ' of ' + qs.total + ' cases answered',
        accent: '#1B365D',
        bg: '#EFF6FF',
        border: '#BFDBFE'
      },
      {
        label: 'READING STOPS',
        val: ss.core + ' / ' + ss.coreTotal + ' Core',
        sub: '+ ' + ss.opt + ' / ' + ss.optTotal + ' optional checked',
        accent: '#334155',
        bg: '#F8FAFC',
        border: '#CBD5E1'
      },
      {
        label: 'QUIZ STATUS',
        val: statusVal,
        sub: rank,
        accent: statusGood ? '#1B365D' : '#B91C1C',
        bg: statusGood ? '#EFF6FF' : '#FEF2F2',
        border: statusGood ? '#BFDBFE' : '#FECACA'
      }
    ];

    var bx = [34, 290, 546];
    var bw = 240;
    var by = 256;
    var bh = 104;
    var innerW = bw - 30;

    kpis.forEach(function (k, i) {
      ctx.fillStyle = k.bg;
      ctx.fillRect(bx[i], by, bw, bh);
      ctx.strokeStyle = k.border;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx[i], by, bw, bh);
      ctx.fillStyle = k.accent;
      ctx.fillRect(bx[i], by, bw, 4);

      ctx.fillStyle = '#64748B';
      ctx.font = '700 10.5px ' + sans;
      ctx.fillText(k.label, bx[i] + 15, by + 26, innerW);

      ctx.fillStyle = k.accent;
      var valPx = k.val.length > 9 ? 23 : 29;
      ctx.font = '800 ' + valPx + 'px ' + sans;
      ctx.fillText(k.val, bx[i] + 15, by + 64, innerW);

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px ' + sans;
      ctx.fillText(k.sub, bx[i] + 15, by + 88, innerW);
    });

    // Footer bar with local date & unsigned verification code
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(4, H - 46, W - 8, 42);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, H - 46);
    ctx.lineTo(W - 4, H - 46);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 11.5px ' + sans;
    ctx.textAlign = 'left';
    ctx.fillText('Exported: ' + today + ' (local)   •   Upload to: ' + folderName + ' (before Thu, 7 Jan 2027)', 34, H - 20, 558);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1B365D';
    ctx.font = '700 12px ' + mono;
    ctx.fillText('VERIFY: ' + code, W - 34, H - 20, 180);
  }

  function downloadBadgePng() {
    var stu = getSelectedStudent();
    if (!stu) return;
    drawBadge();
    var canvas = document.getElementById('badgeCanvas');
    var msgEl = document.getElementById('badgeMsg');
    if (!canvas) return;
    var fname = stu.squad + '_' + stu.fileTag + '_Holiday_Badge.png';
    try {
      var link = document.createElement('a');
      link.download = fname;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (msgEl) {
        msgEl.textContent = 'Downloaded ' + fname + '. Move one folder up out of 00_Student_Resources and upload into Team_' + stu.squad + '_Folder.';
      }
    } catch (_) {
      if (msgEl) {
        msgEl.textContent = 'Export could not trigger automatically in this browser. Right-click the badge image to save it as PNG.';
      }
    }
  }

  // =========================================================================
  // Primary View Router
  // =========================================================================
  function getHeadingIdForView(viewId) {
    if (viewId === 'overview') return 'overviewHeading';
    if (isStationView(viewId)) return 'studioHeading';
    if (viewId === 'judge') return 'judgeHeading';
    if (viewId === 'badge') return 'badgeHeading';
    return 'overviewHeading';
  }

  function switchView(viewId, opts) {
    var options = opts || {};
    var target = ALL_VIEWS.indexOf(viewId) >= 0 ? viewId : 'overview';
    var prevView = state.view;
    var immediate = Boolean(options.immediate);
    var focusHeading = Boolean(options.focusHeading);
    var mainEl = document.getElementById('mainContent');

    var updateDom = function () {
      state.view = target;
      if (isStationView(target)) {
        state.station = target;
        // If changing station directly (not via jumpToStop), load that station's paper & stop
        if (prevView !== target) {
          var st = getCurrentStation();
          var p = getCurrentPaper(st);
          var hasActive = p && (p.stops || []).some(function (s) { return s.id === activeStopId; });
          if (p && !hasActive) {
            activateStop(pickDefaultStopForPaper(p), p);
          }
        }
      }

      // Update top tablist aria-selected + roving tabindex
      document.querySelectorAll('#navTablist .nav-pill').forEach(function (btn) {
        var isSel = btn.getAttribute('data-view') === target;
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        btn.tabIndex = isSel ? 0 : -1;
        if (isSel && typeof btn.scrollIntoView === 'function' && !immediate) {
          try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
        }
      });

      var ovEl = document.getElementById('view-overview');
      var stEl = document.getElementById('view-studio');
      var jgEl = document.getElementById('view-judge');
      var bgEl = document.getElementById('view-badge');

      if (ovEl) ovEl.hidden = target !== 'overview';
      if (stEl) {
        stEl.hidden = !isStationView(target);
        if (isStationView(target)) {
          stEl.setAttribute('aria-labelledby', 'tab-' + target);
        }
      }
      if (jgEl) jgEl.hidden = target !== 'judge';
      if (bgEl) bgEl.hidden = target !== 'badge';

      if (isStationView(target)) {
        renderStudio();
      } else if (target === 'judge') {
        renderQuiz();
      } else if (target === 'badge') {
        drawBadge();
      }

      updateProgressUI();
      saveState();

      if (!immediate && window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }

      syncStageForView(target, immediate);
    };

    runTransition(updateDom, {
      immediate: immediate || (prevView === target && !options.forceTransition),
      named: mainEl ? [{ el: mainEl, name: 'view-stage' }] : [],
      focusTarget: focusHeading ? getHeadingIdForView(target) : null
    });
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindEvents() {
    // Brand home button
    var brandBtn = document.getElementById('btnBrandHome');
    if (brandBtn) {
      brandBtn.addEventListener('click', function () {
        switchView('overview', { focusHeading: true });
      });
    }

    // Top bar tablist click + ArrowLeft/ArrowRight/Home/End roving keyboard nav
    var navList = document.getElementById('navTablist');
    if (navList) {
      var navBtns = Array.prototype.slice.call(navList.querySelectorAll('.nav-pill'));
      navBtns.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          switchView(btn.getAttribute('data-view'), { focusHeading: true });
        });
        btn.addEventListener('keydown', function (e) {
          var nextIdx = -1;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % navBtns.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + navBtns.length) % navBtns.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = navBtns.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            var nb = navBtns[nextIdx];
            nb.focus();
            switchView(nb.getAttribute('data-view'), { focusHeading: false });
          }
        });
      });
    }

    // Pause / Play 3D button (WCAG 2.2.2 — toggle label only)
    var pauseBtn = document.getElementById('btnPause3D');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        is3DPaused = !is3DPaused;
        if (activeStageCtrl && typeof activeStageCtrl.setPaused === 'function') {
          try { activeStageCtrl.setPaused(is3DPaused); } catch (_) {}
        }
        updatePauseButtonUI();
      });
    }

    // Hero CTAs
    var heroStart = document.getElementById('btnHeroStart');
    if (heroStart) {
      heroStart.addEventListener('click', function () {
        var firstUnread = coreStopsOrder.find(function (r) { return !state.readStops[r.stop.id]; }) || coreStopsOrder[0];
        if (firstUnread) {
          jumpToStop(firstUnread.station.id, firstUnread.stop.id);
        } else {
          switchView('warmup', { focusHeading: true });
        }
      });
    }

    var heroQuiz = document.getElementById('btnHeroQuiz');
    if (heroQuiz) {
      heroQuiz.addEventListener('click', function () {
        switchView('judge', { focusHeading: true });
      });
    }

    // Overview 5-Step cycle strip
    document.querySelectorAll('#cycleStrip .cycle-step').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setCycleStep(Number(btn.getAttribute('data-step')));
      });
    });

    var cycleJump = document.getElementById('btnCycleJump');
    if (cycleJump) {
      cycleJump.addEventListener('click', function () {
        var s = CYCLE_STEPS[activeCycleIdx];
        if (s) jumpToStop(s.station, s.stopId);
      });
    }

    // Overview Widget 1: Page limit TOC toggle
    var tocNo = document.getElementById('btnTocNo');
    var tocYes = document.getElementById('btnTocYes');
    if (tocNo) tocNo.addEventListener('click', function () { setTocMode(false); });
    if (tocYes) tocYes.addEventListener('click', function () { setTocMode(true); });

    // Overview Widget 2: Slide density toggle + miniature thumbnail buttons
    document.querySelectorAll('[data-density]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setDensityMode(btn.getAttribute('data-density'));
      });
    });

    // Overview Widget 4 & Pair 3 sensitivity sliders
    var ovSens = document.getElementById('overviewSensSlider');
    if (ovSens) {
      ovSens.addEventListener('input', function () { applySensitivity(ovSens.value, false); });
      ovSens.addEventListener('change', function () { applySensitivity(ovSens.value, true); });
    }
    var sensReset = document.getElementById('btnSensReset');
    if (sensReset) {
      sensReset.addEventListener('click', function () { applySensitivity(0, true); });
    }
    var miniSens = document.getElementById('miniSensSlider');
    if (miniSens) {
      miniSens.addEventListener('input', function () { applySensitivity(miniSens.value, false); });
      miniSens.addEventListener('change', function () { applySensitivity(miniSens.value, true); });
    }

    // Pair 1 radar preset pills
    document.querySelectorAll('#radarControls [data-radar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-radar')) || 0;
        state.radarPreset = idx;
        saveState();
        document.querySelectorAll('#radarControls [data-radar]').forEach(function (b) {
          b.classList.toggle('is-active', Number(b.getAttribute('data-radar')) === idx);
        });
        if (activeStageCtrl && typeof activeStageCtrl.setRadarPreset === 'function') {
          try { activeStageCtrl.setRadarPreset(idx); } catch (_) {}
        }
      });
    });

    // Overview inline jump links
    document.querySelectorAll('[data-jump-station]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        jumpToStop(btn.getAttribute('data-jump-station'), btn.getAttribute('data-jump-stop'));
      });
    });

    // Studio filter buttons
    var btnCore = document.getElementById('btnFilterCore');
    var btnAll = document.getElementById('btnFilterAll');
    if (btnCore) {
      btnCore.addEventListener('click', function () {
        state.filter = 'core';
        saveState();
        renderStudio();
      });
    }
    if (btnAll) {
      btnAll.addEventListener('click', function () {
        state.filter = 'all';
        saveState();
        renderStudio();
      });
    }

    // Studio paper tabs keyboard arrow support
    var paperTabs = document.getElementById('paperTabs');
    if (paperTabs) {
      paperTabs.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        var tabs = Array.prototype.slice.call(paperTabs.querySelectorAll('.paper-tab'));
        var idx = tabs.indexOf(document.activeElement);
        if (idx < 0 || tabs.length < 2) return;
        e.preventDefault();
        var next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    }

    // Studio utility drawers
    var btnTerms = document.getElementById('btnOpenTerms');
    var btnPrompt = document.getElementById('btnOpenPrompt');
    var btnResetStops = document.getElementById('btnResetStops');
    if (btnTerms) btnTerms.addEventListener('click', openTermsDialog);
    if (btnPrompt) btnPrompt.addEventListener('click', openPromptDialog);
    if (btnResetStops) {
      btnResetStops.addEventListener('click', function () {
        openConfirmDialog(
          'Reset Reading Progress',
          'Clear all checked reading stops across every station. Your Judge Quiz answers and badge role preference will remain saved.',
          'Reset Stops',
          function () {
            state.readStops = {};
            saveState();
            updateProgressUI();
            if (isStationView(state.view)) renderStudio();
            drawBadge();
          }
        );
      });
    }

    // Reader toolbar: Body / Slides deck switch
    var btnDeckBody = document.getElementById('btnDeckBody');
    var btnDeckSlides = document.getElementById('btnDeckSlides');
    if (btnDeckBody) {
      btnDeckBody.addEventListener('click', function () {
        var paper = getCurrentPaper();
        if (!paper || activeDeck === 'body') return;
        activeDeck = 'body';
        closePinPopover();
        var info = getDeckInfo(paper, 'body');
        var firstBodyStop = (paper.stops || []).find(function (s) { return getStopDocSlug(paper, s) === info.docSlug; });
        if (firstBodyStop) {
          activeStopId = firstBodyStop.id;
          activePage = Number(firstBodyStop.page) || (info.pages[0] || 1);
        } else {
          activePage = info.pages[0] || 1;
        }
        renderStopList(paper);
        renderReader(paper);
      });
    }
    if (btnDeckSlides) {
      btnDeckSlides.addEventListener('click', function () {
        var paper = getCurrentPaper();
        if (!paper || !paper.slideSlug || activeDeck === 'slides') return;
        activeDeck = 'slides';
        closePinPopover();
        var info = getDeckInfo(paper, 'slides');
        var firstSlideStop = (paper.stops || []).find(function (s) { return getStopDocSlug(paper, s) === info.docSlug; });
        if (firstSlideStop) {
          activeStopId = firstSlideStop.id;
          activePage = Number(firstSlideStop.page) || (info.pages[0] || 1);
        } else {
          activePage = info.pages[0] || 1;
        }
        renderStopList(paper);
        renderReader(paper);
      });
    }

    // Prev / Next page
    var prevPg = document.getElementById('btnPrevPage');
    var nextPg = document.getElementById('btnNextPage');
    if (prevPg) prevPg.addEventListener('click', function () { stepPage(-1); });
    if (nextPg) nextPg.addEventListener('click', function () { stepPage(1); });

    // Zoom toggles
    document.querySelectorAll('.reader-toolbar [data-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.zoom = btn.getAttribute('data-zoom') || 'fit';
        saveState();
        var frame = document.getElementById('pageFrame');
        if (frame) frame.setAttribute('data-zoom', state.zoom);
        document.querySelectorAll('.reader-toolbar [data-zoom]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-zoom') === state.zoom);
        });
        repositionCurrentPopover();
      });
    });

    // Pins toggle
    var pinsBtn = document.getElementById('btnTogglePins');
    if (pinsBtn) {
      pinsBtn.addEventListener('click', function () {
        state.pinsOn = !state.pinsOn;
        saveState();
        renderReader(getCurrentPaper());
      });
    }

    // Mark Read / Return to Stop & Next Core Stop
    var markBtn = document.getElementById('btnMarkRead');
    if (markBtn) {
      markBtn.addEventListener('click', function () {
        var mode = markBtn.getAttribute('data-mode');
        if (mode === 'return') {
          var p = getCurrentPaper();
          var target = (p && (p.stops || []).find(function (s) { return s.id === activeStopId; })) || pickDefaultStopForPaper(p);
          if (target) {
            activateStop(target, p);
            renderStopList(p);
            renderReader(p);
          }
          return;
        }
        var sid = markBtn.getAttribute('data-stop-id');
        if (sid) toggleStopRead(sid);
      });
    }

    var nextCoreBtn = document.getElementById('btnNextCore');
    if (nextCoreBtn) nextCoreBtn.addEventListener('click', goToNextCoreStop);

    // Page image load / error + click blank canvas to dismiss popover
    var pageImg = document.getElementById('pageImg');
    if (pageImg) {
      pageImg.addEventListener('load', function () {
        var fb = document.getElementById('pageFallback');
        if (fb) fb.hidden = true;
        pageImg.hidden = false;
        repositionCurrentPopover();
      });
      pageImg.addEventListener('error', function () {
        var fb = document.getElementById('pageFallback');
        pageImg.hidden = true;
        if (fb) fb.hidden = false;
      });
    }

    var pageFrame = document.getElementById('pageFrame');
    if (pageFrame) {
      pageFrame.addEventListener('click', function (e) {
        if (e.target === pageImg || e.target === pageFrame) {
          if (activePinIndex >= 0) {
            closePinPopover();
            var p = getCurrentPaper();
            if (p) {
              var deckInfo = getDeckInfo(p, activeDeck);
              var here = getStopsOnPage(p, deckInfo.docSlug, activePage);
              var activeStop = here.find(function (s) { return s.id === activeStopId; }) || here[0] || null;
              renderPins(activeStop);
            }
          }
        }
      });
    }

    var closePopBtn = document.getElementById('btnClosePopover');
    if (closePopBtn) {
      closePopBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closePinPopover();
        var p = getCurrentPaper();
        if (p) {
          var deckInfo = getDeckInfo(p, activeDeck);
          var here = getStopsOnPage(p, deckInfo.docSlug, activePage);
          var activeStop = here.find(function (s) { return s.id === activeStopId; }) || here[0] || null;
          renderPins(activeStop);
        }
      });
    }

    window.addEventListener('resize', repositionCurrentPopover);

    // Quiz image fallback & buttons
    var qImg = document.getElementById('quizCaseImg');
    if (qImg) {
      qImg.addEventListener('load', function () {
        var fb = document.getElementById('quizImgFallback');
        if (fb) fb.hidden = true;
        qImg.hidden = false;
      });
      qImg.addEventListener('error', function () {
        var fb = document.getElementById('quizImgFallback');
        qImg.hidden = true;
        if (fb) fb.hidden = false;
      });
    }

    var qPrev = document.getElementById('btnQuizPrev');
    var qNext = document.getElementById('btnQuizNext');
    var qToBadge = document.getElementById('btnQuizToBadge');
    var qRetry = document.getElementById('btnRetryQuiz');
    if (qPrev) qPrev.addEventListener('click', function () { navigateQuizCard(state.quizIdx - 1); });
    if (qNext) qNext.addEventListener('click', function () { navigateQuizCard(state.quizIdx + 1); });
    if (qToBadge) qToBadge.addEventListener('click', function () { switchView('badge', { focusHeading: true }); });
    if (qRetry) {
      qRetry.addEventListener('click', function () {
        openConfirmDialog(
          'Retry Judge Quiz',
          'Clear all recorded answers for the 10 quiz cases and restart from Case 1. Your checked reading stops will remain saved.',
          'Retry Quiz',
          function () {
            state.quizAnswers = {};
            state.quizIdx = 0;
            saveState();
            renderQuiz();
            drawBadge();
          }
        );
      });
    }

    // Badge controls
    var passForm = document.getElementById('passcodeForm');
    if (passForm) {
      passForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = document.getElementById('passcodeInput');
        tryUnlockWithPasscode(inp ? inp.value : '', false);
      });
    }

    var eyeBtn = document.getElementById('btnTogglePassVis');
    if (eyeBtn) {
      eyeBtn.addEventListener('click', function () {
        var inp = document.getElementById('passcodeInput');
        if (!inp) return;
        var showing = inp.type === 'text';
        inp.type = showing ? 'password' : 'text';
        eyeBtn.textContent = showing ? 'Show' : 'Hide';
        eyeBtn.setAttribute('aria-label', showing ? 'Show passcode' : 'Hide passcode');
      });
    }

    var stuSel = document.getElementById('studentSelect');
    if (stuSel) {
      stuSel.addEventListener('change', function () {
        state.studentId = stuSel.value || '';
        saveState();
        syncCustomMemberVisibility();
        drawBadge();
        var msgEl = document.getElementById('badgeMsg');
        if (msgEl) {
          msgEl.textContent = state.studentId
            ? 'Badge preview updated. Click Download Badge PNG to save at 2.5× resolution.'
            : 'Select your name or class number in Step 1 to enable download.';
        }
      });
    }

    var customInp = document.getElementById('customMemberInput');
    if (customInp) {
      customInp.addEventListener('input', function () {
        state.customMember = customInp.value;
        saveState();
        drawBadge();
      });
    }

    var dlBtn = document.getElementById('btnDownloadBadge');
    if (dlBtn) dlBtn.addEventListener('click', downloadBadgePng);

    // Native <dialog> wiring with returnValue reading & reset
    var ruleDlg = document.getElementById('ruleDialog');
    bindDialogDismiss(ruleDlg, function (rv) {
      if (rv === 'jump' && activeRuleObj) {
        var r = activeRuleObj;
        activeRuleObj = null;
        jumpToStop(r.station, r.stopId);
      } else {
        activeRuleObj = null;
      }
    });
    var btnCloseRule = document.getElementById('btnCloseRuleDialog');
    var btnCancelRule = document.getElementById('btnRuleCancel');
    var btnJumpRule = document.getElementById('btnRuleJump');
    if (btnCloseRule) btnCloseRule.addEventListener('click', function () { ruleDlg.close('cancel'); });
    if (btnCancelRule) btnCancelRule.addEventListener('click', function () { ruleDlg.close('cancel'); });
    if (btnJumpRule) btnJumpRule.addEventListener('click', function () { ruleDlg.close('jump'); });

    var termsDlg = document.getElementById('termsDialog');
    bindDialogDismiss(termsDlg);
    var btnCloseTerms = document.getElementById('btnCloseTermsDialog');
    var btnDoneTerms = document.getElementById('btnTermsDone');
    if (btnCloseTerms) btnCloseTerms.addEventListener('click', function () { termsDlg.close('close'); });
    if (btnDoneTerms) btnDoneTerms.addEventListener('click', function () { termsDlg.close('close'); });

    var promptDlg = document.getElementById('promptDialog');
    bindDialogDismiss(promptDlg);
    var btnClosePrompt = document.getElementById('btnClosePromptDialog');
    var btnPromptClose = document.getElementById('btnPromptClose');
    var btnCopy = document.getElementById('btnCopyPrompt');
    if (btnClosePrompt) btnClosePrompt.addEventListener('click', function () { promptDlg.close('close'); });
    if (btnPromptClose) btnPromptClose.addEventListener('click', function () { promptDlg.close('close'); });
    if (btnCopy) btnCopy.addEventListener('click', copyPromptText);

    var confirmDlg = document.getElementById('confirmDialog');
    bindDialogDismiss(confirmDlg, function (rv) {
      var cb = pendingConfirmAction;
      pendingConfirmAction = null;
      if (rv === 'confirm' && typeof cb === 'function') {
        cb();
      }
    });
    var btnCloseConfirm = document.getElementById('btnCloseConfirmDialog');
    var btnCancelConfirm = document.getElementById('btnConfirmCancel');
    var btnOkConfirm = document.getElementById('btnConfirmOk');
    if (btnCloseConfirm) btnCloseConfirm.addEventListener('click', function () { confirmDlg.close('cancel'); });
    if (btnCancelConfirm) btnCancelConfirm.addEventListener('click', function () { confirmDlg.close('cancel'); });
    if (btnOkConfirm) btnOkConfirm.addEventListener('click', function () { confirmDlg.close('confirm'); });

    // Global keyboard shortcuts (Paper left/right page step, Esc close pin, Quiz shortcuts)
    document.addEventListener('keydown', function (e) {
      if (anyDialogOpen()) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      var role = e.target && e.target.getAttribute ? e.target.getAttribute('role') : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || role === 'tab') return;

      if (isStationView(state.view)) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepPage(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepPage(1);
        } else if (e.key === 'Escape' && activePinIndex >= 0) {
          closePinPopover();
          var p = getCurrentPaper();
          if (p) {
            var di = getDeckInfo(p, activeDeck);
            var h = getStopsOnPage(p, di.docSlug, activePage);
            var aStop = h.find(function (s) { return s.id === activeStopId; }) || h[0] || null;
            renderPins(aStop);
          }
        }
      } else if (state.view === 'judge') {
        var quiz = DATA.QUIZ || [];
        if (e.key === 'ArrowLeft' && state.quizIdx > 0) {
          e.preventDefault();
          navigateQuizCard(state.quizIdx - 1);
        } else if (e.key === 'ArrowRight' && state.quizIdx < quiz.length - 1) {
          e.preventDefault();
          navigateQuizCard(state.quizIdx + 1);
        } else {
          var lower = String(e.key || '').toLowerCase();
          var pick = -1;
          if (lower === 'a' || lower === '1') pick = 0;
          else if (lower === 'b' || lower === '2') pick = 1;
          else if (lower === 'c' || lower === '3') pick = 2;
          if (pick >= 0 && quiz[state.quizIdx]) {
            answerQuizCase(quiz[state.quizIdx].id, pick);
          }
        }
      }
    });
  }

  function repositionCurrentPopover() {
    if (activePinIndex < 0 || !isStationView(state.view)) return;
    var p = getCurrentPaper();
    if (!p) return;
    var di = getDeckInfo(p, activeDeck);
    var here = getStopsOnPage(p, di.docSlug, activePage);
    var activeStop = here.find(function (s) { return s.id === activeStopId; }) || here[0] || null;
    if (activeStop && Array.isArray(activeStop.pins) && activeStop.pins[activePinIndex]) {
      positionPinPopover(activeStop.pins[activePinIndex]);
    }
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    loadState();
    updatePauseButtonUI();
    renderOverviewCards();
    setCycleStep(0);
    setTocMode(false);
    setDensityMode('clean');
    applySensitivity(state.sensDelta, false);

    // Check sessionStorage for previously unlocked team passcode
    try {
      var savedPk = window.sessionStorage.getItem(PASSCODE_KEY);
      if (savedPk) {
        tryUnlockWithPasscode(savedPk, true);
      }
    } catch (_) {}

    populateStudentSelect();
    renderSeats();
    bindEvents();

    var initStation = getCurrentStation();
    var initPaper = getCurrentPaper(initStation);
    if (initPaper) {
      activateStop(pickDefaultStopForPaper(initPaper), initPaper);
    }

    renderQuiz();
    drawBadge();
    updateProgressUI();
    switchView(state.view || 'overview', { immediate: true, focusHeading: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
