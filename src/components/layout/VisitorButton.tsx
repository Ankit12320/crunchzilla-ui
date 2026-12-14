"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/common/Icon";
import {
  detectDeviceLabel,
  detectLocationFallback,
  getLast7DayKeys,
  getTodayKey,
  useVisitorStore,
} from "@/store/visitor-store";

const subscribe = () => () => {};

interface VisitorApiResponse {
  configured: boolean;
  weeklyUsers: number | null;
  uniqueDevicesToday: number | null;
  totalUniqueDevices: number | null;
  currentLocation: string | null;
}

// Module-level deduplication so route changes & strict-mode remounts never double-count
let syncedDayKey = "";
let inFlightSync: Promise<VisitorApiResponse | null> | null = null;
let cachedVisitorData: VisitorApiResponse | null = null;
let lastReadRefreshAt = 0;

function formatRouteLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  if (pathname === "/shop") return "Shop All";
  if (pathname === "/blog") return "Journal & Guides";
  if (pathname === "/about") return "About Crunchzilla";
  if (pathname === "/contact") return "Contact & Support";
  if (pathname === "/cart") return "Shopping Cart";
  return pathname;
}

function waitForStoreHydration(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (useVisitorStore.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const unsub = useVisitorStore.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}

async function syncUniqueVisitOnce(
  pathname: string
): Promise<VisitorApiResponse | null> {
  const today = getTodayKey();

  if (syncedDayKey === today && cachedVisitorData) {
    return cachedVisitorData;
  }
  if (syncedDayKey === today && inFlightSync) {
    return inFlightSync;
  }

  syncedDayKey = today;
  inFlightSync = (async () => {
    await waitForStoreHydration();

    const snapshot = useVisitorStore.getState();
    const isNewUser = !snapshot.syncedV2User;
    const isNewUserToday = snapshot.syncedV2Date !== today;
    const validWeekKeys = new Set(getLast7DayKeys());
    const syncedV2Dates = snapshot.syncedV2Dates || [];
    const isNewUserThisWeek =
      !syncedV2Dates.some((d) => validWeekKeys.has(d)) &&
      !(snapshot.syncedV2Date && validWeekKeys.has(snapshot.syncedV2Date));

    const label = formatRouteLabel(pathname);
    const deviceLabel = detectDeviceLabel();
    const fallbackLocation = detectLocationFallback();
    const activeDeviceId = snapshot.recordPageVisit(
      pathname,
      label,
      deviceLabel,
      fallbackLocation
    );

    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: pathname,
          deviceId: activeDeviceId,
          deviceLabel,
          location: fallbackLocation,
          isNewUser,
          isNewUserToday,
          isNewUserThisWeek,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as VisitorApiResponse;
      if (data && data.configured === true) {
        useVisitorStore.getState().markV2Synced(today);
        if (typeof data.currentLocation === "string" && data.currentLocation) {
          useVisitorStore
            .getState()
            .updateDeviceLocation(activeDeviceId, data.currentLocation);
        }
        cachedVisitorData = data;
        lastReadRefreshAt = Date.now();
        return data;
      }
      return null;
    } catch {
      syncedDayKey = "";
      return null;
    } finally {
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}

async function fetchLatestUniqueCount(): Promise<VisitorApiResponse | null> {
  try {
    const res = await fetch("/api/visitors", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as VisitorApiResponse;
    if (data && data.configured === true) {
      cachedVisitorData = data;
      lastReadRefreshAt = Date.now();
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export default function VisitorButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const [weeklyUsers, setWeeklyUsers] = useState<number | null>(
    () => cachedVisitorData?.weeklyUsers ?? null
  );
  const [uniqueDevicesToday, setUniqueDevicesToday] = useState<number | null>(
    () => cachedVisitorData?.uniqueDevicesToday ?? null
  );
  const pathname = usePathname() || "/";

  const localDevices = useVisitorStore((s) => s.devices);

  useEffect(() => {
    let active = true;

    const applyData = (data: VisitorApiResponse | null) => {
      if (!active || !data) return;
      if (typeof data.uniqueDevicesToday === "number") {
        setUniqueDevicesToday(data.uniqueDevicesToday);
      }
      if (typeof data.weeklyUsers === "number") {
        setWeeklyUsers(data.weeklyUsers);
      } else if (typeof data.totalUniqueDevices === "number") {
        setWeeklyUsers(data.totalUniqueDevices);
      }
    };

    syncUniqueVisitOnce(pathname).then(applyData);

    // Refresh via read-only GET when returning to tab or periodically so new unique users show up
    const refreshIfStale = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - lastReadRefreshAt < 30_000) return;
      fetchLatestUniqueCount().then(applyData);
    };

    const intervalId = window.setInterval(refreshIfStale, 45_000);
    document.addEventListener("visibilitychange", refreshIfStale);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshIfStale);
    };
  }, [pathname]);

  const displayCount = useMemo(() => {
    if (!isMounted) return 1;
    const localCount = Math.max(Object.keys(localDevices).length, 1);
    if (weeklyUsers !== null) {
      return Math.max(weeklyUsers, uniqueDevicesToday ?? 0, 1);
    }
    return localCount;
  }, [isMounted, weeklyUsers, uniqueDevicesToday, localDevices]);

  const hoverSentence =
    displayCount === 1
      ? "1 user visited this week"
      : `${displayCount.toLocaleString("en-IN")} users visited this week`;

  return (
    <div className="group relative inline-flex">
      <div
        tabIndex={0}
        aria-label={hoverSentence}
        className="inline-flex h-9 sm:h-11 items-center gap-1.5 rounded-full border border-amber-900/10 bg-surface-container-low px-2.5 sm:px-3 text-label-xs sm:text-label-sm font-bold text-on-surface select-none cursor-default transition-colors hover:bg-surface-container-high hover:text-primary focus:outline-none"
      >
        <Icon name="groups" className="text-[17px] text-primary shrink-0" />
        <span className="tabular-nums">{displayCount.toLocaleString("en-IN")}</span>
      </div>

      {/* Instant hover / focus tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full right-0 sm:right-auto sm:left-1/2 z-50 mt-2 sm:-translate-x-1/2 whitespace-nowrap rounded-lg bg-charcoal-bark px-2.5 py-1 text-[11px] font-semibold text-pure-parchment opacity-0 shadow-lg transition-all duration-150 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0"
      >
        {hoverSentence}
      </span>
    </div>
  );
}
