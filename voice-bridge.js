// ================= DRAVY LOGIC — VOICE BRIDGE =================
// દરેક ગેમમાં વોઇસ ચેટ ઓટોમેટિક ચાલુ કરે છે

(function () {
  // જો પહેલેથી લોડ થયું હોય તો ફરી ન ચલાવો
  if (window.__voiceBridgeLoaded) return;
  window.__voiceBridgeLoaded = true;

  var STORAGE_KEY = 'dravy_voice_room';
  var peer = null;
  var currentCall = null;
  var localStream = null;
  var muted = false;
  var roomCode = localStorage.getItem(STORAGE_KEY) || '';

  // PeerJS લાઇબ્રેરી ડાયનેમિકલી લોડ કરો
  function loadPeerJS(callback) {
    if (window.Peer) { callback(); return; }
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
    s.onload = callback;
    s.onerror = function () { console.warn('PeerJS load failed'); };
    document.head.appendChild(s);
  }

  function getProfileName() {
    try {
      var p = JSON.parse(localStorage.getItem('dravy_profile') || '{}');
      return p.name || 'Player';
    } catch (e) { return 'Player'; }
  }

  async function getMic() {
  if (localStream) return localStream;
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('આ બ્રાઉઝરમાં માઇક્રોફોન સપોર્ટ નથી');
    }
    localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    return localStream;
  } catch (e) {
    var msg = 'માઇક્રોફોન પરમિશન જરૂરી છે';
    if (e.name === 'NotAllowedError') msg = 'તમે માઇક્રોફોન પરમિશન નકારી છે';
    else if (e.name === 'NotFoundError') msg = 'માઇક્રોફોન મળ્યો નહીં';
    else if (e.name === 'SecurityError') msg = 'file:// પર માઇક્રોફોન ચાલતો નથી — Live Server વાપરો';
    setStatus(msg, '#ff667a');
    throw e;
  }
}

  function createVoiceUI() {
    if (document.getElementById('voiceBridgeUI')) return;

    var ui = document.createElement('div');
    ui.id = 'voiceBridgeUI';
    ui.style.cssText =
      'position:fixed;right:14px;bottom:14px;z-index:99999;' +
      'display:flex;flex-direction:column;align-items:flex-end;gap:8px;' +
      'font-family:"Segoe UI",Tahoma,sans-serif;';

    ui.innerHTML =
      '<div id="voicePanel" style="display:none;background:#102338;border:1px solid #29465d;' +
      'border-radius:14px;padding:14px;width:260px;box-shadow:0 10px 30px rgba(0,0,0,.6);color:#eaf5ff;">' +
        '<div style="font-size:13px;font-weight:900;color:#ffc94a;margin-bottom:10px;">🎙️ Voice Chat</div>' +
        '<div style="font-size:11px;color:#91aabd;margin-bottom:6px;">રૂમ કોડ:</div>' +
        '<div id="vbRoomCode" style="background:#0a1420;border:1px dashed #19d3e6;border-radius:10px;' +
        'padding:10px;text-align:center;font-weight:900;color:#19d3e6;letter-spacing:1px;font-size:15px;">—</div>' +
        '<div id="vbStatus" style="font-size:11px;color:#91aabd;margin-top:10px;text-align:center;line-height:1.5;">' +
        'કોડ શેર કરો અને મિત્રને જોડાવા કહો</div>' +
        '<input id="vbJoinCode" type="text" placeholder="મિત્રનો કોડ નાખો" maxlength="12" ' +
        'style="width:100%;margin-top:10px;padding:9px 10px;border-radius:9px;border:1px solid #29465d;' +
        'background:#0a1420;color:#eaf5ff;font-size:12px;outline:none;box-sizing:border-box;">' +
        '<button id="vbJoinBtn" style="width:100%;margin-top:8px;padding:9px;border:none;border-radius:9px;' +
        'background:#1f3a52;color:#eaf5ff;font-weight:800;font-size:12px;cursor:pointer;">🔗 જોડાઓ</button>' +
        '<div style="display:flex;gap:6px;margin-top:8px;">' +
          '<button id="vbMuteBtn" style="flex:1;padding:8px;border:1px solid #29465d;border-radius:9px;' +
          'background:#1f3a52;color:#eaf5ff;font-weight:800;font-size:11px;cursor:pointer;">Mute</button>' +
          '<button id="vbLeaveBtn" style="flex:1;padding:8px;border:none;border-radius:9px;' +
          'background:#ff667a;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">બંધ કરો</button>' +
        '</div>' +
        '<div style="font-size:10px;color:#91aabd;margin-top:8px;text-align:center;">' +
        'બંને મિત્રો એક જ ગેમમાં હોય તો સાથે વાત થશે</div>' +
      '</div>' +
      '<button id="voiceToggleBtn" style="background:linear-gradient(135deg,#ffc94a,#e67e22);' +
      'color:#1a1200;border:none;border-radius:50px;padding:12px 18px;font-weight:900;font-size:13px;' +
      'cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.5);">🎙️ Voice</button>' +
      '<audio id="vbRemoteAudio" autoplay></audio>';

    document.body.appendChild(ui);

    var panel = document.getElementById('voicePanel');
    var toggleBtn = document.getElementById('voiceToggleBtn');
    var roomCodeEl = document.getElementById('vbRoomCode');
    var statusEl = document.getElementById('vbStatus');
    var joinCodeInput = document.getElementById('vbJoinCode');
    var joinBtn = document.getElementById('vbJoinBtn');
    var muteBtn = document.getElementById('vbMuteBtn');
    var leaveBtn = document.getElementById('vbLeaveBtn');
    var remoteAudio = document.getElementById('vbRemoteAudio');

    function setStatus(msg, color) {
      statusEl.textContent = msg;
      statusEl.style.color = color || '#91aabd';
    }

    toggleBtn.onclick = function () {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      if (panel.style.display === 'block' && !roomCode) {
        // પહેલી વાર ખોલ્યું → નવો રૂમ બનાવો
        startHosting();
      }
    };

    async function startHosting() {
      try {
        await getMic();
        loadPeerJS(function () {
          var code = 'DRAVY-' + Math.floor(1000 + Math.random() * 9000);
          roomCode = code;
          localStorage.setItem(STORAGE_KEY, code);
          roomCodeEl.textContent = code;

          peer = new Peer(code, { debug: 0 });
          peer.on('open', function () {
            setStatus('રૂમ તૈયાર છે! કોડ શેર કરો.', '#35d49a');
          });
          peer.on('call', function (call) {
            call.answer(localStream);
            currentCall = call;
            call.on('stream', function (remoteStream) {
              remoteAudio.srcObject = remoteStream;
              setStatus('મિત્ર જોડાયો! વાત કરો 🎉', '#35d49a');
            });
            call.on('close', function () {
              setStatus('મિત્ર ડિસ્કનેક્ટ થયો', '#ff667a');
            });
          });
          peer.on('error', function (err) {
            setStatus('ભૂલ: ' + err.type, '#ff667a');
          });
        });
      } catch (e) {
        setStatus('માઇક્રોફોન પરમિશન જરૂરી છે', '#ff667a');
      }
    }

    joinBtn.onclick = async function () {
      var code = joinCodeInput.value.trim().toUpperCase();
      if (!code) { setStatus('કોડ નાખો', '#ff667a'); return; }
      try {
        await getMic();
        loadPeerJS(function () {
          peer = new Peer({ debug: 0 });
          peer.on('open', function () {
            var call = peer.call(code, localStream);
            if (!call) { setStatus('રૂમ મળ્યો નહીં', '#ff667a'); return; }
            currentCall = call;
            roomCode = code;
            localStorage.setItem(STORAGE_KEY, code);
            roomCodeEl.textContent = code;
            call.on('stream', function (remoteStream) {
              remoteAudio.srcObject = remoteStream;
              setStatus('જોડાયા! વાત કરો 🎉', '#35d49a');
            });
            call.on('close', function () {
              setStatus('કૉલ બંધ થયો', '#ff667a');
            });
          });
          peer.on('error', function (err) {
            setStatus('ભૂલ: ' + err.type, '#ff667a');
          });
        });
      } catch (e) {
        setStatus('માઇક્રોફોન પરમિશન જરૂરી છે', '#ff667a');
      }
    };

    muteBtn.onclick = function () {
      if (!localStream) return;
      muted = !muted;
      localStream.getAudioTracks().forEach(function (t) { t.enabled = !muted; });
      muteBtn.textContent = muted ? 'Unmute' : 'Mute';
      muteBtn.style.background = muted ? '#ff667a' : '#1f3a52';
    };

    leaveBtn.onclick = function () {
      if (currentCall) currentCall.close();
      if (peer) peer.destroy();
      if (localStream) localStream.getTracks().forEach(function (t) { t.stop(); });
      localStream = null;
      currentCall = null;
      peer = null;
      roomCode = '';
      localStorage.removeItem(STORAGE_KEY);
      remoteAudio.srcObject = null;
      roomCodeEl.textContent = '—';
      setStatus('કૉલ બંધ થયો');
    };

    // જો પહેલેથી રૂમ કોડ સેવ હોય તો દેખાડો
    if (roomCode) {
      roomCodeEl.textContent = roomCode;
      setStatus('જૂનો રૂમ કોડ મળ્યો. ફરી જોડાવા Voice દબાવો.');
    }
  }

  // પેજ લોડ થાય ત્યારે UI બનાવો
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createVoiceUI);
  } else {
    createVoiceUI();
  }
})();