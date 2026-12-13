function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = a[i];
    a[i] = a[j];
    a[j] = temp;
  }
  return a;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = "message " + (type || "");
}

function setUpPasswordToggles() {
  const buttons = document.querySelectorAll(".toggle-password");
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.target);
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      button.textContent = hidden ? "Hide" : "Show";
      button.setAttribute("aria-pressed", hidden);
    });
  });
}

function setUpUserBox() {
  const box = document.getElementById("userBox");
  if (!box) return;
  const user = getCurrentUser();

  if (!user) {
    box.innerHTML = '<span>Guest</span>';
    return;
  }

  box.innerHTML = '<span>Agent <strong class="user-name"></strong> | ' + user.points + ' pts</span>' +
                  '<button class="btn btn-small btn-outline" id="logoutBtn" type="button">Logout</button>';
  box.querySelector(".user-name").textContent = user.username; 
  document.getElementById("logoutBtn").addEventListener("click", function () {
    logoutUser();
    window.location.href = "login.html";
  });
}

document.addEventListener("DOMContentLoaded", function () {
  setUpUserBox();
  setUpPasswordToggles();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

