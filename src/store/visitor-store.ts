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
  syncedDates: string[];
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

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLast7DayKeys(): string[] {
  const keys: string[] = [];
  const now = Date.now();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    keys.push(`${year}-${month}-${day}`);
  }
  return keys;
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
      syncedDates: [],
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
        const now = Date.now();
        const cutoff = now - SEVEN_DAYS_MS;

        // Keep pages & devices within the last 7 days only
        const prevPages: Record<string, DailyPageVisit> = {};
        for (const [k, p] of Object.entries(current.pages)) {
          if (p.lastVisitedAt >= cutoff) prevPages[k] = p;
        }
        const prevDevices: Record<string, UniqueDeviceRecord> = {};
        for (const [k, d] of Object.entries(current.devices)) {
          if (d.lastSeenAt >= cutoff) prevDevices[k] = d;
        }

        const prevDaily = isSameDay ? current.dailyVisits : 0;
        const existingPage = prevPages[path];
        const existingDevice = prevDevices[activeDeviceId];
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
        const validSet = new Set(getLast7DayKeys());
        const existing = get().syncedDates || [];
        const merged = Array.from(new Set([...existing, dateKey])).filter((d) =>
          validSet.has(d)
        );
        set({
          hasSyncedGlobalUser: true,
          syncedDate: dateKey,
          syncedDates: merged,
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
        syncedDates: state.syncedDates,
        pages: state.pages,
        devices: state.devices,
      }),
    }
  )
);
