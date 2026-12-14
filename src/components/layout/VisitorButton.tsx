"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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

function formatRouteLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  if (pathname === "/shop") return "Shop All";
  if (pathname === "/blog") return "Journal & Guides";
  if (pathname === "/about") return "About Crunchzilla";
  if (pathname === "/contact") return "Contact & Support";
  if (pathname === "/cart") return "Shopping Cart";
  return pathname;
}

export default function VisitorButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const [weeklyUsers, setWeeklyUsers] = useState<number | null>(null);
  const [uniqueDevicesToday, setUniqueDevicesToday] = useState<number | null>(null);
  const lastPostedRef = useRef<string>("");
  const pathname = usePathname() || "/";

  const localDevices = useVisitorStore((s) => s.devices);
  const recordPageVisit = useVisitorStore((s) => s.recordPageVisit);
  const updateDeviceLocation = useVisitorStore((s) => s.updateDeviceLocation);
  const markGlobalSynced = useVisitorStore((s) => s.markGlobalSynced);

  useEffect(() => {
    const today = getTodayKey();
    const postKey = `${today}:${pathname}`;
    if (lastPostedRef.current === postKey) return;
    lastPostedRef.current = postKey;

    const snapshot = useVisitorStore.getState();
    const isNewUser = !snapshot.hasSyncedGlobalUser;
    const isNewUserToday = snapshot.syncedDate !== today;
    const validWeekKeys = new Set(getLast7DayKeys());
    const syncedDates = snapshot.syncedDates || [];
    const isNewUserThisWeek =
      !syncedDates.some((d) => validWeekKeys.has(d)) &&
      !(snapshot.syncedDate && validWeekKeys.has(snapshot.syncedDate));

    const label = formatRouteLabel(pathname);
    const deviceLabel = detectDeviceLabel();
    const fallbackLocation = detectLocationFallback();
    const activeDeviceId = recordPageVisit(
      pathname,
      label,
      deviceLabel,
      fallbackLocation
    );

    let active = true;
    fetch("/api/visitors", {
      method: "POST",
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
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || data.configured !== true) return;
        markGlobalSynced(today);
        if (typeof data.currentLocation === "string" && data.currentLocation) {
          updateDeviceLocation(activeDeviceId, data.currentLocation);
        }
        if (typeof data.uniqueDevicesToday === "number") {
          setUniqueDevicesToday(data.uniqueDevicesToday);
        }
        if (typeof data.weeklyUsers === "number") {
          setWeeklyUsers(data.weeklyUsers);
        } else if (typeof data.totalUniqueDevices === "number") {
          setWeeklyUsers(data.totalUniqueDevices);
        }
      })
      .catch(() => {
        // Fallback to local count when offline
      });

    return () => {
      active = false;
    };
  }, [pathname, recordPageVisit, updateDeviceLocation, markGlobalSynced]);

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
