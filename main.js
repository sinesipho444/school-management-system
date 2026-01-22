const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const db = require("./db"); // ← IMPORTANT

let currentUser = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile("renderer/index.html");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

/* ======================
   IPC
   ====================== */

ipcMain.handle("getSession", async () => {
  return currentUser;
});

ipcMain.handle("login", async (event, { username, password }) => {
  return new Promise((resolve) => {
    db.get(
      "SELECT id, username, password, role FROM users WHERE username = ?",
      [username],
      (err, row) => {
        if (err) {
          console.error(err);
          return resolve({
            success: false,
            message: "Database error",
          });
        }

        if (!row) {
          return resolve({
            success: false,
            message: "Invalid username or password",
          });
        }

        // ⚠️ Plain text comparison (OK for now)
        if (row.password !== password) {
          return resolve({
            success: false,
            message: "Invalid username or password",
          });
        }

        currentUser = {
          id: row.id,
          username: row.username,
          role: row.role,
        };

        resolve({
          success: true,
          user: currentUser,
        });
      }
    );
  });
});

ipcMain.handle("logout", async () => {
  currentUser = null;
  return true;
});
