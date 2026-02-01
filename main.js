const { app, BrowserWindow, ipcMain } = require("electron");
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