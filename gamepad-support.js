// ================= UNIVERSAL GAMEPAD SUPPORT =================
(function () {
  if (window.__gamepadSupportLoaded) return;
  window.__gamepadSupportLoaded = true;

  const DEADZONE = 0.35;
  let lastDir = '';
  let repeatTimer = null;

  function fireKey(key) {
    const event = new KeyboardEvent('keydown', { key: key, bubbles: true });
    document.dispatchEvent(event);
  }

  function releaseKey(key) {
    const event = new KeyboardEvent('keyup', { key: key, bubbles: true });
    document.dispatchEvent(event);
  }

  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let dir = '';

    for (const gp of pads) {
      if (!gp) continue;

      const ax = gp.axes[0] || 0;
      const ay = gp.axes[1] || 0;

      if (ax < -DEADZONE || (gp.buttons[14] && gp.buttons[14].pressed)) dir = 'ArrowLeft';
      else if (ax > DEADZONE || (gp.buttons[15] && gp.buttons[15].pressed)) dir = 'ArrowRight';
      else if (ay < -DEADZONE || (gp.buttons[12] && gp.buttons[12].pressed)) dir = 'ArrowUp';
      else if (ay > DEADZONE || (gp.buttons[13] && gp.buttons[13].pressed)) dir = 'ArrowDown';
      else if (gp.buttons[0] && gp.buttons[0].pressed) dir = 'Enter';
      else if (gp.buttons[1] && gp.buttons[1].pressed) dir = 'Escape';

      if (dir && dir !== lastDir) {
        releaseKey(lastDir);
        fireKey(dir);
        lastDir = dir;
      } else if (!dir && lastDir) {
        releaseKey(lastDir);
        lastDir = '';
      }
    }
    requestAnimationFrame(poll);
  }

  requestAnimationFrame(poll);
})();