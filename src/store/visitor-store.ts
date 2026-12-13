import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DailyPageVisit {
  path: string;
  label: string;
  count: number;
  lastVisitedAt: number;
}

interface VisitorState {
  date: string;
  dailyVisits: number;
  pages: Record<string, DailyPageVisit>;
  recordPageVisit: (path: string, label: string) => void;
}

export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const useVisitorStore = create<VisitorState>()(
  persist(
    (set) => ({
      date: getTodayKey(),
      dailyVisits: 0,
      pages: {},
      recordPageVisit: (path, label) =>
        set((state) => {
          const today = getTodayKey();
          const isSameDay = state.date === today;
          const prevPages = isSameDay ? state.pages : {};
          const prevDaily = isSameDay ? state.dailyVisits : 0;
          const existing = prevPages[path];

          return {
            date: today,
            dailyVisits: prevDaily + 1,
            pages: {
              ...prevPages,
              [path]: {
                path,
                label,
                count: (existing?.count ?? 0) + 1,
                lastVisitedAt: Date.now(),
              },
            },
          };
        }),
    }),
    {
      name: "crunchzilla-daily-visitors",
      partialize: (state) => ({
        date: state.date,
        dailyVisits: state.dailyVisits,
        pages: state.pages,
      }),
    }
  )
);
