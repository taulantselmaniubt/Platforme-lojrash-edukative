document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("registerForm");
  const message = document.getElementById("formMessage");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();                     

    const username = form.username.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;
    const country = form.country.value;
    const level = form.level.value;          
    const interests = Array.from(form.querySelectorAll('input[name="interest"]:checked'))
      .map(function (box) { return box.value; });

  
    if (username.length < 3) {
      return showMessage(message, "Username needs at least 3 characters.", "error");
    }
    if (!/^[A-Za-z0-9_]+$/.test(username)) {
      return showMessage(message, "Username: only letters, numbers and _ please.", "error");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showMessage(message, "That email does not look right.", "error");
    }
    if (password.length < 6) {
      return showMessage(message, "Password needs at least 6 characters.", "error");
    }
    if (password !== confirm) {
      return showMessage(message, "The two passwords are different.", "error");
    }
    if (!country) {
      return showMessage(message, "Please choose your country.", "error");
    }
    if (!level) {
      return showMessage(message, "Please choose your level.", "error");
    }
    if (!form.terms.checked) {
      return showMessage(message, "You must accept the terms.", "error");
    }

    const result = await registerUser({
      username: username, email: email, password: password,
      country: country, level: level, interests: interests
    });

    if (result.ok) {
      showMessage(message, result.message + " Taking you to login...", "success");
      setTimeout(function () { window.location.href = "login.html"; }, 1200);
    } else {
      showMessage(message, result.message, "error");
    }
  });
});

 