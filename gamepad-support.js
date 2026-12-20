// ================= DRAVY LOGIC — SMART UNIVERSAL GAMEPAD (FINAL) =================
(function () {
  if (window.__smartGamepadLoaded) return;
  window.__smartGamepadLoaded = true;

  const DEADZONE = 0.25;
  let lastDir = '';
  let repeatInterval = null;
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let cursorEl = null;
  const buttonState = {};

  function createCursor() {
    if (cursorEl) return;
    cursorEl = document.createElement('div');
    cursorEl.style.cssText = `
      position: fixed; width: 26px; height: 26px; border-radius: 50%;
      background: rgba(255, 184, 77, 0.75); border: 2px solid #fff;
      box-shadow: 0 0 12px rgba(255,184,77,0.9);
      pointer-events: none; z-index: 99999; transform: translate(-50%, -50%);
      display: none;
    `;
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
    const opts = { bubbles: true, cancelable: true, view: window, clientX: cursorX, clientY: cursorY };
    el.dispatchEvent(new MouseEvent('mousemove', opts));
    try { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', clientX: cursorX, clientY: cursorY })); } catch(e){}
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    try { el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', clientX: cursorX, clientY: cursorY })); } catch(e){}
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
  }

  function fireKey(key) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true }));
    setTimeout(function () {
      document.dispatchEvent(new KeyboardEvent('keyup', { key: key, bubbles: true }));
    }, 80);
  }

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
      document.dispatchEvent(new KeyboardEvent('keyup', { key: lastDir, bubbles: true }));
      fireKey(dir);
      clickDirButton(dir);
      lastDir = dir;
      clearInterval(repeatInterval);
      repeatInterval = setInterval(function () {
        if (lastDir) {
          fireKey(lastDir);
          clickDirButton(lastDir);
        }
      }, 180);
    } else if (!dir && lastDir) {
      document.dispatchEvent(new KeyboardEvent('keyup', { key: lastDir, bubbles: true }));
      lastDir = '';
      clearInterval(repeatInterval);
    }
  }

  function checkButton(index, action) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const pressed = gp.buttons[index] && gp.buttons[index].pressed;
      if (pressed && !buttonState[index]) {
        buttonState[index] = true;
        action();
        setTimeout(function () { buttonState[index] = false; }, 280);
      }
      break;
    }
  }

  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let dir = '';

    for (const gp of pads) {
      if (!gp || !gp.connected) continue;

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
    cursorEl.style.display = 'block';
    updateCursor();
  });

  window.addEventListener('gamepaddisconnected', function () {
    if (cursorEl) cursorEl.style.display = 'none';
  });

  window.addEventListener('load', function () {
    createCursor();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (gp && gp.connected) {
        cursorEl.style.display = 'block';
        updateCursor();
        break;
      }
    }
  });

  requestAnimationFrame(poll);
})();