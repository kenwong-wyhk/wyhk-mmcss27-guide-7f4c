/* WYHK MMCSS 2026/27 Winning-Paper Flashcard Guide (v4) — Application Logic
 * Classic global script (works offline on file:// and online on https://).
 * Zero Three.js, zero ES modules, zero fetch(), zero external links.
 */
(function () {
  'use strict';

  var D = window.WYHK_DATA;
  if (!D) return;

  var STORAGE_KEY = 'wyhk_mmcss27_holiday_v4';
  var SESSION_ROSTER_KEY = 'wyhk_mmcss27_roster_v4';
  var RING_CIRC = 69.115;

  var state = {
    view: 'folders',
    activeFolderId: null,
    activeCardIdx: 0,
    flippedCards: {},      // { [cardId]: true } (persisted completion)
    cardFaceOpen: {},      // { [cardId]: 'front' | 'back' } (live visual flip state)
    cardImgMode: {},       // { [cardId]: 'crop' | 'full' }
    quizIdx: 0,
    quizAnswers: {},       // { [qId]: 0|1|2 }
    selectedStudentId: '',
    customS14Name: '',
    selectedSeat: 'Undecided',
    unlockedRoster: null,  // in-memory / sessionStorage only
    pendingConfirm: null,
    drawer: {
      docSlug: null,
      page: 1,
      zoom: 'fit',
      options: []          // [{ slug, label }]
    },
    deeper: {
      folderId: null,
      cardId: null,
      scope: 'card'
    },
    activeRuleJump: null
  };

  var folderMap = {};
  var cardToFolder = {};
  var TOTAL_CARDS = 0;
  for (var fi = 0; fi < D.FOLDERS.length; fi++) {
    var fl = D.FOLDERS[fi];
    folderMap[fl.id] = fl;
    for (var ci = 0; ci < fl.cards.length; ci++) {
      cardToFolder[fl.cards[ci].id] = { folderId: fl.id, index: ci, card: fl.cards[ci] };
      TOTAL_CARDS++;
    }
  }

  /* ==================== PERSISTENCE ==================== */
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (parsed.flippedCards && typeof parsed.flippedCards === 'object') {
            state.flippedCards = parsed.flippedCards;
          }
          if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object') {
            state.quizAnswers = parsed.quizAnswers;
          }
          if (typeof parsed.selectedStudentId === 'string') {
            state.selectedStudentId = parsed.selectedStudentId;
          }
          if (typeof parsed.customS14Name === 'string') {
            state.customS14Name = parsed.customS14Name;
          }
          if (typeof parsed.selectedSeat === 'string' && parsed.selectedSeat) {
            state.selectedSeat = parsed.selectedSeat;
          }
        }
      }
    } catch (_) {}

    try {
      var sr = sessionStorage.getItem(SESSION_ROSTER_KEY);
      if (sr) {
        var arr = JSON.parse(sr);
        if (Array.isArray(arr) && arr.length === D.ROSTER_PUBLIC.length) {
          state.unlockedRoster = arr;
        }
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        flippedCards: state.flippedCards,
        quizAnswers: state.quizAnswers,
        selectedStudentId: state.selectedStudentId,
        customS14Name: state.customS14Name,
        selectedSeat: state.selectedSeat
      }));
    } catch (_) {}
  }

  /* ==================== HELPERS ==================== */
  function $(id) { return document.getElementById(id); }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtInline(s) {
    return escHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function runViewTransition(fn, afterDom) {
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
      try {
        var vt = document.startViewTransition(fn);
        if (typeof afterDom === 'function' && vt && vt.updateCallbackDone) {
          vt.updateCallbackDone.then(afterDom, afterDom);
        }
        return;
      } catch (_) {}
    }
    fn();
    if (typeof afterDom === 'function') afterDom();
  }

  function folderFlippedCount(folderId) {
    var f = folderMap[folderId];
    if (!f) return 0;
    var n = 0;
    for (var i = 0; i < f.cards.length; i++) {
      if (state.flippedCards[f.cards[i].id]) n++;
    }
    return n;
  }

  function isFolderComplete(folderId) {
    var f = folderMap[folderId];
    return !!f && folderFlippedCount(folderId) === f.cards.length;
  }

  function computeProgress() {
    var totalFlipped = 0;
    var foldersDone = 0;
    for (var i = 0; i < D.FOLDERS.length; i++) {
      var f = D.FOLDERS[i];
      var cnt = folderFlippedCount(f.id);
      totalFlipped += cnt;
      if (cnt === f.cards.length) foldersDone++;
    }
    var grpWarm = isFolderComplete('cuhk');
    var grp2024 = isFolderComplete('pk2024') || isFolderComplete('sz2024');
    var grp2025 = isFolderComplete('nz2025') || isFolderComplete('kr2025');
    var grp2026 = isFolderComplete('s3_2026') || isFolderComplete('w25_2026');
    var reqGroupsDone = (grpWarm ? 1 : 0) + (grp2024 ? 1 : 0) + (grp2025 ? 1 : 0) + (grp2026 ? 1 : 0);

    var answered = 0;
    var score = 0;
    for (var q = 0; q < D.QUIZ.length; q++) {
      var item = D.QUIZ[q];
      if (state.quizAnswers[item.id] !== undefined) {
        answered++;
        if (state.quizAnswers[item.id] === item.ans) score++;
      }
    }
    var quizDone = answered === D.QUIZ.length;
    var checkpointsDone = reqGroupsDone + (quizDone ? 1 : 0);
    var allUnlocked = checkpointsDone === 5;

    // Smooth percentage weighted across the 4 required folder groups (8 cards each = 32) + 10 quiz cases = 42 units
    var unitWarm = folderFlippedCount('cuhk');
    var unit24 = Math.max(folderFlippedCount('pk2024'), folderFlippedCount('sz2024'));
    var unit25 = Math.max(folderFlippedCount('nz2025'), folderFlippedCount('kr2025'));
    var unit26 = Math.max(folderFlippedCount('s3_2026'), folderFlippedCount('w25_2026'));
    var pct = Math.min(100, Math.round(((unitWarm + unit24 + unit25 + unit26 + answered) / 42) * 100));

    return {
      totalFlipped: totalFlipped,
      totalCards: TOTAL_CARDS,
      foldersDone: foldersDone,
      totalFolders: D.FOLDERS.length,
      grpWarm: grpWarm,
      grp2024: grp2024,
      grp2025: grp2025,
      grp2026: grp2026,
      reqGroupsDone: reqGroupsDone,
      answered: answered,
      score: score,
      quizDone: quizDone,
      checkpointsDone: checkpointsDone,
      allUnlocked: allUnlocked,
      pct: pct
    };
  }

  function updateGlobalProgress() {
    var p = computeProgress();
    $('progressText').textContent = p.reqGroupsDone + '/4 req · Quiz ' + p.answered + '/10';
    $('progressPct').textContent = p.pct + '%';
    var offset = RING_CIRC * (1 - p.pct / 100);
    $('progressRingFill').setAttribute('stroke-dashoffset', offset.toFixed(2));
  }

  function getLocalDateStr() {
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    return y + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d);
  }

  /* ==================== TOP NAVIGATION ==================== */
  var VIEW_IDS = ['folders', 'rules', 'judge', 'badge'];

  function switchView(viewName, focusHeading) {
    if (VIEW_IDS.indexOf(viewName) === -1) viewName = 'folders';
    var prev = state.view;
    state.view = viewName;

    runViewTransition(function () {
      for (var i = 0; i < VIEW_IDS.length; i++) {
        var v = VIEW_IDS[i];
        var panel = $('view-' + v);
        var tab = $('tab-' + v);
        var active = v === viewName;
        panel.hidden = !active;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('tabindex', active ? '0' : '-1');
      }

      if (viewName === 'folders') {
        if (state.activeFolderId && prev !== 'folders') {
          renderFolderStage(state.activeFolderId, state.activeCardIdx, false);
        } else if (!state.activeFolderId) {
          $('foldersDesk').hidden = false;
          $('folderStage').hidden = true;
          renderDesk();
        }
      } else if (viewName === 'rules') {
        renderRulesView();
      } else if (viewName === 'judge') {
        renderQuiz();
      } else if (viewName === 'badge') {
        renderBadgeView();
      }
    }, function () {
      if (focusHeading) {
        var hId = viewName === 'folders'
          ? (state.activeFolderId ? 'stageTitle' : 'deskHeading')
          : (viewName === 'rules' ? 'rulesHeading' : (viewName === 'judge' ? 'judgeHeading' : 'badgeHeading'));
        var hEl = $(hId);
        if (hEl) {
          try { hEl.focus({ preventScroll: false }); } catch (_) { hEl.focus(); }
        }
      }
    });
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  function wireTopNav() {
    var tablist = $('navTablist');
    var tabs = tablist.querySelectorAll('[role="tab"]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var v = this.getAttribute('data-view');
        if (v === 'folders' && state.view === 'folders' && state.activeFolderId) {
          closeFolderToDesk(true);
        } else {
          switchView(v, true);
        }
      });
    }
    tablist.addEventListener('keydown', function (e) {
      var list = Array.prototype.slice.call(tabs);
      var idx = list.indexOf(document.activeElement);
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        list[(idx + 1) % list.length].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        list[(idx - 1 + list.length) % list.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        e.stopPropagation();
        list[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        list[list.length - 1].focus();
      }
    });

    $('btnBrandHome').addEventListener('click', function () {
      state.activeFolderId = null;
      $('foldersDesk').hidden = false;
      $('folderStage').hidden = true;
      switchView('folders', true);
    });

    $('btnProgressJump').addEventListener('click', function () {
      switchView('badge', true);
    });
  }

  /* ==================== VIRTUAL FOLDERS DESK ==================== */
  function renderDesk() {
    var p = computeProgress();
    var chkItems = [
      { done: p.grpWarm, title: 'CUHK Guide', sub: folderFlippedCount('cuhk') + '/8 flipped', action: 'folder', target: 'cuhk' },
      { done: p.grp2024, title: '2024 Pet', sub: p.grp2024 ? 'Completed' : 'Pick 1 folder', action: 'group', target: 'grp_2024' },
      { done: p.grp2025, title: '2025 Sports', sub: p.grp2025 ? 'Completed' : 'Pick 1 folder', action: 'group', target: 'grp_2025' },
      { done: p.grp2026, title: '2026 Wildlife', sub: p.grp2026 ? 'Completed' : 'Pick 1 folder', action: 'group', target: 'grp_2026' },
      { done: p.quizDone, title: 'Judge Quiz', sub: p.answered + '/10 cases', action: 'quiz', target: 'judge' }
    ];

    var strip = $('deskCheckpointStrip');
    var sHtml = '';
    for (var i = 0; i < chkItems.length; i++) {
      var it = chkItems[i];
      sHtml += '<button type="button" class="chk-chip' + (it.done ? ' is-done' : '') + '" data-chk-act="' + it.action + '" data-chk-target="' + it.target + '">'
        + '<span class="chk-dot" aria-hidden="true">' + (it.done ? '✓' : (i + 1)) + '</span>'
        + '<span class="chk-label"><span>' + escHtml(it.title) + '</span><span class="chk-sub">' + escHtml(it.sub) + '</span></span>'
        + '</button>';
    }
    strip.innerHTML = sHtml;

    var gHtml = '';
    for (var gi = 0; gi < D.GROUPS.length; gi++) {
      var g = D.GROUPS[gi];
      var met = g.id === 'grp_warmup' ? p.grpWarm
        : (g.id === 'grp_2024' ? p.grp2024 : (g.id === 'grp_2025' ? p.grp2025 : p.grp2026));
      gHtml += '<section class="shelf-group" id="' + g.id + '" aria-labelledby="lbl-' + g.id + '">';
      gHtml += '<div class="shelf-head"><div>'
        + '<div class="shelf-title-row">'
        + '<span class="shelf-num">' + escHtml(g.code) + '</span>'
        + '<h2 class="shelf-title" id="lbl-' + g.id + '">' + escHtml(g.title) + '</h2>'
        + '<span class="shelf-req' + (met ? ' is-met' : '') + '">' + (met ? '✓ Requirement met' : escHtml(g.requirement)) + '</span>'
        + '</div>'
        + '<p class="shelf-sub">' + escHtml(g.subtitle) + '</p>'
        + '</div>';
      if (g.promptSlug) {
        gHtml += '<button type="button" class="btn btn-sm btn-outline" data-open-doc="' + g.promptSlug + '" data-open-page="1">'
          + escHtml(g.promptLabel) + ' →</button>';
      }
      gHtml += '</div>';

      gHtml += '<div class="folder-grid' + (g.folderIds.length === 1 ? ' is-single' : '') + '">';
      for (var k = 0; k < g.folderIds.length; k++) {
        var f = folderMap[g.folderIds[k]];
        var doneCnt = folderFlippedCount(f.id);
        var fullDone = doneCnt === f.cards.length;
        var pct = Math.round((doneCnt / f.cards.length) * 100);
        var cls = 'vfolder-btn' + (f.caution ? ' is-caution' : '') + (fullDone ? ' is-complete' : '');
        var tagCls = f.caution ? 'badge-mini badge-caution' : 'badge-mini badge-slate';
        gHtml += '<button type="button" class="' + cls + '" data-open-folder="' + f.id + '" aria-label="Open ' + escHtml(f.title) + ', ' + doneCnt + ' of ' + f.cards.length + ' flashcards flipped">'
          + '<span class="vfolder-tab" aria-hidden="true">' + escHtml(f.tabCode) + ' · ' + escHtml(f.year) + '</span>'
          + '<span class="vfolder-back" aria-hidden="true"></span>'
          + '<span class="vfolder-peek" aria-hidden="true">'
          + '  <span class="peek-card peek-card-1"></span>'
          + '  <span class="peek-card peek-card-2"></span>'
          + '  <span class="peek-card peek-card-3"></span>'
          + '</span>'
          + '<span class="vfolder-front">'
          + '  <span class="vfolder-top-row">'
          + '    <span class="' + tagCls + '">' + escHtml(f.tag) + '</span>'
          + '    <span class="vfolder-stamp">' + (fullDone ? '✓ 8/8 DONE' : (doneCnt + ' / 8 FLIPPED')) + '</span>'
          + '  </span>'
          + '  <span class="vfolder-title">' + escHtml(f.title) + '</span>'
          + '  <span class="vfolder-focus">' + escHtml(f.focusLine) + '</span>'
          + '  <span class="vfolder-meta">' + escHtml(f.metaLine) + (f.slideSlug ? ' · Includes oral slides' : '') + '</span>'
          + '  <span class="vfolder-foot">'
          + '    <span class="vfolder-meter" aria-hidden="true"><span class="vfolder-meter-fill" style="width:' + pct + '%"></span></span>'
          + '    <span class="vfolder-cta">' + (doneCnt > 0 && !fullDone ? 'Continue Folder →' : (fullDone ? 'Review Folder →' : 'Open Folder →')) + '</span>'
          + '  </span>'
          + '</span>'
          + '</button>';
      }
      gHtml += '</div></section>';
    }
    $('shelfGroups').innerHTML = gHtml;
    updateGlobalProgress();
  }

  function wireDeskEvents() {
    $('foldersDesk').addEventListener('click', function (e) {
      var fBtn = e.target.closest('[data-open-folder]');
      if (fBtn) {
        openFolder(fBtn.getAttribute('data-open-folder'), 0, true);
        return;
      }
      var dBtn = e.target.closest('[data-open-doc]');
      if (dBtn) {
        var slug = dBtn.getAttribute('data-open-doc');
        var pg = parseInt(dBtn.getAttribute('data-open-page'), 10) || 1;
        openPaperDrawer(slug, pg, [{ slug: slug, label: D.DOCS[slug].title }]);
        return;
      }
      var cBtn = e.target.closest('[data-chk-act]');
      if (cBtn) {
        var act = cBtn.getAttribute('data-chk-act');
        var tgt = cBtn.getAttribute('data-chk-target');
        if (act === 'folder') {
          openFolder(tgt, 0, true);
        } else if (act === 'quiz') {
          switchView('judge', true);
        } else if (act === 'group') {
          var el = $(tgt);
          if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
        }
      }
    });
  }

  /* ==================== OPEN FOLDER + HORIZONTAL CARD FAN CAROUSEL ==================== */
  var scrollRaf = 0;
  var scrollEndTimer = 0;
  var pendingTargetIdx = null;
  var lastAnnouncedIdx = -1;
  var hasScrollEnd = 'onscrollend' in window;

  function openFolder(folderId, startIdx, animateDeal) {
    var f = folderMap[folderId];
    if (!f) return;
    state.view = 'folders';
    state.activeFolderId = folderId;
    state.activeCardIdx = Math.max(0, Math.min(f.cards.length - 1, startIdx || 0));
    pendingTargetIdx = null;
    lastAnnouncedIdx = -1;

    // Ensure Paper Folders tab is selected
    for (var i = 0; i < VIEW_IDS.length; i++) {
      var v = VIEW_IDS[i];
      $('view-' + v).hidden = v !== 'folders';
      $('tab-' + v).setAttribute('aria-selected', v === 'folders' ? 'true' : 'false');
      $('tab-' + v).setAttribute('tabindex', v === 'folders' ? '0' : '-1');
    }

    runViewTransition(function () {
      $('foldersDesk').hidden = true;
      $('folderStage').hidden = false;
      renderFolderStage(folderId, state.activeCardIdx, animateDeal);
    }, function () {
      var st = $('stageTitle');
      if (st) {
        try { st.focus({ preventScroll: true }); } catch (_) {}
      }
    });
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  function closeFolderToDesk(focusHeading) {
    state.activeFolderId = null;
    runViewTransition(function () {
      $('folderStage').hidden = true;
      $('foldersDesk').hidden = false;
      renderDesk();
    }, function () {
      if (focusHeading) {
        var dh = $('deskHeading');
        if (dh) {
          try { dh.focus({ preventScroll: true }); } catch (_) {}
        }
      }
    });
  }

  function buildDocOptionsForFolder(f) {
    var opts = [{ slug: f.docSlug, label: 'Report Body' }];
    if (f.slideSlug) opts.push({ slug: f.slideSlug, label: 'Oral Slides' });
    if (f.promptSlug) opts.push({ slug: f.promptSlug, label: 'Prompt' });
    return opts;
  }

  function renderFolderStage(folderId, startIdx, animateDeal) {
    var f = folderMap[folderId];
    if (!f) return;

    $('stageTabCode').textContent = f.tabCode;
    var tagEl = $('stageTag');
    tagEl.textContent = f.tag;
    tagEl.className = 'stage-tag-pill' + (f.caution ? ' is-caution' : '');
    $('stageTitle').textContent = f.title;
    $('stageProvenance').textContent = f.provenance;
    updateStageCounterBadge(f);

    var slidesBtn = $('btnStageReadSlides');
    slidesBtn.hidden = !f.slideSlug;
    var promptBtn = $('btnStageReadPrompt');
    promptBtn.hidden = !f.promptSlug;

    // Sequence marker bar
    var mHtml = '';
    for (var i = 0; i < f.cards.length; i++) {
      var c = f.cards[i];
      var isDone = !!state.flippedCards[c.id];
      var pgLabel = c.docSlug.indexOf('_sl') !== -1 ? ('Sl.' + c.page) : ('p.' + c.page);
      mHtml += '<button type="button" class="seq-marker' + (isDone ? ' is-flipped' : '') + (c.caution ? ' is-caution-marker' : '') + '" data-marker-idx="' + i + '"'
        + (i === startIdx ? ' aria-current="true"' : '')
        + ' aria-label="Go to card ' + c.num + ' of ' + f.cards.length + ': ' + escHtml(c.title) + '">'
        + '<span class="seq-num" aria-hidden="true">' + (isDone ? '✓' : c.num) + '</span>'
        + '<span>' + escHtml(c.stageTag) + '</span>'
        + '<span class="seq-pg">' + escHtml(pgLabel) + '</span>'
        + '</button>';
    }
    $('cardSeqNav').innerHTML = mHtml;

    // Horizontal Card Fan track
    var track = $('fanTrack');
    track.classList.remove('is-dealing');
    var tHtml = '';
    for (var ci = 0; ci < f.cards.length; ci++) {
      var card = f.cards[ci];
      var flipped = state.cardFaceOpen[card.id] === 'back';
      var wasRead = !!state.flippedCards[card.id];
      var imgMode = state.cardImgMode[card.id] === 'full' ? 'full' : 'crop';
      var isSlideDoc = card.docSlug.indexOf('_sl') !== -1;
      var pageBadge = isSlideDoc ? ('Slide ' + card.page) : ('PDF p. ' + card.page);
      var box = card.cropBox;
      var isLast = ci === f.cards.length - 1;

      tHtml += '<div class="fan-slide' + (card.caution ? ' is-caution-slide' : '') + '" style="--card-idx:' + ci + '"'
        + ' role="group" aria-roledescription="slide" aria-label="Card ' + card.num + ' of ' + f.cards.length + ': ' + escHtml(card.title) + '"'
        + ' data-slide-idx="' + ci + '" data-card-id="' + card.id + '">';

      tHtml += '<div class="flashcard-shell">';
      tHtml += '<div class="flashcard-inner' + (flipped ? ' is-flipped' : '') + '" id="inner-' + card.id + '"' + (ci !== startIdx ? ' inert' : '') + '>';

      // FRONT FACE
      tHtml += '<article class="card-face card-face-front" id="front-' + card.id + '"' + (flipped ? ' inert' : '') + '>';
      tHtml += '  <div class="face-head">'
        + '    <div class="face-head-left">'
        + '      <div class="face-kicker-row">'
        + '        <span class="face-card-num">CARD ' + card.num + ' OF ' + f.cards.length + '</span>'
        + '        <span class="face-stage-tag">' + escHtml(card.stageTag) + '</span>'
        + '        <span class="face-page-tag">' + escHtml(pageBadge) + '</span>'
        + (card.printed ? '<span class="face-printed-tag">prints ' + escHtml(card.printed) + '</span>' : '')
        + (wasRead ? '<span class="face-flipped-dot" data-read-badge="' + card.id + '">✓ Read</span>' : '<span class="face-flipped-dot" data-read-badge="' + card.id + '" hidden>✓ Read</span>')
        + '      </div>'
        + '      <h2 class="face-title">' + escHtml(card.title) + '</h2>'
        + '    </div>'
        + '    <div class="face-head-right">'
        + '      <div class="seg-group" role="group" aria-label="Paper view mode">'
        + '        <button type="button" class="seg-btn' + (imgMode === 'crop' ? ' is-active' : '') + '" data-img-mode="crop" data-cid="' + card.id + '">Excerpt</button>'
        + '        <button type="button" class="seg-btn' + (imgMode === 'full' ? ' is-active' : '') + '" data-img-mode="full" data-cid="' + card.id + '">Full Page</button>'
        + '      </div>'
        + '      <button type="button" class="btn btn-sm btn-outline" data-read-paper="' + card.docSlug + '" data-read-page="' + card.page + '">Read Paper (' + escHtml(pageBadge) + ')</button>'
        + '    </div>'
        + '  </div>';

      tHtml += '  <div class="front-stage" data-flip-zone="' + card.id + '" title="Click to flip card to Why / How / Pro / Con">'
        + '    <div class="front-img-wrap">'
        + '      <img class="front-img" id="img-' + card.id + '" src="' + escHtml(imgMode === 'full' ? card.fullImg : card.cropImg) + '" alt="Excerpt from ' + escHtml(f.shortTitle) + ' ' + escHtml(pageBadge) + ': ' + escHtml(card.title) + '" loading="' + (ci <= startIdx + 1 ? 'eager' : 'lazy') + '" />'
        + '      <div class="spotlight-box" id="spot-' + card.id + '" style="left:' + box.x + '%;top:' + box.y + '%;width:' + box.w + '%;height:' + box.h + '%;"' + (imgMode === 'full' ? '' : ' hidden') + ' aria-hidden="true"></div>'
        + '    </div>'
        + '  </div>';

      tHtml += '  <div class="face-foot">'
        + '    <p class="front-prompt-copy">Read this excerpt from ' + escHtml(f.shortTitle) + ', then flip for Why · How · Pro · Con.</p>'
        + '    <button type="button" class="btn btn-flip" data-toggle-flip="' + card.id + '">Flip for Why / How / Pro / Con ↻</button>'
        + '  </div>';
      tHtml += '</article>';

      // BACK FACE
      tHtml += '<article class="card-face card-face-back" id="back-' + card.id + '"' + (!flipped ? ' inert' : '') + '>';
      tHtml += '  <div class="face-head">'
        + '    <div class="face-head-left">'
        + '      <div class="face-kicker-row">'
        + '        <span class="face-card-num">CARD ' + card.num + ' OF ' + f.cards.length + ' · ANALYSIS</span>'
        + '        <span class="face-page-tag">' + escHtml(pageBadge) + '</span>'
        + (card.printed ? '<span class="face-printed-tag">prints ' + escHtml(card.printed) + '</span>' : '')
        + '      </div>'
        + '      <h2 class="face-title">' + escHtml(card.title) + '</h2>'
        + '    </div>'
        + '    <div class="face-head-right">'
        + '      <button type="button" class="btn btn-sm btn-outline" data-toggle-flip="' + card.id + '">← Back to Excerpt</button>'
        + '    </div>'
        + '  </div>';

      var termsHtml = '';
      if (card.terms && card.terms.length) {
        termsHtml = '<div class="back-terms-row"><span class="back-terms-lbl">Key Terms:</span>';
        for (var ti = 0; ti < card.terms.length; ti++) {
          termsHtml += '<button type="button" class="term-chip-btn" data-open-deeper="' + card.id + '" title="' + escHtml(card.terms[ti].plain) + '">' + escHtml(card.terms[ti].term) + ' →</button>';
        }
        termsHtml += '</div>';
      }
      var fDoneNow = folderFlippedCount(f.id);
      var finishLabel = fDoneNow === f.cards.length
        ? 'Folder Complete · All Folders ✓'
        : 'All Folders (' + fDoneNow + '/' + f.cards.length + ' flipped)';

      tHtml += '  <div class="back-body">'
        + '    <div class="whpc-grid">'
        + '      <div class="whpc-cell whpc-why">'
        + '        <div class="whpc-badge-row"><span class="whpc-label">WHY</span><span class="whpc-subtag">Purpose for judge</span></div>'
        + '        <p class="whpc-text">' + fmtInline(card.why) + '</p>'
        + '      </div>'
        + '      <div class="whpc-cell whpc-how">'
        + '        <div class="whpc-badge-row"><span class="whpc-label">HOW</span><span class="whpc-subtag">Plain-English method</span></div>'
        + '        <p class="whpc-text">' + fmtInline(card.how) + '</p>'
        + '      </div>'
        + '      <div class="whpc-cell whpc-pro">'
        + '        <div class="whpc-badge-row"><span class="whpc-label">PRO</span><span class="whpc-subtag">What to emulate</span></div>'
        + '        <p class="whpc-text">' + fmtInline(card.pro) + '</p>'
        + '      </div>'
        + '      <div class="whpc-cell whpc-con">'
        + '        <div class="whpc-badge-row"><span class="whpc-label">CON</span><span class="whpc-subtag">Limit or rule trap</span></div>'
        + '        <p class="whpc-text">' + fmtInline(card.con) + '</p>'
        + '      </div>'
        + '    </div>'
        + termsHtml
        + '    <div class="read-next-bar">'
        + '      <span><strong>Read Next:</strong> ' + fmtInline(card.readNext) + '</span>'
        + (card.ruleRef ? '<button type="button" class="read-next-rule" data-open-rule-ref="' + escHtml(card.ruleRef) + '" title="Inspect official rule comparison">' + escHtml(card.ruleRef) + ' ↗</button>' : '')
        + '    </div>'
        + '  </div>';

      tHtml += '  <div class="face-foot">'
        + '    <div class="back-foot-actions">'
        + '      <button type="button" class="btn btn-sm btn-secondary" data-open-deeper="' + card.id + '">Glossary, Note &amp; AI Prompt</button>'
        + '      <button type="button" class="btn btn-sm btn-outline" data-read-paper="' + card.docSlug + '" data-read-page="' + card.page + '">Open ' + escHtml(pageBadge) + '</button>'
        + '    </div>'
        + '    <div class="back-foot-actions">'
        + (isLast
            ? '<button type="button" class="btn btn-primary btn-sm" id="btnFinishFolder" data-finish-folder="1">' + escHtml(finishLabel) + '</button>'
            : '<button type="button" class="btn btn-primary btn-sm" data-goto-next="' + (ci + 1) + '">Next Card (' + (ci + 2) + '/' + f.cards.length + ') →</button>')
        + '    </div>'
        + '  </div>';
      tHtml += '</article>';

      tHtml += '</div></div></div>';
    }
    track.innerHTML = tHtml;

    if (animateDeal && !prefersReducedMotion()) {
      void track.offsetWidth;
      track.classList.add('is-dealing');
    }

    // Center the initial slide instantaneously after layout
    requestAnimationFrame(function () {
      scrollTrackToIndex(startIdx, true);
      applyActiveSlideVisuals(startIdx, false);
    });
  }

  function updateStageCounterBadge(f) {
    var cnt = folderFlippedCount(f.id);
    var el = $('stageFlippedCount');
    el.textContent = (cnt === f.cards.length ? '✓ ' : '') + cnt + ' / ' + f.cards.length + ' flipped';
    var fin = $('btnFinishFolder');
    if (fin) {
      fin.textContent = cnt === f.cards.length
        ? 'Folder Complete · All Folders ✓'
        : 'All Folders (' + cnt + '/' + f.cards.length + ' flipped)';
    }
  }

  function nearestSlideIndex() {
    var track = $('fanTrack');
    var slides = track.querySelectorAll('.fan-slide');
    if (!slides.length) return 0;
    var tRect = track.getBoundingClientRect();
    var center = tRect.left + tRect.width / 2;
    var bestIdx = 0;
    var bestDist = Infinity;
    for (var i = 0; i < slides.length; i++) {
      var r = slides[i].getBoundingClientRect();
      var d = Math.abs((r.left + r.width / 2) - center);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function scrollTrackToIndex(idx, instant) {
    var track = $('fanTrack');
    var slides = track.querySelectorAll('.fan-slide');
    if (!slides.length) return;
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    var slide = slides[idx];
    var targetLeft = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    if (instant || prefersReducedMotion() || Math.abs(track.scrollLeft - targetLeft) < 2) {
      track.scrollTo({ left: targetLeft, behavior: 'instant' });
      pendingTargetIdx = null;
      applyActiveSlideVisuals(idx, false);
    } else {
      pendingTargetIdx = idx;
      applyActiveSlideVisuals(idx, false);
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }

  function applyActiveSlideVisuals(idx, announce) {
    var f = folderMap[state.activeFolderId];
    if (!f) return;
    state.activeCardIdx = idx;

    var track = $('fanTrack');
    var slides = track.querySelectorAll('.fan-slide');
    for (var i = 0; i < slides.length; i++) {
      var isAct = i === idx;
      slides[i].classList.toggle('is-active', isAct);
      slides[i].classList.toggle('is-left', i < idx);
      slides[i].classList.toggle('is-right', i > idx);
      var innerEl = slides[i].querySelector('.flashcard-inner');
      if (innerEl) innerEl.inert = !isAct;
    }

    var markers = $('cardSeqNav').querySelectorAll('.seq-marker');
    for (var m = 0; m < markers.length; m++) {
      if (m === idx) {
        markers[m].setAttribute('aria-current', 'true');
        try {
          markers[m].scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
        } catch (_) {}
      } else {
        markers[m].removeAttribute('aria-current');
      }
    }

    var prevBtn = $('btnFanPrev');
    var nextBtn = $('btnFanNext');
    var prevWasFocused = document.activeElement === prevBtn;
    var nextWasFocused = document.activeElement === nextBtn;

    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= f.cards.length - 1;

    // Redirect focus if the disabled arrow held focus (WCAG carousel pattern)
    if (prevWasFocused && prevBtn.disabled && !nextBtn.disabled) nextBtn.focus();
    if (nextWasFocused && nextBtn.disabled && !prevBtn.disabled) prevBtn.focus();

    var card = f.cards[idx];
    $('stageActiveCounter').textContent = 'Card ' + card.num + ' of ' + f.cards.length + ' · ' + card.stageTag;

    if (announce && idx !== lastAnnouncedIdx) {
      lastAnnouncedIdx = idx;
      $('carouselStatus').textContent = 'Card ' + card.num + ' of ' + f.cards.length + ': ' + card.title;
    }
  }

  function toggleCardFlip(cardId, forceSide) {
    var meta = cardToFolder[cardId];
    if (!meta) return;
    var cur = state.cardFaceOpen[cardId] === 'back';
    var nextBack = forceSide ? (forceSide === 'back') : !cur;
    state.cardFaceOpen[cardId] = nextBack ? 'back' : 'front';

    var inner = $('inner-' + cardId);
    var front = $('front-' + cardId);
    var back = $('back-' + cardId);
    var leavingFace = nextBack ? front : back;
    var enteringFace = nextBack ? back : front;
    var hadFocus = leavingFace && document.activeElement && leavingFace.contains(document.activeElement);

    if (inner) inner.classList.toggle('is-flipped', nextBack);
    if (front) front.inert = nextBack;
    if (back) back.inert = !nextBack;

    if (hadFocus && enteringFace) {
      var targetBtn = enteringFace.querySelector('[data-toggle-flip]');
      if (targetBtn) {
        try { targetBtn.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    // Flipping to the Back Face marks the card as read/completed
    if (nextBack && !state.flippedCards[cardId]) {
      state.flippedCards[cardId] = true;
      saveState();
      var f = folderMap[meta.folderId];
      updateStageCounterBadge(f);
      updateGlobalProgress();

      var readBadge = document.querySelector('[data-read-badge="' + cardId + '"]');
      if (readBadge) readBadge.hidden = false;

      var mk = $('cardSeqNav').querySelector('[data-marker-idx="' + meta.index + '"]');
      if (mk) {
        mk.classList.add('is-flipped');
        var numEl = mk.querySelector('.seq-num');
        if (numEl) numEl.textContent = '✓';
      }
    }
  }

  function setCardImageMode(cardId, mode) {
    var meta = cardToFolder[cardId];
    if (!meta) return;
    state.cardImgMode[cardId] = mode === 'full' ? 'full' : 'crop';
    var img = $('img-' + cardId);
    var spot = $('spot-' + cardId);
    if (img) img.src = mode === 'full' ? meta.card.fullImg : meta.card.cropImg;
    if (spot) spot.hidden = mode !== 'full';

    var btns = document.querySelectorAll('[data-img-mode][data-cid="' + cardId + '"]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].getAttribute('data-img-mode') === mode);
    }
  }

  function wireStageEvents() {
    $('btnCloseFolder').addEventListener('click', function () {
      closeFolderToDesk(true);
    });

    $('btnStageReadPaper').addEventListener('click', function () {
      var f = folderMap[state.activeFolderId];
      if (!f) return;
      var card = f.cards[state.activeCardIdx] || f.cards[0];
      var isSlide = card.docSlug.indexOf('_sl') !== -1;
      openPaperDrawer(isSlide ? f.docSlug : card.docSlug, isSlide ? 1 : card.page, buildDocOptionsForFolder(f));
    });

    $('btnStageReadSlides').addEventListener('click', function () {
      var f = folderMap[state.activeFolderId];
      if (!f || !f.slideSlug) return;
      var card = f.cards[state.activeCardIdx];
      var pg = (card && card.docSlug === f.slideSlug) ? card.page : 1;
      openPaperDrawer(f.slideSlug, pg, buildDocOptionsForFolder(f));
    });

    $('btnStageReadPrompt').addEventListener('click', function () {
      var f = folderMap[state.activeFolderId];
      if (!f || !f.promptSlug) return;
      openPaperDrawer(f.promptSlug, 1, buildDocOptionsForFolder(f));
    });

    $('cardSeqNav').addEventListener('click', function (e) {
      var mk = e.target.closest('[data-marker-idx]');
      if (!mk) return;
      var idx = parseInt(mk.getAttribute('data-marker-idx'), 10);
      if (!isNaN(idx)) scrollTrackToIndex(idx, false);
    });

    $('btnFanPrev').addEventListener('click', function () {
      var base = pendingTargetIdx !== null ? pendingTargetIdx : state.activeCardIdx;
      scrollTrackToIndex(base - 1, false);
    });

    $('btnFanNext').addEventListener('click', function () {
      var base = pendingTargetIdx !== null ? pendingTargetIdx : state.activeCardIdx;
      scrollTrackToIndex(base + 1, false);
    });

    var track = $('fanTrack');
    track.addEventListener('scroll', function () {
      if (pendingTargetIdx === null && !scrollRaf) {
        scrollRaf = requestAnimationFrame(function () {
          scrollRaf = 0;
          var ni = nearestSlideIndex();
          if (ni !== state.activeCardIdx) {
            applyActiveSlideVisuals(ni, false);
          }
        });
      }
      if (!hasScrollEnd) {
        clearTimeout(scrollEndTimer);
        scrollEndTimer = setTimeout(onTrackSettled, 130);
      }
    }, { passive: true });

    if (hasScrollEnd) {
      track.addEventListener('scrollend', onTrackSettled);
    }

    function onTrackSettled() {
      var ni = nearestSlideIndex();
      pendingTargetIdx = null;
      applyActiveSlideVisuals(ni, true);
    }

    track.addEventListener('click', function (e) {
      var slide = e.target.closest('.fan-slide');
      if (!slide) return;
      var sIdx = parseInt(slide.getAttribute('data-slide-idx'), 10);

      // Clicking a peeking neighbor card centers it smoothly instead of flipping
      if (sIdx !== state.activeCardIdx) {
        e.preventDefault();
        scrollTrackToIndex(sIdx, false);
        return;
      }

      var modeBtn = e.target.closest('[data-img-mode]');
      if (modeBtn) {
        setCardImageMode(modeBtn.getAttribute('data-cid'), modeBtn.getAttribute('data-img-mode'));
        return;
      }

      var readBtn = e.target.closest('[data-read-paper]');
      if (readBtn) {
        var f = folderMap[state.activeFolderId];
        var slug = readBtn.getAttribute('data-read-paper');
        var pg = parseInt(readBtn.getAttribute('data-read-page'), 10) || 1;
        openPaperDrawer(slug, pg, f ? buildDocOptionsForFolder(f) : [{ slug: slug, label: D.DOCS[slug].title }]);
        return;
      }

      var deepBtn = e.target.closest('[data-open-deeper]');
      if (deepBtn) {
        openDeeperModal(deepBtn.getAttribute('data-open-deeper'));
        return;
      }

      var ruleRefBtn = e.target.closest('[data-open-rule-ref]');
      if (ruleRefBtn) {
        openRuleByRef(ruleRefBtn.getAttribute('data-open-rule-ref'));
        return;
      }

      var nextBtn = e.target.closest('[data-goto-next]');
      if (nextBtn) {
        scrollTrackToIndex(parseInt(nextBtn.getAttribute('data-goto-next'), 10), false);
        return;
      }

      var finBtn = e.target.closest('[data-finish-folder]');
      if (finBtn) {
        closeFolderToDesk(true);
        return;
      }

      var flipBtn = e.target.closest('[data-toggle-flip]');
      if (flipBtn) {
        toggleCardFlip(flipBtn.getAttribute('data-toggle-flip'));
        return;
      }

      var flipZone = e.target.closest('[data-flip-zone]');
      if (flipZone) {
        toggleCardFlip(flipZone.getAttribute('data-flip-zone'));
      }
    });
  }

  /* ==================== INLINE PAPER READER DRAWER ==================== */
  function openPaperDrawer(docSlug, page, options) {
    var info = D.DOCS[docSlug];
    if (!info) return;
    state.drawer.docSlug = docSlug;
    state.drawer.page = Math.max(1, Math.min(info.pages, page || 1));
    state.drawer.options = Array.isArray(options) && options.length ? options : [{ slug: docSlug, label: info.title }];

    // Build doc switcher buttons if > 1 document in this folder
    var sw = $('drawerDocSwitch');
    if (state.drawer.options.length > 1) {
      sw.hidden = false;
      var h = '';
      for (var i = 0; i < state.drawer.options.length; i++) {
        var o = state.drawer.options[i];
        h += '<button type="button" class="seg-btn' + (o.slug === docSlug ? ' is-active' : '') + '" data-dswitch="' + o.slug + '">' + escHtml(o.label) + '</button>';
      }
      sw.innerHTML = h;
    } else {
      sw.hidden = true;
      sw.innerHTML = '';
    }

    populateDrawerPages(docSlug);
    renderDrawerPage();

    var dlg = $('paperDrawerDialog');
    if (!dlg.open) dlg.showModal();
  }

  function populateDrawerPages(docSlug) {
    var info = D.DOCS[docSlug];
    var sel = $('selectDrawerPage');
    var h = '';
    var isSlide = docSlug.indexOf('_sl') !== -1;
    for (var p = 1; p <= info.pages; p++) {
      var pl = D.printedLabel(docSlug, p);
      var lbl = (isSlide ? 'Slide ' : 'p. ') + p + ' / ' + info.pages + (pl ? (' (' + pl + ')') : '');
      h += '<option value="' + p + '">' + escHtml(lbl) + '</option>';
    }
    sel.innerHTML = h;
  }

  function renderDrawerPage() {
    var slug = state.drawer.docSlug;
    var info = D.DOCS[slug];
    if (!info) return;
    var p = state.drawer.page;
    var isSlide = slug.indexOf('_sl') !== -1;

    $('drawerPageBadge').textContent = (isSlide ? 'Slide ' : 'PDF p. ') + p + ' of ' + info.pages;
    $('drawerDocTitle').textContent = info.title;
    var pl = D.printedLabel(slug, p);
    var plEl = $('drawerPrintedLabel');
    if (pl) {
      plEl.textContent = 'Printed: ' + pl;
      plEl.hidden = false;
    } else {
      plEl.hidden = true;
    }

    $('selectDrawerPage').value = String(p);
    $('btnDrawerPrev').disabled = p <= 1;
    $('btnDrawerNext').disabled = p >= info.pages;

    var img = $('drawerPageImg');
    img.src = 'pages/full/' + slug + '/p' + p + '.webp';
    img.alt = info.title + ' — page ' + p + ' of ' + info.pages;

    $('linkDrawerRawPdf').href = 'papers/' + info.file + '#page=' + p;
    var trimNote = (slug === 'pk2024' || slug === 'sz2024' || slug === 'nz2025' || slug === 'kr2025' || slug === 's3_2026' || slug === 'w25_2026')
      ? ' · Trimmed copy (code/appendices removed; printed total reflects original paper).'
      : '';
    $('drawerFootHint').textContent = 'Use ← and → keys to turn pages inside this reader.' + trimNote;
    $('drawerSizeMeta').textContent = info.file + ' · ' + info.sizeLabel;

    var stage = $('readerPageStage');
    stage.className = 'reader-page-stage zoom-' + state.drawer.zoom;
    $('readerScroll').scrollTop = 0;

    // Quietly preload next page for smooth turning
    if (p < info.pages) {
      var pre = new Image();
      pre.src = 'pages/full/' + slug + '/p' + (p + 1) + '.webp';
    }
  }

  function wireDrawerEvents() {
    var dlg = $('paperDrawerDialog');
    var sheet = $('readerSheet');

    $('btnDrawerClose').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (!sheet.contains(e.target)) dlg.close();
    });

    $('btnDrawerPrev').addEventListener('click', function () {
      if (state.drawer.page > 1) {
        state.drawer.page--;
        renderDrawerPage();
      }
    });
    $('btnDrawerNext').addEventListener('click', function () {
      var info = D.DOCS[state.drawer.docSlug];
      if (info && state.drawer.page < info.pages) {
        state.drawer.page++;
        renderDrawerPage();
      }
    });
    $('selectDrawerPage').addEventListener('change', function () {
      var val = parseInt(this.value, 10);
      if (!isNaN(val)) {
        state.drawer.page = val;
        renderDrawerPage();
      }
    });

    $('drawerDocSwitch').addEventListener('click', function (e) {
      var b = e.target.closest('[data-dswitch]');
      if (!b) return;
      var newSlug = b.getAttribute('data-dswitch');
      if (newSlug === state.drawer.docSlug) return;
      state.drawer.docSlug = newSlug;
      state.drawer.page = 1;
      var all = $('drawerDocSwitch').querySelectorAll('[data-dswitch]');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.toggle('is-active', all[i].getAttribute('data-dswitch') === newSlug);
      }
      populateDrawerPages(newSlug);
      renderDrawerPage();
    });

    dlg.addEventListener('click', function (e) {
      var zb = e.target.closest('[data-zoom]');
      if (!zb) return;
      state.drawer.zoom = zb.getAttribute('data-zoom');
      var all = dlg.querySelectorAll('[data-zoom]');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.toggle('is-active', all[i].getAttribute('data-zoom') === state.drawer.zoom);
      }
      $('readerPageStage').className = 'reader-page-stage zoom-' + state.drawer.zoom;
    });
  }

  /* ==================== DEEPER NOTE & AI PROMPT MODAL ==================== */
  function openDeeperModal(cardId) {
    var meta = cardToFolder[cardId];
    if (!meta) return;
    var f = folderMap[meta.folderId];
    var c = meta.card;
    state.deeper = { folderId: f.id, cardId: c.id, scope: 'card' };

    $('deeperEyebrow').textContent = f.tabCode + ' · Card ' + c.num + ' of ' + f.cards.length;
    $('deeperTitle').textContent = c.title;
    $('deeperNoteText').innerHTML = fmtInline(c.deeperNote);

    var terms = c.terms || [];
    var tBlk = $('deeperTermsBlock');
    if (terms.length) {
      tBlk.hidden = false;
      var h = '';
      for (var i = 0; i < terms.length; i++) {
        h += '<div class="term-row"><dt><span>' + escHtml(terms[i].term) + '</span><span class="badge-mini badge-slate mono">' + escHtml(terms[i].thu) + '</span></dt><dd>' + fmtInline(terms[i].plain) + '</dd></div>';
      }
      $('deeperTermsList').innerHTML = h;
    } else {
      tBlk.hidden = true;
    }

    $('btnPromptCard').classList.add('is-active');
    $('btnPromptFolder').classList.remove('is-active');
    $('deeperPromptBox').value = c.aiPrompt;
    $('copyStatus').textContent = '';

    $('deeperDialog').showModal();
  }

  function copyPromptText(text) {
    var status = $('copyStatus');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = 'Copied to clipboard.';
      }, function () {
        fallbackCopy(status);
      });
    } else {
      fallbackCopy(status);
    }
  }

  function fallbackCopy(statusEl) {
    var ta = $('deeperPromptBox');
    ta.focus();
    ta.select();
    try {
      var ok = document.execCommand('copy');
      statusEl.textContent = ok ? 'Copied to clipboard.' : 'Selected — press Ctrl+C / Cmd+C to copy.';
    } catch (_) {
      statusEl.textContent = 'Selected — press Ctrl+C / Cmd+C to copy.';
    }
  }

  function wireDialogs() {
    var stdIds = ['deeperDialog', 'ruleDialog', 'confirmDialog'];
    for (var i = 0; i < stdIds.length; i++) {
      (function (id) {
        var dlg = $(id);
        dlg.addEventListener('click', function (e) {
          if (e.target === dlg) dlg.close();
        });
      })(stdIds[i]);
    }

    document.addEventListener('click', function (e) {
      var cb = e.target.closest('[data-close-dialog]');
      if (cb) {
        var d = $(cb.getAttribute('data-close-dialog'));
        if (d && d.open) d.close();
      }
    });

    $('btnPromptCard').addEventListener('click', function () {
      var meta = cardToFolder[state.deeper.cardId];
      if (!meta) return;
      state.deeper.scope = 'card';
      $('btnPromptCard').classList.add('is-active');
      $('btnPromptFolder').classList.remove('is-active');
      $('deeperPromptBox').value = meta.card.aiPrompt;
      $('copyStatus').textContent = '';
    });

    $('btnPromptFolder').addEventListener('click', function () {
      var f = folderMap[state.deeper.folderId];
      if (!f) return;
      state.deeper.scope = 'folder';
      $('btnPromptFolder').classList.add('is-active');
      $('btnPromptCard').classList.remove('is-active');
      $('deeperPromptBox').value = f.aiPrompt;
      $('copyStatus').textContent = '';
    });

    $('btnCopyPrompt').addEventListener('click', function () {
      copyPromptText($('deeperPromptBox').value);
    });

    $('btnRuleJumpCard').addEventListener('click', function () {
      var j = state.activeRuleJump;
      $('ruleDialog').close();
      if (j) jumpToCard(j.folderId, j.cardId);
    });

    $('btnConfirmProceed').addEventListener('click', function () {
      var fn = state.pendingConfirm;
      state.pendingConfirm = null;
      $('confirmDialog').close();
      if (typeof fn === 'function') fn();
    });
  }

  function askConfirm(title, message, onYes) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    state.pendingConfirm = onYes;
    $('confirmDialog').showModal();
  }

  function jumpToCard(folderId, cardId) {
    var meta = cardToFolder[cardId];
    if (meta) {
      openFolder(meta.folderId, meta.index, true);
    } else if (folderMap[folderId]) {
      openFolder(folderId, 0, true);
    }
  }

  /* ==================== MMCSS RULES & PRACTICES VIEW ==================== */
  function renderRulesView() {
    var rHtml = '';
    for (var i = 0; i < D.RULES.length; i++) {
      var r = D.RULES[i];
      rHtml += '<button type="button" class="ref-card' + (r.caution ? ' is-caution' : '') + '" data-open-rule="' + i + '">'
        + '<span class="badge-mini ' + (r.caution ? 'badge-caution' : 'badge-navy') + ' mono">' + escHtml(r.reg) + '</span>'
        + '<h3 class="ref-card-title">' + escHtml(r.title) + '</h3>'
        + '<p class="ref-card-copy">' + escHtml(r.short) + '</p>'
        + '<span class="ref-card-foot"><span>Compare vs. IMMC</span><span aria-hidden="true">→</span></span>'
        + '</button>';
    }
    $('ruleGrid').innerHTML = rHtml;

    var pHtml = '';
    for (var j = 0; j < D.PRACTICES.length; j++) {
      var pr = D.PRACTICES[j];
      pHtml += '<button type="button" class="ref-card" data-jump-folder="' + pr.folderId + '" data-jump-card="' + pr.cardId + '">'
        + '<span class="badge-mini badge-slate mono">PRACTICE ' + escHtml(pr.code) + '</span>'
        + '<h3 class="ref-card-title">' + escHtml(pr.title) + '</h3>'
        + '<p class="ref-card-copy">' + escHtml(pr.short) + '</p>'
        + '<span class="ref-card-foot"><span class="mono">' + escHtml(pr.ref) + '</span><span>Open card →</span></span>'
        + '</button>';
    }
    $('practiceGrid').innerHTML = pHtml;
  }

  function showRuleDialog(r) {
    if (!r) return;
    $('ruleDialogReg').textContent = r.reg;
    $('ruleDialogReg').className = 'badge-mini ' + (r.caution ? 'badge-caution' : 'badge-navy') + ' mono';
    $('ruleDialogTitle').textContent = r.title;
    $('ruleDialogImmc').textContent = r.immcShort;
    $('ruleDialogMmcss').textContent = r.mmcssDetail;
    $('ruleDialogTrap').textContent = r.trapExample;
    state.activeRuleJump = { folderId: r.folderId, cardId: r.cardId };
    $('ruleDialog').showModal();
  }

  function openRuleByRef(refStr) {
    if (!refStr) return;
    var norm = String(refStr).toLowerCase();
    for (var i = 0; i < D.RULES.length; i++) {
      if (D.RULES[i].reg.toLowerCase() === norm || D.RULES[i].reg.toLowerCase().indexOf(norm) !== -1 || norm.indexOf(D.RULES[i].reg.toLowerCase()) !== -1) {
        showRuleDialog(D.RULES[i]);
        return;
      }
    }
  }

  function wireRulesEvents() {
    $('ruleGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-open-rule]');
      if (!b) return;
      showRuleDialog(D.RULES[parseInt(b.getAttribute('data-open-rule'), 10)]);
    });

    $('practiceGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-jump-card]');
      if (!b) return;
      jumpToCard(b.getAttribute('data-jump-folder'), b.getAttribute('data-jump-card'));
    });
  }

  /* ==================== 10-CASE JUDGE QUIZ ==================== */
  function renderQuiz() {
    var p = computeProgress();
    var dotsHtml = '';
    for (var i = 0; i < D.QUIZ.length; i++) {
      var q = D.QUIZ[i];
      var ans = state.quizAnswers[q.id];
      var cls = 'qdot';
      if (ans !== undefined) cls += ans === q.ans ? ' is-correct' : ' is-wrong';
      dotsHtml += '<button type="button" class="' + cls + '" data-qidx="' + i + '"' + (i === state.quizIdx ? ' aria-current="true"' : '') + ' aria-label="Case ' + q.num + '">' + q.num + '</button>';
    }
    $('quizDots').innerHTML = dotsHtml;
    $('quizScorePill').textContent = p.answered + ' / 10 answered · Score ' + p.score;

    var cur = D.QUIZ[state.quizIdx];
    $('quizImg').src = cur.img;
    $('quizImg').alt = 'Visual diagram for Judge Quiz Case ' + cur.num;
    $('quizCaseTag').textContent = 'CASE ' + cur.num + ' / ' + D.QUIZ.length;
    $('quizSrc').textContent = cur.src;
    $('quizQuestion').textContent = cur.q;

    var chosen = state.quizAnswers[cur.id];
    var letters = ['A', 'B', 'C'];
    var optHtml = '';
    for (var oi = 0; oi < cur.opts.length; oi++) {
      var ocls = 'qopt-btn';
      if (chosen !== undefined) {
        if (oi === chosen && chosen === cur.ans) ocls += ' is-chosen-right';
        else if (oi === chosen && chosen !== cur.ans) ocls += ' is-chosen-wrong';
        else if (oi === cur.ans) ocls += ' is-reveal-right';
      }
      optHtml += '<button type="button" class="' + ocls + '" data-qopt="' + oi + '" aria-pressed="' + (chosen === oi ? 'true' : 'false') + '">'
        + '<span class="qopt-letter">' + letters[oi] + '</span>'
        + '<span>' + escHtml(cur.opts[oi]) + '</span>'
        + '</button>';
    }
    $('quizOptions').innerHTML = optHtml;

    var fb = $('quizFeedback');
    if (chosen !== undefined) {
      var right = chosen === cur.ans;
      fb.hidden = false;
      fb.className = 'quiz-feedback' + (right ? '' : ' is-wrong');
      fb.innerHTML = '<strong>' + (right ? 'Correct (' + letters[cur.ans] + '): ' : 'Review (Best choice is ' + letters[cur.ans] + '): ') + '</strong>'
        + escHtml(right ? cur.ok : cur.bad);
    } else {
      fb.hidden = true;
      fb.innerHTML = '';
    }

    $('btnQuizPrev').disabled = state.quizIdx <= 0;
    $('btnQuizNext').textContent = state.quizIdx === D.QUIZ.length - 1 ? 'Go to Badge Tab →' : 'Next Case →';
    updateGlobalProgress();
  }

  function answerQuiz(optIdx) {
    var cur = D.QUIZ[state.quizIdx];
    if (!cur) return;
    state.quizAnswers[cur.id] = optIdx;
    saveState();
    renderQuiz();
  }

  function wireQuizEvents() {
    $('quizDots').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qidx]');
      if (!b) return;
      state.quizIdx = parseInt(b.getAttribute('data-qidx'), 10);
      renderQuiz();
    });
    $('quizOptions').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qopt]');
      if (!b) return;
      answerQuiz(parseInt(b.getAttribute('data-qopt'), 10));
    });
    $('btnQuizPrev').addEventListener('click', function () {
      if (state.quizIdx > 0) {
        state.quizIdx--;
        renderQuiz();
      }
    });
    $('btnQuizNext').addEventListener('click', function () {
      if (state.quizIdx < D.QUIZ.length - 1) {
        state.quizIdx++;
        renderQuiz();
      } else {
        switchView('badge', true);
      }
    });
    $('btnQuizReset').addEventListener('click', function () {
      askConfirm('Clear Quiz Answers', 'Reset all 10 Judge Quiz responses so you can retry from scratch?', function () {
        state.quizAnswers = {};
        state.quizIdx = 0;
        saveState();
        renderQuiz();
      });
    });
  }

  /* ==================== BADGE VIEW & CANVAS EXPORT ==================== */
  function getRosterDisplayList() {
    if (state.unlockedRoster) return state.unlockedRoster;
    var out = [];
    for (var i = 0; i < D.ROSTER_PUBLIC.length; i++) {
      var r = D.ROSTER_PUBLIC[i];
      out.push({ id: r.id, squad: r.squad, grade: r.grade, name: null });
    }
    return out;
  }

  function getSelectedStudentRecord() {
    var list = getRosterDisplayList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === state.selectedStudentId) return list[i];
    }
    return null;
  }

  function quizTierLabel(score, answered) {
    if (answered < 10) return 'In progress (' + answered + '/10)';
    if (score === 10) return 'Distinction (10/10)';
    if (score >= 8) return 'Strong Pass (' + score + '/10)';
    if (score >= 6) return 'Pass (' + score + '/10)';
    return 'Retry recommended (' + score + '/10)';
  }

  function renderBadgeView() {
    var p = computeProgress();
    var rows = [
      { done: p.grpWarm, text: 'Folder 00: CUHK Criteria (' + folderFlippedCount('cuhk') + '/8 cards)', act: 'folder', tgt: 'cuhk' },
      { done: p.grp2024, text: '2024 Pet: Complete #2024020 (' + folderFlippedCount('pk2024') + '/8) or #2024030 (' + folderFlippedCount('sz2024') + '/8)', act: 'group', tgt: 'grp_2024' },
      { done: p.grp2025, text: '2025 Sports: Complete #2025006 (' + folderFlippedCount('nz2025') + '/8) or #2025017 (' + folderFlippedCount('kr2025') + '/8)', act: 'group', tgt: 'grp_2025' },
      { done: p.grp2026, text: '2026 Wildlife: Complete #2026033 (' + folderFlippedCount('s3_2026') + '/8) or #2026025 (' + folderFlippedCount('w25_2026') + '/8)', act: 'group', tgt: 'grp_2026' },
      { done: p.quizDone, text: 'Judge Quiz: ' + p.answered + ' / 10 cases answered (Score ' + p.score + '/10)', act: 'quiz', tgt: 'judge' }
    ];

    var cHtml = '';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      cHtml += '<li class="unlock-item' + (r.done ? ' is-done' : '') + '">'
        + '<span class="unlock-left"><span class="unlock-mark" aria-hidden="true">' + (r.done ? '✓' : (i + 1)) + '</span><span>' + escHtml(r.text) + '</span></span>'
        + (r.done ? '<span class="badge-mini badge-navy">Done</span>' : '<button type="button" class="btn btn-sm btn-outline" data-bjump-act="' + r.act + '" data-bjump-tgt="' + r.tgt + '">Go →</button>')
        + '</li>';
    }
    $('badgeChecklist').innerHTML = cHtml;

    var sumEl = $('badgeUnlockSummary');
    if (p.allUnlocked) {
      sumEl.className = 'unlock-summary is-ready';
      sumEl.textContent = 'All 5 checkpoints completed (' + p.foldersDone + '/7 folders · ' + p.totalFlipped + '/56 cards). Select your name to download.';
    } else {
      sumEl.className = 'unlock-summary';
      sumEl.textContent = (5 - p.checkpointsDone) + ' checkpoint(s) remaining before PNG download unlocks.';
    }

    // Populate student selector
    var sel = $('selectStudent');
    var list = getRosterDisplayList();
    var oHtml = '<option value="">-- Choose your ' + (state.unlockedRoster ? 'name' : 'class number') + ' --</option>';
    for (var si = 0; si < list.length; si++) {
      var st = list[si];
      var lbl = st.squad + ' · ' + st.id + ' (' + st.grade + ')' + (st.name ? ' — ' + st.name : '');
      oHtml += '<option value="' + escHtml(st.id) + '"' + (st.id === state.selectedStudentId ? ' selected' : '') + '>' + escHtml(lbl) + '</option>';
    }
    sel.innerHTML = oHtml;

    var lockBtn = $('btnLockRoster');
    if (lockBtn) lockBtn.hidden = !state.unlockedRoster;
    if (state.unlockedRoster) {
      $('passcodeMsg').className = 'passcode-msg is-ok';
      $('passcodeMsg').textContent = 'Full student names unlocked for this browser tab.';
    } else if ($('passcodeMsg').classList.contains('is-ok')) {
      $('passcodeMsg').className = 'passcode-msg';
      $('passcodeMsg').textContent = '';
    }

    $('customNameGroup').hidden = state.selectedStudentId !== 'S1-4';
    $('inputCustomName').value = state.customS14Name;

    // Seat radio buttons
    var seatHtml = '';
    for (var k = 0; k < D.SEATS.length; k++) {
      var s = D.SEATS[k];
      var checked = state.selectedSeat === s.id;
      seatHtml += '<button type="button" role="radio" aria-checked="' + (checked ? 'true' : 'false') + '" class="seat-btn' + (s.full ? ' is-full' : '') + '" data-seat="' + escHtml(s.id) + '">'
        + '<strong>' + escHtml(s.title) + '</strong><span>' + escHtml(s.desc) + '</span></button>';
    }
    $('seatGrid').innerHTML = seatHtml;

    var rec = getSelectedStudentRecord();
    var canDownload = p.allUnlocked && !!rec;
    $('btnDownloadBadge').disabled = !canDownload;

    drawBadgeCanvas(p, rec);
  }

  function drawBadgeCanvas(p, rec) {
    var canvas = $('badgeCanvas');
    var ctx = canvas.getContext('2d');
    var W = 2050, H = 1075;

    // Outer deep navy frame
    ctx.fillStyle = '#102442';
    ctx.fillRect(0, 0, W, H);

    // Inner pure white card
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, 42, W - 84, H - 84);

    // Top crimson rule + navy header band
    ctx.fillStyle = '#1B365D';
    ctx.fillRect(42, 42, W - 84, 215);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(42, 257, W - 84, 14);

    // Crest emblem on top left
    ctx.fillStyle = '#102442';
    ctx.fillRect(98, 92, 114, 114);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(98, 92, 114, 114);
    ctx.beginPath();
    ctx.moveTo(118, 174);
    ctx.lineTo(136, 124);
    ctx.lineTo(155, 162);
    ctx.lineTo(174, 124);
    ctx.lineTo(192, 174);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(118, 184, 74, 9);

    ctx.fillStyle = '#E6ECF4';
    ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('WAH YAN COLLEGE, HONG KONG  ·  MATHEMATICAL MODELLING TEAM 2026/27', 248, 134, 1680);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MMCSS 2026/27 Holiday Completion Badge', 248, 200, 1680);

    // Student Identity Row
    var dispName = 'Select student on the left';
    var dispMeta = 'Squad · Class No. · Form';
    var verifyCode = 'WY-PENDING';
    if (rec) {
      var rawName = rec.id === 'S1-4' && state.customS14Name.trim()
        ? state.customS14Name.trim()
        : (rec.name || ('Class No. ' + rec.id));
      dispName = rawName;
      dispMeta = 'Squad ' + rec.squad + '  ·  ' + rec.id + '  ·  ' + rec.grade;
      verifyCode = D.makeCode(rec.id, p.foldersDone, p.totalFlipped, p.score, p.answered);
    }

    $('badgeVerifyChip').textContent = 'Code: ' + verifyCode;

    ctx.fillStyle = '#64748B';
    ctx.font = '700 25px "Segoe UI", Arial, sans-serif';
    ctx.fillText('COMPLETED BY', 108, 344);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 66px Georgia, "Times New Roman", serif';
    ctx.fillText(dispName, 108, 422, 1280);

    ctx.fillStyle = '#1B365D';
    ctx.font = '700 32px "Segoe UI", Arial, sans-serif';
    ctx.fillText(dispMeta, 108, 474, 1280);

    // Status stamp top-right of white body
    var stampLabel = p.allUnlocked ? 'UNLOCKED · COMPLETE' : (p.checkpointsDone + ' / 5 CHECKPOINTS');
    ctx.fillStyle = p.allUnlocked ? '#1B365D' : '#FEF2F2';
    ctx.fillRect(1450, 326, 492, 86);
    ctx.strokeStyle = p.allUnlocked ? '#102442' : '#B91C1C';
    ctx.lineWidth = 3;
    ctx.strokeRect(1450, 326, 492, 86);
    ctx.fillStyle = p.allUnlocked ? '#FFFFFF' : '#991B1B';
    ctx.font = '800 28px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stampLabel, 1696, 379, 460);
    ctx.textAlign = 'left';

    // Divider line
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(108, 514, W - 216, 3);

    // Four Metric Tiles (strictly Navy/Slate/White)
    var tiles = [
      { k: 'FOLDERS COMPLETED', v: p.foldersDone + ' / ' + p.totalFolders, s: 'Required groups: ' + p.reqGroupsDone + ' / 4' },
      { k: 'FLASHCARDS FLIPPED', v: p.totalFlipped + ' / ' + p.totalCards, s: 'Ordered paper deck' },
      { k: 'JUDGE QUIZ SCORE', v: p.score + ' / 10', s: quizTierLabel(p.score, p.answered) },
      { k: 'PREFERRED SEAT', v: state.selectedSeat, s: 'For Thu 7 Jan balancing' }
    ];
    var tx = 108;
    var tw = 435;
    var gap = 31;
    for (var i = 0; i < tiles.length; i++) {
      var x = tx + i * (tw + gap);
      ctx.fillStyle = '#F2F5FA';
      ctx.fillRect(x, 558, tw, 206);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 558, tw, 206);
      ctx.fillStyle = i === 2 ? '#B91C1C' : '#1B365D';
      ctx.fillRect(x, 558, tw, 10);

      ctx.fillStyle = '#475569';
      ctx.font = '700 21px "Segoe UI", Arial, sans-serif';
      ctx.fillText(tiles[i].k, x + 28, 608, tw - 56);

      ctx.fillStyle = '#102442';
      ctx.font = '800 54px "Segoe UI", Arial, sans-serif';
      ctx.fillText(tiles[i].v, x + 28, 684, tw - 56);

      ctx.fillStyle = '#334155';
      ctx.font = '600 23px "Segoe UI", Arial, sans-serif';
      ctx.fillText(tiles[i].s, x + 28, 734, tw - 56);
    }

    // Folder completion pills row
    ctx.fillStyle = '#475569';
    ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('VIRTUAL FOLDER SUMMARY:', 108, 824);

    var px = 108;
    var pw = 250;
    var pgap = 14;
    for (var fi2 = 0; fi2 < D.FOLDERS.length; fi2++) {
      var fl2 = D.FOLDERS[fi2];
      var fc = folderFlippedCount(fl2.id);
      var fDone = fc === fl2.cards.length;
      var fx = px + fi2 * (pw + pgap);
      ctx.fillStyle = fDone ? '#1B365D' : '#F1F5F9';
      ctx.fillRect(fx, 844, pw, 64);
      ctx.strokeStyle = fDone ? '#102442' : '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(fx, 844, pw, 64);
      ctx.fillStyle = fDone ? '#FFFFFF' : '#1E293B';
      ctx.font = '700 21px "Segoe UI", Arial, sans-serif';
      ctx.fillText((fDone ? '✓ ' : '') + fl2.shortTitle + ' · ' + fc + '/8', fx + 12, 884, pw - 24);
    }

    // Bottom Verification Bar
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(42, 944, W - 84, 89);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(42, 944, W - 84, 2);

    ctx.fillStyle = '#334155';
    ctx.font = '600 25px Consolas, monospace';
    ctx.fillText('Generated: ' + getLocalDateStr() + ' (Local)  ·  Target: Thu 7 Jan 2027 (Session 1)', 108, 998, 1200);

    ctx.fillStyle = '#102442';
    ctx.font = '800 30px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('VERIFY: ' + verifyCode, W - 108, 999, 540);
    ctx.textAlign = 'left';
  }

  function wireBadgeEvents() {
    $('badgeChecklist').addEventListener('click', function (e) {
      var b = e.target.closest('[data-bjump-act]');
      if (!b) return;
      var act = b.getAttribute('data-bjump-act');
      var tgt = b.getAttribute('data-bjump-tgt');
      if (act === 'folder') {
        openFolder(tgt, 0, true);
      } else if (act === 'quiz') {
        switchView('judge', true);
      } else if (act === 'group') {
        state.activeFolderId = null;
        $('folderStage').hidden = true;
        $('foldersDesk').hidden = false;
        switchView('folders', false);
        setTimeout(function () {
          var el = $(tgt);
          if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
        }, 60);
      }
    });

    function attemptUnlock() {
      var pw = $('inputPasscode').value;
      var res = D.unlockRoster(pw);
      var msg = $('passcodeMsg');
      if (!res.ok) {
        msg.className = 'passcode-msg is-err';
        msg.textContent = 'Incorrect team passcode. You can still select by class number below.';
        return;
      }
      state.unlockedRoster = res.roster;
      try { sessionStorage.setItem(SESSION_ROSTER_KEY, JSON.stringify(res.roster)); } catch (_) {}
      $('inputPasscode').value = '';
      msg.className = 'passcode-msg is-ok';
      msg.textContent = 'Full student names unlocked for this browser tab.';
      renderBadgeView();
    }

    $('btnUnlockRoster').addEventListener('click', attemptUnlock);
    var lockBtn = $('btnLockRoster');
    if (lockBtn) {
      lockBtn.addEventListener('click', function () {
        state.unlockedRoster = null;
        try { sessionStorage.removeItem(SESSION_ROSTER_KEY); } catch (_) {}
        $('passcodeMsg').className = 'passcode-msg';
        $('passcodeMsg').textContent = 'Names locked again for privacy.';
        renderBadgeView();
      });
    }
    $('inputPasscode').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        attemptUnlock();
      }
    });

    $('selectStudent').addEventListener('change', function () {
      state.selectedStudentId = this.value;
      saveState();
      renderBadgeView();
    });

    $('inputCustomName').addEventListener('input', function () {
      state.customS14Name = this.value;
      saveState();
      drawBadgeCanvas(computeProgress(), getSelectedStudentRecord());
    });

    $('seatGrid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-seat]');
      if (!b) return;
      state.selectedSeat = b.getAttribute('data-seat');
      saveState();
      renderBadgeView();
    });

    $('btnDownloadBadge').addEventListener('click', function () {
      var p = computeProgress();
      var rec = getSelectedStudentRecord();
      if (!p.allUnlocked || !rec) return;
      drawBadgeCanvas(p, rec);
      var rawClean = (rec.id === 'S1-4' && state.customS14Name.trim()
        ? state.customS14Name.trim()
        : (rec.name || rec.id)).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
      var cleanName = rawClean || rec.id;
      var fname = rec.squad + '_' + rec.id + '_' + cleanName + '_Holiday_Badge.png';
      var link = document.createElement('a');
      link.download = fname;
      link.href = $('badgeCanvas').toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });

    $('btnResetAll').addEventListener('click', function () {
      askConfirm('Reset All Progress', 'Clear all flipped flashcards, quiz answers, and badge selections saved on this browser?', function () {
        state.flippedCards = {};
        state.cardFaceOpen = {};
        state.cardImgMode = {};
        state.quizAnswers = {};
        state.quizIdx = 0;
        state.selectedStudentId = '';
        state.customS14Name = '';
        state.selectedSeat = 'Undecided';
        state.unlockedRoster = null;
        try { sessionStorage.removeItem(SESSION_ROSTER_KEY); } catch (_) {}
        saveState();
        updateGlobalProgress();
        renderBadgeView();
      });
    });
  }

  /* ==================== GLOBAL KEYBOARD SHORTCUTS ==================== */
  function wireKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      var drawer = $('paperDrawerDialog');
      if (drawer && drawer.open) {
        if (document.activeElement && document.activeElement.tagName === 'SELECT') return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          $('btnDrawerPrev').click();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          $('btnDrawerNext').click();
        }
        return;
      }

      if ($('deeperDialog').open || $('ruleDialog').open || $('confirmDialog').open) return;

      var tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (state.view === 'folders' && state.activeFolderId) {
        var fCur = folderMap[state.activeFolderId];
        if (!fCur) return;
        if (e.key === 'Escape') {
          closeFolderToDesk(true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          var baseL = pendingTargetIdx !== null ? pendingTargetIdx : state.activeCardIdx;
          if (baseL > 0) scrollTrackToIndex(baseL - 1, false);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          var baseR = pendingTargetIdx !== null ? pendingTargetIdx : state.activeCardIdx;
          if (baseR < fCur.cards.length - 1) scrollTrackToIndex(baseR + 1, false);
        } else if ((e.key === 'f' || e.key === 'F') || (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
          e.preventDefault();
          if (fCur.cards[state.activeCardIdx]) {
            toggleCardFlip(fCur.cards[state.activeCardIdx].id);
          }
        }
      } else if (state.view === 'judge') {
        var k = e.key.toLowerCase();
        if (k === 'a' || k === '1') answerQuiz(0);
        else if (k === 'b' || k === '2') answerQuiz(1);
        else if (k === 'c' || k === '3') answerQuiz(2);
        else if (e.key === 'ArrowLeft' && state.quizIdx > 0) { state.quizIdx--; renderQuiz(); }
        else if (e.key === 'ArrowRight' && state.quizIdx < D.QUIZ.length - 1) { state.quizIdx++; renderQuiz(); }
      }
    });

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      if (state.view !== 'folders' || !state.activeFolderId) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        scrollTrackToIndex(state.activeCardIdx, true);
      }, 120);
    });
  }

  /* ==================== INIT ==================== */
  function init() {
    loadState();
    wireTopNav();
    wireDeskEvents();
    wireStageEvents();
    wireDrawerEvents();
    wireDialogs();
    wireRulesEvents();
    wireQuizEvents();
    wireBadgeEvents();
    wireKeyboard();

    renderDesk();
    updateGlobalProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
