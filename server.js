// server.js
const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ===== IN-MEMORY DATA =====
let nowServing = 1;
let lastToken = 0;

// token -> user info
let users = [];

// session / today info
let sessionInfo = {
  morning: "9 AM – 1 PM",
  evening: "4 PM – 7 PM"
};

let todayInfo = {
  today: "Working Day",
  staffAvailable: true
};

// average time per person (minutes) – admin can change
let minutesPerPerson = 2;

// ===== PUBLIC (USER) API =====

// Queue Status
app.get("/api/queue-status", (req, res) => {
  const totalWaitingRaw = lastToken - nowServing + 1;
  const totalWaiting = totalWaitingRaw > 0 ? totalWaitingRaw : 0;
  res.json({ nowServing, totalWaiting, lastToken, minutesPerPerson });
});

// Book Token + save user details
app.post("/api/book-token", (req, res) => {
  const { name, age, phone, address } = req.body;

  lastToken += 1;
  const token = lastToken;
  const peopleBefore = token - nowServing;
  const estTimeMins = peopleBefore * minutesPerPerson;

  const user = { token, name, age, phone, address };
  users.push(user);

  res.json({ token, peopleBefore, estTimeMins, user });
});

// Session info
app.get("/api/session", (req, res) => {
  res.json(sessionInfo);
});

// Today status
app.get("/api/today-status", (req, res) => {
  res.json(todayInfo);
});

// Track given token
app.get("/api/track-token/:token", (req, res) => {
  const token = parseInt(req.params.token, 10);
  const peopleBefore = token - nowServing;
  const estTimeMins = peopleBefore * minutesPerPerson;
  res.json({ peopleBefore, estTimeMins });
});

// ===== ADMIN API =====

// move to next token
app.post("/api/admin/next", (req, res) => {
  if (nowServing < lastToken) {
    nowServing += 1;
  }
  res.json({ nowServing, lastToken });
});

// reset queue
app.post("/api/admin/reset", (req, res) => {
  nowServing = 1;
  lastToken = 0;
  users = [];
  res.json({ nowServing, lastToken });
});

// update session timings
app.post("/api/admin/session", (req, res) => {
  const { morning, evening } = req.body;
  if (morning) sessionInfo.morning = morning;
  if (evening) sessionInfo.evening = evening;
  res.json(sessionInfo);
});

// update today status
app.post("/api/admin/today-status", (req, res) => {
  const { today, staffAvailable } = req.body;
  if (today) todayInfo.today = today;
  if (typeof staffAvailable === "boolean") {
    todayInfo.staffAvailable = staffAvailable;
  }
  res.json(todayInfo);
});

// set average minutes per person
app.post("/api/admin/settings/time-per-person", (req, res) => {
  const { minutes } = req.body;
  if (minutes !== undefined) {
    minutesPerPerson = Number(minutes);
  }
  res.json({ minutesPerPerson });
});

// admin: list all users
app.get("/api/admin/users", (req, res) => {
  res.json(users);
});

// admin: single user by token
app.get("/api/admin/users/:token", (req, res) => {
  const token = parseInt(req.params.token, 10);
  const user = users.find(u => u.token === token);
  res.json(user || null);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
