import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDemoSnapshot } from "./demoData.mjs";
import { syncGoogleAds } from "./googleAdsService.mjs";
import {
  exportSnapshotToDisk,
  importSnapshotFromDisk,
  loadSettings,
  loadSnapshot,
  saveSettings,
  saveSnapshot
} from "./store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function createWindow() {
  const window = new BrowserWindow({
    width: 1560,
    height: 980,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: "#0d1321",
    title: "Google Ads Dashboard",
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    window.loadURL(devServerUrl);
    window.webContents.openDevTools({ mode: "detach" });
  } else {
    window.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  ipcMain.handle("settings:get", async () => loadSettings());
  ipcMain.handle("settings:save", async (_event, settings) => saveSettings(settings));
  ipcMain.handle("snapshot:getCached", async () => {
    const cached = await loadSnapshot();
    return cached ?? createDemoSnapshot();
  });
  ipcMain.handle("snapshot:import", async () => importSnapshotFromDisk());
  ipcMain.handle("snapshot:export", async (_event, snapshot) => exportSnapshotToDisk(snapshot));
  ipcMain.handle("dashboard:sync", async (_event, payload) => {
    const currentSettings = await loadSettings();
    const mergedSettings = { ...currentSettings, ...(payload?.settings ?? {}) };
    const dateRange = payload?.dateRange ?? "LAST_30_DAYS";

    try {
      const snapshot = await syncGoogleAds(mergedSettings, dateRange);
      await saveSnapshot(snapshot);
      return {
        ok: true,
        snapshot
      };
    } catch (error) {
      const fallback = (await loadSnapshot()) ?? createDemoSnapshot(dateRange);
      return {
        ok: false,
        snapshot: fallback,
        error: error instanceof Error ? error.message : "Senkronizasyon sırasında bilinmeyen bir hata oluştu."
      };
    }
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
