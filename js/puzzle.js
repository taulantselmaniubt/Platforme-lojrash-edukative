
const PICTURES = {
  city: "images/city.svg",
  circuit: "images/circuit.svg",
  robot: "images/robot.svg"
};

let boardEl, previewEl, movesEl2, messageEl2;
let size = 3;
let order = [];        
let picked = -1;       
let moves2 = 0;
let showHints = false;
let picture = "city";
let solved = false;

document.addEventListener("DOMContentLoaded", function () {
  boardEl = document.getElementById("puzzleBoard");
  previewEl = document.getElementById("puzzlePreview");
  movesEl2 = document.getElementById("puzMoves");
  messageEl2 = document.getElementById("puzMessage");

  document.getElementById("puzStart").addEventListener("click", startPuzzle);
  document.getElementById("puzHint").addEventListener("click", function () {
    showHints = !showHints;
    drawPuzzle();
  });
  startPuzzle();
});

function startPuzzle() {
  picture = document.getElementById("puzPicture").value;
  size = Number(document.getElementById("puzSize").value);
  previewEl.src = PICTURES[picture];
  boardEl.style.setProperty("--size", size);


  const total = size * size;
  order = [];
  for (let i = 0; i < total; i++) order.push(i);
  do {
    order = shuffle(order);
  } while (isSolved());

  picked = -1;
  moves2 = 0;
  showHints = false;
  solved = false;
  showMessage(messageEl2, "Click one piece, then another piece to swap them.", "");
  drawPuzzle();
}

function isSolved() {
  return order.every(function (piece, position) { return piece === position; });
}

function drawPuzzle() {
  boardEl.innerHTML = "";
  movesEl2.textContent = moves2;

  order.forEach(function (piece, position) {
    const div = document.createElement("div");
    div.className = "piece";
    div.setAttribute("role", "button");
    div.setAttribute("tabindex", "0");
    div.setAttribute("aria-label", "Puzzle piece " + (position + 1));

    const col = piece % size;
    const row = Math.floor(piece / size);
    div.style.backgroundImage = "url(" + PICTURES[picture] + ")";
    div.style.backgroundPosition = (col / (size - 1) * 100) + "% " + (row / (size - 1) * 100) + "%";

    if (position === picked) div.classList.add("selected");
    if (showHints && piece === position) div.classList.add("right");

    div.addEventListener("click", function () { clickPiece(position); });
    div.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        clickPiece(position);
      }
    });
    boardEl.appendChild(div);
  });
}

function clickPiece(position) {
  if (solved) return;

  if (picked === -1) {
    picked = position;                 
  } else if (picked === position) {
    picked = -1;                       
  } else {
    const temp = order[picked];
    order[picked] = order[position];
    order[position] = temp;
    picked = -1;
    moves2++;

    if (isSolved()) {
      solved = true;
      showHints = false;
      let text = "Solved in " + moves2 + " moves!";
      if (getCurrentUser()) {
        addPoints(size * 10);
        setUpUserBox();
        text += "  +" + size * 10 + " points";
      }
      showMessage(messageEl2, text, "success");
    }
  }
  drawPuzzle();
}
