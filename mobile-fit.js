// ================= DRAVY LOGIC — FULLSCREEN MOBILE AUTO-FIT =================
(function () {
  if (window.__fullFitLoaded) return;
  window.__fullFitLoaded = true;

  function lockZoom() {
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  }

  function fitEverything() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var isMobile = vw <= 900;

    // 1. આખા પેજને સ્ક્રીન સાઇઝ આપો
    document.documentElement.style.width = '100%';
    document.documentElement.style.height = '100%';
    document.body.style.width = '100%';
    document.body.style.minHeight = '100dvh';
    document.body.style.margin = '0';
    document.body.style.padding = '0';

    // 2. મેઇન કન્ટેનર (index.html) ને આખી સ્ક્રીન આપો
    var containers = document.querySelectorAll('.app-container, .container, #app, main');
    containers.forEach(function (c) {
      c.style.width = '100%';
      c.style.maxWidth = '100%';
      c.style.minHeight = '100dvh';
      c.style.margin = '0';
      c.style.paddingLeft = isMobile ? '8px' : '';
      c.style.paddingRight = isMobile ? '8px' : '';
    });

    // 3. Canvas ગેમ્સને આખી સ્ક્રીન પ્રમાણે ફિટ કરો
    document.querySelectorAll('canvas').forEach(function (canvas) {
      if (!canvas.width || !canvas.height) return;

      var ratio = canvas.width / canvas.height;
      var maxW = isMobile ? (vw * 0.98) : Math.min(vw * 0.9, 600);
      var maxH = vh - (isMobile ? 80 : 120); // ટાઇટલ/બટન માટે થોડી જગ્યા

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
        wrap.style.height = 'auto';
        wrap.style.display = 'flex';
        wrap.style.justifyContent = 'center';
        wrap.style.margin = '0 auto';
      }
    });

    // 4. ગ્રીડ / બોર્ડ / કાર્ડ્સને મોબાઇલમાં મોટા કરો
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

      // ગેમ કાર્ડ્સની ગ્રીડને સ્ક્રીન પ્રમાણે ફેલાવો
      document.querySelectorAll('.games-grid, #gamesGrid, .game-grid').forEach(function (grid) {
        grid.style.width = '100%';
        grid.style.maxWidth = '100%';
        grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(105px, 1fr))';
        grid.style.gap = '8px';
        grid.style.padding = '4px';
      });
    }
  }

  function init() {
    if (window.innerWidth <= 900) lockZoom();
    fitEverything();
    setTimeout(fitEverything, 150);
    setTimeout(fitEverything, 500);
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