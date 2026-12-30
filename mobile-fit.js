// ================= DRAVY LOGIC — SMART FULLSCREEN MOBILE AUTO-FIT (v4) =================
(function () {
  if (window.__smartFitV4Loaded) return;
  window.__smartFitV4Loaded = true;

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

  // ફુલસ્ક્રીન 3D કૅનવાસ કે fixed કૅનવાસને ફિટ ન કરો
  function isFullscreenCanvas(canvas) {
    if (canvas.id === 'game-canvas') return true;
    var cs = window.getComputedStyle(canvas);
    if (cs.position === 'fixed') return true;
    if (canvas.dataset && canvas.dataset.fullscreen === 'true') return true;
    if (canvas.classList && canvas.classList.contains('fullscreen-canvas')) return true;
    return false;
  }

  function fitEverything() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var isMobile = vw <= 900;

    // 1. કેનવાસને ફક્ત CSS થી ફિટ કરો (ફુલસ્ક્રીન કૅનવાસ બાકાત)
    document.querySelectorAll('canvas').forEach(function (canvas) {
      if (isFullscreenCanvas(canvas)) {
        // ફુલસ્ક્રીન કૅનવાસને ફરજિયાત આખી સ્ક્રીન પર ફેલાવો
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.maxWidth = 'none';
        canvas.style.maxHeight = 'none';
        canvas.style.margin = '0';
        canvas.style.transform = 'none';
        return;
      }

      if (!canvas.width || !canvas.height) return;

      var ratio = canvas.width / canvas.height;
      var maxW = isMobile ? (vw * 0.98) : Math.min(vw * 0.9, 600);
      var maxH = vh - (isMobile ? 180 : 200);

      var w = maxW;
      var h = w / ratio;
      if (h > maxH) {
        h = maxH;
        w = h * ratio;
      }

      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      canvas.style.maxWidth = '100%';
      canvas.style.display = 'block';
      canvas.style.margin = '0 auto';

      var wrap = canvas.closest('.canvas-wrap, #gameWrap, .game-container');
      if (wrap) {
        wrap.style.width = '100%';
        wrap.style.maxWidth = '100%';
        wrap.style.display = 'flex';
        wrap.style.justifyContent = 'center';
        wrap.style.margin = '0 auto';
      }
    });

    // 2. સુડોકુ / બોર્ડ / ગ્રીડ
    if (isMobile) {
      document.querySelectorAll('.sudoku-board, #sudoku-board, .sudoku-grid, .ludo-board, #ludoBoard, .board, .grid, .memory-grid, .nonogram-grid').forEach(function (board) {
        if (board.offsetWidth === 0) return;
        var size = Math.min(vw * 0.96, 540);
        board.style.width = size + 'px';
        board.style.height = size + 'px';
        board.style.maxWidth = '96vw';
        board.style.maxHeight = '96vw';
        board.style.margin = '0 auto';
      });

      document.querySelectorAll('.sudoku-board td, .sudoku-board .cell, .grid .cell, .tile').forEach(function (cell) {
        if (!cell.style.fontSize) cell.style.fontSize = 'clamp(16px, 5vw, 28px)';
      });
    }

    // 3. ઓવરલેપ ફિક્સ
    if (isMobile) {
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
      var avatarBadge = document.getElementById('upAvatarBadge');
      if (avatarBadge) {
        avatarBadge.style.bottom = '12px';
        avatarBadge.style.left = '10px';
        avatarBadge.style.fontSize = '10px';
        avatarBadge.style.padding = '3px 8px 3px 3px';
      }

      document.querySelectorAll('.dpad').forEach(function (d) {
        d.style.gridTemplateColumns = 'repeat(3, 66px)';
        d.style.gridTemplateRows = 'repeat(3, 66px)';
        d.style.gap = '6px';
      });
      document.querySelectorAll('.dpad button').forEach(function (b) {
        b.style.fontSize = '26px';
      });

      document.querySelectorAll('.hud, .top-bar, .stats-strip, .hud-group').forEach(function (hud) {
        hud.style.flexWrap = 'wrap';
        hud.style.gap = '6px';
        hud.style.justifyContent = 'center';
      });

      document.querySelectorAll('.games-grid, #gamesGrid').forEach(function (grid) {
        grid.style.width = '100%';
        grid.style.maxWidth = '100%';
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
        grid.style.gap = '10px';
      });
    }
  }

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
