// ======================================================
// DRAVY LOGIC — ADVANCED MASTER PROFILE ENGINE
// Version 3.0 | Custom Photo + Old profile data compatible
// ======================================================

(function () {
  'use strict';

  var STORAGE_KEY = 'dravy_profile';

  var AVATAR_STYLES = [
    'adventurer', 'lorelei', 'pixel-art',
    'bottts', 'fun-emoji', 'micah'
  ];

  var AVATAR_COLORS = [
    '#ffb84d', '#4ade80', '#60a5fa',
    '#f472b6', '#a78bfa', '#fb7185', '#19d3e6'
  ];

  var DEFAULT_PROFILE = {
    name: 'Guest',
    style: 'adventurer',
    seed: 'BrainRush123',
    color: '#ffb84d',
    highScore: 0,
    totalGames: 0,

    // કસ્ટમ ફોટો વાપરવો હોય તો true રાખો (ડિફોલ્ટ: true)
    customPhoto: true,

    // Advanced profile fields
    xp: 0,
    level: 1,
    wins: 0,
    losses: 0,
    playtimeSeconds: 0,
    games: {},
    achievements: []
  };

  function number(value) {
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function cleanProfile(profile) {
    var p = Object.assign({}, DEFAULT_PROFILE, profile || {});

    if (!AVATAR_STYLES.includes(p.style)) {
      p.style = DEFAULT_PROFILE.style;
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(p.color || '')) {
      p.color = DEFAULT_PROFILE.color;
    }

    p.name = String(p.name || 'Guest').trim().slice(0, 24) || 'Guest';
    p.seed = String(p.seed || 'BrainRush123').slice(0, 60);

    p.highScore = number(p.highScore);
    p.totalGames = number(p.totalGames);
    p.xp = number(p.xp);
    p.wins = number(p.wins);
    p.losses = number(p.losses);
    p.playtimeSeconds = number(p.playtimeSeconds);

    p.games = p.games && typeof p.games === 'object' ? p.games : {};
    p.achievements = Array.isArray(p.achievements) ? p.achievements : [];

    // જૂના ડેટામાં customPhoto ન હોય તો true (કસ્ટમ ફોટો) રાખો
    p.customPhoto = (p.customPhoto === undefined) ? true : !!p.customPhoto;

    p.level = Math.floor(p.xp / 100) + 1;

    return p;
  }

  function getProfile() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return cleanProfile(DEFAULT_PROFILE);
      return cleanProfile(JSON.parse(saved));
    } catch (e) {
      return cleanProfile(DEFAULT_PROFILE);
    }
  }

  function saveProfile(profile) {
    try {
      var current = getProfile();
      var updated = cleanProfile(Object.assign({}, current, profile || {}));

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      window.dispatchEvent(new CustomEvent('dravyProfileUpdated', {
        detail: updated
      }));

      return updated;
    } catch (e) {
      console.error('DRAVY Profile save error:', e);
      return getProfile();
    }
  }

  // અવતારનું URL મેળવો
  function getAvatarURL(profile) {
    var p = cleanProfile(profile || getProfile());

    if (p.customPhoto) {
      return 'my-avatar.png'; // અગાઉ 'my-avatar.jpg' હતું
    }

    // 2. નહીંતર DiceBear એવતાર વાપરો
    var bg = p.color.replace('#', '');
    return 'https://api.dicebear.com/11.x/' + p.style +
      '/svg?seed=' + encodeURIComponent(p.seed) +
      '&backgroundColor=' + bg;
  }

  function renderAvatar(elementId, size) {
    var el = document.getElementById(elementId);
    if (!el) return;

    var p = getProfile();
    size = Number(size) || 80;

    var img = document.createElement('img');
    img.src = getAvatarURL(p);
    img.width = size;
    img.height = size;
    img.alt = 'Player Avatar';
    img.style.cssText =
      'width:' + size + 'px;height:' + size + 'px;' +
      'border-radius:50%;background:#1a2332;' +
      'border:3px solid ' + p.color + ';' +
      'padding:4px;object-fit:cover;';

    el.replaceChildren(img);
  }

  function unlockAchievement(profile, id) {
    if (!profile.achievements.includes(id)) {
      profile.achievements.push(id);
    }
  }

  function recordGame(gameId, result) {
    result = result || {};

    var p = getProfile();
    var id = String(gameId || 'unknown')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 40) || 'unknown';

    var score = number(result.score);
    var duration = number(result.durationSeconds);
    var won = result.won === true;

    p.totalGames += 1;
    p.xp += 10 + Math.floor(score);
    p.level = Math.floor(p.xp / 100) + 1;
    p.playtimeSeconds += duration;

    if (won) p.wins += 1;
    else p.losses += 1;

    if (score > p.highScore) {
      p.highScore = score;
    }

    if (!p.games[id]) {
      p.games[id] = {
        plays: 0,
        wins: 0,
        losses: 0,
        highScore: 0,
        totalScore: 0,
        playtimeSeconds: 0
      };
    }

    var g = p.games[id];
    g.plays += 1;
    g.wins += won ? 1 : 0;
    g.losses += won ? 0 : 1;
    g.totalScore += score;
    g.playtimeSeconds += duration;

    if (score > g.highScore) {
      g.highScore = score;
    }

    if (p.totalGames >= 1) unlockAchievement(p, 'first_game');
    if (p.totalGames >= 10) unlockAchievement(p, 'games_10');
    if (p.totalGames >= 50) unlockAchievement(p, 'games_50');
    if (p.wins >= 5) unlockAchievement(p, 'wins_5');
    if (p.xp >= 500) unlockAchievement(p, 'xp_500');
    if (score >= 10) unlockAchievement(p, 'score_10');

    p.level = Math.floor(p.xp / 100) + 1;

    saveProfile(p);
    return p;
  }

  function injectProfileBadge() {
    if (!document.body || document.getElementById('profileBadge')) return;

    var p = getProfile();

    var badge = document.createElement('a');
    badge.id = 'profileBadge';
    badge.href = 'profile.html';
    badge.title = 'Player Profile';
    badge.style.cssText =
      'position:fixed;right:16px;top:16px;' +
      'display:flex;align-items:center;gap:8px;' +
      'background:#102338;border:2px solid ' + p.color + ';' +
      'border-radius:50px;padding:5px 12px 5px 5px;' +
      'text-decoration:none;color:#eaf5ff;' +
      'font-family:inherit;font-size:12px;font-weight:800;' +
      'box-shadow:0 4px 15px rgba(0,0,0,.45);' +
      'z-index:9999;transition:transform .2s;';

    var img = document.createElement('img');
    img.src = getAvatarURL(p);
    img.width = 32;
    img.height = 32;
    img.alt = '';
    img.style.cssText =
      'width:32px;height:32px;border-radius:50%;' +
      'background:#1a2332;object-fit:cover;';

    var label = document.createElement('span');
    label.textContent = p.name + ' · Lv.' + p.level;

    badge.appendChild(img);
    badge.appendChild(label);

    badge.addEventListener('mouseenter', function () {
      badge.style.transform = 'scale(1.06)';
    });

    badge.addEventListener('mouseleave', function () {
      badge.style.transform = 'scale(1)';
    });

    document.body.appendChild(badge);
  }

  function refreshProfileBadge() {
    var oldBadge = document.getElementById('profileBadge');
    if (oldBadge) oldBadge.remove();
    injectProfileBadge();
  }

  // જૂના HTML પેજ સાથે compatibility માટે global functions.
  window.AVATAR_STYLES = AVATAR_STYLES;
  window.AVATAR_COLORS = AVATAR_COLORS;
  window.DEFAULT_PROFILE = DEFAULT_PROFILE;

  window.getProfile = getProfile;
  window.saveProfile = saveProfile;
  window.getAvatarURL = getAvatarURL;
  window.renderAvatar = renderAvatar;
  window.injectProfileBadge = injectProfileBadge;

  // નવા advanced API.
  window.DravyProfile = {
    getProfile: getProfile,
    saveProfile: saveProfile,
    getAvatarURL: getAvatarURL,
    renderAvatar: renderAvatar,
    recordGame: recordGame,
    refreshBadge: refreshProfileBadge,
    avatarStyles: AVATAR_STYLES,
    avatarColors: AVATAR_COLORS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectProfileBadge);
  } else {
    injectProfileBadge();
  }

  window.addEventListener('dravyProfileUpdated', refreshProfileBadge);

})();