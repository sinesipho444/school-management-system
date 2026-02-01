const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { app } = require("electron");

// Database path
const dbPath = path.join(app.getPath("userData"), "mbowa.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("Failed to open database:", err);
  else console.log("Database connected:", dbPath);
});

// Initialize tables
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
      gender TEXT CHECK(gender IN ('M','F','O')),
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

  /* ---------------- COURSES ---------------- */
  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT UNIQUE NOT NULL,
      course_name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      monthly_fee REAL NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  /* ---------------- MIGRATIONS ---------------- */
  db.all(`PRAGMA table_info(courses)`, (err, columns) => {
    if (err) return;
    const names = columns.map((c) => c.name);
    if (!names.includes("is_active")) {
      db.run(`ALTER TABLE courses ADD COLUMN is_active INTEGER DEFAULT 1`);
    }
    if (!names.includes("updated_at")) {
      db.run(`ALTER TABLE courses ADD COLUMN updated_at TEXT`);
    }
  });

  /* ---------------- SEED ADMIN ---------------- */
  db.run(
    `INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
    ["admin", "1234", "Administrator"],
  );
});

/* ---------------- STUDENT HELPERS ---------------- */
function generateStudentNumber(callback) {
  db.get(
    `SELECT student_number FROM students ORDER BY id DESC LIMIT 1`,
    (err, row) => {
      if (err) return callback(err);

      let nextNumber;
      if (row && row.student_number) {
        // Extract the numeric part (last 6 digits)
        const numericPart = parseInt(row.student_number.slice(-6));
        nextNumber = numericPart + 1;
      } else {
        // Start from 1 if no students exist
        nextNumber = 1;
      }

      // Format as ST followed by 6 digits with leading zeros
      const studentNumber = "ST" + nextNumber.toString().padStart(6, "0");
      callback(null, studentNumber);
    },
  );
}

async function saveStudent(studentData, callback) {
  const { v4: uuidv4 } = await import("uuid");
  const uuid = uuidv4();

  generateStudentNumber((err, studentNumber) => {
    if (err) return callback(err);

    const stmt = db.prepare(`
      INSERT INTO students (
        uuid, student_number, registration_date, attendance_category,
        title, year, gender, race, surname, name, initials, dob,
        nationality, id_passport, highest_qualification,
        street_number, street_name, town, city, province,
        telephone, cell, email,
        next_of_kin_name, next_of_kin_relation, next_of_kin_contact,
        mother_first_name, mother_surname, mother_email,
        mother_phone, mother_alt_phone,
        father_first_name, father_surname, father_email,
        father_phone, father_alt_phone,
        is_active
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `);

    stmt.run(
      uuid, // 1
      studentNumber, // 2
      studentData.registrationDate || null, // 3
      studentData.attendanceCategory || null, // 4
      studentData.title || null, // 5
      studentData.year || new Date().getFullYear(), // 6
      studentData.gender || null, // 7
      studentData.race || null, // 8
      studentData.surname, // 9
      studentData.name, // 10
      studentData.initials || null, // 11
      studentData.dob, // 12
      studentData.nationality || null, // 13
      studentData.idPassport || null, // 14
      studentData.highestQualification || null, // 15
      studentData.streetNumber || null, // 16
      studentData.streetName || null, // 17
      studentData.town || null, // 18
      studentData.city || null, // 19
      studentData.province || null, // 20
      studentData.telephone || null, // 21
      studentData.cell || null, // 22
      studentData.email || null, // 23
      studentData.nextOfKinName || null, // 24
      studentData.nextOfKinRelation || null, // 25
      studentData.nextOfKinContact || null, // 26
      studentData.motherFirstName || null, // 27
      studentData.motherSurname || null, // 28
      studentData.motherEmail || null, // 29
      studentData.motherPhone || null, // 30
      studentData.motherAltPhone || null, // 31
      studentData.fatherFirstName || null, // 32
      studentData.fatherSurname || null, // 33
      studentData.fatherEmail || null, // 34
      studentData.fatherPhone || null, // 35
      studentData.fatherAltPhone || null, // 36
      1, // 37 - is_active
      (err) => {
        if (err) {
          stmt.finalize();
          return callback(err);
        }
        stmt.finalize((finalizeErr) => {
          if (finalizeErr) return callback(finalizeErr);
          callback(null, { uuid, studentNumber });
        });
      },
    );
  });
}

function updateStudent(studentData, callback) {
  const stmt = db.prepare(`
    UPDATE students SET
      registration_date = ?,
      attendance_category = ?,
      title = ?,
      year = ?,
      gender = ?,
      race = ?,
      surname = ?,
      name = ?,
      initials = ?,
      dob = ?,
      nationality = ?,
      id_passport = ?,
      highest_qualification = ?,
      street_number = ?,
      street_name = ?,
      town = ?,
      city = ?,
      province = ?,
      telephone = ?,
      cell = ?,
      email = ?,
      next_of_kin_name = ?,
      next_of_kin_relation = ?,
      next_of_kin_contact = ?,
      mother_first_name = ?,
      mother_surname = ?,
      mother_email = ?,
      mother_phone = ?,
      mother_alt_phone = ?,
      father_first_name = ?,
      father_surname = ?,
      father_email = ?,
      father_phone = ?,
      father_alt_phone = ?,
      is_active = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `);

  stmt.run(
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
    studentData.isActive || 1,
    studentData.id,
    (err) => {
      if (err) {
        stmt.finalize();
        return callback(err);
      }
      stmt.finalize((finalizeErr) => {
        if (finalizeErr) return callback(finalizeErr);
        callback(null, { success: true });
      });
    },
  );
}

/* ---------------- DEACTIVATE STUDENT ---------------- */
function deactivateStudent(id, callback) {
  db.run(
    `UPDATE students SET is_active = 0, updated_at = datetime('now') WHERE id = ?`,
    [id],
    (err) => (err ? callback(err) : callback(null, true)),
  );
}

/* ---------------- GET DEACTIVATED STUDENTS ---------------- */
function getDeactivatedStudents(callback) {
  db.all(
    `SELECT id, student_number, name, surname, email
     FROM students
     WHERE is_active = 0
     ORDER BY updated_at DESC`,
    callback,
  );
}

/* ---------------- ACTIVATE STUDENT ---------------- */
function activateStudent(id, callback) {
  const numericId = Number(id);

  db.run(
    `UPDATE students
     SET is_active = 1, updated_at = datetime('now')
     WHERE id = ?`,
    [numericId],
    function (err) {
      if (err) return callback(err);

      // 👇 THIS IS CRITICAL FOR DEBUGGING
      if (this.changes === 0) {
        return callback(new Error("No rows updated"));
      }

      callback(null, true);
    },
  );
}

/* ---------------- COURSE HELPERS ---------------- */
async function saveCourse(course, callback) {
  const { v4: uuidv4 } = await import("uuid");
  const uuid = uuidv4();

  const stmt = db.prepare(`
    INSERT INTO courses (uuid, course_name, start_date, end_date, monthly_fee)
    VALUES (?,?,?,?,?)
  `);

  stmt.run(
    uuid,
    course.courseName,
    course.startDate,
    course.endDate,
    course.monthlyFee,
    (err) => {
      if (err) return callback(err);
      callback(null, { uuid });
    },
  );

  stmt.finalize();
}

function updateCourse(courseData, callback) {
  console.log("🔄 updateCourse called with:", courseData);

  const stmt = db.prepare(`
    UPDATE courses SET
      course_name = ?,
      start_date = ?,
      end_date = ?,
      monthly_fee = ?,
      is_active = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `);

  stmt.run(
    courseData.courseName,
    courseData.startDate,
    courseData.endDate,
    courseData.monthlyFee,
    courseData.isActive || 1,
    courseData.id,
    function (err) {
      if (err) {
        console.error("❌ Database error:", err);
        stmt.finalize();
        return callback(err);
      }

      console.log("✅ Rows changed:", this.changes);

      stmt.finalize((finalizeErr) => {
        if (finalizeErr) {
          console.error("❌ Finalize error:", finalizeErr);
          return callback(finalizeErr);
        }
        console.log("✅ Update successful");
        callback(null, { success: true });
      });
    },
  );
}

function calculateDuration(startDate, endDate) {
  if (!startDate || !endDate) return "—";

  const start = new Date(startDate);
  const end = new Date(endDate);

  const diffMs = end - start;
  if (diffMs <= 0) return "—";

  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const weeks = Math.ceil(days / 7);

  if (weeks <= 3) {
    return `${weeks} week${weeks > 1 ? "s" : ""}`;
  }

  const months = Math.ceil(weeks / 4);
  return `${months} month${months > 1 ? "s" : ""}`;
}


function getCourses(callback) {
  db.all(
    `SELECT * FROM courses WHERE is_active = 1 ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) return callback(err);

      const withDuration = rows.map(course => ({
        ...course,
        duration: calculateDuration(course.start_date, course.end_date),
      }));

      callback(null, withDuration);
    }
  );
}


function getDeactivatedCourses(callback) {
  db.all(
    `SELECT * FROM courses WHERE is_active = 0 ORDER BY updated_at DESC`,
    (err, rows) => {
      if (err) return callback(err);

      const withDuration = rows.map(course => ({
        ...course,
        duration: calculateDuration(course.start_date, course.end_date),
      }));

      callback(null, withDuration);
    }
  );
}


function deactivateCourse(id, callback) {
  db.run(
    `UPDATE courses SET is_active = 0, updated_at = datetime('now') WHERE id = ?`,
    [id],
    (err) => (err ? callback(err) : callback(null, true)),
  );
}

function activateCourse(id, callback) {
  const numericId = Number(id);

  db.run(
    `UPDATE courses
     SET is_active = 1, updated_at = datetime('now')
     WHERE id = ?`,
    [numericId],
    function (err) {
      if (err) return callback(err);

      if (this.changes === 0) {
        return callback(new Error("No rows updated"));
      }

      callback(null, true);
    },
  );
}

/* ---------------- EXPORTS ---------------- */
module.exports = {
  db,
  saveStudent,
  updateStudent,
  deactivateStudent,
  getDeactivatedStudents,
  activateStudent,
  saveCourse,
  updateCourse,
  getCourses,
  deactivateCourse,
  activateCourse,
  getDeactivatedCourses,
};
