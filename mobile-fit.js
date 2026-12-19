// ================= DRAVY LOGIC — AUTO RESPONSIVE & ZOOM LOCK =================
(function () {
  if (window.__autoFitLoaded) return;
  window.__autoFitLoaded = true;

  // 1. મોબાઇલમાં ઝૂમ અને ડબલ-ટેપ બંધ કરો
  function lockMobileZoom() {
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
    var lastTouch = 0;
    document.addEventListener('touchend', function (e) {
      var now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  }

  // 2. કેનવાસ અને ગેમ વિસ્તારને આપોઆપ સ્ક્રીન સાઇઝે ફિટ કરો
  function autoFitGameElements() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    // (A) કેનવાસ ફિટ (Maze, Action, Balloon વગેરે)
    document.querySelectorAll('canvas').forEach(function (canvas) {
      // જો કેનવાસનું અસલી રેઝોલ્યુશન પહેલેથી સેટ હોય તો જ ફિટ કરો
      if (!canvas.width || !canvas.height) return;

      var ratio = canvas.width / canvas.height;
      var maxW = vw - 24; // બાજુમાં થોડી જગ્યા
      var maxH = vh - 180; // ઉપર/નીચે HUD અને બટન માટે જગ્યા

      // મોબાઇલમાં થોડું વધુ માર્જિન
      if (vw <= 600) maxH = vh - 220;

      var targetW = maxW;
      var targetH = targetW / ratio;

      if (targetH > maxH) {
        targetH = maxH;
        targetW = targetH * ratio;
      }

      canvas.style.width = targetW + 'px';
      canvas.style.height = targetH + 'px';
      canvas.style.maxWidth = '100%';
      canvas.style.display = 'block';
      canvas.style.margin = '0 auto';
    });

    // (B) કેનવાસ રેપર (canvas-wrap / gameWrap) ને ફિટ કરો
    document.querySelectorAll('.canvas-wrap, #gameWrap').forEach(function (wrap) {
      var innerCanvas = wrap.querySelector('canvas');
      if (innerCanvas) {
        wrap.style.width = (innerCanvas.offsetWidth + 16) + 'px';
        wrap.style.maxWidth = '100%';
        wrap.style.margin = '0 auto 10px';
      }
    });

    // (C) સુડોકુ / ગ્રીડ બોર્ડ માટે ખાસ ફિટ (મોબાઇલમાં મોટું)
    document.querySelectorAll('.sudoku-board, #sudoku-board, .board, .grid, .memory-grid').forEach(function (board) {
      // જો તે ટેબલ કે ડિવ ગ્રીડ હોય
      if (board.offsetWidth > 0) {
        var size = Math.min(vw - 24, 560);
        board.style.width = size + 'px';
        board.style.height = size + 'px';
        board.style.maxWidth = '100%';
        board.style.margin = '0 auto';
      }
    });

    // (D) ટેક્સ્ટ અને બટન મોબાઇલમાં થોડા મોટા કરો
    if (vw <= 600) {
      document.documentElement.style.fontSize = '16px';
    }
  }

  // 3. બધું શરૂ કરો
  function init() {
    if (window.innerWidth <= 768) lockMobileZoom();
    autoFitGameElements();
    setTimeout(autoFitGameElements, 150);
    setTimeout(autoFitGameElements, 600);
    setTimeout(autoFitGameElements, 1200);
  }

  // રિસાઇઝ / રોટેશન પર ફરી ફિટ કરો
  window.addEventListener('resize', autoFitGameElements);
  window.addEventListener('orientationchange', function () {
    setTimeout(autoFitGameElements, 300);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
