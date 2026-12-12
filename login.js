document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("loginForm");
  const message = document.getElementById("formMessage");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = form.username.value.trim();
    const password = form.password.value;

    if (username === "" || password === "") {
      return showMessage(message, "Please fill in both fields.", "error");
    }

    const result = await loginUser(username, password, form.remember.checked);

    if (result.ok) {
      showMessage(message, result.message, "success");
      setTimeout(function () { window.location.href = "quiz.html"; }, 800);
    } else {
      showMessage(message, result.message, "error");
    }
  });
});