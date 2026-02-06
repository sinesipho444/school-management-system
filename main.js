const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const crypto = require("crypto");

const {
  db,
  saveStudent,
  updateStudent,
  deactivateStudent,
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
} = require("./db");

let currentUser = null;

/* ---------------- WINDOW ---------------- */
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile(path.join(__dirname, "renderer/index.html"));
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

/* ---------------- AUTH ---------------- */
ipcMain.handle("login", async (_, { username, password }) => {
  return new Promise((resolve) => {
    db.get(
      `SELECT id, username, role FROM users
       WHERE username = ? AND password = ?`,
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
ipcMain.handle("logout", () => (currentUser = null));

/* ---------------- STUDENTS ---------------- */
ipcMain.handle("get-students", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM students WHERE is_active = 1 ORDER BY created_at DESC`,
      [],
      (err, rows) => (err ? reject(err) : resolve(rows)),
    );
  });
});

ipcMain.handle("get-student-by-id", async (_, id) => {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM students WHERE id = ?`, [id], (err, row) =>
      err ? reject(err) : resolve(row || null),
    );
  });
});

ipcMain.handle("save-student", async (_, data) => {
  const s = data.student || {};
  const required = ["surname", "name", "dob"];
  for (const f of required)
    if (!s[f] || s[f].toString().trim() === "")
      return { success: false, message: `${f} is required` };

  return new Promise((resolve, reject) => {
    saveStudent(s, (err, res) =>
      err ? reject(err) : resolve({ success: true, ...res }),
    );
  });
});

ipcMain.handle("update-student", async (_, data) => {
  const s = data.student || {};
  const required = ["id", "surname", "name", "dob"];
  for (const f of required)
    if (!s[f] || s[f].toString().trim() === "")
      return { success: false, message: `${f} is required` };

  return new Promise((resolve, reject) => {
    updateStudent(s, (err, res) =>
      err ? reject(err) : resolve({ success: true, ...res }),
    );
  });
});

ipcMain.handle("deactivate-student", async (_, id) => {
  return new Promise((resolve, reject) => {
    deactivateStudent(id, (err) =>
      err ? reject(err) : resolve({ success: true }),
    );
  });
});

ipcMain.handle("get-deactivated-students", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM students WHERE is_active = 0 ORDER BY created_at DESC`,
      [],
      (err, rows) => (err ? reject(err) : resolve(rows)),
    );
  });
});

ipcMain.handle("activate-student", (_, id) => {
  return new Promise((resolve, reject) => {
    console.log("Activate ID (raw):", id, typeof id);

    const numericId = Number(id);
    console.log("Activate ID (number):", numericId, typeof numericId);

    if (!Number.isInteger(numericId)) {
      return reject(new Error("Invalid student ID"));
    }

    activateStudent(numericId, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

/* ---------------- COURSES ---------------- */
ipcMain.handle("save-course", async (_, course) => {
  const required = ["courseName", "startDate", "endDate", "monthlyFee"];
  for (const f of required)
    if (!course[f] || course[f].toString().trim() === "")
      return { success: false, message: `${f} is required` };

  return new Promise((resolve, reject) => {
    saveCourse(course, (err, res) =>
      err ? reject(err) : resolve({ success: true, ...res }),
    );
  });
});

ipcMain.handle("update-course", async (_, data) => {
  console.log("📝 update-course called with data:", data);

  const c = data.course || {};
  console.log("📝 course object:", c);

  const required = ["id", "courseName", "startDate", "endDate", "monthlyFee"];
  for (const f of required) {
    if (!c[f] || c[f].toString().trim() === "") {
      console.error(`❌ Missing required field: ${f}`);
      return { success: false, message: `${f} is required` };
    }
  }

  return new Promise((resolve, reject) => {
    updateCourse(c, (err, res) => {
      if (err) {
        console.error("❌ updateCourse error:", err);
        reject(err);
      } else {
        console.log("✅ updateCourse success:", res);
        resolve({ success: true, ...res });
      }
    });
  });
});

ipcMain.handle("get-courses", async () => {
  return new Promise((resolve, reject) => {
    getCourses((err, rows) => (err ? reject(err) : resolve(rows)));
  });
});

ipcMain.handle("deactivate-course", async (_, id) => {
  return new Promise((resolve, reject) => {
    deactivateCourse(id, (err) =>
      err ? reject(err) : resolve({ success: true }),
    );
  });
});

ipcMain.handle("get-deactivated-courses", async () => {
  return new Promise((resolve, reject) => {
    getDeactivatedCourses((err, rows) => (err ? reject(err) : resolve(rows)));
  });
});

ipcMain.handle("get-course-by-id", async (_, id) => {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM courses WHERE id = ?`, [id], (err, row) =>
      err ? reject(err) : resolve(row || null),
    );
  });
});

ipcMain.handle("activate-course", async (_, id) => {
  return new Promise((resolve, reject) => {
    console.log("Activate course ID (raw):", id, typeof id);

    const numericId = Number(id);
    console.log("Activate course ID (number):", numericId, typeof numericId);

    if (!Number.isInteger(numericId)) {
      return reject(new Error("Invalid course ID"));
    }

    activateCourse(numericId, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

/* ---------------- COURSE-STUDENT ENROLMENT ---------------- */

// All active students not currently enrolled in any active course
ipcMain.handle("get-unenrolled-students", async () => {
  return new Promise((resolve, reject) => {
    getUnenrolledStudents((err, rows) => (err ? reject(err) : resolve(rows)));
  });
});

// Students currently enrolled in a specific course
ipcMain.handle("get-course-students", async (_, courseId) => {
  return new Promise((resolve, reject) => {
    getCourseStudents(courseId, (err, rows) =>
      err ? reject(err) : resolve(rows),
    );
  });
});

// Enrol a student into a course
ipcMain.handle("enrol-student", async (_, { courseId, studentId }) => {
  return new Promise((resolve, reject) => {
    enrollStudent(courseId, studentId, (err, res) =>
      err ? reject(err) : resolve(res),
    );
  });
});

// Remove a student from a course
ipcMain.handle(
  "remove-student-from-course",
  async (_, { courseId, studentId }) => {
    return new Promise((resolve, reject) => {
      removeStudentFromCourse(courseId, studentId, (err, res) =>
        err ? reject(err) : resolve(res),
      );
    });
  },
);

/* ---------------- FEES ---------------- */

ipcMain.handle("get-courses-with-students", async () => {
  return new Promise((resolve, reject) => {
    getCoursesWithStudents((err, rows) => (err ? reject(err) : resolve(rows)));
  });
});

ipcMain.handle("get-course-students-with-fees", async (_, courseId) => {
  return new Promise((resolve, reject) => {
    getCourseStudentsWithFees(courseId, (err, rows) =>
      err ? reject(err) : resolve(rows),
    );
  });
});

ipcMain.handle(
  "get-student-fee-details",
  async (_, { studentUuid, courseId }) => {
    return new Promise((resolve, reject) => {
      getStudentFeeDetails(studentUuid, courseId, (err, data) =>
        err ? reject(err) : resolve(data),
      );
    });
  },
);

ipcMain.handle("record-fee-payment", async (_, paymentData) => {
  const required = [
    "studentUuid",
    "courseId",
    "feeType",
    "amount",
    "reference",
  ];

  for (const f of required) {
    if (!paymentData[f] || paymentData[f].toString().trim() === "") {
      return { success: false, message: `${f} is required` };
    }
  }

  return new Promise((resolve, reject) => {
    recordFeePayment(paymentData, (err, res) =>
      err ? reject(err) : resolve(res),
    );
  });
});

ipcMain.handle("delete-fee-payment", async (_, paymentId) => {
  return new Promise((resolve, reject) => {
    deleteFeePayment(paymentId, (err, res) =>
      err ? reject(err) : resolve(res),
    );
  });
});

/* ---------------- PDF GENERATION ---------------- */
ipcMain.handle("generate-fee-pdf", async (_, { studentUuid, courseId }) => {
  return new Promise((resolve, reject) => {
    generateStudentFeeStatementPDF(studentUuid, courseId, (err, result) => {
      if (err) {
        console.error('PDF generation error:', err);
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
});

ipcMain.handle("generate-students-list-pdf", async () => {
  return new Promise((resolve, reject) => {
    generateAllStudentsListPDF((err, result) => {
      if (err) {
        console.error('Students list PDF generation error:', err);
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
});

ipcMain.handle("open-pdf", async (_, filePath) => {
  try {
    await shell.openPath(filePath);
    return { success: true };
  } catch (error) {
    console.error('Error opening PDF:', error);
    throw error;
  }
});