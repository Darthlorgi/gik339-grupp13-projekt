const express = require("express");
const Database = require("better-sqlite3");

const server = express();
const db = new Database("aliens.db");

// Behövs tillåtelse för CORS på något sätt?!?

// Hämtar alla aliens
server.get("/aliens", (req, res) => {
  const aliens = db.prepare("SELECT * FROM aliens").all();
  res.status(200).json(aliens);
});
