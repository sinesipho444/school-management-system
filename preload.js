const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  login: (credentials) => ipcRenderer.invoke("login", credentials),
  getSession: () => ipcRenderer.invoke("get-session"),
  logout: () => ipcRenderer.invoke("logout"),

  getStudents: () => ipcRenderer.invoke("get-students"),
  getDeactivatedStudents: () => ipcRenderer.invoke("get-deactivated-students"),

  getStudentById: (id) => ipcRenderer.invoke("get-student-by-id", id),
  updateStudent: (data) => ipcRenderer.invoke("update-student", data),
  deactivateStudent: (id) => ipcRenderer.invoke("deactivate-student", id),
  activateStudent: (id) => ipcRenderer.invoke("activate-student", id),
  saveStudent: (studentData) => ipcRenderer.invoke("save-student", studentData),

});
