const express = require("express");
const Database = require("better-sqlite3");

const server = express();
const db = new Database("aliens.db");

server.listen(3000, () => {
  console.log("Servern körs på http://localhost:3000");
});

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

// Hämtar alla aliens med en GET, för att lista dom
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
  const deleteAlien = db
    .prepare("DELETE FROM aliens WHERE id = ?")
    .run(req.params.id);

  // Om vi hittar id så tas den bort
  if (deleteAlien.changes > 0) {
    return res.status(200).json({ message: "Alien borttagen." });
  }

  // Om id inte hittas, felmeddelande
  res.status(404).json({ message: "Alien hittades inte." });
});

// Uppdaterar en alien med PUT
server.put("/aliens/:id", (req, res) => {
  const body = req.body;

  // Som med med POST så preparerar vi SQL frågan och hämtar data från body
  // Väldigt likt POST, men instället för INSERT INTO så använder vi UPDATE
  const updateAlien = db
    .prepare(
      "UPDATE aliens SET name = ?, origin = ?, threatLevel = ?, status = ? WHERE id = ?",
    )
    .run(body.name, body.origin, body.threatLevel, body.status, req.params.id);

  // Om vi hittar id så uppdateras den
  if (updateAlien.changes > 0) {
    return res.status(200).json({ message: "Alien uppdaterad." });
  }
  // Om id inte hittas, felmeddelande. Scriptet hämtar med en knapp så det borde inte kunna bli fel
  res.status(404).json({ message: "Alien hittades inte." });
});

// Hämtar en alien för att kunna lägga in dom i rutorna på sidan
server.get("/aliens/:id", (req, res) => {
  const alien = db
    .prepare("SELECT * FROM aliens WHERE id = ?")
    .get(req.params.id);

  // Lite samma som DELETE men vi returnerar alien isället för ett meddelande
  if (alien) {
    return res.status(200).json(alien);
  }

  res
    .status(404)
    .json({ message: "Alien finns inte eller har en högre säkerhetsklass" });
});
