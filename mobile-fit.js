
// ======================================================
// DRAVY LOGIC — ADVANCED RESPONSIVE V2
// Mobile + Tablet + Desktop + Canvas + Board
// ======================================================

(function () {
  "use strict";

  if (window.__DRAVY_RESPONSIVE_V2__) return;
  window.__DRAVY_RESPONSIVE_V2__ = true;

  const CONFIG = {
    zoomLock: false,       // true = Zoom Lock ON
    canvasMargin: 24,
    desktopMaxWidth: 1200,
    mobileMaxHeightGap: 220,
    desktopMaxHeightGap: 180,
    boardMaxSize: 560,
    enableAutoFont: true
  };

  let resizeTimer = null;
  let observer = null;

  // 1. DEVICE DETECTION
  function getDevice() {
    const width = window.innerWidth;

    if (width <= 600) return "mobile";
    if (width <= 1024) return "tablet";
    return "desktop";
  }

  // 2. OPTIONAL MOBILE ZOOM LOCK
  function setupZoomLock() {
    if (!CONFIG.zoomLock) return;

    document.addEventListener("gesturestart", e => {
      e.preventDefault();
    }, { passive: false });

    document.addEventListener("dblclick", e => {
      if (e.target.closest("input, textarea, select, button")) return;
      e.preventDefault();
    }, { passive: false });
  }

  // 3. RESPONSIVE CANVAS
  function fitCanvas(canvas) {
    if (!canvas.width || !canvas.height) return;

    const ratio = canvas.width / canvas.height;
    const device = getDevice();

    const maxWidth = Math.min(
      window.innerWidth - CONFIG.canvasMargin,
      device === "desktop" ? CONFIG.desktopMaxWidth : 900
    );

    const heightGap =
      device === "mobile"
        ? CONFIG.mobileMaxHeightGap
        : CONFIG.desktopMaxHeightGap;

    const maxHeight = Math.max(150, window.innerHeight - heightGap);

    let width = maxWidth;
    let height = width / ratio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * ratio;
    }

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.style.maxWidth = "100%";
    canvas.style.display = "block";
    canvas.style.margin = "0 auto";
    canvas.style.objectFit = "contain";
  }

  // 4. RESPONSIVE GAME BOARDS
  function fitBoards() {
    const selectors = [
      ".sudoku-board",
      "#sudoku-board",
      ".board",
      ".grid",
      ".memory-grid",
      ".chess-board",
      "#chess-board",
      ".game-board"
    ];

    document.querySelectorAll(selectors.join(",")).forEach(board => {
      const size = Math.min(
        window.innerWidth - CONFIG.canvasMargin,
        CONFIG.boardMaxSize
      );

      board.style.width = size + "px";
      board.style.maxWidth = "100%";
      board.style.aspectRatio = "1 / 1";
      board.style.marginLeft = "auto";
      board.style.marginRight = "auto";
      board.style.boxSizing = "border-box";
    });
  }

  // 5. RESPONSIVE WRAPPERS
  function fitWrappers() {
    document.querySelectorAll(
      ".canvas-wrap, #gameWrap, .game-container"
    ).forEach(wrap => {
      wrap.style.maxWidth = "100%";
      wrap.style.boxSizing = "border-box";
      wrap.style.marginLeft = "auto";
      wrap.style.marginRight = "auto";
      wrap.style.overflowX = "auto";
    });
  }

  // 6. RESPONSIVE FONT SIZE
  function fitFonts() {
    if (!CONFIG.enableAutoFont) return;

    const device = getDevice();

    document.documentElement.style.setProperty(
      "--dravy-font-size",
      device === "mobile" ? "16px" :
      device === "tablet" ? "17px" : "16px"
    );

    document.documentElement.style.setProperty(
      "--dravy-button-size",
      device === "mobile" ? "44px" : "40px"
    );
  }

  // 7. FIT ALL GAME ELEMENTS
  function autoFit() {
    document.querySelectorAll("canvas").forEach(fitCanvas);

    fitBoards();
    fitWrappers();
    fitFonts();

    document.documentElement.classList.add(
      "dravy-responsive-active"
    );
  }

  // 8. RESPONSIVE CSS
  function addResponsiveCSS() {
    if (document.getElementById("dravy-responsive-css")) return;

    const style = document.createElement("style");
    style.id = "dravy-responsive-css";

    style.textContent = `
      .dravy-responsive-active {
        --dravy-font-size: 16px;
        --dravy-button-size: 40px;
      }

      .dravy-responsive-active button {
        min-height: var(--dravy-button-size);
        box-sizing: border-box;
      }

      .dravy-responsive-active img,
      .dravy-responsive-active video {
        max-width: 100%;
        height: auto;
      }

      .dravy-responsive-active * {
        box-sizing: border-box;
      }

      @media (max-width: 600px) {
        body {
          overflow-x: hidden;
        }

        button {
          font-size: 16px;
        }

        input, select, textarea {
          font-size: 16px;
          max-width: 100%;
        }
      }

      @media (min-width: 601px) and (max-width: 1024px) {
        body {
          overflow-x: hidden;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // 9. RESIZE OPTIMIZATION
  function scheduleFit() {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(autoFit, 100);
  }

  // 10. OBSERVE NEW GAME ELEMENTS
  function setupObserver() {
    if (!window.MutationObserver) return;

    observer = new MutationObserver(() => {
      scheduleFit();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // 11. INITIALIZE
  function init() {
    setupZoomLock();
    addResponsiveCSS();
    autoFit();
    setupObserver();

    setTimeout(autoFit, 300);
    setTimeout(autoFit, 800);
  }

  window.addEventListener("resize", scheduleFit);

  window.addEventListener("orientationchange", () => {
    setTimeout(autoFit, 300);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Public resize function
  window.DRAVY_AUTO_FIT = autoFit;

})();
