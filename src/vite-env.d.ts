/// <reference types="vite/client" />

interface DesktopSettings {
  developerToken: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  loginCustomerId: string;
  defaultCustomerId: string;
}

interface DashboardPayload {
  settings?: Partial<DesktopSettings>;
  dateRange: string;
}

interface DesktopBridge {
  getSettings: () => Promise<DesktopSettings>;
  saveSettings: (settings: DesktopSettings) => Promise<DesktopSettings>;
  syncDashboard: (
    payload: DashboardPayload
  ) => Promise<{ ok: boolean; snapshot: DashboardSnapshot; error?: string }>;
  importSnapshot: () => Promise<DashboardSnapshot | null>;
  exportSnapshot: (snapshot: DashboardSnapshot) => Promise<boolean>;
  getCachedSnapshot: () => Promise<DashboardSnapshot>;
}

declare global {
  interface Window {
    googleAdsDesktop: DesktopBridge;
  }
}

export {};
