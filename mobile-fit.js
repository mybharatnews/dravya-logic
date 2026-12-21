// ================= DRAVY LOGIC — SMART FULLSCREEN MOBILE AUTO-FIT (v2) =================
(function () {
  if (window.__smartFitV2Loaded) return;
  window.__smartFitV2Loaded = true;

  // 1. ઝૂમ અને ડબલ-ટેપ બંધ કરો
  function lockZoom() {
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
    var lastTouch = 0;
    document.addEventListener('touchend', function (e) {
      var now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  }

  // 2. કેનવાસના અંદરના રેઝોલ્યુશનને સ્ક્રીન પ્રમાણે રિસાઇઝ કરો (ક્લિક સાચા પડે)
  function resizeCanvasResolution(canvas) {
    var isMobile = window.innerWidth <= 900;
    if (!isMobile) return;

    // માત્ર એ જ કેનવાસ કે જેની અંદર ગેમ રેન્ડર થાય છે
    if (!canvas.dataset.origW) {
      canvas.dataset.origW = canvas.width;
      canvas.dataset.origH = canvas.height;
    }
    var origW = parseInt(canvas.dataset.origW);
    var origH = parseInt(canvas.dataset.origH);
    var ratio = origW / origH;

    var maxW = Math.min(window.innerWidth * 0.98, 560);
    var maxH = window.innerHeight - 220;

    var newW = maxW;
    var newH = newW / ratio;
    if (newH > maxH) {
      newH = maxH;
      newW = newH * ratio;
    }

    // Internal resolution બદલો (જેથી ક્લિક કોઓર્ડિનેટ્સ સાચા રહે)
    if (canvas.width !== Math.round(newW) || canvas.height !== Math.round(newH)) {
      canvas.width = Math.round(newW);
      canvas.height = Math.round(newH);
    }
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    canvas.style.maxWidth = '100%';
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto';
  }

  // 3. મુખ્ય ફિટ ફંક્શન
  function fitEverything() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var isMobile = vw <= 900;

    // (A) પેજ અને બોડી
    document.documentElement.style.width = '100%';
    document.documentElement.style.minHeight = '100dvh';
    document.body.style.width = '100%';
    document.body.style.minHeight = '100dvh';
    if (isMobile) {
      document.body.style.overflowX = 'hidden';
    }

    // (B) કેનવાસ ગેમ્સ
    document.querySelectorAll('canvas').forEach(function (canvas) {
      if (!canvas.width || !canvas.height) return;
      resizeCanvasResolution(canvas);

      var wrap = canvas.closest('.canvas-wrap, #gameWrap, .game-container');
      if (wrap) {
        wrap.style.width = '100%';
        wrap.style.maxWidth = '100%';
        wrap.style.display = 'flex';
        wrap.style.justifyContent = 'center';
        wrap.style.margin = '0 auto';
      }
    });

    // (C) સુડોકુ / બોર્ડ / ગ્રીડ ગેમ્સ
    if (isMobile) {
      var boardSelectors = '.sudoku-board, #sudoku-board, .sudoku-grid, .ludo-board, #ludoBoard, .board, .grid, .memory-grid, .nonogram-grid';
      document.querySelectorAll(boardSelectors).forEach(function (board) {
        if (board.offsetWidth === 0) return;
        var size = Math.min(vw * 0.96, 540);
        board.style.width = size + 'px';
        board.style.height = size + 'px';
        board.style.maxWidth = '96vw';
        board.style.maxHeight = '96vw';
        board.style.margin = '0 auto';
      });

      // સુડોકુ સેલ ફોન્ટ
      document.querySelectorAll('.sudoku-board td, .sudoku-board .cell, .grid .cell, .tile').forEach(function (cell) {
        if (!cell.style.fontSize) cell.style.fontSize = 'clamp(16px, 5vw, 28px)';
      });
    }

    // (D) ઓવરલેપ ફિક્સ — ફિક્સ પોઝિશનવાળા બટન
    if (isMobile) {
      // Voice Bridge બટન
      var voiceBtn = document.getElementById('voiceToggleBtn');
      if (voiceBtn) {
        voiceBtn.style.bottom = 'calc(env(safe-area-inset-bottom, 0px) + 12px)';
        voiceBtn.style.right = '12px';
        voiceBtn.style.padding = '8px 14px';
        voiceBtn.style.fontSize = '12px';
        voiceBtn.style.zIndex = '9998';
      }
      var voicePanel = document.getElementById('voicePanel');
      if (voicePanel) {
        voicePanel.style.maxHeight = '60vh';
        voicePanel.style.overflowY = 'auto';
        voicePanel.style.bottom = '70px';
      }

      // પ્રોફાઇલ બેજ
      var avatarBadge = document.getElementById('upAvatarBadge');
      if (avatarBadge) {
        avatarBadge.style.bottom = '12px';
        avatarBadge.style.left = '10px';
        avatarBadge.style.fontSize = '10px';
        avatarBadge.style.padding = '3px 8px 3px 3px';
      }

      // D-Pad બટન મોટા કરો
      document.querySelectorAll('.dpad').forEach(function (d) {
        d.style.gridTemplateColumns = 'repeat(3, 66px)';
        d.style.gridTemplateRows = 'repeat(3, 66px)';
        d.style.gap = '6px';
      });
      document.querySelectorAll('.dpad button').forEach(function (b) {
        b.style.fontSize = '26px';
      });

      // Ludo/Car જેવી ગેમ્સમાં HUD ટેક્સ્ટ નાનું કરો જેથી ઓવરલેપ ન થાય
      document.querySelectorAll('.hud, .top-bar, .stats-strip, .hud-group').forEach(function (hud) {
        hud.style.flexWrap = 'wrap';
        hud.style.gap = '6px';
        hud.style.justifyContent = 'center';
      });

      // ગેમ કાર્ડ ગ્રીડ (index.html)
      document.querySelectorAll('.games-grid, #gamesGrid').forEach(function (grid) {
        grid.style.width = '100%';
        grid.style.maxWidth = '100%';
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
        grid.style.gap = '10px';
      });
    }
  }

  // 4. ડિબાઉન્સ સાથે રન કરો
  var resizeTimer = null;
  function scheduleFit() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitEverything, 150);
  }

  function init() {
    if (window.innerWidth <= 900) lockZoom();
    fitEverything();
    setTimeout(fitEverything, 200);
    setTimeout(fitEverything, 600);
    setTimeout(fitEverything, 1200);
  }

  window.addEventListener('resize', scheduleFit);
  window.addEventListener('orientationchange', function () {
    setTimeout(fitEverything, 300);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
