import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TOTAL_KEY = "crunchzilla:visitors:total";
const ALL_DEVICES_KEY = "crunchzilla:visitors:devices:all";
const CLOUD_COUNTER_BASE = "https://abacus.jasoncameron.dev";
const CLOUD_NAMESPACE = "crunchzilla-in";
const SEVEN_DAYS_TTL = 60 * 60 * 24 * 7;

function formatIstDateKey(dateObj: Date): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dateObj);
  } catch {
    return dateObj.toISOString().slice(0, 10);
  }
}

function getLast7DateKeys(): string[] {
  const now = Date.now();
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    keys.push(formatIstDateKey(new Date(now - i * 24 * 60 * 60 * 1000)));
  }
  return keys;
}

function formatDayShortLabel(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "Today";
  try {
    const dt = new Date(`${dateKey}T12:00:00+05:30`);
    return dt.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch {
    return dateKey;
  }
}

function getDailyKey(date: string): string {
  return `crunchzilla:visitors:daily:${date}`;
}

function getPagesHashKey(date: string): string {
  return `crunchzilla:visitors:pages:${date}`;
}

function getDailyDevicesSetKey(date: string): string {
  return `crunchzilla:visitors:devices:${date}`;
}

function getDailyDeviceMetaHashKey(date: string): string {
  return `crunchzilla:visitors:device_meta:${date}`;
}

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function runRedisPipeline(
  config: { url: string; token: string },
  commands: (string | number)[][]
) {
  const res = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis REST pipeline error: ${res.status}`);
  }
  return res.json() as Promise<{ result: unknown }[]>;
}

function sanitizePath(rawPath: unknown): string {
  if (typeof rawPath !== "string" || !rawPath.startsWith("/")) return "/";
  return rawPath.slice(0, 120);
}

function sanitizeDeviceId(rawId: unknown): string {
  if (typeof rawId !== "string") return "";
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  return cleaned;
}

function sanitizeDeviceLabel(rawLabel: unknown): string {
  if (typeof rawLabel !== "string") return "Web Browser";
  return rawLabel.replace(/[<>]/g, "").slice(0, 48) || "Web Browser";
}

function sanitizeLocation(rawLocation: unknown): string {
  if (typeof rawLocation !== "string") return "";
  return rawLocation.replace(/[<>]/g, "").trim().slice(0, 64);
}

function decodeHeaderValue(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val).trim();
  } catch {
    return val.trim();
  }
}

function extractVisitorLocation(
  request: NextRequest,
  clientFallback?: string
): string {
  const city = decodeHeaderValue(request.headers.get("x-vercel-ip-city"));
  const region = decodeHeaderValue(
    request.headers.get("x-vercel-ip-country-region")
  );
  const country = decodeHeaderValue(
    request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry")
  );

  const parts = [city, region, country].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(", ").slice(0, 64);
  }
  return sanitizeLocation(clientFallback) || "India";
}

function parseHashReply(raw: unknown): Record<string, string> {
  const map: Record<string, string> = {};
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length - 1; i += 2) {
      map[String(raw[i])] = String(raw[i + 1] ?? "");
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, val] of Object.entries(raw)) {
      map[key] = String(val ?? "");
    }
  }
  return map;
}

function toNumberMap(raw: Record<string, string>): Record<string, number> {
  const map: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw)) {
    const num = Number(val);
    if (Number.isFinite(num)) map[key] = num;
  }
  return map;
}

interface DeviceMeta {
  deviceId: string;
  deviceLabel: string;
  location: string;
  visits: number;
  lastPath: string;
  lastSeenAt: number;
}

function parseDeviceMetaMap(raw: Record<string, string>): DeviceMeta[] {
  const list: DeviceMeta[] = [];
  for (const [deviceId, jsonStr] of Object.entries(raw)) {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<DeviceMeta>;
      list.push({
        deviceId,
        deviceLabel: parsed.deviceLabel || "Web Browser",
        location: parsed.location || "India",
        visits: Number(parsed.visits) || 1,
        lastPath: parsed.lastPath || "/",
        lastSeenAt: Number(parsed.lastSeenAt) || Date.now(),
      });
    } catch {
      // Ignore malformed entry
    }
  }
  return list.sort((a, b) => b.lastSeenAt - a.lastSeenAt).slice(0, 50);
}

function buildLocationCounts(devices: DeviceMeta[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const dev of devices) {
    const loc = dev.location || "India";
    counts[loc] = (counts[loc] ?? 0) + 1;
  }
  return counts;
}

export interface WeeklyDayStat {
  date: string;
  label: string;
  visits: number;
  users: number;
}

const UNCONFIGURED_PAYLOAD = {
  configured: false,
  totalVisitors: null,
  dailyVisitors: null,
  uniqueDevicesToday: null,
  totalUniqueDevices: null,
  weeklyVisitors: null,
  weeklyUsers: null,
  weeklyBreakdown: [] as WeeklyDayStat[],
  currentLocation: null,
  locationCounts: {},
  pageCounts: {},
  deviceList: [],
};

interface FallbackMemoryStore {
  totalVisitors: number;
  totalUniqueDevices: number;
  allDeviceIds: Set<string>;
  pastDaysCache: Record<string, { visits: number; dailyUsers: number; weeklyNewUsers: number }>;
  daily: Record<
    string,
    {
      dailyVisitors: number;
      deviceIds: Set<string>;
      pages: Record<string, number>;
      devices: Record<string, DeviceMeta>;
    }
  >;
}

const globalForVisitors = globalThis as unknown as {
  __crunchzillaVisitorMem?: FallbackMemoryStore;
};

function getMemoryStore(today: string) {
  if (!globalForVisitors.__crunchzillaVisitorMem) {
    globalForVisitors.__crunchzillaVisitorMem = {
      totalVisitors: 0,
      totalUniqueDevices: 0,
      allDeviceIds: new Set<string>(),
      pastDaysCache: {},
      daily: {},
    };
  }
  const store = globalForVisitors.__crunchzillaVisitorMem;
  if (!store.pastDaysCache) store.pastDaysCache = {};

  // Prune anything older than last 7 days (last week only)
  const validDays = new Set(getLast7DateKeys());
  for (const key of Object.keys(store.daily)) {
    if (!validDays.has(key)) {
      delete store.daily[key];
    }
  }
  for (const key of Object.keys(store.pastDaysCache)) {
    if (!validDays.has(key) || key === today) {
      delete store.pastDaysCache[key];
    }
  }

  if (!store.daily[today]) {
    store.daily[today] = {
      dailyVisitors: 0,
      deviceIds: new Set<string>(),
      pages: {},
      devices: {},
    };
  }
  return { store, day: store.daily[today] };
}

function aggregateWeeklyMemory(
  store: FallbackMemoryStore
): { pageCounts: Record<string, number>; deviceList: DeviceMeta[] } {
  const pageCounts: Record<string, number> = {};
  const deviceMap = new Map<string, DeviceMeta>();

  for (const dayData of Object.values(store.daily)) {
    for (const [p, count] of Object.entries(dayData.pages)) {
      pageCounts[p] = (pageCounts[p] ?? 0) + count;
    }
    for (const dev of Object.values(dayData.devices)) {
      const existing = deviceMap.get(dev.deviceId);
      if (!existing) {
        deviceMap.set(dev.deviceId, { ...dev });
      } else {
        deviceMap.set(dev.deviceId, {
          ...dev,
          visits: existing.visits + dev.visits,
          lastSeenAt: Math.max(existing.lastSeenAt, dev.lastSeenAt),
          lastPath:
            dev.lastSeenAt >= existing.lastSeenAt ? dev.lastPath : existing.lastPath,
          location:
            dev.lastSeenAt >= existing.lastSeenAt ? dev.location : existing.location,
        });
      }
    }
  }

  const deviceList = Array.from(deviceMap.values())
    .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
    .slice(0, 50);

  return { pageCounts, deviceList };
}

async function callCloudCounter(
  action: "get" | "hit",
  key: string
): Promise<number | null> {
  try {
    const res = await fetch(`${CLOUD_COUNTER_BASE}/${action}/${CLOUD_NAMESPACE}/${key}`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return res.status === 404 ? 0 : null;
    const data = (await res.json()) as { value?: unknown };
    const val = Number(data?.value);
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

async function fetchPast6DaysStats(
  store: FallbackMemoryStore,
  pastKeys: string[]
): Promise<Record<string, { visits: number; dailyUsers: number; weeklyNewUsers: number }>> {
  const missingKeys = pastKeys.filter((d) => !store.pastDaysCache[d]);
  if (missingKeys.length > 0) {
    const fetched = await Promise.all(
      missingKeys.map(async (d) => {
        const [visits, dailyUsers, weeklyNewUsers] = await Promise.all([
          callCloudCounter("get", `daily-visits-${d}`),
          callCloudCounter("get", `daily-users-${d}`),
          callCloudCounter("get", `weekly-new-users-${d}`),
        ]);
        return {
          date: d,
          visits: visits ?? store.daily[d]?.dailyVisitors ?? 0,
          dailyUsers: dailyUsers ?? store.daily[d]?.deviceIds.size ?? 0,
          weeklyNewUsers: weeklyNewUsers ?? 0,
          ok: visits !== null || dailyUsers !== null,
        };
      })
    );
    for (const item of fetched) {
      if (item.ok) {
        store.pastDaysCache[item.date] = {
          visits: item.visits,
          dailyUsers: item.dailyUsers,
          weeklyNewUsers: item.weeklyNewUsers,
        };
      }
    }
  }

  const out: Record<string, { visits: number; dailyUsers: number; weeklyNewUsers: number }> = {};
  for (const d of pastKeys) {
    out[d] = store.pastDaysCache[d] ?? {
      visits: store.daily[d]?.dailyVisitors ?? 0,
      dailyUsers: store.daily[d]?.deviceIds.size ?? 0,
      weeklyNewUsers: 0,
    };
  }
  return out;
}

async function handleCloudGet(currentLocation: string) {
  const last7Keys = getLast7DateKeys();
  const today = last7Keys[0];
  const past6Keys = last7Keys.slice(1);
  const { store, day } = getMemoryStore(today);

  const [cloudDailyVisits, cloudDailyUsers, cloudTodayNewWeeklyUsers, pastStats] =
    await Promise.all([
      callCloudCounter("get", `daily-visits-${today}`),
      callCloudCounter("get", `daily-users-${today}`),
      callCloudCounter("get", `weekly-new-users-${today}`),
      fetchPast6DaysStats(store, past6Keys),
    ]);

  const todayVisits = Math.max(cloudDailyVisits ?? 0, day.dailyVisitors);
  const todayUsers = Math.max(cloudDailyUsers ?? 0, day.deviceIds.size);
  const todayWeeklyContribution = Math.max(
    cloudTodayNewWeeklyUsers ?? 0,
    todayUsers > 0 && Object.values(pastStats).every((p) => p.dailyUsers === 0)
      ? todayUsers
      : 0
  );

  const weeklyBreakdown: WeeklyDayStat[] = last7Keys.map((d) => {
    if (d === today) {
      return {
        date: d,
        label: formatDayShortLabel(d, today),
        visits: todayVisits,
        users: todayUsers,
      };
    }
    const p = pastStats[d];
    return {
      date: d,
      label: formatDayShortLabel(d, today),
      visits: p.visits,
      users: p.dailyUsers,
    };
  });

  const weeklyVisitors = weeklyBreakdown.reduce((sum, item) => sum + item.visits, 0);
  const pastWeeklyUsersSum = past6Keys.reduce((sum, d) => {
    const p = pastStats[d];
    // For past days before weekly-new-users existed, fall back to dailyUsers
    return sum + (p.weeklyNewUsers > 0 ? p.weeklyNewUsers : p.dailyUsers);
  }, 0);
  const weeklyUsers = Math.max(
    pastWeeklyUsersSum + todayWeeklyContribution,
    todayUsers
  );

  const { pageCounts, deviceList } = aggregateWeeklyMemory(store);

  return NextResponse.json({
    configured: true,
    totalVisitors: Math.max(weeklyVisitors, weeklyUsers),
    dailyVisitors: Math.max(todayVisits, todayUsers),
    uniqueDevicesToday: todayUsers,
    totalUniqueDevices: weeklyUsers,
    weeklyVisitors: Math.max(weeklyVisitors, weeklyUsers),
    weeklyUsers,
    weeklyBreakdown,
    currentLocation,
    locationCounts: buildLocationCounts(deviceList),
    pageCounts,
    deviceList,
  });
}

async function handleCloudPost(options: {
  path: string;
  deviceId: string;
  deviceLabel: string;
  location: string;
  isNewUser: boolean;
  isNewUserToday: boolean;
  isNewUserThisWeek: boolean;
}) {
  const last7Keys = getLast7DateKeys();
  const today = last7Keys[0];
  const past6Keys = last7Keys.slice(1);
  const { store, day } = getMemoryStore(today);

  store.totalVisitors += 1;
  day.dailyVisitors += 1;
  day.pages[options.path] = (day.pages[options.path] ?? 0) + 1;

  let shouldCountNewDailyUser = options.isNewUserToday;
  let shouldCountNewWeeklyUser = options.isNewUserThisWeek;

  if (options.deviceId) {
    if (!store.allDeviceIds.has(options.deviceId)) {
      store.allDeviceIds.add(options.deviceId);
    }
    if (!day.deviceIds.has(options.deviceId)) {
      day.deviceIds.add(options.deviceId);
    } else {
      shouldCountNewDailyUser = false;
    }

    // Check if device appeared on any prior day in last 7 days in server memory
    for (const dKey of past6Keys) {
      if (store.daily[dKey]?.deviceIds.has(options.deviceId)) {
        shouldCountNewWeeklyUser = false;
        break;
      }
    }

    const prevDevice = day.devices[options.deviceId];
    day.devices[options.deviceId] = {
      deviceId: options.deviceId,
      deviceLabel: options.deviceLabel,
      location: options.location,
      visits: (prevDevice?.visits ?? 0) + 1,
      lastPath: options.path,
      lastSeenAt: Date.now(),
    };
  }

  const [
    cloudDailyVisits,
    cloudDailyUsers,
    cloudTodayWeeklyUsers,
    pastStats,
  ] = await Promise.all([
    callCloudCounter("hit", `daily-visits-${today}`),
    callCloudCounter(
      shouldCountNewDailyUser ? "hit" : "get",
      `daily-users-${today}`
    ),
    callCloudCounter(
      shouldCountNewWeeklyUser ? "hit" : "get",
      `weekly-new-users-${today}`
    ),
    fetchPast6DaysStats(store, past6Keys),
  ]);

  const todayVisits = Math.max(cloudDailyVisits ?? 0, day.dailyVisitors, 1);
  const todayUsers = Math.max(cloudDailyUsers ?? 0, day.deviceIds.size, 1);
  const todayWeeklyContribution = Math.max(
    cloudTodayWeeklyUsers ?? 0,
    shouldCountNewWeeklyUser ? 1 : 0
  );

  const weeklyBreakdown: WeeklyDayStat[] = last7Keys.map((d) => {
    if (d === today) {
      return {
        date: d,
        label: formatDayShortLabel(d, today),
        visits: todayVisits,
        users: todayUsers,
      };
    }
    const p = pastStats[d];
    return {
      date: d,
      label: formatDayShortLabel(d, today),
      visits: p.visits,
      users: p.dailyUsers,
    };
  });

  const weeklyVisitors = Math.max(
    weeklyBreakdown.reduce((sum, item) => sum + item.visits, 0),
    todayVisits
  );
  const pastWeeklyUsersSum = past6Keys.reduce((sum, d) => {
    const p = pastStats[d];
    return sum + (p.weeklyNewUsers > 0 ? p.weeklyNewUsers : p.dailyUsers);
  }, 0);
  const weeklyUsers = Math.max(
    pastWeeklyUsersSum + todayWeeklyContribution,
    todayUsers,
    1
  );

  const { pageCounts, deviceList } = aggregateWeeklyMemory(store);

  return NextResponse.json({
    configured: true,
    totalVisitors: Math.max(weeklyVisitors, weeklyUsers),
    dailyVisitors: Math.max(todayVisits, todayUsers),
    uniqueDevicesToday: todayUsers,
    totalUniqueDevices: weeklyUsers,
    weeklyVisitors: Math.max(weeklyVisitors, weeklyUsers),
    weeklyUsers,
    weeklyBreakdown,
    currentLocation: options.location,
    locationCounts: buildLocationCounts(deviceList),
    pageCounts,
    deviceList,
  });
}

/** GET /api/visitors — returns Last 7 Days (last week only) visitor, unique device, and location stats. */
export async function GET(request: NextRequest) {
  const currentLocation = extractVisitorLocation(request);
  const config = getRedisConfig();
  if (!config) {
    return handleCloudGet(currentLocation);
  }

  try {
    const last7Keys = getLast7DateKeys();
    const today = last7Keys[0];
    const pipelineCmds: (string | number)[][] = [];
    for (const d of last7Keys) {
      pipelineCmds.push(["GET", getDailyKey(d)]);
      pipelineCmds.push(["SCARD", getDailyDevicesSetKey(d)]);
      pipelineCmds.push(["HGETALL", getPagesHashKey(d)]);
      pipelineCmds.push(["HGETALL", getDailyDeviceMetaHashKey(d)]);
    }
    pipelineCmds.push(["SUNION", ...last7Keys.map((d) => getDailyDevicesSetKey(d))]);

    const results = await runRedisPipeline(config, pipelineCmds);
    const weeklyBreakdown: WeeklyDayStat[] = [];
    const pageCounts: Record<string, number> = {};
    const mergedDevices = new Map<string, DeviceMeta>();

    for (let i = 0; i < last7Keys.length; i++) {
      const offset = i * 4;
      const d = last7Keys[i];
      const v = Number(results[offset]?.result ?? 0) || 0;
      const u = Number(results[offset + 1]?.result ?? 0) || 0;
      weeklyBreakdown.push({
        date: d,
        label: formatDayShortLabel(d, today),
        visits: v,
        users: u,
      });

      const dayPages = toNumberMap(parseHashReply(results[offset + 2]?.result));
      for (const [p, cnt] of Object.entries(dayPages)) {
        pageCounts[p] = (pageCounts[p] ?? 0) + cnt;
      }

      const dayDevices = parseDeviceMetaMap(parseHashReply(results[offset + 3]?.result));
      for (const dev of dayDevices) {
        const existing = mergedDevices.get(dev.deviceId);
        if (!existing) {
          mergedDevices.set(dev.deviceId, dev);
        } else {
          mergedDevices.set(dev.deviceId, {
            ...dev,
            visits: existing.visits + dev.visits,
            lastSeenAt: Math.max(existing.lastSeenAt, dev.lastSeenAt),
            lastPath:
              dev.lastSeenAt >= existing.lastSeenAt ? dev.lastPath : existing.lastPath,
            location:
              dev.lastSeenAt >= existing.lastSeenAt ? dev.location : existing.location,
          });
        }
      }
    }

    const unionResult = results[last7Keys.length * 4]?.result;
    const weeklyUsers = Array.isArray(unionResult) ? unionResult.length : 0;
    const weeklyVisitors = weeklyBreakdown.reduce((s, d) => s + d.visits, 0);
    const deviceList = Array.from(mergedDevices.values())
      .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
      .slice(0, 50);

    return NextResponse.json({
      configured: true,
      totalVisitors: weeklyVisitors,
      dailyVisitors: weeklyBreakdown[0]?.visits ?? 0,
      uniqueDevicesToday: weeklyBreakdown[0]?.users ?? 0,
      totalUniqueDevices: weeklyUsers,
      weeklyVisitors,
      weeklyUsers,
      weeklyBreakdown,
      currentLocation,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}

/** POST /api/visitors — records visit and returns Last 7 Days (last week only) visitor stats. */
export async function POST(request: NextRequest) {
  let path = "/";
  let deviceId = "";
  let deviceLabel = "Web Browser";
  let clientLocation = "";
  let isNewUser = false;
  let isNewUserToday = false;
  let isNewUserThisWeek = false;
  try {
    const body = (await request.json()) as {
      path?: unknown;
      deviceId?: unknown;
      deviceLabel?: unknown;
      location?: unknown;
      isNewUser?: unknown;
      isNewUserToday?: unknown;
      isNewUserThisWeek?: unknown;
    };
    path = sanitizePath(body?.path);
    deviceId = sanitizeDeviceId(body?.deviceId);
    deviceLabel = sanitizeDeviceLabel(body?.deviceLabel);
    clientLocation = sanitizeLocation(body?.location);
    isNewUser = body?.isNewUser === true;
    isNewUserToday = body?.isNewUserToday === true;
    isNewUserThisWeek =
      typeof body?.isNewUserThisWeek === "boolean"
        ? body.isNewUserThisWeek
        : isNewUser;
  } catch {
    path = "/";
  }

  const location = extractVisitorLocation(request, clientLocation);

  const config = getRedisConfig();
  if (!config) {
    return handleCloudPost({
      path,
      deviceId,
      deviceLabel,
      location,
      isNewUser,
      isNewUserToday,
      isNewUserThisWeek,
    });
  }

  try {
    const last7Keys = getLast7DateKeys();
    const today = last7Keys[0];
    const dailyKey = getDailyKey(today);
    const pagesKey = getPagesHashKey(today);
    const dailyDevicesKey = getDailyDevicesSetKey(today);
    const deviceMetaKey = getDailyDeviceMetaHashKey(today);

    const commands: (string | number)[][] = [
      ["INCR", TOTAL_KEY],
      ["INCR", dailyKey],
      ["EXPIRE", dailyKey, SEVEN_DAYS_TTL],
      ["HINCRBY", pagesKey, path, 1],
      ["EXPIRE", pagesKey, SEVEN_DAYS_TTL],
    ];

    if (deviceId) {
      let existingVisits = 0;
      try {
        const existingRes = await runRedisPipeline(config, [
          ["HGET", deviceMetaKey, deviceId],
        ]);
        const rawExisting = existingRes[0]?.result;
        if (typeof rawExisting === "string") {
          const parsed = JSON.parse(rawExisting) as { visits?: number };
          existingVisits = Number(parsed.visits) || 0;
        }
      } catch {
        existingVisits = 0;
      }

      const metaValue = JSON.stringify({
        deviceLabel,
        location,
        visits: existingVisits + 1,
        lastPath: path,
        lastSeenAt: Date.now(),
      });

      commands.push(
        ["SADD", dailyDevicesKey, deviceId],
        ["EXPIRE", dailyDevicesKey, SEVEN_DAYS_TTL],
        ["SADD", ALL_DEVICES_KEY, deviceId],
        ["HSET", deviceMetaKey, deviceId, metaValue],
        ["EXPIRE", deviceMetaKey, SEVEN_DAYS_TTL]
      );
    }

    await runRedisPipeline(config, commands);

    // Aggregate last 7 days from Redis
    const readCmds: (string | number)[][] = [];
    for (const d of last7Keys) {
      readCmds.push(["GET", getDailyKey(d)]);
      readCmds.push(["SCARD", getDailyDevicesSetKey(d)]);
      readCmds.push(["HGETALL", getPagesHashKey(d)]);
      readCmds.push(["HGETALL", getDailyDeviceMetaHashKey(d)]);
    }
    readCmds.push(["SUNION", ...last7Keys.map((d) => getDailyDevicesSetKey(d))]);

    const results = await runRedisPipeline(config, readCmds);
    const weeklyBreakdown: WeeklyDayStat[] = [];
    const pageCounts: Record<string, number> = {};
    const mergedDevices = new Map<string, DeviceMeta>();

    for (let i = 0; i < last7Keys.length; i++) {
      const offset = i * 4;
      const d = last7Keys[i];
      const v = Number(results[offset]?.result ?? 0) || 0;
      const u = Number(results[offset + 1]?.result ?? 0) || 0;
      weeklyBreakdown.push({
        date: d,
        label: formatDayShortLabel(d, today),
        visits: v,
        users: u,
      });

      const dayPages = toNumberMap(parseHashReply(results[offset + 2]?.result));
      for (const [p, cnt] of Object.entries(dayPages)) {
        pageCounts[p] = (pageCounts[p] ?? 0) + cnt;
      }

      const dayDevices = parseDeviceMetaMap(parseHashReply(results[offset + 3]?.result));
      for (const dev of dayDevices) {
        const existing = mergedDevices.get(dev.deviceId);
        if (!existing) {
          mergedDevices.set(dev.deviceId, dev);
        } else {
          mergedDevices.set(dev.deviceId, {
            ...dev,
            visits: existing.visits + dev.visits,
            lastSeenAt: Math.max(existing.lastSeenAt, dev.lastSeenAt),
            lastPath:
              dev.lastSeenAt >= existing.lastSeenAt ? dev.lastPath : existing.lastPath,
            location:
              dev.lastSeenAt >= existing.lastSeenAt ? dev.location : existing.location,
          });
        }
      }
    }

    const unionResult = results[last7Keys.length * 4]?.result;
    const weeklyUsers = Array.isArray(unionResult) ? unionResult.length : 0;
    const weeklyVisitors = weeklyBreakdown.reduce((s, d) => s + d.visits, 0);
    const deviceList = Array.from(mergedDevices.values())
      .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
      .slice(0, 50);

    return NextResponse.json({
      configured: true,
      totalVisitors: weeklyVisitors,
      dailyVisitors: weeklyBreakdown[0]?.visits ?? 0,
      uniqueDevicesToday: weeklyBreakdown[0]?.users ?? 0,
      totalUniqueDevices: weeklyUsers,
      weeklyVisitors,
      weeklyUsers,
      weeklyBreakdown,
      currentLocation: location,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}
