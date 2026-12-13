import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DailyPageVisit {
  path: string;
  label: string;
  count: number;
  lastVisitedAt: number;
}

export interface UniqueDeviceRecord {
  deviceId: string;
  deviceLabel: string;
  location?: string;
  visits: number;
  lastPath: string;
  firstSeenAt: number;
  lastSeenAt: number;
}

interface VisitorState {
  deviceId: string;
  date: string;
  dailyVisits: number;
  hasSyncedGlobalUser: boolean;
  syncedDate: string;
  pages: Record<string, DailyPageVisit>;
  devices: Record<string, UniqueDeviceRecord>;
  ensureDeviceId: () => string;
  recordPageVisit: (
    path: string,
    label: string,
    deviceLabel: string,
    location?: string
  ) => string;
  updateDeviceLocation: (deviceId: string, location: string) => void;
  markGlobalSynced: (dateKey: string) => void;
}

export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function generateDeviceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `dev-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `dev-${Math.random().toString(36).slice(2, 10)}`;
}

export function detectDeviceLabel(): string {
  if (typeof navigator === "undefined") return "Web Browser";
  const ua = navigator.userAgent;

  let os = "Desktop";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X/i.test(ua)) os = "Mac";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/CriOS|Chrome/i.test(ua)) browser = "Chrome";
  else if (/FxiOS|Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";

  return `${os} • ${browser}`;
}

export function detectLocationFallback(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (!tz) return "India";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") {
      return "India (IST)";
    }
    const parts = tz.split("/");
    const city = (parts[parts.length - 1] || tz).replace(/_/g, " ");
    return parts.length > 1 ? `${city} (${parts[0]})` : city;
  } catch {
    return "India";
  }
}

export const useVisitorStore = create<VisitorState>()(
  persist(
    (set, get) => ({
      deviceId: "",
      date: getTodayKey(),
      dailyVisits: 0,
      hasSyncedGlobalUser: false,
      syncedDate: "",
      pages: {},
      devices: {},
      ensureDeviceId: () => {
        const existing = get().deviceId;
        if (existing) return existing;
        const created = generateDeviceId();
        set({ deviceId: created });
        return created;
      },
      recordPageVisit: (path, label, deviceLabel, location) => {
        const current = get();
        const activeDeviceId = current.deviceId || generateDeviceId();
        const today = getTodayKey();
        const isSameDay = current.date === today;
        const prevPages = isSameDay ? current.pages : {};
        const prevDevices = isSameDay ? current.devices : {};
        const prevDaily = isSameDay ? current.dailyVisits : 0;
        const existingPage = prevPages[path];
        const existingDevice = prevDevices[activeDeviceId];
        const now = Date.now();
        const resolvedLocation =
          location || existingDevice?.location || detectLocationFallback();

        set({
          deviceId: activeDeviceId,
          date: today,
          dailyVisits: prevDaily + 1,
          pages: {
            ...prevPages,
            [path]: {
              path,
              label,
              count: (existingPage?.count ?? 0) + 1,
              lastVisitedAt: now,
            },
          },
          devices: {
            ...prevDevices,
            [activeDeviceId]: {
              deviceId: activeDeviceId,
              deviceLabel,
              location: resolvedLocation,
              visits: (existingDevice?.visits ?? 0) + 1,
              lastPath: path,
              firstSeenAt: existingDevice?.firstSeenAt ?? now,
              lastSeenAt: now,
            },
          },
        });

        return activeDeviceId;
      },
      updateDeviceLocation: (deviceId, location) => {
        if (!deviceId || !location) return;
        const current = get();
        const existing = current.devices[deviceId];
        if (!existing) return;
        set({
          devices: {
            ...current.devices,
            [deviceId]: {
              ...existing,
              location,
            },
          },
        });
      },
      markGlobalSynced: (dateKey) => {
        set({
          hasSyncedGlobalUser: true,
          syncedDate: dateKey,
        });
      },
    }),
    {
      name: "crunchzilla-daily-visitors",
      partialize: (state) => ({
        deviceId: state.deviceId,
        date: state.date,
        dailyVisits: state.dailyVisits,
        hasSyncedGlobalUser: state.hasSyncedGlobalUser,
        syncedDate: state.syncedDate,
        pages: state.pages,
        devices: state.devices,
      }),
    }
  )
);
