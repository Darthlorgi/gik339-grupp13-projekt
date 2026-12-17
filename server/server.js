
import express from "express";
import cors from "cors";
import db from "./database.js";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Validera inkommande data
function isValidAlien(alien) {
    return alien &&
        typeof alien.name === "string" &&
        alien.name.trim() !== "" &&
        typeof alien.origin === "string" &&
        alien.origin.trim() !== "" &&
        typeof alien.location === "string" &&
        alien.location.trim() !== "" &&
        Number.isInteger(alien.threatLevel) &&
        alien.threatLevel >= 1 &&
        alien.threatLevel <= 4 &&
        ["Under observation", "Contained",
         "At large", "Returned home"].includes(alien.status) &&
        typeof alien.description === "string";
}


// READ - Hämta alla aliens
app.get("/aliens", (req, res) => {

    const aliens = db.prepare(`
        SELECT * FROM aliens
    `).all();

    res.status(200).json(aliens);
});


// READ - Hämta en specifik alien
app.get("/aliens/:id", (req, res) => {

    const alien = db.prepare(`
        SELECT * FROM aliens WHERE id = ?
    `).get(req.params.id);

    if (!alien) {
        return res.status(404).json({
            message: "Classified record not found."
        });
    }

    res.status(200).json(alien);
});


// CREATE - Lägg till en alien
app.post("/aliens", (req, res) => {

    if (!isValidAlien(req.body)) {
        return res.status(400).json({
            message: "Invalid intelligence report."
        });
    }

    const {
        name,
        origin,
        location,
        threatLevel,
        status,
        description
    } = req.body;

    const result = db.prepare(`
        INSERT INTO aliens
        (name, origin, location, threatLevel, status, description)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        name,
        origin,
        location,
        threatLevel,
        status,
        description
    );

    const alien = db.prepare(`
        SELECT * FROM aliens WHERE id = ?
    `).get(result.lastInsertRowid);

    res.location(`/aliens/${alien.id}`);

    res.status(201).json(alien);
});


// UPDATE - Uppdatera en alien
app.put("/aliens/:id", (req, res) => {

    if (!isValidAlien(req.body)) {
        return res.status(400).json({
            message: "Invalid intelligence report."
        });
    }

    const {
        name,
        origin,
        location,
        threatLevel,
        status,
        description
    } = req.body;

    const result = db.prepare(`
        UPDATE aliens
        SET name = ?,
            origin = ?,
            location = ?,
            threatLevel = ?,
            status = ?,
            description = ?
        WHERE id = ?
    `).run(
        name,
        origin,
        location,
        threatLevel,
        status,
        description,
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Classified record not found."
        });
    }

    const alien = db.prepare(`
        SELECT * FROM aliens WHERE id = ?
    `).get(req.params.id);

    res.status(200).json(alien);
});


// DELETE - Ta bort en alien
app.delete("/aliens/:id", (req, res) => {

    const result = db.prepare(`
        DELETE FROM aliens WHERE id = ?
    `).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Classified record not found."
        });
    }

    res.status(204).end();
});


// Felhantering
app.use((err, req, res, next) => {

    console.error(err);

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON data."
        });
    }

    res.status(500).json({
        message: "Communication with headquarters lost."
    });
});


// Starta servern
app.listen(PORT, () => {
    console.log(`Sector 339 running on http://localhost:${PORT}`);
});
