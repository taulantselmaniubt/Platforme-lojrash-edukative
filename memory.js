const ICONS = ["🤖", "💾", "🔋", "🛰️", "🔒", "👾", "⚡", "🧠", "💻", "📡", "🔑", "🧬"];

const LEVELS = {
  easy:   { pairs: 6,  cols: 4 },
  medium: { pairs: 8,  cols: 4 },
  hard:   { pairs: 12, cols: 6 }
};

let board, movesEl, timeEl, starsEl, messageEl;
let tiles = [];
let opened = [];
let matched = 0;
let moves = 0;
let seconds = 0;
let timer = null;
let busy = false;
let level = "easy";

document.addEventListener("DOMContentLoaded", function () {
  board = document.getElementById("memoryBoard");
  movesEl = document.getElementById("memMoves");
  timeEl = document.getElementById("memTime");
  starsEl = document.getElementById("memStars");
  messageEl = document.getElementById("memMessage");

  document.getElementById("memStart").addEventListener("click", startMemory);
  document.getElementById("memHint").addEventListener("click", memoryHint);
  startMemory();
});

function startMemory() {
  level = document.getElementById("memLevel").value;
  const setting = LEVELS[level];

 
  const chosen = shuffle(ICONS).slice(0, setting.pairs);
  const deck = shuffle(chosen.concat(chosen));

  board.innerHTML = "";
  board.style.setProperty("--cols", setting.cols);
  tiles = [];
  opened = [];
  matched = 0;
  moves = 0;
  seconds = 0;
  busy = false;
  clearInterval(timer);
  timer = null;
  showMemoryStats();
  showMessage(messageEl, "Flip two tiles and find the matching pair.", "");

  deck.forEach(function (icon) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.icon = icon;
    tile.setAttribute("aria-label", "Hidden tile");
    tile.innerHTML = '<span class="back">?</span><span class="icon">' + icon + '</span>';
    tile.addEventListener("click", function () { flip(tile); });
    board.appendChild(tile);
    tiles.push(tile);
  });
}

function flip(tile) {
  if (busy) return;
  if (tile.classList.contains("flipped") || tile.classList.contains("matched")) return;

  if (timer === null) {
    timer = setInterval(function () { seconds++; showMemoryStats(); }, 1000);
  }

  tile.classList.add("flipped");
  tile.setAttribute("aria-label", "Tile " + tile.dataset.icon);
  opened.push(tile);

  if (opened.length === 2) {
    moves++;
    checkPair();
  }
  showMemoryStats();
}

function checkPair() {
  const a = opened[0];
  const b = opened[1];

  if (a.dataset.icon === b.dataset.icon) {
 
    a.classList.remove("flipped");
    b.classList.remove("flipped");
    a.classList.add("matched");
    b.classList.add("matched");
    matched++;
    opened = [];
    if (matched === LEVELS[level].pairs) win();
  } else {
    busy = true;
    setTimeout(function () {
      a.classList.remove("flipped");
      b.classList.remove("flipped");
      opened = [];
      busy = false;
    }, 800);
  }
}

function memoryHint() {
  if (busy || matched === LEVELS[level].pairs) return;
  const hidden = tiles.filter(function (t) { return !t.classList.contains("matched") && !t.classList.contains("flipped"); });
  if (hidden.length < 2) return;

  const icon = hidden[0].dataset.icon;
  const pair = hidden.filter(function (t) { return t.dataset.icon === icon; });
  busy = true;
  seconds += 3;
  pair.forEach(function (t) { t.classList.add("flipped"); });
  showMessage(messageEl, "Hint used (+3 seconds). Remember those two!", "");
  setTimeout(function () {
    pair.forEach(function (t) { t.classList.remove("flipped"); });
    busy = false;
  }, 1500);
}

function starCount() {
  const pairs = LEVELS[level].pairs;
  if (moves <= pairs + 2) return 3;
  if (moves <= pairs * 2) return 2;
  return 1;
}

function showMemoryStats() {
  movesEl.textContent = moves;
  timeEl.textContent = formatTime(seconds);
  starsEl.textContent = "★".repeat(starCount()) + "☆".repeat(3 - starCount());
}

function win() {
  clearInterval(timer);
  const stars = starCount();
  let text = "You won in " + moves + " moves and " + formatTime(seconds) + "! " + "★".repeat(stars);


  const key = "cd_memory_best_" + level;
  const best = Number(localStorage.getItem(key));
  if (!best || moves < best) {
    localStorage.setItem(key, moves);
    text += "  New best!";
  }


  if (getCurrentUser()) {
    addPoints(stars * 10);
    setUpUserBox();
    text += "  +" + stars * 10 + " points";
  } else {
    text += "  (Log in to earn points.)";
  }
  showMessage(messageEl, text, "success");
}
