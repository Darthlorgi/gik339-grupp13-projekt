import Database from "better-sqlite3";

const db = new Database("aliens.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS aliens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        origin TEXT NOT NULL,
        location TEXT NOT NULL,
        threatLevel INTEGER NOT NULL CHECK(threatLevel BETWEEN 1 AND 4),
        status TEXT NOT NULL,
        description TEXT NOT NULL
    )
`);

export default db;