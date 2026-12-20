// ================= DRAVY LOGIC — PWA INSTALL HELPER =================
(function () {
  if (window.__pwaInstallLoaded) return;
  window.__pwaInstallLoaded = true;

  let deferredPrompt = null;
  let installBtn = null;

  function createInstallBtn() {
    if (document.getElementById('pwaInstallBtn')) return;

    installBtn = document.createElement('button');
    installBtn.id = 'pwaInstallBtn';
    installBtn.textContent = '⬇️ Install App';
    installBtn.style.cssText =
      'position:fixed;bottom:76px;right:14px;' +
      'display:none;align-items:center;gap:6px;' +
      'padding:10px 16px;border:none;border-radius:50px;' +
      'background:linear-gradient(135deg,#ffc94a,#ff7a2f);' +
      'color:#0a0e17;font-weight:800;font-size:13px;' +
      'box-shadow:0 4px 15px rgba(0,0,0,0.45);' +
      'cursor:pointer;z-index:9998;';
    document.body.appendChild(installBtn);

    installBtn.addEventListener('click', async function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          console.log('App installed');
        }
        deferredPrompt = null;
        installBtn.style.display = 'none';
      } else {
        alert('તમારા બ્રાઉઝરમાં Install મેનુ ઉપલબ્ધ નથી.\nChrome મેનુ (⋮) → Install page as app વાપરો.');
      }
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    createInstallBtn();
    if (installBtn) installBtn.style.display = 'flex';
  });

  window.addEventListener('appinstalled', function () {
    if (installBtn) installBtn.style.display = 'none';
  });

  // જો બ્રાઉઝર પ્રોમ્પ્ટ ન આપે તો પણ બટન દેખાડો (મેન્યુઅલ ઇન્સ્ટોલ માટે)
  window.addEventListener('load', function () {
    setTimeout(function () {
      createInstallBtn();
      // જો પહેલેથી ઇન્સ્ટોલ થયેલું ન હોય તો બટન દેખાડો
      if (window.matchMedia('(display-mode: standalone)').matches) return;
      if (installBtn && installBtn.style.display !== 'flex') {
        installBtn.style.display = 'flex';
      }
    }, 1500);
  });
})();