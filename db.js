const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { app } = require("electron");

const db = new sqlite3.Database(
  path.join(app.getPath("userData"), "mbowa.db")
);

db.serialize(() => {
  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT
    )
  `);

  // Seed default admin user (runs only once)
  db.run(
    "INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)",
    ["admin", "1234", "Administrator"],
    (err) => {
      if (err) {
        console.error("Failed to seed admin user:", err);
      }
    }
  );
});

module.exports = db;
