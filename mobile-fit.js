// ================= DRAVY LOGIC — SMART AUTO-FIT FOR ALL GAMES =================
(function () {
  if (window.__smartFitLoaded) return;
  window.__smartFitLoaded = true;

  function isMobile() { return window.innerWidth <= 900; }

  // ઝૂમ અને ડબલ-ટેપ બંધ કરો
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

  function fitAll() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var isSmall = vw <= 900;

    // ------------------ 1. CANVAS ગેમ્સ (Maze, Action, Balloon વગેરે) ------------------
    document.querySelectorAll('canvas').forEach(function (canvas) {
      if (!canvas.width || !canvas.height) return;

      var ratio = canvas.width / canvas.height;
      // મોબાઇલમાં પહોળાઈ લગભગ આખી સ્ક્રીન, ડેસ્કટોપમાં મહત્તમ 560px
      var maxW = isSmall ? (vw - 16) : Math.min(vw - 40, 560);
      var maxH = vh - (isSmall ? 230 : 200);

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
    });

    // Canvas wrapper પણ ફિટ કરો
    document.querySelectorAll('.canvas-wrap, #gameWrap').forEach(function (wrap) {
      var c = wrap.querySelector('canvas');
      if (!c) return;
      wrap.style.width = 'auto';
      wrap.style.maxWidth = '100%';
      wrap.style.display = 'flex';
      wrap.style.justifyContent = 'center';
      wrap.style.margin = '0 auto 10px';
    });

    // ------------------ 2. સુડોકુ / ગ્રીડ / બોર્ડ ગેમ્સ ------------------
    var boardSelectors = [
      '.sudoku-board', '#sudoku-board', '.sudoku-grid', '#sudokuGrid',
      '.board', '.grid', '.memory-grid', '.nonogram-grid',
      '.puzzle-board', '.game-board', '#board', '#grid'
    ];
    document.querySelectorAll(boardSelectors.join(',')).forEach(function (board) {
      if (board.offsetWidth === 0) return;
      var size = Math.min(vw - (isSmall ? 20 : 60), isSmall ? 560 : 600);
      board.style.width = size + 'px';
      board.style.height = 'auto';
      board.style.minHeight = size + 'px';
      board.style.maxWidth = '100%';
      board.style.margin = '0 auto';
    });

    // ------------------ 3. સુડોકુ સેલ / ટાઇલ ફોન્ટ મોટા કરો ------------------
    if (isSmall) {
      document.querySelectorAll(
        '.sudoku-board td, .sudoku-board .cell, .sudoku-grid .cell, ' +
        '.grid .cell, .tile, .cell'
      ).forEach(function (cell) {
        if (!cell.style.fontSize) {
          cell.style.fontSize = 'clamp(16px, 5.5vw, 30px)';
        }
      });
    }

    // ------------------ 4. D-Pad અને કંટ્રોલ બટન મોટા કરો ------------------
    if (isSmall) {
      document.querySelectorAll('.dpad button').forEach(function (b) {
        b.style.width = '72px';
        b.style.height = '72px';
        b.style.fontSize = '30px';
      });
      document.querySelectorAll('.dpad').forEach(function (d) {
        d.style.gridTemplateColumns = 'repeat(3, 72px)';
        d.style.gridTemplateRows = 'repeat(3, 72px)';
      });
    }

    // ------------------ 5. સામાન્ય બોડી પેડિંગ ------------------
    if (isSmall) {
      document.body.style.paddingLeft = '8px';
      document.body.style.paddingRight = '8px';
    }
  }

  function init() {
    if (isMobile()) lockZoom();
    fitAll();
    setTimeout(fitAll, 100);
    setTimeout(fitAll, 300);
    setTimeout(fitAll, 700);
    setTimeout(fitAll, 1200);
  }

  window.addEventListener('resize', function () {
    fitAll();
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(fitAll, 300);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
