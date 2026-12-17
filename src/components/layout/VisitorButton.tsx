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
  synced?: boolean;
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
      if (typeof data.weeklyUsers === "number" && data.weeklyUsers > 0) {
        useVisitorStore.getState().setLastKnownWeeklyUsers(data.weeklyUsers);
      }
      return data;
    }
    return null;
  } catch {
    return null;
  }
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
    const alreadySyncedToday =
      snapshot.syncedV4User && snapshot.syncedV4Date === today;

    // Returning user on the same day: read-only GET only (never POST or recount)
    if (alreadySyncedToday) {
      return fetchLatestUniqueCount();
    }

    const isNewUser = !snapshot.syncedV4User;
    const isNewUserToday = snapshot.syncedV4Date !== today;
    const validWeekKeys = new Set(getLast7DayKeys());
    const syncedV4Dates = snapshot.syncedV4Dates || [];
    const isNewUserThisWeek =
      !syncedV4Dates.some((d) => validWeekKeys.has(d)) &&
      !(snapshot.syncedV4Date && validWeekKeys.has(snapshot.syncedV4Date));

    const label = formatRouteLabel(pathname);
    const deviceLabel = detectDeviceLabel();
    const fallbackLocation = detectLocationFallback();
    const activeDeviceId = snapshot.recordPageVisit(
      pathname,
      label,
      deviceLabel,
      fallbackLocation
    );
    const isAutomated =
      typeof navigator !== "undefined" && Boolean(navigator.webdriver);

    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: pathname,
          deviceId: activeDeviceId,
          deviceLabel,
          location: fallbackLocation,
          isNewUser,
          isNewUserToday,
          isNewUserThisWeek,
          isAutomated,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as VisitorApiResponse;
      if (data && data.configured === true) {
        if (data.synced !== false) {
          useVisitorStore
            .getState()
            .markV4Synced(
              today,
              typeof data.weeklyUsers === "number" ? data.weeklyUsers : undefined
            );
        }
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

  const lastKnownWeeklyUsers = useVisitorStore((s) => s.lastKnownWeeklyUsers);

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

    const refreshIfStale = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - lastReadRefreshAt < 25_000) return;
      fetchLatestUniqueCount().then(applyData);
    };

    const intervalId = window.setInterval(refreshIfStale, 30_000);
    document.addEventListener("visibilitychange", refreshIfStale);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshIfStale);
    };
  }, [pathname]);

  const displayCount = useMemo(() => {
    if (!isMounted) return null;
    if (weeklyUsers !== null) {
      return Math.max(weeklyUsers, uniqueDevicesToday ?? 0);
    }
    if (lastKnownWeeklyUsers !== null && lastKnownWeeklyUsers > 0) {
      return lastKnownWeeklyUsers;
    }
    return null;
  }, [isMounted, weeklyUsers, uniqueDevicesToday, lastKnownWeeklyUsers]);

  const hoverSentence =
    displayCount === null
      ? "Loading weekly visitors"
      : displayCount === 1
        ? "1 user visited this week"
        : `${displayCount.toLocaleString("en-IN")} users visited this week`;

  return (
    <div className="group relative inline-flex">
      <div
        tabIndex={0}
        aria-label={hoverSentence}
        className="inline-flex h-9 sm:h-[38px] items-center gap-1.5 rounded-[11px] border border-outline-variant bg-surface px-2.5 text-label-xs sm:text-label-sm font-bold text-primary select-none cursor-default transition-all duration-200 hover:-translate-y-0.5 hover:bg-pure-parchment hover:border-roasted-terracotta hover:text-roasted-terracotta focus:outline-none"
      >
        <Icon name="groups" className="text-[17px] text-roasted-terracotta shrink-0" />
        <span className="tabular-nums min-w-[1ch] text-center">
          {displayCount === null ? "…" : displayCount.toLocaleString("en-IN")}
        </span>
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
