const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const crypto = require("crypto");


let currentUser = null;

// ────────────────────────────
// CREATE WINDOW
// ────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: { preload: path.join(__dirname, "preload.js") },
  });
  win.loadFile(path.join(__dirname, "renderer/index.html"));
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// ────────────────────────────
// DATABASE SETUP
// ────────────────────────────
const dbPath = path.join(app.getPath("userData"), "mbowa.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT UNIQUE NOT NULL,
      student_number TEXT UNIQUE NOT NULL,
      registration_date TEXT DEFAULT (date('now')),
      attendance_category TEXT CHECK(attendance_category IN ('Part Time','Full Time','Online')),
      title TEXT,
      year INTEGER,
      gender TEXT CHECK(gender IN ('M','F')),
      race TEXT,
      surname TEXT NOT NULL,
      name TEXT NOT NULL,
      initials TEXT,
      dob TEXT NOT NULL,
      nationality TEXT,
      id_passport TEXT UNIQUE,
      highest_qualification TEXT,
      street_number TEXT,
      street_name TEXT,
      town TEXT,
      city TEXT,
      province TEXT,
      telephone TEXT,
      cell TEXT,
      email TEXT UNIQUE,
      next_of_kin_name TEXT,
      next_of_kin_relation TEXT,
      next_of_kin_contact TEXT,
      mother_first_name TEXT,
      mother_surname TEXT,
      mother_email TEXT,
      mother_phone TEXT,
      mother_alt_phone TEXT,
      father_first_name TEXT,
      father_surname TEXT,
      father_email TEXT,
      father_phone TEXT,
      father_alt_phone TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(
    `INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
    ["admin", "1234", "Administrator"],
  );
});

// ────────────────────────────
// IPC HANDLERS
// ────────────────────────────

// LOGIN
ipcMain.handle("login", async (event, { username, password }) => {
  return new Promise((resolve) => {
    db.get(
      "SELECT id, username, role FROM users WHERE username = ? AND password = ?",
      [username, password],
      (err, row) => {
        if (err || !row) return resolve({ success: false });
        currentUser = row;
        resolve({ success: true, user: row });
      },
    );
  });
});

ipcMain.handle("get-session", () => currentUser);

ipcMain.handle("logout", () => {
  currentUser = null;
  return true;
});

// GET ACTIVE STUDENTS
ipcMain.handle("get-students", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, uuid, student_number, name, surname, year, gender, dob, email, is_active
       FROM students WHERE is_active = 1 ORDER BY created_at DESC`,
      [],
      (err, rows) => (err ? reject(err) : resolve(rows)),
    );
  });
});

// GET DEACTIVATED STUDENTS
ipcMain.handle("get-deactivated-students", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, uuid, student_number, name, surname, year, email, is_active
       FROM students WHERE is_active = 0 ORDER BY updated_at DESC`,
      [],
      (err, rows) => (err ? reject(err) : resolve(rows)),
    );
  });
});

// GET STUDENT BY ID
ipcMain.handle("get-student-by-id", async (event, id) => {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM students WHERE id = ?`, [id], (err, row) => {
      if (err) reject(err);
      else resolve(row || null);
    });
  });
});

// SAVE NEW STUDENT (with input validation)
ipcMain.handle("save-student", (event, data) => {
  const s = data.student || {};

  // ──────────────────────────────
  // REQUIRED FIELDS VALIDATION
  // ──────────────────────────────
  const requiredFields = ["surname", "name", "dob"];
  for (const field of requiredFields) {
    if (!s[field] || s[field].toString().trim() === "") {
      return Promise.resolve({
        success: false,
        message: `${field} is required`,
      });
    }
  }

  const uuid = crypto.randomUUID();

  const mapped = {
    registration_date:
      s.registrationDate || new Date().toISOString().split("T")[0],
    attendance_category: s.attendanceCategory || null,
    title: s.title || null,
    year: s.year || new Date().getFullYear(),
    gender: s.gender || null,
    race: s.race || null,
    surname: s.surname,
    name: s.name,
    initials: s.initials || null,
    dob: s.dob,
    nationality: s.nationality || null,
    id_passport: s.idPassport || null,
    highest_qualification: s.highestQualification || null,
    street_number: s.streetNumber || null,
    street_name: s.streetName || null,
    town: s.town || null,
    city: s.city || null,
    province: s.province || null,
    telephone: s.telephone || null,
    cell: s.cell || null,
    email: s.email || null,
    next_of_kin_name: s.nextOfKinName || null,
    next_of_kin_relation: s.nextOfKinRelation || null,
    next_of_kin_contact: s.nextOfKinContact || null,
    mother_first_name: s.motherFirstName || null,
    mother_surname: s.motherSurname || null,
    mother_email: s.motherEmail || null,
    mother_phone: s.motherPhone || null,
    mother_alt_phone: s.motherAltPhone || null,
    father_first_name: s.fatherFirstName || null,
    father_surname: s.fatherSurname || null,
    father_email: s.fatherEmail || null,
    father_phone: s.fatherPhone || null,
    father_alt_phone: s.fatherAltPhone || null,
  };

  return new Promise((resolve, reject) => {
    db.get(`SELECT COUNT(*) as count FROM students`, [], (err, row) => {
      if (err) return reject(err);
      const currentYear = new Date().getFullYear();
      const sequence = String(row.count + 1).padStart(4, "0");
      const studentNumber = `STD${currentYear}${sequence}`;

      const columns = ["uuid", "student_number", ...Object.keys(mapped)];
      const values = [uuid, studentNumber, ...Object.values(mapped)];
      const placeholders = columns.map(() => "?").join(",");

      db.run(
        `INSERT INTO students (${columns.join(",")}) VALUES (${placeholders})`,
        values,
        function (err) {
          if (err) return reject(err);
          resolve({ success: true, id: this.lastID, uuid });
        },
      );
    });
  });
});

// UPDATE STUDENT (with validation)
ipcMain.handle("update-student", async (event, data) => {
  const s = data.student || {};

  if (!s.id) return { success: false, message: "Student ID is required" };
  const requiredFields = ["surname", "name", "dob"];
  for (const field of requiredFields) {
    if (!s[field] || s[field].toString().trim() === "") {
      return { success: false, message: `${field} is required` };
    }
  }

  const mapped = {
    attendance_category: s.attendanceCategory || null,
    title: s.title || null,
    year: s.year || null,
    gender: s.gender || null,
    race: s.race || null,
    surname: s.surname,
    name: s.name,
    initials: s.initials || null,
    dob: s.dob,
    nationality: s.nationality || null,
    id_passport: s.idPassport || null,
    highest_qualification: s.highestQualification || null,
    street_number: s.streetNumber || null,
    street_name: s.streetName || null,
    town: s.town || null,
    city: s.city || null,
    province: s.province || null,
    telephone: s.telephone || null,
    cell: s.cell || null,
    email: s.email || null,
    next_of_kin_name: s.nextOfKinName || null,
    next_of_kin_relation: s.nextOfKinRelation || null,
    next_of_kin_contact: s.nextOfKinContact || null,
    mother_first_name: s.motherFirstName || null,
    mother_surname: s.motherSurname || null,
    mother_email: s.motherEmail || null,
    mother_phone: s.motherPhone || null,
    mother_alt_phone: s.motherAltPhone || null,
    father_first_name: s.fatherFirstName || null,
    father_surname: s.fatherSurname || null,
    father_email: s.fatherEmail || null,
    father_phone: s.fatherPhone || null,
    father_alt_phone: s.fatherAltPhone || null,
  };

  const setClause = Object.keys(mapped)
    .map((k) => `${k} = ?`)
    .join(", ");
  const values = [...Object.values(mapped), 1, s.id];

  const sql = `
    UPDATE students SET
      ${setClause},
      is_active = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `;

  return new Promise((resolve, reject) => {
    db.run(sql, values, function (err) {
      if (err) return reject(err);
      resolve({ success: true });
    });
  });
});

// DEACTIVATE STUDENT
ipcMain.handle("deactivate-student", async (event, id) => {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE students SET is_active = 0, updated_at = datetime('now') WHERE id = ?`,
      [id],
      (err) => (err ? reject(err) : resolve({ success: true })),
    );
  });
});

// ACTIVATE STUDENT
ipcMain.handle("activate-student", async (event, id) => {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE students SET is_active = 1, updated_at = datetime('now') WHERE id = ?`,
      [id],
      (err) => (err ? reject(err) : resolve({ success: true })),
    );
  });
});
