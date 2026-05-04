import { app, dialog } from "electron";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const APP_DIR_NAME = "google-ads-dashboard";
const SETTINGS_FILE = "settings.json";
const SNAPSHOT_FILE = "snapshot.json";

function getDataDir() {
  return path.join(app.getPath("userData"), APP_DIR_NAME);
}

async function ensureDataDir() {
  const dir = getDataDir();
  await mkdir(dir, { recursive: true });
  return dir;
}

async function readJson(fileName, fallback) {
  try {
    const dir = await ensureDataDir();
    const raw = await readFile(path.join(dir, fileName), "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(fileName, payload) {
  const dir = await ensureDataDir();
  await writeFile(path.join(dir, fileName), JSON.stringify(payload, null, 2), "utf8");
}

export async function loadSettings() {
  return readJson(SETTINGS_FILE, {
    developerToken: "",
    clientId: "",
    clientSecret: "",
    refreshToken: "",
    loginCustomerId: "",
    defaultCustomerId: ""
  });
}

export async function saveSettings(settings) {
  await writeJson(SETTINGS_FILE, settings);
  return settings;
}

export async function loadSnapshot() {
  return readJson(SNAPSHOT_FILE, null);
}

export async function saveSnapshot(snapshot) {
  await writeJson(SNAPSHOT_FILE, snapshot);
  return snapshot;
}

export async function importSnapshotFromDisk() {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [{ name: "JSON Snapshot", extensions: ["json"] }]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const raw = await readFile(result.filePaths[0], "utf8");
  const snapshot = JSON.parse(raw);
  await saveSnapshot(snapshot);
  return snapshot;
}

export async function exportSnapshotToDisk(snapshot) {
  const result = await dialog.showSaveDialog({
    defaultPath: `google-ads-snapshot-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: "JSON Snapshot", extensions: ["json"] }]
  });

  if (result.canceled || !result.filePath) {
    return false;
  }

  await writeFile(result.filePath, JSON.stringify(snapshot, null, 2), "utf8");
  return true;
}
