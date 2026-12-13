const USERS_KEY = "cd_users";  
const CURRENT_KEY = "cd_current";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function makeSalt() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}

async function hashPassword(password, salt) {
  const text = salt + password;
  if (window.crypto && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buffer), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return "weak" + h;
}

async function registerUser(data) {
  const users = getUsers();
  const name = data.username.toLowerCase();

  for (const u of users) {
    if (u.username.toLowerCase() === name) {
      return { ok: false, message: "That username is already taken." };
    }
    if (u.email.toLowerCase() === data.email.toLowerCase()) {
      return { ok: false, message: "That email is already registered." };
    }
  }

  const salt = makeSalt();
  users.push({
    username: data.username,
    email: data.email,
    country: data.country,
    level: data.level,
    interests: data.interests,
    salt: salt,
    hash: await hashPassword(data.password, salt),
    points: 0,
    joined: new Date().toISOString()
  });
  saveUsers(users);
  return { ok: true, message: "Account created!" };
}

async function loginUser(username, password, remember) {
  const users = getUsers();
  const user = users.find(function (u) {
    return u.username.toLowerCase() === username.toLowerCase();
  });

  if (!user || (await hashPassword(password, user.salt)) !== user.hash) {
    return { ok: false, message: "Wrong username or password." };
  }

  logoutUser();
  (remember ? localStorage : sessionStorage).setItem(CURRENT_KEY, user.username);
  return { ok: true, message: "Welcome back, " + user.username + "!" };
}

function logoutUser() {
  sessionStorage.removeItem(CURRENT_KEY);
  localStorage.removeItem(CURRENT_KEY);
}

function getCurrentUser() {
  const name = sessionStorage.getItem(CURRENT_KEY) || localStorage.getItem(CURRENT_KEY);
  if (!name) return null;
  return getUsers().find(function (u) { return u.username === name; }) || null;
}

function addPoints(amount) {
  const user = getCurrentUser();
  if (!user) return;
  const users = getUsers();
  for (const u of users) {
    if (u.username === user.username) u.points += amount;
  }
  saveUsers(users);
}

function getLeaderboard(limit) {
  return getUsers()
    .slice()
    .sort(function (a, b) { return b.points - a.points; })
    .slice(0, limit);
}