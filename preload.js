const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  /* ---------------- AUTH ---------------- */
  login: (credentials) => ipcRenderer.invoke("login", credentials),
  getSession: () => ipcRenderer.invoke("get-session"),
  logout: () => ipcRenderer.invoke("logout"),

  /* ---------------- STUDENTS ---------------- */
  getStudents: () => ipcRenderer.invoke("get-students"),
  getStudentById: (id) => ipcRenderer.invoke("get-student-by-id", id),
  saveStudent: (studentData) => ipcRenderer.invoke("save-student", studentData),
  updateStudent: (studentData) =>
    ipcRenderer.invoke("update-student", studentData), 
  deactivateStudent: (id) => ipcRenderer.invoke("deactivate-student", id),
  getDeactivatedStudents: () => ipcRenderer.invoke("get-deactivated-students"),
  activateStudent: (id) => ipcRenderer.invoke("activate-student", id),

  /* ---------------- COURSES ---------------- */
  saveCourse: (courseData) => ipcRenderer.invoke("save-course", courseData),
  updateCourse: (courseData) => ipcRenderer.invoke("update-course", courseData),
  getCourses: () => ipcRenderer.invoke("get-courses"),
  getCourseById: (id) => ipcRenderer.invoke("get-course-by-id", id),
  deactivateCourse: (id) => ipcRenderer.invoke("deactivate-course", id),
  getDeactivatedCourses: () => ipcRenderer.invoke("get-deactivated-courses"),
  activateCourse: (id) => ipcRenderer.invoke("activate-course", id),

}); 
