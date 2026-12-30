// ================= DRAVY LOGIC — UNIVERSAL GAMEPAD + FULLSCREEN + BACK (FINAL v3) =================
(function () {
  if (window.__gamepadSupportLoaded) return;
  window.__gamepadSupportLoaded = true;

  const DEADZONE = 0.25;
  let lastDir = '';
  let repeatInterval = null;
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let cursorEl = null;
  let aButtonCooldown = false;
  const buttonState = {};

  // ---------- કર્સર ----------
  function createCursor() {
    if (cursorEl) return;
    cursorEl = document.createElement('div');
    cursorEl.style.cssText =
      'position:fixed;width:26px;height:26px;border-radius:50%;' +
      'background:rgba(255,184,77,0.75);border:2px solid #fff;' +
      'box-shadow:0 0 12px rgba(255,184,77,0.9);' +
      'pointer-events:none;z-index:99999;transform:translate(-50%,-50%);display:none;';
    document.body.appendChild(cursorEl);
  }

  function updateCursor() {
    if (!cursorEl) createCursor();
    cursorEl.style.left = cursorX + 'px';
    cursorEl.style.top = cursorY + 'px';
  }

  function clickAtCursor() {
    const el = document.elementFromPoint(cursorX, cursorY);
    if (!el) return;
    const opts = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: cursorX,
      clientY: cursorY
    };
    el.dispatchEvent(new MouseEvent('mousemove', opts));
    try {
      el.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse',
        clientX: cursorX, clientY: cursorY
      }));
    } catch (e) {}
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    try {
      el.dispatchEvent(new PointerEvent('pointerup', {
        bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse',
        clientX: cursorX, clientY: cursorY
      }));
    } catch (e) {}
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
  }

  // ---------- કીબોર્ડ ઇવેન્ટ (key + code બંને) ----------
  const CODE_MAP = {
    'ArrowUp': 'ArrowUp',
    'ArrowDown': 'ArrowDown',
    'ArrowLeft': 'ArrowLeft',
    'ArrowRight': 'ArrowRight',
    'Enter': 'Enter',
    'Escape': 'Escape',
    'h': 'KeyH', 'H': 'KeyH',
    'r': 'KeyR', 'R': 'KeyR',
    's': 'KeyS', 'S': 'KeyS',
    'z': 'KeyZ', 'Z': 'KeyZ',
    'm': 'KeyM', 'M': 'KeyM',
    ' ': 'Space'
  };

  function fireKey(key, holdMs) {
    const code = CODE_MAP[key] || key;
    const downEv = new KeyboardEvent('keydown', { key: key, code: code, bubbles: true, cancelable: true });
    const upEv = new KeyboardEvent('keyup', { key: key, code: code, bubbles: true, cancelable: true });
    window.dispatchEvent(downEv);
    document.dispatchEvent(downEv);
    setTimeout(function () {
      window.dispatchEvent(upEv);
      document.dispatchEvent(upEv);
    }, holdMs || 60);
  }

  function sendKeyState(key, isDown) {
    const code = CODE_MAP[key] || key;
    const ev = new KeyboardEvent(isDown ? 'keydown' : 'keyup', {
      key: key, code: code, bubbles: true, cancelable: true
    });
    window.dispatchEvent(ev);
    document.dispatchEvent(ev);
  }

  // ---------- ડીપેડ / દિશા ----------
  function clickDirButton(dir) {
    const map = {
      ArrowUp: ['▲', '⬆', 'up'],
      ArrowDown: ['▼', '⬇', 'down'],
      ArrowLeft: ['◀', '⬅', 'left'],
      ArrowRight: ['▶', '➡', 'right']
    };
    const labels = map[dir] || [];
    const buttons = document.querySelectorAll('button, .btn, .ctrl-btn, [data-dir]');
    for (const btn of buttons) {
      const text = (btn.textContent || '').trim();
      const dataDir = (btn.getAttribute('data-dir') || '').toLowerCase();
      if (labels.some(function (l) { return text.includes(l) || dataDir.includes(l.toLowerCase()); })) {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function handleDirection(dir) {
    if (dir && dir !== lastDir) {
      if (lastDir) sendKeyState(lastDir, false);
      sendKeyState(dir, true);
      clickDirButton(dir);
      lastDir = dir;
      clearInterval(repeatInterval);
      repeatInterval = setInterval(function () {
        if (lastDir) {
          sendKeyState(lastDir, true);
          clickDirButton(lastDir);
        }
      }, 150);
    } else if (!dir && lastDir) {
      sendKeyState(lastDir, false);
      lastDir = '';
      clearInterval(repeatInterval);
    }
  }

  // ---------- બટન ચેક ----------
  function checkButton(index, action) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const pressed = gp.buttons[index] && gp.buttons[index].pressed;
      if (pressed && !buttonState[index]) {
        buttonState[index] = true;
        action();
        setTimeout(function () { buttonState[index] = false; }, 250);
      }
      break;
    }
  }

  // ---------- રમત માટે સીધું મેપિંગ (Highway Legends) ----------
  const gameKeyState = {
    ArrowLeft: false, ArrowRight: false, ArrowUp: false,
    ArrowDown: false, ' ': false, h: false
  };

  function updateGameKeys(gp) {
    const b = gp.buttons;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const left  = (b[14] && b[14].pressed) || ax < -DEADZONE;
    const right = (b[15] && b[15].pressed) || ax > DEADZONE;
    const gas   = (b[12] && b[12].pressed) || ay < -DEADZONE || (b[7] && b[7].pressed);
    const brake = (b[13] && b[13].pressed) || ay > DEADZONE || (b[6] && b[6].pressed);
    const boost = (b[0] && b[0].pressed) || (b[9] && b[9].pressed);
    const horn  = (b[2] && b[2].pressed) || (b[5] && b[5].pressed);

    const map = {
      ArrowLeft: left, ArrowRight: right, ArrowUp: gas,
      ArrowDown: brake, ' ': boost, h: horn
    };
    for (const key in map) {
      const now = map[key];
      if (now !== gameKeyState[key]) {
        gameKeyState[key] = now;
        sendKeyState(key, now);
      }
    }
  }

  // ---------- ફુલસ્ક્રીન ----------
  function goFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (req) {
      try { req.call(el).catch(function () {}); } catch (e) {}
    }
    if (screen.orientation && screen.orientation.lock) {
      try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {}
    }
  }

  window.addEventListener('pointerdown', function once() {
    goFullscreen();
    window.removeEventListener('pointerdown', once);
  }, { once: true });

  // ---------- બેક બટન / હબ પર જવા ----------
  const isHub = /index\.html?$/i.test(location.pathname) || location.pathname === '/' || location.pathname === '';
  let backBtnAdded = false;

  function addBackButton() {
    if (backBtnAdded || isHub) return;
    backBtnAdded = true;
    const btn = document.createElement('button');
    btn.textContent = '← Back';
    btn.style.cssText =
      'position:fixed;top:8px;left:8px;z-index:99998;' +
      'background:rgba(15,23,42,0.8);color:#fff;border:1px solid rgba(255,255,255,0.3);' +
      'border-radius:10px;padding:6px 12px;font-size:12px;font-weight:bold;' +
      'backdrop-filter:blur(8px);cursor:pointer;';
    btn.onclick = function () { location.href = 'index.html'; };
    document.body.appendChild(btn);
  }

  if (!isHub) {
    try { history.pushState({ from: 'game' }, '', location.href); } catch (e) {}
    window.addEventListener('popstate', function () {
      location.href = 'index.html';
    });
  }

  // ---------- મુખ્ય પોલિંગ ----------
  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let dir = '';

    for (const gp of pads) {
      if (!gp || !gp.connected) continue;

      updateGameKeys(gp);

      const ax = gp.axes[0] || 0;
      const ay = gp.axes[1] || 0;

      if (Math.abs(ax) > DEADZONE) cursorX += ax * 14;
      if (Math.abs(ay) > DEADZONE) cursorY += ay * 14;
      cursorX = Math.max(0, Math.min(window.innerWidth, cursorX));
      cursorY = Math.max(0, Math.min(window.innerHeight, cursorY));
      updateCursor();

      if (gp.buttons[14] && gp.buttons[14].pressed) dir = 'ArrowLeft';
      else if (gp.buttons[15] && gp.buttons[15].pressed) dir = 'ArrowRight';
      else if (gp.buttons[12] && gp.buttons[12].pressed) dir = 'ArrowUp';
      else if (gp.buttons[13] && gp.buttons[13].pressed) dir = 'ArrowDown';

      break;
    }

    handleDirection(dir);

    checkButton(0, function () { clickAtCursor(); fireKey('Enter'); });
    checkButton(1, function () { fireKey('Escape'); });
    checkButton(2, function () { fireKey('h'); });
    checkButton(3, function () { fireKey('r'); });
    checkButton(4, function () { fireKey('z'); });
    checkButton(5, function () { fireKey('s'); });
    checkButton(8, function () { fireKey('m'); });
    checkButton(9, function () { fireKey(' '); });

    requestAnimationFrame(poll);
  }

  window.addEventListener('gamepadconnected', function () {
    createCursor();
    if (cursorEl) cursorEl.style.display = 'block';
    updateCursor();
  });

  window.addEventListener('gamepaddisconnected', function () {
    if (cursorEl) cursorEl.style.display = 'none';
  });

  window.addEventListener('load', function () {
    createCursor();
    addBackButton();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (gp && gp.connected) {
        if (cursorEl) cursorEl.style.display = 'block';
        updateCursor();
        break;
      }
    }
  });

  requestAnimationFrame(poll);
})();
