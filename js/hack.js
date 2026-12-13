const WORDS = [
  { word: "CYBER", clue: "A prefix for anything about computers and the internet." },
  { word: "LASER", clue: "A beam of focused light." },
  { word: "PIXEL", clue: "The smallest dot on a screen." },
  { word: "ROBOT", clue: "A machine that follows a program." },
  { word: "CABLE", clue: "It carries power or a signal." },
  { word: "MOUSE", clue: "You click it (not the animal)." },
  { word: "DRIVE", clue: "Where files are stored: hard ___." },
  { word: "INPUT", clue: "Data that goes INTO a program." },
  { word: "CLOCK", clue: "Keeps a processor in rhythm." },
  { word: "LOGIC", clue: "AND, OR and NOT gates are built from it." },
  { word: "POWER", clue: "A battery supplies it." },
  { word: "PATCH", clue: "A small update that fixes a security hole." },
  { word: "PROXY", clue: "A middleman server between you and a website." },
  { word: "TOKEN", clue: "A temporary key that proves who you are." }
];

const MAX_TRIES = 6;
const WORDS_SHOWN = 6;

let secret, options, tries, over;
let hintLetter, hintsLeft;

let listEl, triesEl, maskEl, logEl, msgEl, clueEl;

document.addEventListener("DOMContentLoaded", function () {
  listEl = document.getElementById("wordList");
  triesEl = document.getElementById("hackTries");
  maskEl = document.getElementById("hackMask");
  logEl = document.getElementById("guessLog");
  msgEl = document.getElementById("hackMessage");
  clueEl = document.getElementById("hackClue");

  document.getElementById("hackNew").addEventListener("click", startHack);
  document.getElementById("hintFirst").addEventListener("click", function () { revealLetter(0); });
  document.getElementById("hintLast").addEventListener("click", function () { revealLetter(4); });
  document.getElementById("hintRemove").addEventListener("click", removeWrongWord);
  document.getElementById("hintClue").addEventListener("click", function () {
    clueEl.hidden = false;
    this.disabled = true;
  });
  startHack();
});

function startHack() {
  const picked = shuffle(WORDS).slice(0, WORDS_SHOWN);
  secret = picked[Math.floor(Math.random() * picked.length)];
  options = shuffle(picked.map(function (w) { return w.word; })).map(function (text) {
    return { text: text, removed: false, tried: false };
  });
  tries = MAX_TRIES;
  over = false;
  hintLetter = [false, false, false, false, false];
  hintsLeft = 2;                   

  logEl.innerHTML = "";
  clueEl.textContent = "Clue: " + secret.clue;
  clueEl.hidden = true;
  document.getElementById("hintClue").disabled = false;
  document.getElementById("hintFirst").disabled = false;
  document.getElementById("hintLast").disabled = false;
  document.getElementById("hintRemove").disabled = false;
  showMessage(msgEl, "Pick the word you think is the password.", "");
  drawHack();
}

function drawHack() {
  triesEl.textContent = tries;

  let mask = "";
  for (let i = 0; i < 5; i++) {
    mask += (hintLetter[i] || over ? secret.word[i] : "_") + " ";
  }
  maskEl.textContent = mask;

  listEl.innerHTML = "";
  options.forEach(function (opt) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "word-btn";
    btn.textContent = opt.text;
    if (opt.removed) btn.classList.add("removed");
    if (opt.tried) btn.classList.add("tried");
    if (over && opt.text === secret.word) btn.classList.add("right");
    btn.disabled = opt.removed || opt.tried || over;
    btn.addEventListener("click", function () { guess(opt); });
    listEl.appendChild(btn);
  });
}

function likeness(a, b) {
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) count++;
  }
  return count;
}

function guess(opt) {
  opt.tried = true;
  const li = document.createElement("li");

  if (opt.text === secret.word) {
    over = true;
    li.textContent = opt.text + " - ACCESS GRANTED";
    logEl.appendChild(li);
    let text = "Access granted! You cracked it.";
    if (getCurrentUser()) {
      const points = 10 + tries * 5;
      addPoints(points);
      setUpUserBox();
      text += "  +" + points + " points";
    }
    showMessage(msgEl, text, "success");
  } else {
    tries--;
    const same = likeness(opt.text, secret.word);
    li.textContent = opt.text + " - " + same + " of 5 letters are in the right place";
    logEl.appendChild(li);
    logEl.insertBefore(li, logEl.firstChild);

    if (tries === 0) {
      over = true;
      showMessage(msgEl, "Locked out! The password was " + secret.word + ".", "error");
    } else {
      showMessage(msgEl, "Wrong. Use the number of matching letters to narrow it down.", "error");
    }
  }
  drawHack();
}

function revealLetter(position) {
  if (over) return;
  hintLetter[position] = true;
  document.getElementById(position === 0 ? "hintFirst" : "hintLast").disabled = true;
  showMessage(msgEl, "Letter revealed in the mask above.", "");
  drawHack();
}

function removeWrongWord() {
  if (over || hintsLeft === 0) return;
  const wrong = options.filter(function (o) {
    return o.text !== secret.word && !o.removed && !o.tried;
  });
  if (wrong.length === 0) return;
  wrong[Math.floor(Math.random() * wrong.length)].removed = true;
  hintsLeft--;
  if (hintsLeft === 0) document.getElementById("hintRemove").disabled = true;
  showMessage(msgEl, "One wrong word removed (" + hintsLeft + " left).", "");
  drawHack();
}