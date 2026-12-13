"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/common/Icon";
import { getTodayKey, useVisitorStore } from "@/store/visitor-store";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

interface GlobalVisitorStats {
  configured: boolean;
  totalVisitors: number | null;
  dailyVisitors: number | null;
  pageCounts: Record<string, number>;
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

export default function VisitorButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const [isOpen, setIsOpen] = useState(false);
  const [globalStats, setGlobalStats] = useState<GlobalVisitorStats>({
    configured: false,
    totalVisitors: null,
    dailyVisitors: null,
    pageCounts: {},
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || "/";

  const date = useVisitorStore((s) => s.date);
  const localDailyVisits = useVisitorStore((s) => s.dailyVisits);
  const localPages = useVisitorStore((s) => s.pages);
  const recordPageVisit = useVisitorStore((s) => s.recordPageVisit);

  // Record current page visit locally and remotely (if Redis/KV is configured)
  useEffect(() => {
    const label = formatRouteLabel(pathname);
    recordPageVisit(pathname, label);

    let active = true;
    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === "boolean") {
          setGlobalStats({
            configured: data.configured,
            totalVisitors:
              typeof data.totalVisitors === "number" ? data.totalVisitors : null,
            dailyVisitors:
              typeof data.dailyVisitors === "number" ? data.dailyVisitors : null,
            pageCounts:
              data.pageCounts && typeof data.pageCounts === "object"
                ? data.pageCounts
                : {},
          });
        }
      })
      .catch(() => {
        // Keep local daily page visit log when offline or unconfigured
      });

    return () => {
      active = false;
    };
  }, [pathname, recordPageVisit]);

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

    if (!isTodayData) return [];
    return Object.values(localPages).sort((a, b) => b.lastVisitedAt - a.lastVisitedAt);
  }, [globalStats, isTodayData, localPages]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-label={`Daily page visits: ${displayDailyCount}`}
        aria-expanded={isOpen}
        title="Daily Page Visits & Visitor Activity"
        className={cn(
          "inline-flex h-9 sm:h-11 items-center gap-1 sm:gap-1.5 rounded-full border border-amber-900/10 bg-surface-container-low px-2 sm:px-3 text-label-xs sm:text-label-sm font-semibold text-on-surface transition-all hover:bg-surface-container-high hover:text-primary active:scale-95",
          isOpen && "bg-surface-container-high text-primary ring-1 ring-primary/20"
        )}
      >
        <span className="h-2 w-2 rounded-full bg-whatsapp-emerald animate-pulse shrink-0" />
        <Icon name="visibility" className="text-[18px] text-primary shrink-0" />
        <span className="tabular-nums font-bold">{displayDailyCount}</span>
        <span className="hidden xl:inline text-label-xs text-on-surface-variant">
          Today
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Daily Page Visits"
          className="fixed inset-x-4 top-20 z-50 rounded-2xl bg-pure-parchment p-4 shadow-2xl border border-amber-900/15 text-on-surface sm:absolute sm:inset-x-auto sm:right-0 sm:top-13 sm:w-88"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-surface-container">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-golden-sand/70 text-primary">
                <Icon name="analytics" className="text-[18px]" />
              </div>
              <div>
                <p className="text-label-sm font-bold text-primary">
                  Daily Page Visits
                </p>
                <p className="text-[11px] text-on-surface-variant">
                  {todayKey || "Today"} •{" "}
                  {globalStats.configured ? "Global live stats" : "Your daily activity"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close daily page visits"
              className="flex h-7 w-7 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          </div>

          {/* Summary Strip */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-surface-container-low p-2.5 border border-amber-900/5">
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Today&apos;s Views
              </span>
              <span className="font-display text-title-lg font-bold text-primary">
                {displayDailyCount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="rounded-xl bg-surface-container-low p-2.5 border border-amber-900/5">
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant font-semibold">
                {globalStats.configured ? "Total Global Visits" : "Pages Visited"}
              </span>
              <span className="font-display text-title-lg font-bold text-botanical-forest">
                {globalStats.configured && globalStats.totalVisitors !== null
                  ? globalStats.totalVisitors.toLocaleString("en-IN")
                  : pageEntries.length}
              </span>
            </div>
          </div>

          {/* Visited Pages List */}
          <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {pageEntries.length === 0 ? (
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

          {!globalStats.configured && (
            <p className="mt-3 pt-2.5 border-t border-surface-container text-[11px] text-on-surface-variant leading-snug">
              Showing your daily page activity. Connect Vercel KV / Upstash Redis in Vercel settings for shared global counts across all visitors.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
