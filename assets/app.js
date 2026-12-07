/* WYHK MMCSS 2026/27 Winning-Paper Flashcards (v5) — Interaction Logic
 * Classic global script (works offline on file:// and online on https://).
 * 7 horizontal logo folders -> fly-out horizontal row of 8 cards -> full-screen click-to-flip card.
 */
(function () {
  'use strict';

  var D = window.WYHK_DATA;
  if (!D || !D.FOLDERS) return;

  var STORAGE_KEY = 'wyhk_mmcss27_holiday_v5';

  var state = {
    activeFolderId: null,
    activeCardIdx: 0,
    isFlipped: false,
    isAnimating: false,
    flipped: {} // { [cardId]: true }
  };

  var folderMap = {};
  for (var i = 0; i < D.FOLDERS.length; i++) {
    folderMap[D.FOLDERS[i].id] = D.FOLDERS[i];
  }

  /* ==================== CUSTOM TOPIC SVG LOGOS (WAH YAN PALETTE) ==================== */
  var LOGOS = {
    // CUHK Judging Criteria: clean open book + compass needle crest
    guide:
      '<svg viewBox="0 0 64 64" width="58" height="58" fill="none" aria-hidden="true">'
      + '<path d="M10 19C10 16.8 11.8 15 14 15H26C29.3 15 32 17.7 32 21V49C30 46.8 27.2 45.5 24 45.5H14C11.8 45.5 10 43.7 10 41.5V19Z" fill="#E6ECF4" stroke="#1B365D" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="M54 19C54 16.8 52.2 15 50 15H38C34.7 15 32 17.7 32 21V49C34 46.8 36.8 45.5 40 45.5H50C52.2 45.5 54 43.7 54 41.5V19Z" fill="#FFFFFF" stroke="#1B365D" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="M16 24H25M16 31H25M16 38H22" stroke="#1B365D" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M39 24H48M39 31H48" stroke="#1B365D" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M39.5 38L42.5 41L48.5 34.5" stroke="#B91C1C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>',

    // 2024 Picking the Perfect Pet: clean minimalist cat icon
    cat:
      '<svg viewBox="0 0 64 64" width="58" height="58" fill="none" aria-hidden="true">'
      + '<path d="M16 28L13 12L26 20.5C28 19.9 30 19.6 32 19.6C34 19.6 36 19.9 38 20.5L51 12L48 28C50.4 31.2 51.6 35 51.6 39C51.6 48.2 42.8 53.5 32 53.5C21.2 53.5 12.4 48.2 12.4 39C12.4 35 13.6 31.2 16 28Z" fill="#1B365D"/>'
      + '<path d="M17.5 23.5L16.2 16.3L22.5 20.6" fill="#E6ECF4"/>'
      + '<path d="M46.5 23.5L47.8 16.3L41.5 20.6" fill="#E6ECF4"/>'
      + '<circle cx="24.5" cy="35" r="2.7" fill="#FFFFFF"/>'
      + '<circle cx="39.5" cy="35" r="2.7" fill="#FFFFFF"/>'
      + '<path d="M29.2 40.5H34.8L32 43.8L29.2 40.5Z" fill="#B91C1C"/>'
      + '<path d="M27.2 45.6C28.8 47.2 30.8 46.8 32 45.1C33.2 46.8 35.2 47.2 36.8 45.6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M8 37.5H17M8 42.5H17M47 37.5H56M47 42.5H56" stroke="#1B365D" stroke-width="2.1" stroke-linecap="round"/>'
      + '</svg>',

    // 2025 Global Sports League: clean championship trophy & global ball emblem
    sports:
      '<svg viewBox="0 0 64 64" width="58" height="58" fill="none" aria-hidden="true">'
      + '<path d="M20 14H44V26C44 33.2 38.6 39 32 39C25.4 39 20 33.2 20 26V14Z" fill="#1B365D"/>'
      + '<path d="M20 18H12C12 26 15.2 30 20.6 30" stroke="#1B365D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M44 18H52C52 26 48.8 30 43.4 30" stroke="#1B365D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<rect x="29" y="38.5" width="6" height="9" fill="#1B365D"/>'
      + '<path d="M21 51.5C21 48.8 23.2 47 26 47H38C40.8 47 43 48.8 43 51.5H21Z" fill="#102442"/>'
      + '<circle cx="32" cy="25" r="6.2" fill="#FFFFFF"/>'
      + '<path d="M26.2 25H37.8M32 18.8V31.2" stroke="#B91C1C" stroke-width="1.8"/>'
      + '<rect x="20" y="12.5" width="24" height="3.4" rx="1.7" fill="#B91C1C"/>'
      + '</svg>',

    // 2026 Protecting Wildlife at Scale: clean rhinoceros profile silhouette
    wildlife:
      '<svg viewBox="0 0 64 64" width="58" height="58" fill="none" aria-hidden="true">'
      + '<path d="M12 31C12 24 18.5 20 28 20H37C41 20 44.2 22.3 46.2 25.2L51.5 24L54 17.5C55.6 20.4 56 23.8 55 26.8L57.5 24.8C58.1 27.6 56.8 31.8 53.5 34.4L47.5 36.2L45.5 35.5V47.5H39.8V39.5H26.2V47.5H20.5V40C17.2 39.2 14.4 37.6 12.8 35.2L10 38.2V34.5L12 31Z" fill="#1B365D"/>'
      + '<path d="M40.5 21.8L42.8 17.5L45 22.6" fill="#1B365D"/>'
      + '<circle cx="47.8" cy="28.5" r="1.6" fill="#FFFFFF"/>'
      + '<rect x="11" y="50.5" width="44" height="3" rx="1.5" fill="#B91C1C"/>'
      + '</svg>'
  };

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

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') state.flipped = parsed;
      }
    } catch (_) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.flipped));
    } catch (_) {}
  }

  function isFolderDone(folderId) {
    var f = folderMap[folderId];
    if (!f) return false;
    for (var i = 0; i < f.cards.length; i++) {
      if (!state.flipped[f.cards[i].id]) return false;
    }
    return true;
  }

  function announce(msg) {
    $('liveStatus').textContent = msg;
  }

  /* ==================== HORIZONTAL SCROLL (WHEEL + DRAG + ARROWS) ==================== */
  function enableHorizontalBrowse(scroller, leftBtn, rightBtn) {
    var isDown = false;
    var startX = 0;
    var startScroll = 0;
    var moved = false;

    function syncArrows() {
      var maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 8) {
        leftBtn.hidden = true;
        rightBtn.hidden = true;
        return;
      }
      leftBtn.hidden = scroller.scrollLeft <= 8;
      rightBtn.hidden = scroller.scrollLeft >= maxScroll - 8;
    }

    // Translate vertical mouse wheel cleanly into left-right scroll
    scroller.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        scroller.scrollLeft += e.deltaY * 1.15;
      }
    }, { passive: false });

    // Click-and-drag browsing with 6px click-protection threshold
    scroller.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.pageX;
      startScroll = scroller.scrollLeft;
    });

    window.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 6) {
        moved = true;
        scroller.classList.add('is-dragging');
        scroller.scrollLeft = startScroll - dx;
      }
    });

    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false;
      scroller.classList.remove('is-dragging');
      if (moved) {
        scroller.dataset.justDragged = '1';
        setTimeout(function () { delete scroller.dataset.justDragged; }, 60);
      }
    });

    scroller.addEventListener('click', function (e) {
      if (scroller.dataset.justDragged === '1') {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    leftBtn.addEventListener('click', function () {
      var step = Math.max(260, Math.round(scroller.clientWidth * 0.58));
      scroller.scrollBy({ left: -step, behavior: reducedMotion() ? 'instant' : 'smooth' });
    });

    rightBtn.addEventListener('click', function () {
      var step = Math.max(260, Math.round(scroller.clientWidth * 0.58));
      scroller.scrollBy({ left: step, behavior: reducedMotion() ? 'instant' : 'smooth' });
    });

    scroller.addEventListener('scroll', syncArrows, { passive: true });
    window.addEventListener('resize', syncArrows);

    return { syncArrows: syncArrows };
  }

  var foldersBrowse = null;
  var cardsBrowse = null;

  /* ==================== STAGE 1: RENDER 7 FOLDERS ROW ==================== */
  function renderFoldersRow() {
    var html = '';
    for (var i = 0; i < D.FOLDERS.length; i++) {
      var f = D.FOLDERS[i];
      var done = isFolderDone(f.id);
      var cls = 'folder-btn' + (f.caution ? ' is-caution' : '') + (done ? ' is-done' : '');
      html += '<button type="button" class="' + cls + '" data-folder-id="' + f.id + '" aria-label="Open ' + escHtml(f.label) + (done ? ', completed' : '') + '">'
        + '<span class="folder-tab" aria-hidden="true">'
        +   '<span>' + escHtml(f.num) + '</span>'
        +   (done ? '<span class="folder-done-mark">✓</span>' : '')
        + '</span>'
        + '<span class="folder-back" aria-hidden="true"></span>'
        + '<span class="folder-peek" aria-hidden="true">'
        +   '<span class="peek-sheet peek-1"></span>'
        +   '<span class="peek-sheet peek-2"></span>'
        +   '<span class="peek-sheet peek-3"></span>'
        + '</span>'
        + '<span class="folder-front">'
        +   '<span class="folder-logo">' + (LOGOS[f.logo] || LOGOS.guide) + '</span>'
        +   '<span class="folder-label">' + escHtml(f.label) + '</span>'
        + '</span>'
        + '</button>';
    }
    $('foldersRow').innerHTML = html;
    if (foldersBrowse) requestAnimationFrame(foldersBrowse.syncArrows);
  }

  /* ==================== STAGE 2: OPEN FOLDER & FLY OUT 8 CARDS ==================== */
  function openFolder(folderId, originBtn) {
    if (state.isAnimating) return;
    var f = folderMap[folderId];
    if (!f) return;

    var originRect = originBtn ? originBtn.getBoundingClientRect() : null;
    var noMotion = reducedMotion();

    function revealCards() {
      state.activeFolderId = folderId;
      $('openFolderBadge').innerHTML = (LOGOS[f.logo] || LOGOS.guide) + '<span>' + escHtml(f.label) + '</span>';

      var row = $('cardsRow');
      var cHtml = '';
      for (var i = 0; i < f.cards.length; i++) {
        var c = f.cards[i];
        var done = !!state.flipped[c.id];
        cHtml += '<button type="button" class="row-card' + (c.caution ? ' is-caution' : '') + (done ? ' is-flipped-done' : '') + '" data-card-idx="' + i + '" aria-label="Card ' + c.num + ' of ' + f.cards.length + ': ' + escHtml(c.title) + '">'
          + '<span class="rc-head">'
          +   '<span class="rc-meta">'
          +     '<span class="rc-num" aria-hidden="true">' + (done ? '✓' : c.num) + '</span>'
          +     '<span class="rc-page">' + escHtml(c.pageLabel) + '</span>'
          +   '</span>'
          +   '<span class="rc-title">' + escHtml(c.title) + '</span>'
          + '</span>'
          + '<span class="rc-thumb">'
          +   '<img src="' + escHtml(c.img) + '" alt="" loading="' + (i < 5 ? 'eager' : 'lazy') + '" />'
          + '</span>'
          + '</button>';
      }
      row.innerHTML = cHtml;
      row.scrollLeft = 0;

      $('foldersScreen').hidden = true;
      $('cardsScreen').hidden = false;
      $('cornerMark').classList.add('is-shifted');

      if (cardsBrowse) cardsBrowse.syncArrows();

      var cards = row.querySelectorAll('.row-card');
      if (!noMotion && originRect && typeof Element.prototype.animate === 'function') {
        var ox = originRect.left + originRect.width / 2;
        var oy = originRect.top + originRect.height / 2;
        for (var k = 0; k < cards.length; k++) {
          var el = cards[k];
          var r = el.getBoundingClientRect();
          var cx = r.left + r.width / 2;
          var cy = r.top + r.height / 2;
          var dx = ox - cx;
          var dy = oy - cy;
          var tilt = (k - 3.5) * -2.2;
          el.animate(
            [
              { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(0.24) rotate(' + tilt.toFixed(1) + 'deg)', opacity: 0.1 },
              { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 }
            ],
            {
              duration: 460,
              delay: k * 38,
              easing: 'cubic-bezier(0.20, 0.92, 0.24, 1)',
              fill: 'backwards'
            }
          );
        }
      }

      state.isAnimating = false;
      announce(f.label + ' opened, ' + f.cards.length + ' cards in order.');
      var firstCard = cards[0];
      if (firstCard) {
        try { firstCard.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    if (!noMotion && originBtn) {
      state.isAnimating = true;
      originBtn.classList.add('is-opening');
      setTimeout(function () {
        originBtn.classList.remove('is-opening');
        revealCards();
      }, 170);
    } else {
      revealCards();
    }
  }

  function closeFolderToRow() {
    if (state.isAnimating) return;
    var prevId = state.activeFolderId;
    state.activeFolderId = null;

    $('cardsScreen').hidden = true;
    $('foldersScreen').hidden = false;
    $('cornerMark').classList.remove('is-shifted');
    renderFoldersRow();

    if (prevId) {
      var target = $('foldersRow').querySelector('[data-folder-id="' + prevId + '"]');
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (_) {}
      }
    }
    announce('Returned to all seven folders.');
  }

  /* ==================== STAGE 3: ENLARGED FULL-SCREEN CLICK-TO-FLIP CARD ==================== */
  function populateFocusCard(f, idx) {
    var c = f.cards[idx];
    var stage = $('bigCardStage');
    stage.classList.toggle('is-caution', !!c.caution);

    var numTxt = c.num + ' / ' + f.cards.length;
    $('frontNum').textContent = numTxt;
    $('frontTitle').textContent = c.title;
    $('frontPage').textContent = c.pageFull;

    var img = $('bigCardImg');
    img.src = c.img;
    img.alt = f.label + ' ' + c.pageLabel + ': ' + c.title;

    $('backNum').textContent = numTxt;
    $('backTitle').textContent = c.title;
    $('backPage').textContent = c.pageFull;
    $('backWhy').innerHTML = fmtInline(c.why);
    $('backHow').innerHTML = fmtInline(c.how);
    $('backPro').innerHTML = fmtInline(c.pro);
    $('backCon').innerHTML = fmtInline(c.con);

    state.isFlipped = false;
    $('bigCardInner').classList.remove('is-flipped');
    $('bigCardBtn').setAttribute('aria-label', 'Card ' + c.num + ' of ' + f.cards.length + ', ' + c.title + '. Showing paper excerpt. Click to flip to analysis.');

    var prevBtn = $('btnFocusPrev');
    var nextBtn = $('btnFocusNext');
    var prevFocused = document.activeElement === prevBtn;
    var nextFocused = document.activeElement === nextBtn;

    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= f.cards.length - 1;

    if (prevFocused && prevBtn.disabled && !nextBtn.disabled) nextBtn.focus();
    if (nextFocused && nextBtn.disabled && !prevBtn.disabled) prevBtn.focus();

    // Quietly preload next card crop
    if (idx + 1 < f.cards.length) {
      var pre = new Image();
      pre.src = f.cards[idx + 1].img;
    }
  }

  function openEnlargedCard(idx, thumbEl) {
    if (state.isAnimating) return;
    var f = folderMap[state.activeFolderId];
    if (!f || idx < 0 || idx >= f.cards.length) return;

    state.activeCardIdx = idx;
    var thumbRect = thumbEl ? thumbEl.getBoundingClientRect() : null;

    populateFocusCard(f, idx);

    var dlg = $('focusDialog');
    if (!dlg.open) dlg.showModal();

    var stage = $('bigCardStage');
    if (!reducedMotion() && thumbRect && typeof stage.animate === 'function') {
      var bigRect = stage.getBoundingClientRect();
      var dx = (thumbRect.left + thumbRect.width / 2) - (bigRect.left + bigRect.width / 2);
      var dy = (thumbRect.top + thumbRect.height / 2) - (bigRect.top + bigRect.height / 2);
      var sx = Math.max(0.18, thumbRect.width / bigRect.width);
      var sy = Math.max(0.18, thumbRect.height / bigRect.height);

      stage.animate(
        [
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.65 },
          { transform: 'translate(0,0) scale(1,1)', opacity: 1 }
        ],
        { duration: 330, easing: 'cubic-bezier(0.20, 0.92, 0.24, 1)' }
      );
    }

    try { $('bigCardBtn').focus({ preventScroll: true }); } catch (_) {}
  }

  function closeEnlargedCard() {
    var dlg = $('focusDialog');
    if (!dlg.open || state.isAnimating) return;

    var row = $('cardsRow');
    var thumbEl = row.querySelector('[data-card-idx="' + state.activeCardIdx + '"]');
    if (thumbEl) {
      var tLeft = thumbEl.offsetLeft - (row.clientWidth - thumbEl.clientWidth) / 2;
      row.scrollTo({ left: Math.max(0, tLeft), behavior: 'instant' });
      if (cardsBrowse) cardsBrowse.syncArrows();
    }

    var finish = function () {
      state.isAnimating = false;
      if (dlg.open) dlg.close();
      if (thumbEl) {
        try { thumbEl.focus({ preventScroll: true }); } catch (_) {}
      }
    };

    var stage = $('bigCardStage');
    if (!reducedMotion() && thumbEl && typeof stage.animate === 'function') {
      state.isAnimating = true;
      var bigRect = stage.getBoundingClientRect();
      var thumbRect = thumbEl.getBoundingClientRect();
      var dx = (thumbRect.left + thumbRect.width / 2) - (bigRect.left + bigRect.width / 2);
      var dy = (thumbRect.top + thumbRect.height / 2) - (bigRect.top + bigRect.height / 2);
      var sx = Math.max(0.18, thumbRect.width / bigRect.width);
      var sy = Math.max(0.18, thumbRect.height / bigRect.height);

      var anim = stage.animate(
        [
          { transform: 'translate(0,0) scale(1,1)', opacity: 1 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.25 }
        ],
        { duration: 220, easing: 'cubic-bezier(0.4, 0, 0.85, 0.45)', fill: 'forwards' }
      );
      anim.onfinish = function () {
        anim.cancel();
        finish();
      };
      anim.oncancel = function () {
        if (state.isAnimating) finish();
      };
    } else {
      finish();
    }
  }

  function flipEnlargedCard() {
    var f = folderMap[state.activeFolderId];
    if (!f) return;
    var c = f.cards[state.activeCardIdx];
    if (!c) return;

    state.isFlipped = !state.isFlipped;
    $('bigCardInner').classList.toggle('is-flipped', state.isFlipped);

    if (state.isFlipped) {
      $('bigCardBtn').setAttribute('aria-label', 'Card ' + c.num + ' of ' + f.cards.length + ', ' + c.title + '. Showing Why, How, Pro, and Con. Click to flip back to excerpt.');
      if (!state.flipped[c.id]) {
        state.flipped[c.id] = true;
        saveProgress();
        var rc = $('cardsRow').querySelector('[data-card-idx="' + state.activeCardIdx + '"]');
        if (rc) {
          rc.classList.add('is-flipped-done');
          var numEl = rc.querySelector('.rc-num');
          if (numEl) numEl.textContent = '✓';
        }
      }
      announce('Flipped to Why, How, Pro, and Con.');
    } else {
      $('bigCardBtn').setAttribute('aria-label', 'Card ' + c.num + ' of ' + f.cards.length + ', ' + c.title + '. Showing paper excerpt. Click to flip to analysis.');
      announce('Flipped to paper excerpt.');
    }
  }

  function stepEnlargedCard(delta) {
    var f = folderMap[state.activeFolderId];
    if (!f) return;
    var next = state.activeCardIdx + delta;
    if (next < 0 || next >= f.cards.length) return;
    state.activeCardIdx = next;

    var stage = $('bigCardStage');
    populateFocusCard(f, next);

    if (!reducedMotion() && typeof stage.animate === 'function') {
      var fromX = delta > 0 ? 44 : -44;
      stage.animate(
        [
          { transform: 'translateX(' + fromX + 'px)', opacity: 0.45 },
          { transform: 'translateX(0)', opacity: 1 }
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
    announce('Card ' + (next + 1) + ' of ' + f.cards.length + ': ' + f.cards[next].title);
  }

  /* ==================== WIRE EVENTS ==================== */
  function wireEvents() {
    foldersBrowse = enableHorizontalBrowse($('foldersRow'), $('btnFoldersLeft'), $('btnFoldersRight'));
    cardsBrowse = enableHorizontalBrowse($('cardsRow'), $('btnCardsLeft'), $('btnCardsRight'));

    $('foldersRow').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-folder-id]');
      if (!btn) return;
      openFolder(btn.getAttribute('data-folder-id'), btn);
    });

    $('btnBackFolders').addEventListener('click', closeFolderToRow);

    $('cardsRow').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-card-idx]');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-card-idx'), 10);
      if (!isNaN(idx)) openEnlargedCard(idx, btn);
    });

    // Click anywhere on enlarged card -> flip (zero buttons needed)
    $('bigCardBtn').addEventListener('click', flipEnlargedCard);

    // Outer left/right navigation arrows
    $('btnFocusPrev').addEventListener('click', function (e) {
      e.stopPropagation();
      stepEnlargedCard(-1);
    });
    $('btnFocusNext').addEventListener('click', function (e) {
      e.stopPropagation();
      stepEnlargedCard(1);
    });

    // Click outside enlarged card (dimmed backdrop) -> shrink back to row
    var dlg = $('focusDialog');
    dlg.addEventListener('click', function (e) {
      if (!$('bigCardStage').contains(e.target) && !e.target.closest('.focus-nav')) {
        closeEnlargedCard();
      }
    });

    dlg.addEventListener('cancel', function (e) {
      if (e.cancelable) {
        e.preventDefault();
        closeEnlargedCard();
      }
    });

    // Touch swipe left/right on enlarged card
    var touchStartX = 0;
    var touchStartY = 0;
    $('bigCardStage').addEventListener('touchstart', function (e) {
      if (e.changedTouches && e.changedTouches.length === 1) {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }
    }, { passive: true });
    $('bigCardStage').addEventListener('touchend', function (e) {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepEnlargedCard(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    // Keyboard navigation (guarded against Ctrl/Meta/Alt modifiers)
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (dlg.open) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepEnlargedCard(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepEnlargedCard(1);
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          flipEnlargedCard();
        }
        return;
      }

      if (state.activeFolderId) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeFolderToRow();
        } else if (e.key === 'ArrowLeft') {
          $('cardsRow').scrollBy({ left: -280, behavior: reducedMotion() ? 'instant' : 'smooth' });
        } else if (e.key === 'ArrowRight') {
          $('cardsRow').scrollBy({ left: 280, behavior: reducedMotion() ? 'instant' : 'smooth' });
        }
      } else {
        if (e.key === 'ArrowLeft') {
          $('foldersRow').scrollBy({ left: -260, behavior: reducedMotion() ? 'instant' : 'smooth' });
        } else if (e.key === 'ArrowRight') {
          $('foldersRow').scrollBy({ left: 260, behavior: reducedMotion() ? 'instant' : 'smooth' });
        }
      }
    });
  }

  function init() {
    loadProgress();
    wireEvents();
    renderFoldersRow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
