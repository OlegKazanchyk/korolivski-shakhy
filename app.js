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

  const entries = store.get("royalChessGames", []);
  const pgn = game.pgn();

  if (entries.some(x => x.pgn === pgn)) return;

  let result = "Збережено";
  if (timeoutLoser) result = timeoutLoser === "w" ? "0-1" : "1-0";
  else if (game.isCheckmate()) result = game.turn() === "w" ? "0-1" : "1-0";
  else if (game.isDraw()) result = "½-½";

  entries.unshift({
    date: new Date().toLocaleString("uk-UA"),
    pgn,
    result
  });

  store.set("royalChessGames", entries.slice(0, 50));
  renderSavedGames();
}

function renderSavedGames() {
  const el = $("saved-games");
  if (!el) return;

  const entries = store.get("royalChessGames", []);

  el.innerHTML = "";

  if (!entries.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Поки записів немає";
    el.append(li);
    return;
  }

  entries.forEach(item => {
    const li = document.createElement("li");
    const label = document.createElement("span");

    label.textContent = `${item.date} · ${item.result}`;

    const btn = document.createElement("button");

    btn.type = "button";
    btn.className = "small-btn";
    btn.textContent = "Переглянути";

    btn.addEventListener("click", () => {
      try {
        searchToken++;
        aiThinking = false;
        timeoutLoser = null;
        pendingPromotion = null;
        promotionDialog.style.display = "none";

        game.loadPgn(item.pgn);

        viewing = true;
        gameStarted = false;
        stopClock();

        selected = null;
        legalTargets = [];

        const h = game.history({ verbose: true });
        const last = h[h.length - 1];
        lastMove = last ? { from: last.from, to: last.to } : null;

        render();
        showPage("game");
      } catch {
        toast("Не вдалося відкрити запис.");
      }
    });

    li.append(label, btn);
    el.append(li);
  });
}

/* ---------- Зберегти / завантажити гру ---------- */
function saveSlot() {
  if (viewing || !game.history().length) {
    toast("Немає що зберігати.");
    return;
  }

  store.set("royalChessSlot", {
    pgn: game.pgn(),
    mode: gameMode,
    color: playerColor,
    level: gameLevel,
    time: timeEl.value,
    clocks
  });

  toast("Гру збережено.");
}

function loadSlot() {
  const s = store.get("royalChessSlot", null);

  if (!s) {
    toast("Збереженої гри немає.");
    return;
  }

  try {
    searchToken++;
    aiThinking = false;
    timeoutLoser = null;
    resultRecorded = false;
    viewing = false;
    pendingPromotion = null;
    promotionDialog.style.display = "none";

    game.loadPgn(s.pgn);

    gameMode = s.mode;
    playerColor = s.color;
    aiColor = playerColor === "w" ? "b" : "w";
    gameLevel = s.level || 2;

    modeEl.value = gameMode;
    colorEl.value = playerColor;
    difficultyEl.value = String(gameLevel);
    timeEl.value = s.time;
    updateSetupLock();
    computeNames();

    clocks = { w: s.clocks.w, b: s.clocks.b };

    selected = null;
    legalTargets = [];

    const h = game.history({ verbose: true });
    const last = h[h.length - 1];
    lastMove = last ? { from: last.from, to: last.to } : null;

    gameStarted = !game.isGameOver();

    stopClock();
    render();
    showPage("game");

    if (gameStarted) {
      startClock(game.turn());

      if (gameMode === "computer" && game.turn() === aiColor) {
        scheduleAI();
      }
    }

    toast("Гру завантажено.");
  } catch {
    toast("Не вдалося завантажити гру.");
  }
}

/* ---------- Ходи ---------- */
function finishMove(move) {
  lastMove = { from: move.from, to: move.to };

  selected = null;
  legalTargets = [];

  if (game.isCheck()) {
    playSound("check");
  } else if (move.captured) {
    playSound("capture");
  } else {
    playSound("move");
  }

  if (game.isGameOver()) {
    gameStarted = false;
    stopClock();
    recordOutcome();
    saveGameIfNeeded();
  } else {
    startClock(game.turn());
  }

  render();

  if (!game.isGameOver() &&
      gameMode === "computer" &&
      game.turn() === aiColor) {
    scheduleAI();

  } else if (!game.isGameOver() &&
             gameMode === "computer" &&
             game.turn() === playerColor) {
    playSound("your-turn");
  }
}

function tapSquare(sq) {
  if (!gameStarted ||
      game.isGameOver() ||
      aiThinking ||
      (gameMode === "computer" && !playerTurn())) {
    return;
  }

  const piece = game.get(sq);

  if (selected && legalTargets.includes(sq)) {
    const movingPiece = game.get(selected);

    const promotionRank =
      movingPiece &&
      movingPiece.type === "p" &&
      (
        (movingPiece.color === "w" && sq[1] === "8") ||
        (movingPiece.color === "b" && sq[1] === "1")
      );

    if (promotionRank) {
      showPromotion(movingPiece.color, selected, sq);
      return;
    }

    try {
      const move = game.move({ from: selected, to: sq });
      finishMove(move);
    } catch {}

    return;
  }

  if (piece && piece.color === game.turn()) {
    selected = sq;
    legalTargets = game.moves({ square: sq, verbose: true }).map(m => m.to);
  } else {
    selected = null;
    legalTargets = [];
  }

  render();
}

/* ---------- Комп'ютер ---------- */
function evaluate(color) {
  if (game.isCheckmate()) {
    return game.turn() === color ? -100000 : 100000;
  }

  if (game.isDraw()) return 0;

  let score = 0;
  const board = game.board();
  const lateGame = game.moveNumber() > 10;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;

      const sign = p.color === color ? 1 : -1;

      let pos = 0;

      const center = 7 - (Math.abs(3.5 - r) + Math.abs(3.5 - c));

      if (p.type === "n" || p.type === "b") {
        pos = center * 5;
      }

      if (p.type === "p") {
        pos = (p.color === "w" ? (6 - r) : (r - 1)) * 5 + center * 2;
      }

      if (p.type === "k" && lateGame) {
        pos = center * 2;
      }

      score += sign * (values[p.type] + pos);
    }
  }

  return score;
}

function orderedMoves() {
  return game.moves({ verbose: true }).sort((a, b) => {
    const va = (a.captured ? values[a.captured] : 0) + (a.promotion ? values[a.promotion] : 0);
    const vb = (b.captured ? values[b.captured] : 0) + (b.promotion ? values[b.promotion] : 0);
    return vb - va;
  });
}

function minimax(depth, alpha, beta, maximizing) {
  if (depth === 0 || game.isGameOver()) {
    return evaluate(aiColor);
  }

  const moves = orderedMoves();

  if (!moves.length) return evaluate(aiColor);

  if (maximizing) {
    let best = -Infinity;

    for (const m of moves) {
      game.move(m);
      const score = minimax(depth - 1, alpha, beta, false);
      game.undo();

      best = Math.max(best, score);
      alpha = Math.max(alpha, best);

      if (beta <= alpha) break;
    }

    return best;
  }

  let best = Infinity;

  for (const m of moves) {
    game.move(m);
    const score = minimax(depth - 1, alpha, beta, true);
    game.undo();

    best = Math.min(best, score);
    beta = Math.min(beta, best);

    if (beta <= alpha) break;
  }

  return best;
}

function chooseAIMove() {
  const depth =
    gameLevel === 1 ? 1 :
    gameLevel === 2 ? 2 :
    gameLevel === 3 ? 3 : 4;

  const moves = orderedMoves();

  let best = -Infinity;
  let choices = [];

  for (const m of moves) {
    game.move(m);
    const score = minimax(depth - 1, -Infinity, Infinity, false);
    game.undo();

    if (score > best) {
      best = score;
      choices = [m];
    } else if (score === best) {
      choices.push(m);
    }
  }

  return choices[Math.floor(Math.random() * choices.length)] || moves[0];
}

function scheduleAI() {
  if (gameMode !== "computer" ||
      game.turn() !== aiColor ||
      game.isGameOver()) {
    return;
  }

  aiThinking = true;
  searchToken++;

  const token = searchToken;

  render();

  window.setTimeout(() => {
    if (token !== searchToken || game.isGameOver()) return;

    const move = chooseAIMove();

    aiThinking = false;

    if (move) {
      const made = game.move({ from: move.from, to: move.to, promotion: "q" });
      finishMove(made);
    } else {
      render();
    }
  }, 180);
}

/* ---------- Початок гри, «Назад» ---------- */
function updateSetupLock() {
  const local = modeEl.value === "local";
  difficultyEl.disabled = local;
  colorEl.disabled = local;
}

function computeNames() {
  if (gameMode === "local") {
    names = { w: "Гравець 1", b: "Гравець 2" };
  } else {
    names = {};
    names[playerColor] = profile.name || "Гравець";
    names[aiColor] = "Комп'ютер";
  }

  $("white-name").textContent = names.w;
  $("black-name").textContent = names.b;
}

function startGame() {
  audio();

  searchToken++;
  aiThinking = false;
  timeoutLoser = null;
  resultRecorded = false;
  viewing = false;

  pendingPromotion = null;
  promotionDialog.style.display = "none";

  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;

  gameMode = modeEl.value;
  playerColor = colorEl.value;
  aiColor = playerColor === "w" ? "b" : "w";
  gameLevel = Number(difficultyEl.value);

  computeNames();

  const seconds = Number(timeEl.value) * 60 || 0;

  clocks = { w: seconds, b: seconds };

  gameStarted = true;

  stopClock();
  render();
  startClock("w");

  if (gameMode === "computer") {
    if (aiColor === "w") {
      scheduleAI();
    } else {
      playSound("your-turn");
    }
  }
}

function undoMove() {
  audio();

  if (viewing) {
    toast("Це перегляд запису. Почни нову гру.");
    return;
  }

  if (timeoutLoser) return;
  if (!game.history().length) return;

  if (aiThinking) {
    searchToken++;
    aiThinking = false;
  }

  pendingPromotion = null;
  promotionDialog.style.display = "none";

  stopClock();

  if (gameMode === "computer") {
    if (game.history().length) game.undo();

    if (game.history().length && game.turn() === aiColor) {
      game.undo();
    }
  } else {
    game.undo();
  }

  selected = null;
  legalTargets = [];
  lastMove = null;

  gameStarted = true;

  startClock(game.turn());
  render();

  if (gameMode === "computer" &&
      !game.isGameOver() &&
      game.turn() === aiColor) {
    scheduleAI();
  }
}

/* ---------- Сторінки ---------- */
function gameInProgress() {
  return gameStarted && !game.isGameOver() && game.history().length > 0;
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));

  $("page-" + name).classList.remove("hidden");
  appEl.dataset.page = name;

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.page === name);
  });

  if (name === "hall") {
    renderProfile();
    renderSavedGames();
  }

  if (name === "home") {
    $("home-continue").classList.toggle("hidden", !gameInProgress());
  }

  if (name === "setup") updateSetupLock();

  window.scrollTo(0, 0);
}

/* ---------- Запуск ---------- */
function init() {
  createPromotionDialog();

  document.querySelectorAll("[data-page]").forEach(b => {
    b.addEventListener("click", () => showPage(b.dataset.page));
  });

  document.querySelectorAll("[data-start]").forEach(b => {
    b.addEventListener("click", () => {
      modeEl.value = b.dataset.start;
      updateSetupLock();
      showPage("setup");
    });
  });

  $("home-new").addEventListener("click", () => showPage("setup"));
  $("home-continue").addEventListener("click", () => showPage("game"));

  $("start-game").addEventListener("click", () => {
    startGame();
    showPage("game");
  });

  $("restart").addEventListener("click", startGame);
  $("undo").addEventListener("click", undoMove);
  $("save-game").addEventListener("click", saveSlot);
  $("load-game").addEventListener("click", loadSlot);

  modeEl.addEventListener("change", updateSetupLock);

  soundToggle.checked = store.get("royalChessSound", true) !== false;
  syncSoundButton();

  soundToggle.addEventListener("change", () => {
    store.set("royalChessSound", soundToggle.checked);
    syncSoundButton();

    if (soundToggle.checked) {
      audio();
      playSound("your-turn");
    }
  });

  $("home-sound").addEventListener("click", () => {
    soundToggle.checked = !soundToggle.checked;
    soundToggle.dispatchEvent(new Event("change"));
  });

  recordToggle.checked = store.get("royalChessRecord", false) === true;

  recordToggle.addEventListener("change", () => {
    store.set("royalChessRecord", recordToggle.checked);
  });

  $("player-name").addEventListener("input", e => {
    profile.name = e.target.value.trim().slice(0, 20) || "Гравець";
    saveProfile();
    $("pc-avatar").textContent = initials(profile.name);
  });

  $("player-name").addEventListener("change", () => {
    renderProfile();
    computeNames();
  });

  $("clear-records").addEventListener("click", () => {
    if (confirm("Видалити всі збережені партії?")) {
      localStorage.removeItem("royalChessGames");
      renderSavedGames();
    }
  });

  $("reset-stats").addEventListener("click", () => {
    if (confirm("Скинути рейтинг і статистику?")) {
      profile = { ...profile, rating: 1200, wins: 0, draws: 0, losses: 0 };
      saveProfile();
      renderProfile();
    }
  });

  updateSetupLock();
  renderProfile();
  renderSavedGames();
  render();
  showPage("home");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

init();
