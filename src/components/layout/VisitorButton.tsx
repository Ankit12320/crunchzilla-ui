"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/common/Icon";
import {
  detectDeviceLabel,
  detectLocationFallback,
  getLast7DayKeys,
  getTodayKey,
  useVisitorStore,
  type UniqueDeviceRecord,
} from "@/store/visitor-store";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

interface WeeklyDayStat {
  date: string;
  label: string;
  visits: number;
  users: number;
}

interface GlobalVisitorStats {
  configured: boolean;
  totalVisitors: number | null;
  dailyVisitors: number | null;
  uniqueDevicesToday: number | null;
  totalUniqueDevices: number | null;
  weeklyVisitors: number | null;
  weeklyUsers: number | null;
  weeklyBreakdown: WeeklyDayStat[];
  currentLocation: string | null;
  locationCounts: Record<string, number>;
  pageCounts: Record<string, number>;
  deviceList: Omit<UniqueDeviceRecord, "firstSeenAt">[];
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/shop": "Shop All",
  "/blog": "Journal & Guides",
  "/about": "About Crunchzilla",
  "/contact": "Contact & Support",
  "/cart": "Shopping Cart",
};

function formatRouteLabel(pathname: string): string {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith("/shop/")) {
    const slug = pathname.replace("/shop/", "");
    return slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }
  if (pathname.startsWith("/blog/")) {
    const slug = pathname.replace("/blog/", "");
    return slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }
  return pathname;
}

function formatVisitTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDeviceIcon(deviceLabel: string): string {
  if (/iPhone|iPad|Android/i.test(deviceLabel)) return "smartphone";
  return "laptop_mac";
}

export default function VisitorButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "devices" | "locations" | "pages" | "week"
  >("devices");
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(null);
  const [globalStats, setGlobalStats] = useState<GlobalVisitorStats>({
    configured: false,
    totalVisitors: null,
    dailyVisitors: null,
    uniqueDevicesToday: null,
    totalUniqueDevices: null,
    weeklyVisitors: null,
    weeklyUsers: null,
    weeklyBreakdown: [],
    currentLocation: null,
    locationCounts: {},
    pageCounts: {},
    deviceList: [],
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPostedRef = useRef<string>("");
  const pathname = usePathname() || "/";

  const currentDeviceId = useVisitorStore((s) => s.deviceId);
  const date = useVisitorStore((s) => s.date);
  const localDailyVisits = useVisitorStore((s) => s.dailyVisits);
  const localPages = useVisitorStore((s) => s.pages);
  const localDevices = useVisitorStore((s) => s.devices);
  const recordPageVisit = useVisitorStore((s) => s.recordPageVisit);
  const updateDeviceLocation = useVisitorStore((s) => s.updateDeviceLocation);
  const markGlobalSynced = useVisitorStore((s) => s.markGlobalSynced);

  // Record current page visit & unique user/device/location locally + globally (Last 7 Days Only)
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
        if (active && data && typeof data.configured === "boolean") {
          if (data.configured) {
            markGlobalSynced(today);
          }
          if (typeof data.currentLocation === "string" && data.currentLocation) {
            updateDeviceLocation(activeDeviceId, data.currentLocation);
          }
          setGlobalStats({
            configured: data.configured,
            totalVisitors:
              typeof data.totalVisitors === "number" ? data.totalVisitors : null,
            dailyVisitors:
              typeof data.dailyVisitors === "number" ? data.dailyVisitors : null,
            uniqueDevicesToday:
              typeof data.uniqueDevicesToday === "number"
                ? data.uniqueDevicesToday
                : null,
            totalUniqueDevices:
              typeof data.totalUniqueDevices === "number"
                ? data.totalUniqueDevices
                : null,
            weeklyVisitors:
              typeof data.weeklyVisitors === "number"
                ? data.weeklyVisitors
                : typeof data.totalVisitors === "number"
                  ? data.totalVisitors
                  : null,
            weeklyUsers:
              typeof data.weeklyUsers === "number"
                ? data.weeklyUsers
                : typeof data.totalUniqueDevices === "number"
                  ? data.totalUniqueDevices
                  : null,
            weeklyBreakdown: Array.isArray(data.weeklyBreakdown)
              ? data.weeklyBreakdown
              : [],
            currentLocation:
              typeof data.currentLocation === "string"
                ? data.currentLocation
                : null,
            locationCounts:
              data.locationCounts && typeof data.locationCounts === "object"
                ? data.locationCounts
                : {},
            pageCounts:
              data.pageCounts && typeof data.pageCounts === "object"
                ? data.pageCounts
                : {},
            deviceList: Array.isArray(data.deviceList) ? data.deviceList : [],
          });
        }
      })
      .catch(() => {
        // Keep local 7-day device & page visit log when offline
      });

    return () => {
      active = false;
    };
  }, [pathname, recordPageVisit, updateDeviceLocation, markGlobalSynced]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const todayKey = isMounted ? getTodayKey() : "";
  const isTodayData = isMounted && date === todayKey;

  const displayDailyCount = useMemo(() => {
    if (!isMounted) return 1;
    if (globalStats.configured && globalStats.dailyVisitors !== null) {
      return globalStats.dailyVisitors;
    }
    return isTodayData && localDailyVisits > 0 ? localDailyVisits : 1;
  }, [isMounted, globalStats, isTodayData, localDailyVisits]);

  const deviceEntries = useMemo(() => {
    const merged = new Map<string, Omit<UniqueDeviceRecord, "firstSeenAt">>();
    if (isMounted) {
      for (const dev of Object.values(localDevices)) {
        merged.set(dev.deviceId, dev);
      }
    }
    if (globalStats.configured && globalStats.deviceList.length > 0) {
      for (const dev of globalStats.deviceList) {
        const existing = merged.get(dev.deviceId);
        merged.set(dev.deviceId, {
          ...dev,
          location: dev.location || existing?.location || "India",
          visits: Math.max(dev.visits, existing?.visits ?? 0),
          lastSeenAt: Math.max(dev.lastSeenAt, existing?.lastSeenAt ?? 0),
        });
      }
    }
    return Array.from(merged.values()).sort(
      (a, b) => b.lastSeenAt - a.lastSeenAt
    );
  }, [isMounted, globalStats, localDevices]);

  const currentLocationLabel = useMemo(() => {
    if (!isMounted) return "India";
    if (globalStats.currentLocation) return globalStats.currentLocation;
    const mine = currentDeviceId ? localDevices[currentDeviceId]?.location : "";
    return mine || detectLocationFallback();
  }, [isMounted, globalStats.currentLocation, currentDeviceId, localDevices]);

  const locationEntries = useMemo(() => {
    const counts: Record<string, number> = {};
    if (
      globalStats.configured &&
      Object.keys(globalStats.locationCounts).length > 0
    ) {
      for (const [loc, count] of Object.entries(globalStats.locationCounts)) {
        counts[loc] = count;
      }
    }
    for (const dev of deviceEntries) {
      const loc = dev.location || "India";
      if (!counts[loc]) counts[loc] = 1;
    }
    return Object.entries(counts)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count);
  }, [globalStats.configured, globalStats.locationCounts, deviceEntries]);

  const displayUniqueDevices = useMemo(() => {
    if (!isMounted) return 1;
    if (globalStats.configured && globalStats.uniqueDevicesToday !== null) {
      return globalStats.uniqueDevicesToday;
    }
    return deviceEntries.length > 0 ? deviceEntries.length : 1;
  }, [isMounted, globalStats, deviceEntries.length]);

  const displayWeeklyUsers = useMemo(() => {
    if (!isMounted) return 1;
    if (globalStats.configured && globalStats.weeklyUsers !== null) {
      return Math.max(globalStats.weeklyUsers, displayUniqueDevices);
    }
    return displayUniqueDevices;
  }, [isMounted, globalStats, displayUniqueDevices]);

  const displayWeeklyVisits = useMemo(() => {
    if (!isMounted) return 1;
    if (globalStats.configured && globalStats.weeklyVisitors !== null) {
      return Math.max(
        globalStats.weeklyVisitors,
        displayDailyCount,
        displayWeeklyUsers
      );
    }
    return displayDailyCount;
  }, [isMounted, globalStats, displayDailyCount, displayWeeklyUsers]);

  const pageEntries = useMemo(() => {
    if (globalStats.configured && Object.keys(globalStats.pageCounts).length > 0) {
      return Object.entries(globalStats.pageCounts)
        .map(([path, count]) => ({
          path,
          label: formatRouteLabel(path),
          count,
          lastVisitedAt: localPages[path]?.lastVisitedAt,
        }))
        .sort((a, b) => b.count - a.count);
    }

    if (!isMounted) return [];
    return Object.values(localPages).sort((a, b) => b.lastVisitedAt - a.lastVisitedAt);
  }, [isMounted, globalStats, localPages]);

  const weeklyRows = useMemo(() => {
    if (globalStats.weeklyBreakdown.length > 0) {
      return globalStats.weeklyBreakdown;
    }
    return [
      {
        date: todayKey || "Today",
        label: "Today",
        visits: displayDailyCount,
        users: displayUniqueDevices,
      },
    ];
  }, [globalStats.weeklyBreakdown, todayKey, displayDailyCount, displayUniqueDevices]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-label={`Last 7 days visitors: ${displayWeeklyUsers}, today's users: ${displayUniqueDevices}, today's views: ${displayDailyCount}`}
        aria-expanded={isOpen}
        title="Website Visitors (Last 7 Days Only)"
        className={cn(
          "inline-flex h-9 sm:h-11 items-center gap-1 sm:gap-1.5 rounded-full border border-amber-900/10 bg-surface-container-low px-2 sm:px-3 text-label-xs sm:text-label-sm font-semibold text-on-surface transition-all hover:bg-surface-container-high hover:text-primary active:scale-95",
          isOpen && "bg-surface-container-high text-primary ring-1 ring-primary/20"
        )}
      >
        <span className="h-2 w-2 rounded-full bg-whatsapp-emerald animate-pulse shrink-0" />
        <Icon name="groups" className="text-[17px] text-primary shrink-0" />
        <span className="tabular-nums font-bold">{displayWeeklyUsers.toLocaleString("en-IN")}</span>
        <span className="hidden 2xl:inline text-label-xs text-on-surface-variant">
          Last 7d
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Website Visitors Last 7 Days Only"
          className="fixed inset-x-4 top-20 z-50 rounded-2xl bg-pure-parchment p-4 shadow-2xl border border-amber-900/15 text-on-surface sm:absolute sm:inset-x-auto sm:right-0 sm:top-13 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-surface-container">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-golden-sand/70 text-primary">
                <Icon name="groups" className="text-[18px]" />
              </div>
              <div>
                <p className="text-label-sm font-bold text-primary">
                  Website Visitors &amp; Live Users
                </p>
                <p className="text-[11px] text-on-surface-variant flex items-center gap-1 flex-wrap">
                  <span>
                    Last 7 Days Only •{" "}
                    {globalStats.configured ? "Live users" : "Current device"}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-botanical-forest font-semibold">
                    • <Icon name="pin_drop" className="text-[12px]" />
                    {currentLocationLabel}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close website visitors panel"
              className="flex h-7 w-7 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          </div>

          {/* Clickable Summary Cards (Last 7 Days Only) */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("devices")}
              className={cn(
                "rounded-xl p-2.5 border text-left transition-all",
                activeTab === "devices"
                  ? "bg-golden-sand/40 border-primary/30 shadow-xs"
                  : "bg-surface-container-low border-amber-900/5 hover:bg-surface-container"
              )}
            >
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Last 7d Users
              </span>
              <span className="font-display text-title-lg font-bold text-botanical-forest">
                {displayWeeklyUsers.toLocaleString("en-IN")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("week")}
              className={cn(
                "rounded-xl p-2.5 border text-left transition-all",
                activeTab === "week"
                  ? "bg-golden-sand/40 border-primary/30 shadow-xs"
                  : "bg-surface-container-low border-amber-900/5 hover:bg-surface-container"
              )}
            >
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Last 7d Visits
              </span>
              <span className="font-display text-title-lg font-bold text-primary">
                {displayWeeklyVisits.toLocaleString("en-IN")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("devices")}
              className={cn(
                "rounded-xl p-2.5 border text-left transition-all",
                activeTab === "devices"
                  ? "bg-golden-sand/40 border-primary/30 shadow-xs"
                  : "bg-surface-container-low border-amber-900/5 hover:bg-surface-container"
              )}
            >
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Today&apos;s Users
              </span>
              <span className="font-display text-title-lg font-bold text-secondary">
                {displayUniqueDevices.toLocaleString("en-IN")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pages")}
              className={cn(
                "rounded-xl p-2.5 border text-left transition-all",
                activeTab === "pages"
                  ? "bg-golden-sand/40 border-primary/30 shadow-xs"
                  : "bg-surface-container-low border-amber-900/5 hover:bg-surface-container"
              )}
            >
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Today&apos;s Views
              </span>
              <span className="font-display text-title-lg font-bold text-roasted-terracotta">
                {displayDailyCount.toLocaleString("en-IN")}
              </span>
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="mt-3 flex items-center gap-1 rounded-full bg-surface-container p-1">
            <button
              type="button"
              onClick={() => setActiveTab("devices")}
              className={cn(
                "flex-1 rounded-full px-1.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap",
                activeTab === "devices"
                  ? "bg-botanical-forest text-pure-parchment shadow-xs"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Devices ({deviceEntries.length || displayUniqueDevices})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("locations")}
              className={cn(
                "flex-1 rounded-full px-1.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap",
                activeTab === "locations"
                  ? "bg-primary text-pure-parchment shadow-xs"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Locations ({locationEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("week")}
              className={cn(
                "flex-1 rounded-full px-1.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap",
                activeTab === "week"
                  ? "bg-secondary text-pure-parchment shadow-xs"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Last 7d
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pages")}
              className={cn(
                "flex-1 rounded-full px-1.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap",
                activeTab === "pages"
                  ? "bg-roasted-terracotta text-pure-parchment shadow-xs"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Pages ({pageEntries.length})
            </button>
          </div>

          {/* List Content */}
          <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {activeTab === "devices" ? (
              deviceEntries.length === 0 ? (
                <p className="py-5 text-center text-body-sm text-on-surface-variant">
                  Active devices will appear here automatically.
                </p>
              ) : (
                deviceEntries.map((dev) => {
                  const isYou = dev.deviceId === currentDeviceId;
                  const isExpanded = expandedDeviceId === dev.deviceId;
                  const devLocation = dev.location || currentLocationLabel;
                  return (
                    <div
                      key={dev.deviceId}
                      className={cn(
                        "rounded-xl border transition-colors overflow-hidden",
                        isYou
                          ? "bg-golden-sand/30 border-primary/25"
                          : "bg-surface-container-low/70 border-amber-900/5"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDeviceId(isExpanded ? null : dev.deviceId)
                        }
                        aria-expanded={isExpanded}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-surface-container/60 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pure-parchment text-primary border border-amber-900/10">
                            <Icon
                              name={getDeviceIcon(dev.deviceLabel)}
                              className="text-[17px]"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-label-sm font-bold text-on-surface flex items-center gap-1.5">
                              <span className="truncate">{dev.deviceLabel}</span>
                              {isYou && (
                                <span className="rounded-full bg-botanical-forest px-1.5 py-0.5 text-[9px] font-bold uppercase text-pure-parchment shrink-0">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[11px] text-on-surface-variant flex items-center gap-1">
                              <Icon
                                name="pin_drop"
                                className="text-[12px] text-spiced-tangerine shrink-0"
                              />
                              <span className="truncate font-medium text-on-surface/80">
                                {devLocation}
                              </span>
                              <span>• {formatVisitTime(dev.lastSeenAt)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded-full bg-pure-parchment px-2 py-0.5 text-label-xs font-bold text-primary border border-amber-900/10">
                            {dev.visits} {dev.visits === 1 ? "visit" : "visits"}
                          </span>
                          <Icon
                            name={isExpanded ? "expand_less" : "expand_more"}
                            className="text-[18px] text-on-surface-variant"
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-amber-900/10 bg-pure-parchment/80 px-3 py-2 space-y-1 text-[11px]">
                          <div className="flex items-center justify-between gap-2 text-on-surface-variant">
                            <span className="truncate">
                              Device ID: <strong className="text-on-surface">{dev.deviceId}</strong>
                            </span>
                            <span className="truncate font-medium text-botanical-forest">
                              {devLocation}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant truncate">
                              Last viewed:{" "}
                              <strong className="text-on-surface">
                                {formatRouteLabel(dev.lastPath)}
                              </strong>
                            </span>
                            <Link
                              href={dev.lastPath}
                              onClick={() => setIsOpen(false)}
                              className="inline-flex shrink-0 items-center gap-1 font-bold text-primary hover:underline"
                            >
                              <span>Open Page</span>
                              <Icon name="arrow_forward" className="text-[13px]" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )
            ) : activeTab === "locations" ? (
              locationEntries.length === 0 ? (
                <p className="py-5 text-center text-body-sm text-on-surface-variant">
                  Visitor locations will appear here automatically.
                </p>
              ) : (
                locationEntries.map((loc) => (
                  <div
                    key={loc.location}
                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-surface-container-low/70 border border-amber-900/5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pure-parchment text-spiced-tangerine border border-amber-900/10">
                        <Icon name="pin_drop" className="text-[17px]" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-label-sm font-bold text-on-surface">
                          {loc.location}
                        </p>
                        <p className="text-[11px] text-on-surface-variant">
                          {loc.location === currentLocationLabel
                            ? "Your current region"
                            : "Active visitor region"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-pure-parchment px-2.5 py-0.5 text-label-xs font-bold text-botanical-forest border border-amber-900/10">
                      {loc.count} {loc.count === 1 ? "device" : "devices"}
                    </span>
                  </div>
                ))
              )
            ) : activeTab === "week" ? (
              weeklyRows.map((row) => (
                <div
                  key={row.date}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 border",
                    row.label === "Today"
                      ? "bg-golden-sand/35 border-primary/25"
                      : "bg-surface-container-low/70 border-amber-900/5"
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-label-sm font-bold text-on-surface flex items-center gap-1.5">
                      <span>{row.label}</span>
                      {row.label === "Today" && (
                        <span className="rounded-full bg-botanical-forest px-1.5 py-0.5 text-[9px] font-bold uppercase text-pure-parchment">
                          Live
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {row.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="rounded-full bg-pure-parchment px-2 py-0.5 text-label-xs font-bold text-botanical-forest border border-amber-900/10">
                      {row.users} {row.users === 1 ? "user" : "users"}
                    </span>
                    <span className="rounded-full bg-pure-parchment px-2 py-0.5 text-label-xs font-bold text-primary border border-amber-900/10">
                      {row.visits} {row.visits === 1 ? "visit" : "visits"}
                    </span>
                  </div>
                </div>
              ))
            ) : pageEntries.length === 0 ? (
              <p className="py-5 text-center text-body-sm text-on-surface-variant">
                Browsing pages will appear here automatically.
              </p>
            ) : (
              pageEntries.map((entry) => {
                const isCurrent = entry.path === pathname;
                return (
                  <Link
                    key={entry.path}
                    href={entry.path}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors border",
                      isCurrent
                        ? "bg-golden-sand/35 border-primary/25"
                        : "bg-surface-container-low/60 border-amber-900/5 hover:bg-surface-container"
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-label-sm font-bold text-on-surface flex items-center gap-1.5">
                        <span className="truncate">{entry.label}</span>
                        {isCurrent && (
                          <span className="rounded-full bg-botanical-forest px-1.5 py-0.5 text-[9px] font-bold uppercase text-pure-parchment shrink-0">
                            Now
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11px] text-on-surface-variant">
                        {entry.path}
                        {entry.lastVisitedAt
                          ? ` • ${formatVisitTime(entry.lastVisitedAt)}`
                          : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-pure-parchment px-2.5 py-0.5 text-label-xs font-bold text-primary border border-amber-900/10">
                      {entry.count} {entry.count === 1 ? "view" : "views"}
                    </span>
                  </Link>
                );
              })
            )}
          </div>

          <p className="mt-3 pt-2.5 border-t border-surface-container text-[11px] text-on-surface-variant leading-snug">
            {globalStats.configured
              ? `Showing last 7 days only: ${displayWeeklyUsers.toLocaleString("en-IN")} unique visitors • ${displayWeeklyVisits.toLocaleString("en-IN")} visits.`
              : "Showing your unique device, location & visit activity for the last 7 days only."}
          </p>
        </div>
      )}
    </div>
  );
}
