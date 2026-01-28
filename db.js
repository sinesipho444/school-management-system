const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { app } = require("electron");
const { v4: uuidv4 } = require("uuid"); // npm install uuid

const dbPath = path.join(app.getPath("userData"), "mbowa.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Failed to open database:", err);
  } else {
    console.log("Database connected:", dbPath);
  }
});

db.serialize(() => {
  /* ---------------- USERS ---------------- */
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    )
  `);

  /* ---------------- STUDENTS ---------------- */
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT UNIQUE NOT NULL,
      student_number TEXT UNIQUE NOT NULL,

      registration_date TEXT,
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

  /* ---------------- MIGRATIONS ---------------- */
  db.all(`PRAGMA table_info(students)`, (err, columns) => {
    if (err) {
      console.error("Migration check failed:", err);
      return;
    }

    const columnNames = columns.map((c) => c.name);

    if (!columnNames.includes("is_active")) {
      db.run(
        `ALTER TABLE students ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1`,
        (e) => {
          if (e) console.error("Migration failed (is_active):", e);
          else console.log("Migration OK: is_active added");
        }
      );
    }

    if (!columnNames.includes("updated_at")) {
      db.run(
        `ALTER TABLE students ADD COLUMN updated_at TEXT DEFAULT (datetime('now'))`,
        (e) => {
          if (e) console.error("Migration failed (updated_at):", e);
          else console.log("Migration OK: updated_at added");
        }
      );
    }
  });

  /* ---------------- SEED ADMIN ---------------- */
  db.run(
    `
    INSERT OR IGNORE INTO users (username, password, role)
    VALUES (?, ?, ?)
    `,
    ["admin", "1234", "Administrator"]
  );
});

/* ---------------- HELPER: GENERATE STUDENT NUMBER ---------------- */
function generateStudentNumber(callback) {
  db.get(
    `SELECT student_number FROM students ORDER BY id DESC LIMIT 1`,
    (err, row) => {
      if (err) return callback(err);
      let lastNumber = row ? parseInt(row.student_number.replace("S", "")) : 1000;
      lastNumber++;
      callback(null, "S" + lastNumber);
    }
  );
}

/* ---------------- HELPER: SAVE STUDENT ---------------- */
function saveStudent(studentData, callback) {
  const studentUUID = uuidv4();

  generateStudentNumber((err, studentNumber) => {
    if (err) return callback(err);

    const stmt = db.prepare(`
      INSERT INTO students (
        uuid,
        student_number,
        registration_date,
        attendance_category,
        title,
        year,
        gender,
        race,
        surname,
        name,
        initials,
        dob,
        nationality,
        id_passport,
        highest_qualification,
        street_number,
        street_name,
        town,
        city,
        province,
        telephone,
        cell,
        email,
        next_of_kin_name,
        next_of_kin_relation,
        next_of_kin_contact,
        mother_first_name,
        mother_surname,
        mother_email,
        mother_phone,
        mother_alt_phone,
        father_first_name,
        father_surname,
        father_email,
        father_phone,
        father_alt_phone
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `);

    stmt.run(
      studentUUID,
      studentNumber,
      studentData.registrationDate || null,
      studentData.attendanceCategory || null,
      studentData.title || null,
      studentData.year || new Date().getFullYear(),
      studentData.gender || null,
      studentData.race || null,
      studentData.surname,
      studentData.name,
      studentData.initials || null,
      studentData.dob,
      studentData.nationality || null,
      studentData.idPassport || null,
      studentData.highestQualification || null,
      studentData.streetNumber || null,
      studentData.streetName || null,
      studentData.town || null,
      studentData.city || null,
      studentData.province || null,
      studentData.telephone || null,
      studentData.cell || null,
      studentData.email || null,
      studentData.nextOfKinName || null,
      studentData.nextOfKinRelation || null,
      studentData.nextOfKinContact || null,
      studentData.motherFirstName || null,
      studentData.motherSurname || null,
      studentData.motherEmail || null,
      studentData.motherPhone || null,
      studentData.motherAltPhone || null,
      studentData.fatherFirstName || null,
      studentData.fatherSurname || null,
      studentData.fatherEmail || null,
      studentData.fatherPhone || null,
      studentData.fatherAltPhone || null,
      (err) => {
        if (err) return callback(err);
        callback(null, { uuid: studentUUID, studentNumber });
      }
    );

    stmt.finalize();
  });
}

module.exports = {
  db,
  saveStudent,
};
