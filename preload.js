const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  getSession: () => ipcRenderer.invoke("getSession"),
  login: (user) => ipcRenderer.invoke("login", user),
  logout: () => ipcRenderer.invoke("logout")
});
