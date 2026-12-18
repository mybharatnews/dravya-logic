// ================= DRAVY LOGIC — UNIVERSAL GAME UPGRADER =================
(function () {
  if (window.__gameUpgraderLoaded) return;
  window.__gameUpgraderLoaded = true;

  // 1. પ્રોફાઇલ અવતાર મેળવો
  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem('dravy_profile') || '{}');
    } catch (e) { return {}; }
  }

  function getAvatarURL() {
    var p = getProfile();
    var style = p.style || 'adventurer';
    var seed = p.seed || 'BrainRush123';
    return 'https://api.dicebear.com/11.x/' + style + '/svg?seed=' + encodeURIComponent(seed);
  }

  // 2. ગ્લો + પાર્ટિકલ ઇફેક્ટ
  function createParticle(x, y, color) {
    var p = document.createElement('div');
    p.style.cssText =
      'position:fixed;width:8px;height:8px;border-radius:50%;pointer-events:none;' +
      'background:' + (color || '#ffc94a') + ';left:' + x + 'px;top:' + y + 'px;' +
      'z-index:99999;transition:transform .6s ease-out, opacity .6s;';
    document.body.appendChild(p);
    requestAnimationFrame(function () {
      p.style.transform = 'translate(' + (Math.random() * 80 - 40) + 'px,' + (Math.random() * 80 - 40) + 'px) scale(0)';
      p.style.opacity = '0';
    });
    setTimeout(function () { p.remove(); }, 650);
  }

  // 3. ક્લિક પર ઇફેક્ટ ઉમેરો
  document.addEventListener('pointerdown', function (e) {
    var target = e.target;
    if (target.tagName === 'BUTTON' || target.classList.contains('cell') || target.classList.contains('game-card')) {
      for (var i = 0; i < 6; i++) {
        createParticle(e.clientX, e.clientY, ['#ffc94a', '#19d3e6', '#35d49a'][i % 3]);
      }
      if (navigator.vibrate) navigator.vibrate(10);
    }
  }, { passive: true });

  // 4. સ્ક્રીન પર નાનું પ્લેયર અવતાર બેજ
  function addAvatarBadge() {
    if (document.getElementById('upAvatarBadge')) return;
    var p = getProfile();
    var badge = document.createElement('div');
    badge.id = 'upAvatarBadge';
    badge.style.cssText =
      'position:fixed;left:12px;bottom:12px;z-index:99998;display:flex;align-items:center;gap:6px;' +
      'background:rgba(16,35,56,0.9);border:2px solid ' + (p.color || '#ffc94a') + ';' +
      'border-radius:50px;padding:4px 10px 4px 4px;box-shadow:0 4px 14px rgba(0,0,0,.5);' +
      'font-family:Segoe UI,sans-serif;font-size:11px;font-weight:800;color:#eaf5ff;pointer-events:none;';
    badge.innerHTML =
      '<img src="' + getAvatarURL() + '" width="26" height="26" style="border-radius:50%;background:#0a1420;">' +
      '<span>' + (p.name || 'Guest') + '</span>';
    document.body.appendChild(badge);
  }

  // 5. બેકગ્રાઉન્ડમાં તારાઓ/નિયોન ગ્રીડ
  function addNeonBg() {
    if (document.getElementById('upNeonBg')) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'upNeonBg';
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:.35;';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var W = canvas.width = window.innerWidth;
    var H = canvas.height = window.innerHeight;
    var stars = [];
    for (var i = 0; i < 60; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.5 + 0.5, s: Math.random() * 0.5 + 0.2
      });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (st) {
        st.y += st.s;
        if (st.y > H) st.y = 0;
        ctx.fillStyle = 'rgba(25,211,230,' + (0.4 + Math.random() * 0.4) + ')';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('resize', function () {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    });
  }

  // 6. કોમ્બો સિસ્ટમ (સુરક્ષિત)
  var comboCount = 0;
  var comboTimer = null;
  function showCombo() {
    comboCount++;
    if (comboCount >= 3) {
      var badge = document.getElementById('upComboBadge');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'upComboBadge';
        badge.style.cssText =
          'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);' +
          'background:linear-gradient(135deg,#ffc94a,#e67e22);color:#1a1200;' +
          'padding:10px 22px;border-radius:18px;font-weight:900;font-size:22px;' +
          'z-index:99999;pointer-events:none;transition:transform .25s;font-family:Segoe UI,sans-serif;';
        document.body.appendChild(badge);
      }
      badge.textContent = 'COMBO x' + comboCount;
      badge.style.transform = 'translate(-50%,-50%) scale(1)';
      clearTimeout(comboTimer);
      comboTimer = setTimeout(function () {
        badge.style.transform = 'translate(-50%,-50%) scale(0)';
        comboCount = 0;
      }, 800);
    }
  }

  // સીધા ક્લિક પર કોમ્બો વધારો (Storage ઓવરરાઇડ કરવાની જરૂર નથી)
  document.addEventListener('pointerdown', function (e) {
    if (e.target.tagName === 'BUTTON' || e.target.classList.contains('cell')) {
      showCombo();
    }
  }, { passive: true });
  // ગેમમાં થતા સ્કોર અપડેટ પકડો
  var origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (k.indexOf('score') !== -1 || k.indexOf('best') !== -1) showCombo();
    return origSetItem.apply(this, arguments);
  };

  // 7. શરૂઆતમાં બધું ચાલુ કરો
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    addAvatarBadge();
    addNeonBg();
    console.log('✅ DRAVY LOGIC Game Upgrader Loaded');
  }
})();