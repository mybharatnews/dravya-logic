// ================= DRAVY LOGIC — GAMEPAD DETECT + ON-SCREEN BUTTONS =================
(function () {
  if (window.__gamepadSupportLoaded) return;
  window.__gamepadSupportLoaded = true;

  const DEADZONE = 0.35;
  let lastDir = '';
  let repeatInterval = null;
  let padVisible = false;

  // કીબોર્ડ ઇવેન્ટ ફાયર કરવા
  function fireKey(key) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true }));
  }
  function releaseKey(key) {
    document.dispatchEvent(new KeyboardEvent('keyup', { key: key, bubbles: true }));
  }

  function handleDirection(dir) {
    if (dir && dir !== lastDir) {
      releaseKey(lastDir);
      fireKey(dir);
      lastDir = dir;
      clearInterval(repeatInterval);
      repeatInterval = setInterval(() => {
        if (lastDir) fireKey(lastDir);
      }, 150);
    } else if (!dir && lastDir) {
      releaseKey(lastDir);
      lastDir = '';
      clearInterval(repeatInterval);
    }
  }

  // ભૌતિક ગેમપેડ પોલ કરો
  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let dir = '';
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const ax = gp.axes[0] || 0;
      const ay = gp.axes[1] || 0;
      if (ax < -DEADZONE || (gp.buttons[14] && gp.buttons[14].pressed)) dir = 'ArrowLeft';
      else if (ax > DEADZONE || (gp.buttons[15] && gp.buttons[15].pressed)) dir = 'ArrowRight';
      else if (ay < -DEADZONE || (gp.buttons[12] && gp.buttons[12].pressed)) dir = 'ArrowUp';
      else if (ay > DEADZONE || (gp.buttons[13] && gp.buttons[13].pressed)) dir = 'ArrowDown';

      if (gp.buttons[0] && gp.buttons[0].pressed) fireKey('Enter');
      if (gp.buttons[1] && gp.buttons[1].pressed) fireKey('Escape');
      break;
    }
    handleDirection(dir);
    requestAnimationFrame(poll);
  }

  // સ્ક્રીન પર દેખાતા વર્ચ્યુઅલ બટન બનાવો
  function createVirtualPad() {
    if (document.getElementById('vpad')) return;

    const style = document.createElement('style');
    style.textContent = `
      #vpad {
        position: fixed; bottom: 16px; left: 0; right: 0;
        display: flex; justify-content: space-between; align-items: flex-end;
        padding: 0 14px; z-index: 9999; pointer-events: none;
        opacity: 0; transition: opacity 0.25s ease;
      }
      #vpad.show { opacity: 1; pointer-events: auto; }
      #vpad .dpad {
        display: grid; grid-template-columns: repeat(3, 56px);
        grid-template-rows: repeat(3, 56px); gap: 5px;
      }
      #vpad .dpad button {
        background: rgba(255,184,77,0.18); border: 1px solid rgba(255,184,77,0.55);
        color: #ffb84d; font-size: 22px; border-radius: 10px;
        touch-action: none; user-select: none; -webkit-user-select: none;
        cursor: pointer;
      }
      #vpad .dpad button:active { background: rgba(255,184,77,0.5); }
      #vpad .dpad .empty { visibility: hidden; }
      #vpad .ab {
        display: flex; flex-direction: column; gap: 8px;
      }
      #vpad .ab button {
        width: 64px; height: 64px; border-radius: 50%;
        background: rgba(255,184,77,0.18); border: 1px solid rgba(255,184,77,0.55);
        color: #ffb84d; font-weight: 800; font-size: 18px;
        touch-action: none; user-select: none; -webkit-user-select: none;
        cursor: pointer;
      }
      #vpad .ab button:active { background: rgba(255,184,77,0.5); }
    `;
    document.head.appendChild(style);

    const pad = document.createElement('div');
    pad.id = 'vpad';
    pad.innerHTML = `
      <div class="dpad">
        <span class="empty"></span><button data-key="ArrowUp">▲</button><span class="empty"></span>
        <button data-key="ArrowLeft">◀</button><span class="empty"></span><button data-key="ArrowRight">▶</button>
        <span class="empty"></span><button data-key="ArrowDown">▼</button><span class="empty"></span>
      </div>
      <div class="ab">
        <button data-key="Enter">A</button>
        <button data-key="Escape">B</button>
      </div>
    `;
    document.body.appendChild(pad);

    pad.querySelectorAll('button[data-key]').forEach(btn => {
      const key = btn.getAttribute('data-key');
      const down = e => { e.preventDefault(); fireKey(key); };
      const up = e => { e.preventDefault(); releaseKey(key); };
      btn.addEventListener('touchstart', down, { passive: false });
      btn.addEventListener('touchend', up, { passive: false });
      btn.addEventListener('touchcancel', up, { passive: false });
      btn.addEventListener('mousedown', down);
      btn.addEventListener('mouseup', up);
      btn.addEventListener('mouseleave', up);
    });
  }

  function showPad(show) {
    const pad = document.getElementById('vpad');
    if (!pad) return;
    if (show) pad.classList.add('show');
    else pad.classList.remove('show');
  }

  // કંટ્રોલર કનેક્ટ થાય ત્યારે
  window.addEventListener('gamepadconnected', (e) => {
    console.log('Gamepad connected:', e.gamepad.id);
    padVisible = true;
    createVirtualPad();
    showPad(true);
  });

  // કંટ્રોલર ડિસ્કનેક્ટ થાય ત્યારે
  window.addEventListener('gamepaddisconnected', (e) => {
    console.log('Gamepad disconnected:', e.gamepad.id);
    padVisible = false;
    showPad(false);
  });

  // જો પહેલેથી કોઈ કંટ્રોલર કનેક્ટેડ હોય તો ચેક કરો
  function checkInitialGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (gp && gp.connected) {
        padVisible = true;
        createVirtualPad();
        showPad(true);
        break;
      }
    }
  }

  // શરૂઆતમાં ચેક કરો (થોડી વાર પછી)
  window.addEventListener('load', () => {
    createVirtualPad();
    checkInitialGamepad();
  });

  // પોલિંગ શરૂ કરો
  requestAnimationFrame(poll);
})();
