// ================= DRAVY LOGIC — FULLSCREEN MOBILE AUTO-FIT =================
(function () {
  if (window.__fullFitLoaded) return;
  window.__fullFitLoaded = true;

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

  function fitEverything() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var isMobile = vw <= 900;

    // 1. Canvas ગેમ્સને આખી સ્ક્રીન પ્રમાણે ફિટ કરો
    document.querySelectorAll('canvas').forEach(function (canvas) {
      if (!canvas.width || !canvas.height) return;

      var ratio = canvas.width / canvas.height;
      var maxW = isMobile ? (vw * 0.98) : Math.min(vw * 0.9, 600);
      var maxH = vh - (isMobile ? 160 : 180);

      var w = maxW;
      var h = w / ratio;
      if (h > maxH) {
        h = maxH;
        w = h * ratio;
      }

      // જો wrapper હોય તો તેની અંદર જ ફિટ કરો
      var wrap = canvas.closest('.canvas-wrap, #gameWrap, .game-container');
      if (wrap) {
        wrap.style.width = w + 'px';
        wrap.style.height = h + 'px';
        wrap.style.maxWidth = '100%';
        wrap.style.maxHeight = '100%';
        wrap.style.display = 'flex';
        wrap.style.justifyContent = 'center';
        wrap.style.alignItems = 'center';
        wrap.style.margin = '0 auto';
        wrap.style.position = 'relative';
        wrap.style.overflow = 'hidden';

        // કેનવાસ wrapper ને પૂરું ભરે
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.maxWidth = '100%';
        canvas.style.maxHeight = '100%';
        canvas.style.display = 'block';
        canvas.style.margin = '0';
      } else {
        // wrapper ન હોય તો સીધું ફિટ કરો
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        canvas.style.maxWidth = '100%';
        canvas.style.display = 'block';
        canvas.style.margin = '0 auto';
      }
    });

    // 2. સુડોકુ / ગ્રીડ બોર્ડને મોબાઇલમાં મોટું કરો
    if (isMobile) {
      document.querySelectorAll('.sudoku-board, #sudoku-board, .sudoku-grid, .grid, .board, .memory-grid').forEach(function (board) {
        if (board.offsetWidth === 0) return;
        var size = Math.min(vw * 0.96, 560);
        board.style.width = size + 'px';
        board.style.height = size + 'px';
        board.style.maxWidth = '96vw';
        board.style.maxHeight = '96vw';
        board.style.margin = '0 auto';
      });
      document.querySelectorAll('.sudoku-board td, .sudoku-board .cell, .grid .cell, .tile').forEach(function (cell) {
        if (!cell.style.fontSize) {
          cell.style.fontSize = 'clamp(16px, 5.5vw, 30px)';
        }
      });
    }

    // 3. D-pad બટન મોટા કરો (મોબાઇલમાં)
    if (isMobile) {
      document.querySelectorAll('.dpad').forEach(function (d) {
        d.style.gridTemplateColumns = 'repeat(3, 72px)';
        d.style.gridTemplateRows = 'repeat(3, 72px)';
        d.style.gap = '8px';
      });
      document.querySelectorAll('.dpad button').forEach(function (b) {
        b.style.fontSize = '30px';
        b.style.width = '72px';
        b.style.height = '72px';
      });
    }
  }

  function init() {
    if (window.innerWidth <= 900) lockZoom();
    fitEverything();
    setTimeout(fitEverything, 100);
    setTimeout(fitEverything, 300);
    setTimeout(fitEverything, 600);
    setTimeout(fitEverything, 1000);
  }

  window.addEventListener('resize', fitEverything);
  window.addEventListener('orientationchange', function () {
    setTimeout(fitEverything, 300);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();