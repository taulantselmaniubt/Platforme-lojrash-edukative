const ROUND_LENGTH = 10;
const POINTS_PER_ANSWER = 10;

let questions = [];     
let index = 0;          
let score = 0;          
let locked = false;     

const els = {};         

document.addEventListener("DOMContentLoaded", function () {
  els.locked = document.getElementById("quizLocked");
  els.game = document.getElementById("quizGame");
  els.stats = document.getElementById("stats");
  els.text = document.getElementById("questionText");
  els.choices = document.getElementById("choices");
  els.feedback = document.getElementById("feedback");
  els.next = document.getElementById("nextBtn");
  els.board = document.getElementById("leaderboard");

  showLeaderboard();

 
  if (!getCurrentUser()) {
    els.locked.hidden = false;
    els.game.hidden = true;
    return;
  }

  els.next.addEventListener("click", nextQuestion);
  document.getElementById("restartBtn").addEventListener("click", startRound);
  startRound();
});

function startRound() {

  questions = shuffle(QUESTIONS).slice(0, ROUND_LENGTH).map(function (q) {
    const rightText = q.choices[q.answer];
    const mixed = shuffle(q.choices);
    return { text: q.text, choices: mixed, answer: mixed.indexOf(rightText) };
  });
  index = 0;
  score = 0;
  document.getElementById("result").hidden = true;
  document.getElementById("questionBox").hidden = false;
  showQuestion();
}

function showQuestion() {
  const q = questions[index];
  locked = false;
  els.stats.textContent = "Question " + (index + 1) + " / " + ROUND_LENGTH + "  |  Right: " + score;
  els.text.textContent = q.text;
  els.feedback.textContent = "";
  els.next.hidden = true;
  els.choices.innerHTML = "";

  q.choices.forEach(function (choice, i) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-btn";
    button.textContent = choice;
    button.addEventListener("click", function () { answer(i, button); });
    els.choices.appendChild(button);
  });
}

function answer(i, button) {
  if (locked) return;
  locked = true;
  const q = questions[index];
  const buttons = els.choices.children;

  if (i === q.answer) {
    button.classList.add("correct");
    els.feedback.textContent = "Correct! +" + POINTS_PER_ANSWER + " points";
    score++;
    addPoints(POINTS_PER_ANSWER);
  } else {
    button.classList.add("wrong");
    buttons[q.answer].classList.add("correct");
    els.feedback.textContent = "Not quite - the right answer is shown in green.";
  }

  for (const b of buttons) b.disabled = true;
  els.next.textContent = index === ROUND_LENGTH - 1 ? "See result" : "Next question";
  els.next.hidden = false;
  setUpUserBox();      
  showLeaderboard();
}

function nextQuestion() {
  index++;
  if (index < ROUND_LENGTH) {
    showQuestion();
  } else {
    document.getElementById("questionBox").hidden = true;
    document.getElementById("result").hidden = false;
    document.getElementById("resultText").textContent =
      "You got " + score + " out of " + ROUND_LENGTH + " right and earned " + score * POINTS_PER_ANSWER + " points.";
  }
}

function showLeaderboard() {
  const me = getCurrentUser();
  const top = getLeaderboard(10);
  els.board.innerHTML = "";

  if (top.length === 0) {
    els.board.innerHTML = '<li class="muted">No players yet.</li>';
    return;
  }
  top.forEach(function (u) {
    const li = document.createElement("li");
    if (me && me.username === u.username) li.className = "me";
    const name = document.createElement("span");
    name.textContent = u.username;
    const pts = document.createElement("span");
    pts.textContent = u.points + " pts";
    li.appendChild(name);
    li.appendChild(pts);
    els.board.appendChild(li);
  });
}
