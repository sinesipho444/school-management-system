const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { app } = require("electron");
const { 
  generateFeeStatementPDF,
  generateStudentsListPDF 
} = require('./pdf-generator');
const fs = require('fs');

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

  /* ---------------- COURSE-STUDENT ENROLMENTS ---------------- */
  db.run(`
    CREATE TABLE IF NOT EXISTS course_students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      enrolled_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (student_id) REFERENCES students(id),
      UNIQUE(course_id, student_id)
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
        const numericPart = parseInt(row.student_number.slice(-6));
        nextNumber = numericPart + 1;
      } else {
        nextNumber = 1;
      }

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
      uuid,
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
      1,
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
// Deactivating a student also removes them from every course they are enrolled in
function deactivateStudent(id, callback) {
  db.run(`DELETE FROM course_students WHERE student_id = ?`, [id], (err) => {
    if (err) return callback(err);
    db.run(
      `UPDATE students SET is_active = 0, updated_at = datetime('now') WHERE id = ?`,
      [id],
      (err2) => (err2 ? callback(err2) : callback(null, true)),
    );
  });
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

// If the course ends before the start day in the final month,
// do NOT count that month
function calculateDuration(startDate, endDate) {
  if (!startDate || !endDate) return "—";

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end <= start) return "—";

  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());

  if (end.getDate() < start.getDate()) {
    months -= 1;
  }

  months = Math.max(months, 0);

  return `${months} month${months !== 1 ? "s" : ""}`;
}

function getCourses(callback) {
  db.all(
    `SELECT * FROM courses WHERE is_active = 1 ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) return callback(err);

      const withDuration = rows.map((course) => ({
        ...course,
        duration: calculateDuration(course.start_date, course.end_date),
      }));

      callback(null, withDuration);
    },
  );
}

function getDeactivatedCourses(callback) {
  db.all(
    `SELECT * FROM courses WHERE is_active = 0 ORDER BY updated_at DESC`,
    (err, rows) => {
      if (err) return callback(err);

      const withDuration = rows.map((course) => ({
        ...course,
        duration: calculateDuration(course.start_date, course.end_date),
      }));

      callback(null, withDuration);
    },
  );
}

/* ---------------- DEACTIVATE COURSE ---------------- */
// Deactivating a course also removes every student enrolled in it
function deactivateCourse(id, callback) {
  db.run(`DELETE FROM course_students WHERE course_id = ?`, [id], (err) => {
    if (err) return callback(err);
    db.run(
      `UPDATE courses SET is_active = 0, updated_at = datetime('now') WHERE id = ?`,
      [id],
      (err2) => (err2 ? callback(err2) : callback(null, true)),
    );
  });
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

/* ---------------- COURSE-STUDENT ENROLMENT HELPERS ---------------- */

// Returns all active students who are NOT already enrolled in any active course
function getUnenrolledStudents(callback) {
  db.all(
    `SELECT s.id, s.student_number, s.name, s.surname, s.email
     FROM students s
     WHERE s.is_active = 1
       AND s.id NOT IN (
         SELECT cs.student_id FROM course_students cs
         INNER JOIN courses c ON cs.course_id = c.id
         WHERE c.is_active = 1
       )
     ORDER BY s.surname ASC, s.name ASC`,
    callback,
  );
}

// Returns students currently enrolled in a specific course
function getCourseStudents(courseId, callback) {
  db.all(
    `SELECT s.id, s.student_number, s.name, s.surname, s.email, cs.enrolled_at
     FROM course_students cs
     INNER JOIN students s ON cs.student_id = s.id
     WHERE cs.course_id = ?
     ORDER BY s.surname ASC, s.name ASC`,
    [courseId],
    callback,
  );
}

// Enrol a student into a course
function enrollStudent(courseId, studentId, callback) {
  db.run(
    `INSERT OR IGNORE INTO course_students (course_id, student_id) VALUES (?, ?)`,
    [courseId, studentId],
    function (err) {
      if (err) return callback(err);
      if (this.changes === 0) {
        return callback(
          new Error("Student is already enrolled in this course"),
        );
      }
      callback(null, { success: true });
    },
  );
}

// Remove a student from a course (unenrol)
function removeStudentFromCourse(courseId, studentId, callback) {
  db.run(
    `DELETE FROM course_students WHERE course_id = ? AND student_id = ?`,
    [courseId, studentId],
    function (err) {
      if (err) return callback(err);
      if (this.changes === 0) {
        return callback(new Error("Student was not enrolled in this course"));
      }
      callback(null, { success: true });
    },
  );
}

/* ---------------- FEES ---------------- */
db.run(`
    CREATE TABLE IF NOT EXISTS fees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_uuid TEXT NOT NULL,
      course_id INTEGER NOT NULL,
      fee_type TEXT NOT NULL CHECK(fee_type IN ('Registration Fee','Administration Fee','Monthly Fee')),
      amount REAL NOT NULL,
      reference TEXT NOT NULL,
      payment_date TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (student_uuid) REFERENCES students(uuid),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `);

/* ---------------- FEES HELPERS ---------------- */

function getCoursesWithStudents(callback) {
  db.all(
    `SELECT 
      c.id,
      c.course_name,
      c.start_date,
      c.end_date,
      c.monthly_fee,
      COUNT(cs.student_id) as student_count
     FROM courses c
     LEFT JOIN course_students cs ON c.id = cs.course_id
     WHERE c.is_active = 1
     GROUP BY c.id
     ORDER BY c.course_name ASC`,
    callback,
  );
}

function getCourseStudentsWithFees(courseId, callback) {
  db.all(
    `SELECT 
      s.id,
      s.uuid,
      s.student_number,
      s.name,
      s.surname,
      c.monthly_fee,
      c.start_date,
      c.end_date,
      COALESCE(SUM(f.amount), 0) as total_paid,
      COALESCE(SUM(CASE WHEN f.fee_type = 'Monthly Fee' THEN f.amount ELSE 0 END), 0) as monthly_paid
     FROM course_students cs
     INNER JOIN students s ON cs.student_id = s.id
     INNER JOIN courses c ON cs.course_id = c.id
     LEFT JOIN fees f ON f.student_uuid = s.uuid AND f.course_id = c.id
     WHERE cs.course_id = ?
     GROUP BY s.id
     ORDER BY s.surname ASC, s.name ASC`,
    [courseId],
    callback
  );
}

function getStudentFeeDetails(studentUuid, courseId, callback) {
  db.get(
    `SELECT 
      s.id,
      s.uuid,
      s.student_number,
      s.name,
      s.surname,
      c.id as course_id,
      c.course_name,
      c.monthly_fee,
      c.start_date,
      c.end_date
     FROM students s
     INNER JOIN course_students cs ON s.id = cs.student_id
     INNER JOIN courses c ON cs.course_id = c.id
     WHERE s.uuid = ? AND c.id = ?`,
    [studentUuid, courseId],
    (err, studentData) => {
      if (err) return callback(err);
      if (!studentData)
        return callback(new Error("Student not found in this course"));

      db.all(
        `SELECT id, fee_type, amount, reference, payment_date, created_at
         FROM fees
         WHERE student_uuid = ? AND course_id = ?
         ORDER BY payment_date DESC`,
        [studentUuid, courseId],
        (err2, payments) => {
          if (err2) return callback(err2);
          callback(null, { studentData, payments });
        },
      );
    },
  );
}

function recordFeePayment(paymentData, callback) {
  const stmt = db.prepare(`
    INSERT INTO fees (student_uuid, course_id, fee_type, amount, reference)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(
    paymentData.studentUuid,
    paymentData.courseId,
    paymentData.feeType,
    paymentData.amount,
    paymentData.reference,
    function (err) {
      if (err) {
        stmt.finalize();
        return callback(err);
      }
      stmt.finalize(() => callback(null, { success: true, id: this.lastID }));
    },
  );
}

function deleteFeePayment(paymentId, callback) {
  db.run(
    `DELETE FROM fees WHERE id = ?`,
    [paymentId],
    function (err) {
      if (err) return callback(err);
      
      if (this.changes === 0) {
        return callback(new Error("Payment not found"));
      }
      
      callback(null, { success: true });
    }
  );
}

/* ---------------- PDF GENERATION ---------------- */
async function generateStudentFeeStatementPDF(studentUuid, courseId, callback) {
  getStudentFeeDetails(studentUuid, courseId, async (err, data) => {
    if (err) return callback(err);
    if (!data) return callback(new Error("No data found for this student/course"));

    const { studentData, payments } = data;

    const calculateDurationMonths = (startDate, endDate) => {
      if (!startDate || !endDate) return 0;
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end <= start) return 0;
      let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      if (end.getDate() < start.getDate()) months -= 1;
      return Math.max(months, 1);
    };

    const months = calculateDurationMonths(studentData.start_date, studentData.end_date);

    const pdfData = {
      student: {
        number: studentData.student_number,
        name: `${studentData.surname}, ${studentData.name}`,
        course: studentData.course_name,
      },
      course: {
        startDate: studentData.start_date,
        endDate: studentData.end_date,
        monthlyFee: studentData.monthly_fee,
        duration: months,
      },
      fees: {
        totalMonthlyFee: studentData.monthly_fee * months,
        monthlyPaid: payments.filter(p => p.fee_type === 'Monthly Fee').reduce((sum, p) => sum + p.amount, 0),
        monthlyRemaining: 0, // calculated below
        totalRegistration: payments.filter(p => p.fee_type === 'Registration Fee').reduce((sum, p) => sum + p.amount, 0),
        totalAdministration: payments.filter(p => p.fee_type === 'Administration Fee').reduce((sum, p) => sum + p.amount, 0),
      },
      payments: {
        monthly: payments.filter(p => p.fee_type === 'Monthly Fee').map(p => ({
          date: p.payment_date,
          amount: p.amount,
          reference: p.reference,
        })),
        registration: payments.filter(p => p.fee_type === 'Registration Fee').map(p => ({
          date: p.payment_date,
          amount: p.amount,
          reference: p.reference,
        })),
        administration: payments.filter(p => p.fee_type === 'Administration Fee').map(p => ({
          date: p.payment_date,
          amount: p.amount,
          reference: p.reference,
        })),
      },
    };

    pdfData.fees.monthlyRemaining = pdfData.fees.totalMonthlyFee - pdfData.fees.monthlyPaid;

    const sanitize = (str) => (str || "").replace(/[^a-zA-Z0-9]/g, "_");
    const timestamp = Date.now();
const fileName = `Fee_Statement_${sanitize(studentData.surname)}_${sanitize(studentData.name)}_${studentData.student_number}_${timestamp}.pdf`;
    const outputPath = path.join(app.getPath("temp"), fileName);
    const logoPath = path.join(__dirname, "renderer", "assets", "top_logo.png");

    try {
      // Try to delete previous version if it exists
      if (fs.existsSync(outputPath)) {
        try {
          fs.unlinkSync(outputPath);
          console.log(`Deleted old file: ${fileName}`);
        } catch (e) {
          if (e.code !== "ENOENT") {
            console.warn(`Could not delete old PDF (${e.code}): ${fileName}`);
          }
        }
      }

      const resultPath = await generateFeeStatementPDF(pdfData, outputPath, logoPath);
      callback(null, { path: resultPath, fileName });
    } catch (error) {
      console.error("Fee PDF generation failed:", error);
      callback(error);
    }
  });
}

async function generateAllStudentsListPDF(callback) {
  db.all(
    `SELECT student_number, surname, name, email, cell, dob
     FROM students
     WHERE is_active = 1
     ORDER BY surname ASC, name ASC`,
    async (err, students) => {
      if (err) return callback(err);
      if (!students?.length) return callback(new Error("No active students found"));

      const dateStr = new Date().toISOString().split("T")[0];
      const timestamp = Date.now();
const fileName = `Active_Students_List_${dateStr}_${timestamp}.pdf`;
      const outputPath = path.join(app.getPath("temp"), fileName);
      const logoPath = path.join(__dirname, "renderer", "assets", "top_logo.png");

      try {
        if (fs.existsSync(outputPath)) {
          try {
            fs.unlinkSync(outputPath);
          } catch {}
        }

        const resultPath = await generateStudentsListPDF(students, outputPath, logoPath);
        callback(null, { path: resultPath, fileName });
      } catch (error) {
        console.error("Students list PDF generation failed:", error);
        callback(error);
      }
    }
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
  // enrolment
  getUnenrolledStudents,
  getCourseStudents,
  enrollStudent,
  removeStudentFromCourse,
  // fees
  getCoursesWithStudents,
  getCourseStudentsWithFees,
  getStudentFeeDetails,
  recordFeePayment,
  deleteFeePayment,
  // PDF generation
  generateStudentFeeStatementPDF,
  generateAllStudentsListPDF,
  
};