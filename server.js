const express = require("express");
const Database = require("better-sqlite3");

const server = express();
const db = new Database("aliens.db");

// Tillåtelse för CORS
server
  .use(express.json())
  .use(express.urlencoded({ extended: false }))
  .use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "*");
    res.header("Access-Control-Allow-Headers", "*");
    next();
  });

// Hämtar alla aliens
server.get("/aliens", (req, res) => {
  const aliens = db.prepare("SELECT * FROM aliens").all();
  res.status(200).json(aliens);
});
