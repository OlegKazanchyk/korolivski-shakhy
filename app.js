import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();
const $ = id => document.getElementById(id);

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

const glyph = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟"
};

let selected = null;
let legalTargets = [];
let lastMove = null;
let aiThinking = false;
let audioCtx = null;
let playerColor = "w";
let aiColor = "b";
let gameMode = "computer";
let searchToken = 0;
let clocks = { w: 600, b: 600 };
let activeClock = null;
let clockTimer = null;
let lastTick = 0;
let gameStarted = false;
let pendingPromotion = null;
let promotionDialog = null;
let timeoutLoser = null;

function createPromotionDialog() {
  promotionDialog = document.createElement("div");

  promotionDialog.style.cssText =
    "display:none;position:fixed;inset:0;z-index:99999;" +
    "background:rgba(0,0,0,.85);align-items:center;" +
    "justify-content:center;padding:20px;";

  promotionDialog.innerHTML = `
    <div style="
      background:#1b2230;
      color:#f0e3c7;
      padding:24px;
      border-radius:18px;
      text-align:center;
      max-width:340px;
      width:100%;
      border:2px solid #d8b56d;
    ">
      <h2>Обери фігуру</h2>
      <p>На яку фігуру перетворити пішака?</p>
      <div id="promotion-options" style="
        display:flex;
        gap:12px;
        justify-content:center;
        flex-wrap:wrap;
      "></div>
    </div>
  `;

  document.body.appendChild(promotionDialog);
}

function showPromotion(color, from, to) {
  pendingPromotion = { from, to, color };

  const options = promotionDialog.querySelector("#promotion-options");
  options.innerHTML = "";

  const pieces = [
    ["q", "Ферзь"],
    ["r", "Тура"],
    ["b", "Слон"],
    ["n", "Кінь"]
  ];

  pieces.forEach(([type, name]) => {
    const btn = document.createElement("button");

    btn.textContent = glyph[color + type];
    btn.title = name;
    btn.setAttribute("aria-label", name);

    btn.style.cssText =
      "font-size:42px;padding:10px 14px;border-radius:12px;" +
      "border:1px solid #d8b56d;background:#10131a;" +
      "color:#f0e3c7;cursor:pointer;";

    btn.addEventListener("click", () => {
      const move = pendingPromotion;
      if (!move) return;

      pendingPromotion = null;
      promotionDialog.style.display = "none";

      try {
        const result = game.move({
          from: move.from,
          to: move.to,
          promotion: type
        });

        finishMove(result);
      } catch {
        statusEl.textContent = "Не вдалося виконати хід.";
      }
    });

    options.appendChild(btn);
  });

  promotionDialog.style.display = "flex";
}

function audio() {
  if (!soundToggle.checked) return null;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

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

  osc.frequency.setValueAtTime(
    freq,
    ctx.currentTime + start
  );

  gain.gain.setValueAtTime(
    0.0001,
    ctx.currentTime + start
  );

  gain.gain.exponentialRampToValueAtTime(
    volume,
    ctx.currentTime + start + 0.012
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + start + duration
  );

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

      // Зупиняємо пошук комп'ютера, якщо він ще думає
      searchToken++;
      aiThinking = false;

      timeoutLoser = loser;

      render();
    }
  }, 250);

  renderClocks();
}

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

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = files[c] + (8 - r);
      const piece = board[r][c];
      const btn = document.createElement("button");

      btn.className =
        `square ${(r + c) % 2 === 0 ? "light" : "dark"}`;

      if (selected === sq) btn.classList.add("selected");

      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
        btn.classList.add("last");
      }

      if (legalTargets.includes(sq)) {
        btn.classList.add(piece ? "capture" : "legal");
      }

      if (checkedKing === sq) {
        btn.classList.add("check");
      }

      btn.setAttribute("aria-label", sq);

      if (piece) {
        btn.textContent = glyph[piece.color + piece.type];
      }

      if (c === 0) {
        const coord = document.createElement("span");

        coord.className = "coord";
        coord.textContent = 8 - r;

        btn.append(coord);
      }

      btn.disabled =
        aiThinking ||
        game.isGameOver() ||
        (gameMode === "computer" && !playerTurn()) ||
        !gameStarted;

      btn.addEventListener("click", () => tapSquare(sq));

      boardEl.append(btn);
    }
  }

  turnEl.textContent = game.turn() === "w" ? "Білі" : "Чорні";

  const history = game.history({ verbose: true });

  movesEl.innerHTML = "";

  if (!history.length) {
    const li = document.createElement("li");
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

  renderClocks();
  updateStatus();
}

function saveGameIfNeeded() {
  if (!recordToggle.checked || !game.history().length) return;

  const entries =
    JSON.parse(localStorage.getItem("royalChessGames") || "[]");

  const pgn = game.pgn();

  if (entries.some(x => x.pgn === pgn)) return;

  entries.unshift({
    date: new Date().toLocaleString("uk-UA"),
    pgn,
    result: game.isCheckmate()
      ? (game.turn() === "w" ? "0-1" : "1-0")
      : game.isDraw()
        ? "½-½"
        : "Збережено"
  });

  localStorage.setItem(
    "royalChessGames",
    JSON.stringify(entries.slice(0, 50))
  );

  renderSavedGames();
}

function renderSavedGames() {
  const el = $("saved-games");
  if (!el) return;

  const entries =
    JSON.parse(localStorage.getItem("royalChessGames") || "[]");

  el.innerHTML = "";

  if (!entries.length) {
    const li = document.createElement("li");
    li.textContent = "Поки записів немає";
    el.append(li);
    return;
  }

  entries.forEach(item => {
    const li = document.createElement("li");
    const label = document.createElement("span");

    label.textContent = `${item.date} · ${item.result}`;

    const btn = document.createElement("button");

    btn.className = "small-btn";
    btn.textContent = "Переглянути";

    btn.addEventListener("click", () => {
      try {
        searchToken++;
        aiThinking = false;
        timeoutLoser = null;

        game.loadPgn(item.pgn);

        gameStarted = false;
        stopClock();

        selected = null;
        legalTargets = [];
        lastMove = null;

        render();
        showPage("game");

        statusEl.textContent =
          "Перегляд збереженої партії. Натисни «Нова партія», щоб грати.";
      } catch {
        statusEl.textContent = "Не вдалося відкрити запис.";
      }
    });

    li.append(label, btn);
    el.append(li);
  });
}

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

    legalTargets =
      game.moves({ square: sq, verbose: true }).map(m => m.to);

  } else {
    selected = null;
    legalTargets = [];
  }

  render();
}

function evaluate(color) {
  if (game.isCheckmate()) {
    return game.turn() === color ? -100000 : 100000;
  }

  if (game.isDraw()) return 0;

  let score = 0;
  const board = game.board();

  // moveNumber() працює миттєво, на відміну від history()
  const lateGame = game.moveNumber() > 10;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;

      const sign = p.color === color ? 1 : -1;

      let pos = 0;

      const center =
        7 - (Math.abs(3.5 - r) + Math.abs(3.5 - c));

      if (p.type === "n" || p.type === "b") {
        pos = center * 5;
      }

      if (p.type === "p") {
        pos =
          (p.color === "w" ? (6 - r) : (r - 1)) * 5 +
          center * 2;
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
    const va =
      (a.captured ? values[a.captured] : 0) +
      (a.promotion ? values[a.promotion] : 0);

    const vb =
      (b.captured ? values[b.captured] : 0) +
      (b.promotion ? values[b.promotion] : 0);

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
  const level = Number(difficultyEl.value);

  const depth =
    level === 1 ? 1 :
    level === 2 ? 2 :
    level === 3 ? 3 : 4;

  const moves = orderedMoves();

  let best = -Infinity;
  let choices = [];

  for (const m of moves) {
    game.move(m);

    const score =
      minimax(depth - 1, -Infinity, Infinity, false);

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
      const made = game.move({
        from: move.from,
        to: move.to,
        promotion: "q"
      });

      finishMove(made);

    } else {
      render();
    }
  }, 180);
}

function startGame() {
  audio();

  searchToken++;
  aiThinking = false;
  timeoutLoser = null;

  pendingPromotion = null;
  promotionDialog.style.display = "none";

  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;

  gameMode = modeEl.value;
  playerColor = colorEl.value;
  aiColor = playerColor === "w" ? "b" : "w";

  const seconds = Number(timeEl.value) * 60 || 0;

  clocks = { w: seconds, b: seconds };

  gameStarted = true;

  difficultyEl.disabled = gameMode === "local";
  colorEl.disabled = gameMode === "local";

  stopClock();
  render();

  if (gameMode === "computer" && aiColor === "w") {
    startClock("w");
    scheduleAI();

  } else {
    startClock("w");

    if (gameMode === "computer") {
      playSound("your-turn");
    }
  }
}

function undoMove() {
  audio();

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
    if (game.history().length) {
      game.undo();
    }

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

  // Якщо після «Назад» черга комп'ютера (граємо чорними) — він має піти
  if (gameMode === "computer" &&
      !game.isGameOver() &&
      game.turn() === aiColor) {
    scheduleAI();
  }
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.add("hidden");
  });

  $("page-" + name).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.page === name);
  });

  if (name === "hall") {
    renderSavedGames();
  }
}

function init() {
  createPromotionDialog();

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.addEventListener("click", () => showPage(b.dataset.page));
  });

  $("new-game").addEventListener("click", () => {
    audio();
    startGame();
  });

  $("undo").addEventListener("click", undoMove);

  modeEl.addEventListener("change", startGame);

  difficultyEl.addEventListener("change", () => {
    if (gameMode === "computer") {
      statusEl.textContent = "Рівень складності змінено.";
    }
  });

  colorEl.addEventListener("change", startGame);
  timeEl.addEventListener("change", startGame);

  soundToggle.addEventListener("change", () => {
    if (soundToggle.checked) {
      audio();
      playSound("your-turn");
    }
  });

  recordToggle.checked =
    localStorage.getItem("royalChessRecord") === "true";

  recordToggle.addEventListener("change", () => {
    localStorage.setItem(
      "royalChessRecord",
      String(recordToggle.checked)
    );
  });

  $("clear-records").addEventListener("click", () => {
    if (confirm("Видалити всі збережені партії?")) {
      localStorage.removeItem("royalChessGames");
      renderSavedGames();
    }
  });

  render();
  renderSavedGames();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .catch(() => {});
    });
  }
}

init();
