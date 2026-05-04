import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("googleAdsDesktop", {
  getSettings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (settings) => ipcRenderer.invoke("settings:save", settings),
  syncDashboard: (payload) => ipcRenderer.invoke("dashboard:sync", payload),
  importSnapshot: () => ipcRenderer.invoke("snapshot:import"),
  exportSnapshot: (payload) => ipcRenderer.invoke("snapshot:export", payload),
  getCachedSnapshot: () => ipcRenderer.invoke("snapshot:getCached")
});
