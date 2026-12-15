import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();
const $ = id => document.getElementById(id);

const appEl = $("app");
const boardEl = $("board");
const statusEl = $("status");
const turnEl = $("turn");
const movesEl = $("moves");
const modeEl = $("mode");
const difficultyEl = $("difficulty");
const colorEl = $("player-color");
const soundToggle = $("sound-toggle");
const recordToggle = $("record-toggle");
const timeEl = $("time-control");

const files = "abcdefgh";
const values = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 20000 };
const VS = "\uFE0E"; // щоб пішак не перетворювався на емодзі
const sym = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const startCount = { p: 8, n: 2, b: 2, r: 2, q: 1 };

const tips = [
  "Контроль центру дає перевагу.",
  "Розвивай фігури до рокіровки.",
  "Не ходи однією фігурою двічі в дебюті.",
  "Перед ходом перевір, що атакує суперник.",
  "Рокіруйся вчасно: король у безпеці — спокійна гра."
];

let selected = null;
let legalTargets = [];
let lastMove = null;
let aiThinking = false;
let audioCtx = null;
let playerColor = "w";
let aiColor = "b";
let gameMode = "computer";
let gameLevel = 2;
let searchToken = 0;
let clocks = { w: 600, b: 600 };
let activeClock = null;
let clockTimer = null;
let lastTick = 0;
let gameStarted = false;
let pendingPromotion = null;
let promotionDialog = null;
let timeoutLoser = null;
let resultRecorded = false;
let viewing = false;
let names = { w: "Гравець", b: "Комп'ютер" };
let toastTimer = null;

/* ---------- Сховище ---------- */
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }
};

let profile = {
  name: "Гравець", rating: 1200, wins: 0, draws: 0, losses: 0,
  ...store.get("royalChessProfile", {})
};

function saveProfile() { store.set("royalChessProfile", profile); }

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ---------- Вибір фігури при перетворенні пішака ---------- */
function createPromotionDialog() {
  promotionDialog = document.createElement("div");

  promotionDialog.style.cssText =
    "display:none;position:fixed;inset:0;z-index:99999;" +
    "background:rgba(0,0,0,.85);align-items:center;" +
    "justify-content:center;padding:20px;";

  promotionDialog.innerHTML = `
    <div style="background:#1b2230;color:#f0e3c7;padding:24px;border-radius:18px;
      text-align:center;max-width:340px;width:100%;border:2px solid #d8b56d;">
      <h2>Обери фігуру</h2>
      <p>На яку фігуру перетворити пішака?</p>
      <div id="promotion-options" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;"></div>
    </div>
  `;

  document.body.appendChild(promotionDialog);
}

function showPromotion(color, from, to) {
  pendingPromotion = { from, to, color };

  const options = promotionDialog.querySelector("#promotion-options");
  options.innerHTML = "";

  const pieces = [["q", "Ферзь"], ["r", "Тура"], ["b", "Слон"], ["n", "Кінь"]];

  pieces.forEach(([type, name]) => {
    const btn = document.createElement("button");

    btn.textContent = sym[type] + VS;
    btn.title = name;
    btn.setAttribute("aria-label", name);

    btn.style.cssText =
      "font-size:42px;padding:10px 14px;border-radius:12px;" +
      "border:1px solid #d8b56d;cursor:pointer;" +
      (color === "w"
        ? "background:#10131a;color:#fffdf5;"
        : "background:#e8d5a8;color:#141012;");

    btn.addEventListener("click", () => {
      const move = pendingPromotion;
      if (!move) return;

      pendingPromotion = null;
      promotionDialog.style.display = "none";

      try {
        const result = game.move({ from: move.from, to: move.to, promotion: type });
        finishMove(result);
      } catch {
        statusEl.textContent = "Не вдалося виконати хід.";
      }
    });

    options.appendChild(btn);
  });

  promotionDialog.style.display = "flex";
}

/* ---------- Звук ---------- */
function audio() {
  if (!soundToggle.checked) return null;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, start, duration, type = "sine", volume = 0.04) {
  const ctx = audio();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.03);
}

function playSound(kind) {
  if (!soundToggle.checked) return;

  if (kind === "capture") {
    tone(220, 0, 0.12, "triangle", 0.05);
    tone(150, 0.07, 0.16, "triangle", 0.05);
  } else if (kind === "your-turn") {
    tone(660, 0, 0.13, "sine", 0.045);
    tone(880, 0.16, 0.2, "sine", 0.05);
  } else if (kind === "check") {
    tone(880, 0, 0.18, "square", 0.075);
    tone(660, 0.20, 0.20, "square", 0.075);
    tone(880, 0.43, 0.28, "square", 0.085);
  } else {
    tone(440, 0, 0.09, "triangle", 0.04);
    tone(590, 0.06, 0.11, "triangle", 0.04);
  }
}

function syncSoundButton() {
  $("home-sound").textContent = soundToggle.checked ? "🔊 Звук: увімк." : "🔇 Звук: вимк.";
}

/* ---------- Годинник ---------- */
function playerTurn() {
  return gameMode === "local" || game.turn() === playerColor;
}

function fmt(sec) {
  if (!Number(timeEl.value)) return "∞";
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function renderClocks() {
  $("white-clock").textContent = fmt(clocks.w);
  $("black-clock").textContent = fmt(clocks.b);

  $("white-clock").classList.toggle("running", activeClock === "w");
  $("black-clock").classList.toggle("running", activeClock === "b");
}

function stopClock() {
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = null;
  activeClock = null;
  renderClocks();
}

function startClock(color) {
  stopClock();

  if (!Number(timeEl.value) || game.isGameOver()) return;

  activeClock = color;
  lastTick = Date.now();

  clockTimer = setInterval(() => {
    const now = Date.now();
    const delta = (now - lastTick) / 1000;
    lastTick = now;

    clocks[activeClock] = Math.max(0, clocks[activeClock] - delta);
    renderClocks();

    if (clocks[activeClock] <= 0) {
      const loser = activeClock;

      stopClock();
      gameStarted = false;

      searchToken++;
      aiThinking = false;

      timeoutLoser = loser;
      recordOutcome();
      saveGameIfNeeded();
      render();
    }
  }, 250);

  renderClocks();
}

/* ---------- Статус ---------- */
function updateStatus() {
  if (timeoutLoser) {
    statusEl.textContent =
      `Час вийшов. Перемогли ${timeoutLoser === "w" ? "чорні" : "білі"}.`;
    $("turn-note").textContent = "Партія завершена";
    return;
  }

  if (game.isCheckmate()) {
    statusEl.textContent =
      `Мат! Перемогли ${game.turn() === "w" ? "чорні" : "білі"}.`;
    $("turn-note").textContent = "Партія завершена";
    stopClock();
    return;
  }

  if (game.isDraw()) {
    statusEl.textContent = "Нічия. Партія завершена.";
    $("turn-note").textContent = "Партія завершена";
    stopClock();
    return;
  }

  if (!gameStarted) {
    statusEl.textContent = viewing
      ? "Перегляд збереженої партії. Натисни «Нова гра», щоб грати."
      : "Обери параметри й натисни «Почати гру».";
    $("turn-note").textContent = "—";
    return;
  }

  const side = game.turn() === "w" ? "білих" : "чорних";

  statusEl.textContent = game.isCheck()
    ? `Шах! Хід ${side}.`
    : aiThinking
      ? "Комп'ютер думає…"
      : `Хід ${side}.`;

  $("turn-note").textContent = gameMode === "local"
    ? (game.turn() === "w" ? "Хід білих" : "Хід чорних")
    : playerTurn()
      ? "Твоя черга"
      : "Хід комп'ютера";
}

/* ---------- З'їдені фігури та перевага ---------- */
function pieceEl(color, type) {
  const s = document.createElement("span");
  s.className = `pc ${color}`;
  s.textContent = sym[type] + VS;
  return s;
}

function updateMaterial() {
  const cnt = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 }
  };

  for (const row of game.board()) {
    for (const p of row) {
      if (p && p.type !== "k") cnt[p.color][p.type]++;
    }
  }

  const order = ["q", "r", "b", "n", "p"];

  const fill = (el, color) => {
    el.innerHTML = "";
    for (const t of order) {
      const n = Math.max(0, startCount[t] - cnt[color][t]);
      for (let i = 0; i < n; i++) el.append(pieceEl(color, t));
    }
  };

  // Білі з'їли чорні фігури, чорні — білі
  fill($("white-captured"), "b");
  fill($("black-captured"), "w");

  let diff = 0;
  for (const t of order) diff += values[t] * (cnt.w[t] - cnt.b[t]);

  const pct = Math.round(50 + 45 * Math.tanh(diff / 600));
  const a = Math.abs(diff);

  $("adv-fill").style.width = pct + "%";
  $("adv-w").textContent = `Білі: ${pct}%`;
  $("adv-b").textContent = `Чорні: ${100 - pct}%`;

  $("adv-label").textContent =
    a < 50 ? "Рівна гра"
    : a < 300 ? `Перевага: ${diff > 0 ? "білі" : "чорні"}`
    : `${diff > 0 ? "Білі" : "Чорні"} домінують`;
}

/* ---------- Малювання дошки ---------- */
function render() {
  boardEl.innerHTML = "";

  const board = game.board();
  let checkedKing = null;

  if (game.isCheck()) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === "k" && p.color === game.turn()) {
          checkedKing = files[c] + (8 - r);
        }
      }
    }
  }

  const locked =
    aiThinking ||
    game.isGameOver() ||
    !gameStarted ||
    (gameMode === "computer" && !playerTurn());

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = files[c] + (8 - r);
      const piece = board[r][c];
      const btn = document.createElement("button");

      btn.type = "button";
      btn.className = `square ${(r + c) % 2 === 0 ? "light" : "dark"}`;

      if (selected === sq) btn.classList.add("selected");

      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
        btn.classList.add("last");
      }

      if (legalTargets.includes(sq)) {
        btn.classList.add(piece ? "capture" : "legal");
      }

      if (checkedKing === sq) btn.classList.add("check");

      btn.setAttribute("aria-label", sq);

      if (piece) btn.append(pieceEl(piece.color, piece.type));

      if (c === 0) {
        const coord = document.createElement("span");
        coord.className = "coord";
        coord.textContent = 8 - r;
        btn.append(coord);
      }

      if (r === 7) {
        const coord = document.createElement("span");
        coord.className = "coord file";
        coord.textContent = files[c];
        btn.append(coord);
      }

      btn.disabled = locked;
      btn.addEventListener("click", () => tapSquare(sq));

      boardEl.append(btn);
    }
  }

  turnEl.textContent = game.turn() === "w" ? "Білі" : "Чорні";

  const history = game.history({ verbose: true });

  movesEl.innerHTML = "";

  if (!history.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Поки ходів немає";
    movesEl.append(li);
  }

  for (let i = 0; i < history.length; i += 2) {
    const li = document.createElement("li");

    li.textContent =
      `${Math.floor(i / 2) + 1}. ${history[i].san}` +
      (history[i + 1] ? "   " + history[i + 1].san : "");

    movesEl.append(li);
  }

  movesEl.scrollTop = movesEl.scrollHeight;

  $("tip").textContent = tips[history.length % tips.length];

  updateMaterial();
  renderClocks();
  updateStatus();
}

/* ---------- Профіль, рейтинг, статистика ---------- */
function initials(name) {
  const parts = (name || "Гравець").trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map(p => p[0]).join("");
  return (letters || "Г").toUpperCase();
}

function rankTitle(r) {
  return r < 1000 ? "Новачок"
    : r < 1300 ? "Любитель"
    : r < 1600 ? "Досвідчений"
    : r < 1900 ? "Майстер"
    : "Король";
}

function renderProfile() {
  const nameInput = $("player-name");
  if (document.activeElement !== nameInput) nameInput.value = profile.name;

  const total = profile.wins + profile.draws + profile.losses;

  $("pc-rating").textContent = profile.rating;
  $("pc-avatar").textContent = initials(profile.name);
  $("pc-title").textContent = rankTitle(profile.rating);
  $("pc-wins").textContent = profile.wins;
  $("pc-draws").textContent = profile.draws;
  $("pc-losses").textContent = profile.losses;
  $("pc-games").textContent = total;
  $("pc-winrate").textContent = total
    ? Math.round((profile.wins / total) * 100) + "%"
    : "—";
}

function recordOutcome() {
  if (resultRecorded || gameMode !== "computer") return;

  let res = null;

  if (timeoutLoser) {
    res = timeoutLoser === aiColor ? "win" : "loss";
  } else if (game.isCheckmate()) {
    res = game.turn() === aiColor ? "win" : "loss";
  } else if (game.isDraw()) {
    res = "draw";
  }

  if (!res) return;

  resultRecorded = true;

  if (res === "win") {
    profile.wins++;
    profile.rating += 8 + 4 * gameLevel;
  } else if (res === "loss") {
    profile.losses++;
    profile.rating = Math.max(100, profile.rating - (14 - 3 * gameLevel));
  } else {
    profile.draws++;
  }

  saveProfile();
  renderProfile();
}

/* ---------- Записи партій ---------- */
function saveGameIfNeeded() {
  if (!recordToggle.checked || !game.history().length) return;

  const ent
