
/* =====================================================
   DRAVY LOGIC — ADVANCED PLAYER PROFILE SYSTEM
   Version 2.0
   Avatar | XP | Level | Wins | High Score | Dashboard
===================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "dravy_profile";

  const AVATAR_STYLES = [
    "adventurer",
    "lorelei",
    "pixel-art",
    "bottts",
    "fun-emoji",
    "micah"
  ];

  const AVATAR_COLORS = [
    "#ffb84d",
    "#4ade80",
    "#60a5fa",
    "#f472b6",
    "#a78bfa",
    "#fb7185",
    "#19d3e6"
  ];

  const DEFAULT_PROFILE = {
    name: "Guest",
    style: "adventurer",
    seed: "BrainRush123",
    color: "#ffb84d",

    highScore: 0,
    totalGames: 0,
    totalWins: 0,
    totalLosses: 0,

    xp: 0,
    level: 1,
    totalPlayTime: 0,

    games: {},
    achievements: [],
    createdAt: new Date().toISOString(),
    lastPlayed: null
  };

  // ================= PROFILE DATA =================

  function getProfile() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return { ...DEFAULT_PROFILE };
      }

      const profile = JSON.parse(saved);

      return {
        ...DEFAULT_PROFILE,
        ...profile,
        games: profile.games || {},
        achievements: profile.achievements || []
      };

    } catch (error) {
      console.error("Profile loading error:", error);
      return { ...DEFAULT_PROFILE };
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(profile)
      );

      window.dispatchEvent(
        new CustomEvent("dravyProfileUpdated", {
          detail: profile
        })
      );

      return true;

    } catch (error) {
      console.error("Profile save error:", error);
      return false;
    }
  }

  // ================= AVATAR =================

  function getAvatarURL(profile) {
    const p = profile || getProfile();

    const style = AVATAR_STYLES.includes(p.style)
      ? p.style : "adventurer";

    const seed = encodeURIComponent(p.seed || "BrainRush123");

    const color = (p.color || "#ffb84d").replace("#", "");

    return (
      "https://api.dicebear.com/9.x/" +
      style +
      "/svg?seed=" +
      seed +
      "&backgroundColor=" +
      color
    );
  }

  function renderAvatar(elementId, size = 80) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const p = getProfile();

    const img = document.createElement("img");

    img.src = getAvatarURL(p);
    img.width = size;
    img.height = size;
    img.alt = "Player Avatar";

    img.style.cssText = `
      border-radius:50%;
      background:#1a2332;
      border:3px solid ${p.color};
      padding:4px;
      object-fit:cover;
    `;

    el.replaceChildren(img);
  }

  // ================= XP & LEVEL =================

  function calculateLevel(xp) {
    return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
  }

  function getXPForNextLevel(level) {
    return level * level * 100;
  }

  // ================= ACHIEVEMENTS =================

  function checkAchievements(p) {

    const achievements = [
      {
        id: "first_game",
        name: "First Game",
        icon: "🎮",
        condition: p.totalGames >= 1
      },
      {
        id: "winner",
        name: "First Victory",
        icon: "🏆",
        condition: p.totalWins >= 1
      },
      {
        id: "five_games",
        name: "Game Lover",
        icon: "🎯",
        condition: p.totalGames >= 5
      },
      {
        id: "ten_wins",
        name: "Champion",
        icon: "🥇",
        condition: p.totalWins >= 10
      },
      {
        id: "score_1000",
        name: "High Scorer",
        icon: "⭐",
        condition: p.highScore >= 1000
      },
      {
        id: "level_5",
        name: "Super Player",
        icon: "👑",
        condition: p.level >= 5
      },
      {
        id: "level_10",
        name: "Legend",
        icon: "💎",
        condition: p.level >= 10
      }
    ];

    achievements.forEach(a => {
      if (
        a.condition &&
        !p.achievements.includes(a.id)
      ) {
        p.achievements.push(a.id);
      }
    });
  }

  // ================= RECORD GAME =================

  function recordGame(options = {}) {

    const p = getProfile();

    const score = Math.max(
      0,
      Number(options.score) || 0
    );

    const won = options.won === true;

    const gameName = String(
      options.gameName || "Other Game"
    ).slice(0, 60);

    const playTime = Math.max(
      0,
      Number(options.playTime) || 0
    );

    p.totalGames++;

    if (won) {
      p.totalWins++;
    } else {
      p.totalLosses++;
    }

    if (score > p.highScore) {
      p.highScore = score;
    }

    p.totalPlayTime += playTime;

    p.xp += Math.max(
      10,
      Math.floor(score / 10) + (won ? 50 : 10)
    );

    p.level = calculateLevel(p.xp);

    if (!p.games[gameName]) {
      p.games[gameName] = {
        played: 0,
        wins: 0,
        highScore: 0
      };
    }

    p.games[gameName].played++;

    if (won) {
      p.games[gameName].wins++;
    }

    if (score > p.games[gameName].highScore) {
      p.games[gameName].highScore = score;
    }

    p.lastPlayed = new Date().toISOString();

    checkAchievements(p);

    saveProfile(p);

    return p;
  }

  // ================= PLAYER SETTINGS =================

  function setName(name) {

    const p = getProfile();

    const cleanName = String(name || "")
      .trim()
      .slice(0, 20);

    if (!cleanName) return false;

    p.name = cleanName;

    saveProfile(p);

    return true;
  }

  function setAvatar(style, color, seed) {

    const p = getProfile();

    if (AVATAR_STYLES.includes(style)) {
      p.style = style;
    }

    if (AVATAR_COLORS.includes(color)) {
      p.color = color;
    }

    if (seed) {
      p.seed = String(seed).slice(0, 50);
    }

    saveProfile(p);

    return p;
  }

  // ================= DASHBOARD CSS =================

  function addStyles() {

    if (document.getElementById("dravyProfileCSS")) return;

    const css = document.createElement("style");

    css.id = "dravyProfileCSS";

    css.textContent = `

      #dravyProfileBadge {
        position:fixed;
        top:15px;
        right:15px;
        z-index:99999;
        display:flex;
        align-items:center;
        gap:9px;
        padding:6px 13px 6px 6px;
        background:#102338;
        border:2px solid var(--dravy-color,#ffb84d);
        border-radius:50px;
        color:white;
        font-size:13px;
        font-weight:800;
        cursor:pointer;
        box-shadow:0 5px 20px #0008;
        font-family:Arial,sans-serif;
      }

      #dravyProfileBadge img {
        width:35px;
        height:35px;
        border-radius:50%;
        background:#1a2332;
      }

      #dravyProfileOverlay {
        position:fixed;
        inset:0;
        z-index:100000;
        background:rgba(0,0,0,.82);
        display:none;
        align-items:center;
        justify-content:center;
        padding:15px;
        overflow:auto;
        font-family:Arial,sans-serif;
      }

      #dravyProfileCard {
        width:min(470px,100%);
        max-height:90vh;
        overflow-y:auto;
        background:linear-gradient(145deg,#102338,#172d48);
        border:2px solid var(--dravy-color,#ffb84d);
        border-radius:24px;
        padding:22px;
        color:#fff;
        box-shadow:0 20px 70px #0009;
        box-sizing:border-box;
      }

      #dravyProfileCard * {
        box-sizing:border-box;
      }

      .dravyTitle {
        text-align:center;
        font-size:23px;
        font-weight:900;
        color:#ffcf70;
        margin-bottom:18px;
      }

      .dravyHero {
        text-align:center;
        padding:15px;
        background:#ffffff0b;
        border-radius:18px;
      }

      .dravyHero img {
        width:100px;
        height:100px;
        border-radius:50%;
        border:4px solid var(--dravy-color);
        background:#1a2332;
      }

      .dravyHero h2 {
        margin:10px 0 4px;
      }

      .dravyLevel {
        color:#ffcf70;
        font-weight:bold;
      }

      .dravyXPBar {
        height:11px;
        background:#ffffff20;
        border-radius:20px;
        overflow:hidden;
        margin-top:10px;
      }

      .dravyXPFill {
        height:100%;
        background:linear-gradient(90deg,#ffb84d,#f472b6);
        border-radius:20px;
      }

      .dravyStats {
        display:grid;
        grid-template-columns:repeat(2,1fr);
        gap:10px;
        margin:15px 0;
      }

      .dravyStat {
        background:#ffffff10;
        border:1px solid #ffffff15;
        border-radius:14px;
        padding:13px 8px;
        text-align:center;
      }

      .dravyStat strong {
        display:block;
        color:#ffcf70;
        font-size:22px;
      }

      .dravyStat small {
        color:#b9cce0;
      }

      .dravySection {
        margin-top:17px;
        font-weight:bold;
        color:#ffcf70;
      }

      .dravyInput {
        width:100%;
        padding:12px;
        margin-top:8px;
        border:1px solid #45617d;
        border-radius:10px;
        background:#0b1c30;
        color:white;
        font-size:15px;
      }

      .dravyColors {
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        margin-top:12px;
      }

      .dravyColor {
        width:34px;
        height:34px;
        border-radius:50%;
        border:3px solid transparent;
        cursor:pointer;
      }

      .dravyColor.selected {
        border-color:white;
        transform:scale(1.12);
      }

      .dravyBtn {
        border:0;
        border-radius:12px;
        padding:12px 16px;
        cursor:pointer;
        font-weight:800;
        margin-top:12px;
      }

      .dravySave {
        background:#ffb84d;
        color:#17202c;
        width:100%;
      }

      .dravyClose {
        background:#344b64;
        color:white;
        width:100%;
      }

      .dravyAchievements {
        display:flex;
        flex-wrap:wrap;
        gap:8px;
        margin-top:10px;
      }

      .dravyAchievement {
        background:#ffffff12;
        border:1px solid #ffffff20;
        border-radius:10px;
        padding:9px;
        font-size:12px;
      }

      .dravyLocked {
        opacity:.35;
      }

      @media(max-width:480px) {
        #dravyProfileBadge {
          top:8px;
          right:8px;
          font-size:11px;
        }

        #dravyProfileCard {
          padding:15px;
        }
      }
    `;

    document.head.appendChild(css);
  }

  // ================= DASHBOARD =================

  function openDashboard() {

    let overlay = document.getElementById(
      "dravyProfileOverlay"
    );

    if (!overlay) return;

    updateDashboard();

    overlay.style.display = "flex";
  }

  function closeDashboard() {

    const overlay = document.getElementById(
      "dravyProfileOverlay"
    );

    if (overlay) overlay.style.display = "none";
  }

  function updateDashboard() {

    const p = getProfile();

    const card = document.getElementById(
      "dravyProfileCard"
    );

    if (!card) return;

    const nextXP = getXPForNextLevel(p.level);

    const currentLevelXP = (p.level - 1) ** 2 * 100;

    const progress = Math.min(
      100,
      Math.max(
        0,
        ((p.xp - currentLevelXP) /
        (nextXP - currentLevelXP)) * 100
      )
    );

    const allAchievements = [
      ["first_game","🎮","First Game"],
      ["winner","🏆","First Victory"],
      ["five_games","🎯","5 Games"],
      ["ten_wins","🥇","10 Wins"],
      ["score_1000","⭐","High Scorer"],
      ["level_5","👑","Level 5"],
      ["level_10","💎","Legend"]
    ];

    const achievementHTML = allAchievements.map(a => {

      const unlocked = p.achievements.includes(a[0]);

      return `
        <div class="dravyAchievement ${unlocked ? "" : "dravyLocked"}">
          ${a[1]} ${a[2]}
          ${unlocked ? "✓" : "🔒"}
        </div>
      `;

    }).join("");

    card.innerHTML = `

      <div class="dravyTitle">
        🧠 DRAVY LOGIC PROFILE
      </div>

      <div class="dravyHero">

        <img id="dravyDashAvatar"
          src="${getAvatarURL(p)}"
          alt="Player Avatar">

        <h2>${escapeHTML(p.name)}</h2>

        <div class="dravyLevel">
          ⭐ LEVEL ${p.level}
        </div>

        <div class="dravyXPBar">
          <div class="dravyXPFill"
            style="width:${progress}%">
          </div>
        </div>

        <small>
          ${p.xp} XP · ${Math.round(progress)}% to next level
        </small>

      </div>

      <div class="dravyStats">

        <div class="dravyStat">
          <strong>${p.totalGames}</strong>
          <small>Total Games</small>
        </div>

        <div class="dravyStat">
          <strong>${p.totalWins}</strong>
          <small>Total Wins</small>
        </div>

        <div class="dravyStat">
          <strong>${p.totalLosses}</strong>
          <small>Total Losses</small>
        </div>

        <div class="dravyStat">
          <strong>${p.highScore}</strong>
          <small>High Score</small>
        </div>

        <div class="dravyStat">
          <strong>${p.totalPlayTime}</strong>
          <small>Play Time (Seconds)</small>
        </div>

        <div class="dravyStat">
          <strong>${p.achievements.length}</strong>
          <small>Achievements</small>
        </div>

      </div>

      <div class="dravySection">
        🏅 ACHIEVEMENTS
      </div>

      <div class="dravyAchievements">
        ${achievementHTML}
      </div>

      <div class="dravySection">
        ✏️ EDIT PROFILE
      </div>

      <input
        class="dravyInput"
        id="dravyNameInput"
        maxlength="20"
        value="${escapeHTML(p.name)}"
        placeholder="Enter Player Name">

      <select class="dravyInput" id="dravyStyleInput">
        ${AVATAR_STYLES.map(s => `
          <option value="${s}" ${p.style === s ? "selected" : ""}>
            ${s}
          </option>
        `).join("")}
      </select>

      <div class="dravySection">
        🎨 AVATAR COLOR
      </div>

      <div class="dravyColors">
        ${AVATAR_COLORS.map(c => `
          <button
            class="dravyColor ${p.color === c ? "selected" : ""}"
            style="background:${c}"
            data-color="${c}"
            aria-label="Select ${c}">
          </button>
        `).join("")}
      </div>

      <button class="dravyBtn dravySave"
        id="dravySaveProfile">
        💾 SAVE PROFILE
      </button>

      <button class="dravyBtn dravyClose"
        id="dravyCloseProfile">
        ✖ CLOSE
      </button>

    `;

    let selectedColor = p.color;

    card.querySelectorAll("[data-color]").forEach(btn => {

      btn.addEventListener("click", () => {

        selectedColor = btn.dataset.color;

        card.querySelectorAll("[data-color]").forEach(b => {
          b.classList.toggle(
            "selected",
            b.dataset.color === selectedColor
          );
        });

      });

    });

    document.getElementById("dravySaveProfile")
      .addEventListener("click", () => {

        const name = document.getElementById(
          "dravyNameInput"
        ).value.trim();

        const style = document.getElementById(
          "dravyStyleInput"
        ).value;

        if (!name) {
          alert("Please enter your player name!");
          return;
        }

        setName(name);

        setAvatar(
          style,
          selectedColor,
          name
        );

        updateBadge();
        updateDashboard();

        alert("Profile Saved Successfully! 🎉");

      });

    document.getElementById("dravyCloseProfile")
      .addEventListener("click", closeDashboard);
  }

  // ================= SECURITY =================

  function escapeHTML(value) {

    return String(value).replace(
      /[&<>"']/g,
      char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]
    );
  }

  // ================= FLOATING BADGE =================

  function updateBadge() {

    const p = getProfile();

    let badge = document.getElementById(
      "dravyProfileBadge"
    );

    if (!badge) return;

    badge.style.setProperty(
      "--dravy-color",
      p.color
    );

    badge.innerHTML = "";

    const img = document.createElement("img");

    img.src = getAvatarURL(p);
    img.alt = "Avatar";

    const name = document.createElement("span");

    name.textContent = p.name;

    badge.append(img, name);
  }

  function injectProfileBadge() {

    if (!document.body) return;

    addStyles();

    if (!document.getElementById("dravyProfileBadge")) {

      const badge = document.createElement("button");

      badge.id = "dravyProfileBadge";
      badge.type = "button";
      badge.setAttribute(
        "aria-label",
        "Open Player Profile"
      );

      badge.addEventListener(
        "click",
        openDashboard
      );

      document.body.appendChild(badge);
    }

    if (!document.getElementById("dravyProfileOverlay")) {

      const overlay = document.createElement("div");

      overlay.id = "dravyProfileOverlay";

      const card = document.createElement("div");

      card.id = "dravyProfileCard";

      overlay.appendChild(card);

      overlay.addEventListener("click", event => {

        if (event.target === overlay) {
          closeDashboard();
        }

      });

      document.body.appendChild(overlay);
    }

    updateBadge();
  }

  // ================= PUBLIC API =================

  window.DravyProfile = {

    getProfile,
    saveProfile,

    getAvatarURL,
    renderAvatar,

    setName,
    setAvatar,

    recordGame,

    calculateLevel,
    getXPForNextLevel,

    checkAchievements,

    openDashboard,
    closeDashboard,

    updateBadge,
    updateDashboard,

    AVATAR_STYLES,
    AVATAR_COLORS
  };

  // ================= START =================

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      injectProfileBadge
    );

  } else {

    injectProfileBadge();

  }

})();
