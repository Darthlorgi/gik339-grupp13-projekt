const express = require("express");
const Database = require("better-sqlite3");

const server = express();
const db = new Database("aliens.db");

// Tillåtelse för CORS, tagit från föreläsningarna
server
  .use(express.json())
  .use(express.urlencoded({ extended: false }))
  .use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "*");
    res.header("Access-Control-Allow-Headers", "*");
    next();
  });

// Hämtar alla aliens med en GET
server.get("/aliens", (req, res) => {
  const aliens = db.prepare("SELECT * FROM aliens").all();
  res.status(200).json(aliens);
});

// Lägger till en alien med en POST
server.post("/aliens", (req, res) => {
  const body = req.body;

  // Prepare säger till att vi vill lägga till en ny rad i aliens och vilka värden
  // Run lägger i värdena i databasen
  db.prepare(
    "INSERT INTO aliens (name, origin, threatLevel, status) VALUES (?, ?, ?, ?)",
  ).run(body.name, body.origin, body.threatLevel, body.status);

  res.status(201).json({ message: "Alien tillagd." });
});

// Ta bort en alien med en DELETE
// Här var den den där skiten som jag inte fick att fungera i postman.
server.delete("/aliens/:id", (req, res) => {
  // Som för POST så preparerar vi SQL fråga där vi letar efter id
  const result = db
    .prepare("DELETE FROM aliens WHERE id = ?")
    .run(req.params.id);

  // Om vi hittar id så tas den bort
  if (result.changes > 0) {
    return res.status(200).json({ message: "Alien borttagen." });
  }

  // Om id inte hittas, felmeddelande
  res.status(404).json({ message: "Alien hittades inte." });
});
