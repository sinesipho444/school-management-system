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

  /* ---------------- COURSE-STUDENT ENROLMENT ---------------- */
  getUnenrolledStudents: () => ipcRenderer.invoke("get-unenrolled-students"),
  getCourseStudents: (courseId) =>
    ipcRenderer.invoke("get-course-students", courseId),
  enrolStudent: ({ courseId, studentId }) =>
    ipcRenderer.invoke("enrol-student", { courseId, studentId }),
  removeStudentFromCourse: ({ courseId, studentId }) =>
    ipcRenderer.invoke("remove-student-from-course", { courseId, studentId }),

  /* ---------------- FEES ---------------- */
  getCoursesWithStudents: () => ipcRenderer.invoke("get-courses-with-students"),
  getCourseStudentsWithFees: (courseId) =>
    ipcRenderer.invoke("get-course-students-with-fees", courseId),
  getStudentFeeDetails: ({ studentUuid, courseId }) =>
    ipcRenderer.invoke("get-student-fee-details", { studentUuid, courseId }),
  recordFeePayment: (paymentData) =>
    ipcRenderer.invoke("record-fee-payment", paymentData),
  deleteFeePayment: (paymentId) =>
    ipcRenderer.invoke("delete-fee-payment", paymentId),

/* ---------------- PDF GENERATION ---------------- */
  generateFeePDF: ({ studentUuid, courseId }) =>
    ipcRenderer.invoke("generate-fee-pdf", { studentUuid, courseId }),
  generateStudentsListPDF: () =>
    ipcRenderer.invoke("generate-students-list-pdf"),
  generateQuotationPDF: ({ studentId, courseId, notes, registrationFee, adminFee }) =>
    ipcRenderer.invoke("generate-quotation-pdf", { studentId, courseId, notes, registrationFee, adminFee }),
  openPDF: (filePath) => ipcRenderer.invoke("open-pdf", filePath),
  generateQuotationInvoicePDF: (invoiceData) =>
    ipcRenderer.invoke("generate-quotation-invoice-pdf", invoiceData),
});

