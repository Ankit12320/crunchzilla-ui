import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALL_USERS_KEY_V2 = "crunchzilla:visitors:v2:all_users";
const CLOUD_COUNTER_BASE = "https://abacus.jasoncameron.dev";
const CLOUD_NAMESPACE = "crunchzilla-in";
const SEVEN_DAYS_TTL = 60 * 60 * 24 * 7;

const COOKIE_VID = "cz_vid_v2";
const COOKIE_VDAY = "cz_vday_v2";
const COOKIE_VWEEK = "cz_vweek_v2";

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

function getDailyUsersSetKeyV2(date: string): string {
  return `crunchzilla:visitors:v2:daily_users:${date}`;
}

function getPagesHashKey(date: string): string {
  return `crunchzilla:visitors:pages:${date}`;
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
  return rawId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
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

function isBotOrPrefetch(request: NextRequest): boolean {
  const purpose = (
    request.headers.get("purpose") ||
    request.headers.get("sec-purpose") ||
    request.headers.get("x-purpose") ||
    ""
  ).toLowerCase();
  if (purpose.includes("prefetch") || purpose.includes("preview")) {
    return true;
  }
  if (request.headers.get("x-middleware-prefetch")) {
    return true;
  }

  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  if (!ua) return true;
  return /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pingdom|uptime|preview|whatsapp|facebookexternalhit|twitterbot|linkedinbot|curl|wget|python-urllib|axios|node-fetch/.test(
    ua
  );
}

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const firstIp = forwarded.split(",")[0]?.trim();
  return (
    firstIp ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    ""
  );
}

function buildFallbackNetworkKey(request: NextRequest): string {
  const ip = extractClientIp(request);
  const ua = request.headers.get("user-agent") || "";
  if (!ip && !ua) return "";
  return `net-${createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 16)}`;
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
  totalUniqueUsers: number;
  allVisitorKeys: Set<string>;
  pastDaysCache: Record<string, { dailyUsers: number; weeklyNewUsers: number }>;
  daily: Record<
    string,
    {
      seenKeys: Set<string>;
      weeklyNewCount: number;
      pages: Record<string, number>;
      devices: Record<string, DeviceMeta>;
    }
  >;
}

const globalForVisitors = globalThis as unknown as {
  __crunchzillaVisitorMemV2?: FallbackMemoryStore;
};

function getMemoryStore(today: string) {
  if (!globalForVisitors.__crunchzillaVisitorMemV2) {
    globalForVisitors.__crunchzillaVisitorMemV2 = {
      totalUniqueUsers: 0,
      allVisitorKeys: new Set<string>(),
      pastDaysCache: {},
      daily: {},
    };
  }
  const store = globalForVisitors.__crunchzillaVisitorMemV2;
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
      seenKeys: new Set<string>(),
      weeklyNewCount: 0,
      pages: {},
      devices: {},
    };
  }
  return { store, day: store.daily[today] };
}

function aggregateWeeklyMemory(store: FallbackMemoryStore): {
  pageCounts: Record<string, number>;
  deviceList: DeviceMeta[];
} {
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

async function fetchPast6DaysUniqueStats(
  store: FallbackMemoryStore,
  pastKeys: string[]
): Promise<Record<string, { dailyUsers: number; weeklyNewUsers: number }>> {
  const missingKeys = pastKeys.filter((d) => !store.pastDaysCache[d]);
  if (missingKeys.length > 0) {
    const fetched = await Promise.all(
      missingKeys.map(async (d) => {
        const [dailyUsers, weeklyNewUsers] = await Promise.all([
          callCloudCounter("get", `v2-daily-users-${d}`),
          callCloudCounter("get", `v2-weekly-users-${d}`),
        ]);
        return {
          date: d,
          dailyUsers,
          weeklyNewUsers,
        };
      })
    );
    for (const item of fetched) {
      // Cache only when both reads succeeded so transient failures never lock in 0
      if (item.dailyUsers !== null && item.weeklyNewUsers !== null) {
        store.pastDaysCache[item.date] = {
          dailyUsers: item.dailyUsers,
          weeklyNewUsers: item.weeklyNewUsers,
        };
      }
    }
  }

  const out: Record<string, { dailyUsers: number; weeklyNewUsers: number }> = {};
  for (const d of pastKeys) {
    out[d] = store.pastDaysCache[d] ?? {
      dailyUsers: store.daily[d]?.seenKeys.size ?? 0,
      weeklyNewUsers: store.daily[d]?.weeklyNewCount ?? 0,
    };
  }
  return out;
}

async function readCloudStats(currentLocation: string) {
  const last7Keys = getLast7DateKeys();
  const today = last7Keys[0];
  const past6Keys = last7Keys.slice(1);
  const { store, day } = getMemoryStore(today);

  const [cloudTotalUsers, cloudDailyUsers, cloudTodayWeeklyUsers, pastStats] =
    await Promise.all([
      callCloudCounter("get", "v2-unique-users-total"),
      callCloudCounter("get", `v2-daily-users-${today}`),
      callCloudCounter("get", `v2-weekly-users-${today}`),
      fetchPast6DaysUniqueStats(store, past6Keys),
    ]);

  const todayUsers = Math.max(
    cloudDailyUsers ?? 0,
    day.seenKeys.size > 0 ? 1 : 0
  );
  const pastWeeklyUsersSum = past6Keys.reduce(
    (sum, d) => sum + pastStats[d].weeklyNewUsers,
    0
  );
  const todayWeeklyUsers = Math.max(
    cloudTodayWeeklyUsers ?? 0,
    day.weeklyNewCount
  );
  const weeklyUsers = Math.max(pastWeeklyUsersSum + todayWeeklyUsers, todayUsers);
  const totalUniqueUsers = Math.max(
    cloudTotalUsers ?? 0,
    store.totalUniqueUsers,
    weeklyUsers,
    todayUsers
  );

  const weeklyBreakdown: WeeklyDayStat[] = last7Keys.map((d) => {
    const users = d === today ? todayUsers : pastStats[d].dailyUsers;
    return {
      date: d,
      label: formatDayShortLabel(d, today),
      visits: users,
      users,
    };
  });

  const { pageCounts, deviceList } = aggregateWeeklyMemory(store);

  return {
    configured: true,
    totalVisitors: totalUniqueUsers,
    dailyVisitors: todayUsers,
    uniqueDevicesToday: todayUsers,
    totalUniqueDevices: totalUniqueUsers,
    weeklyVisitors: weeklyUsers,
    weeklyUsers,
    weeklyBreakdown,
    currentLocation,
    locationCounts: buildLocationCounts(deviceList),
    pageCounts,
    deviceList,
  };
}

function attachVisitorCookies(
  response: NextResponse,
  visitorId: string,
  today: string,
  isSecure: boolean
) {
  const common = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isSecure,
  };

  response.cookies.set(COOKIE_VID, visitorId, {
    ...common,
    maxAge: 60 * 60 * 24 * 365,
  });
  response.cookies.set(COOKIE_VDAY, today, {
    ...common,
    maxAge: 60 * 60 * 24 * 2,
  });
  response.cookies.set(COOKIE_VWEEK, today, {
    ...common,
    maxAge: SEVEN_DAYS_TTL,
  });
  return response;
}

/** GET /api/visitors — read-only unique visitor counts (never increments). */
export async function GET(request: NextRequest) {
  const currentLocation = extractVisitorLocation(request);
  const config = getRedisConfig();
  if (!config) {
    return NextResponse.json(await readCloudStats(currentLocation));
  }

  try {
    const last7Keys = getLast7DateKeys();
    const today = last7Keys[0];
    const pipelineCmds: (string | number)[][] = [["SCARD", ALL_USERS_KEY_V2]];
    for (const d of last7Keys) {
      pipelineCmds.push(["SCARD", getDailyUsersSetKeyV2(d)]);
      pipelineCmds.push(["HGETALL", getPagesHashKey(d)]);
      pipelineCmds.push(["HGETALL", getDailyDeviceMetaHashKey(d)]);
    }
    pipelineCmds.push(["SUNION", ...last7Keys.map((d) => getDailyUsersSetKeyV2(d))]);

    const results = await runRedisPipeline(config, pipelineCmds);
    const totalUniqueUsers = Number(results[0]?.result ?? 0) || 0;
    const weeklyBreakdown: WeeklyDayStat[] = [];
    const pageCounts: Record<string, number> = {};
    const mergedDevices = new Map<string, DeviceMeta>();

    for (let i = 0; i < last7Keys.length; i++) {
      const offset = 1 + i * 3;
      const d = last7Keys[i];
      const u = Number(results[offset]?.result ?? 0) || 0;
      weeklyBreakdown.push({
        date: d,
        label: formatDayShortLabel(d, today),
        visits: u,
        users: u,
      });

      const dayPages = toNumberMap(parseHashReply(results[offset + 1]?.result));
      for (const [p, cnt] of Object.entries(dayPages)) {
        pageCounts[p] = (pageCounts[p] ?? 0) + cnt;
      }

      const dayDevices = parseDeviceMetaMap(parseHashReply(results[offset + 2]?.result));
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

    const unionResult = results[1 + last7Keys.length * 3]?.result;
    const weeklyUsers = Array.isArray(unionResult) ? unionResult.length : 0;
    const deviceList = Array.from(mergedDevices.values())
      .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
      .slice(0, 50);

    return NextResponse.json({
      configured: true,
      totalVisitors: Math.max(totalUniqueUsers, weeklyUsers),
      dailyVisitors: weeklyBreakdown[0]?.users ?? 0,
      uniqueDevicesToday: weeklyBreakdown[0]?.users ?? 0,
      totalUniqueDevices: Math.max(totalUniqueUsers, weeklyUsers),
      weeklyVisitors: weeklyUsers,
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

/** POST /api/visitors — records a unique user visit at most once per day/week/all-time. */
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
    isNewUserThisWeek = body?.isNewUserThisWeek === true;
  } catch {
    path = "/";
  }

  const location = extractVisitorLocation(request, clientLocation);

  // Never count crawlers, link previews, or prefetches as human visitors
  if (isBotOrPrefetch(request)) {
    const config = getRedisConfig();
    if (!config) {
      return NextResponse.json(await readCloudStats(location));
    }
    return GET(request);
  }

  const last7Keys = getLast7DateKeys();
  const today = last7Keys[0];
  const past6Keys = last7Keys.slice(1);
  const valid7DaysSet = new Set(last7Keys);

  const cookieVid = sanitizeDeviceId(request.cookies.get(COOKIE_VID)?.value);
  const cookieDay = request.cookies.get(COOKIE_VDAY)?.value || "";
  const cookieWeek = request.cookies.get(COOKIE_VWEEK)?.value || "";

  const networkKey = buildFallbackNetworkKey(request);
  const visitorId = cookieVid || deviceId || networkKey || `v-${randomUUID().slice(0, 12)}`;
  const isSecure = request.nextUrl.protocol === "https:";

  const config = getRedisConfig();
  if (!config) {
    const { store, day } = getMemoryStore(today);

    const seenInServerAllTime =
      store.allVisitorKeys.has(visitorId) ||
      (Boolean(deviceId) && store.allVisitorKeys.has(deviceId));
    const seenInServerToday =
      day.seenKeys.has(visitorId) ||
      (Boolean(deviceId) && day.seenKeys.has(deviceId));
    let seenInServerThisWeek = seenInServerToday;
    if (!seenInServerThisWeek) {
      for (const dKey of past6Keys) {
        const pastDay = store.daily[dKey];
        if (
          pastDay &&
          (pastDay.seenKeys.has(visitorId) ||
            (Boolean(deviceId) && pastDay.seenKeys.has(deviceId)))
        ) {
          seenInServerThisWeek = true;
          break;
        }
      }
    }

    const shouldCountAllTime = !cookieVid && isNewUser && !seenInServerAllTime;
    const shouldCountDaily =
      cookieDay !== today && isNewUserToday && !seenInServerToday;
    const shouldCountWeekly =
      (!cookieWeek || !valid7DaysSet.has(cookieWeek)) &&
      isNewUserThisWeek &&
      !seenInServerThisWeek;

    store.allVisitorKeys.add(visitorId);
    day.seenKeys.add(visitorId);
    if (deviceId) {
      store.allVisitorKeys.add(deviceId);
      day.seenKeys.add(deviceId);
    }
    if (shouldCountAllTime) {
      store.totalUniqueUsers = Math.max(
        store.totalUniqueUsers + 1,
        store.allVisitorKeys.size
      );
    }
    if (shouldCountWeekly) {
      day.weeklyNewCount += 1;
    }

    day.pages[path] = (day.pages[path] ?? 0) + 1;
    const prevDevice = day.devices[visitorId];
    day.devices[visitorId] = {
      deviceId: visitorId,
      deviceLabel,
      location,
      visits: (prevDevice?.visits ?? 0) + 1,
      lastPath: path,
      lastSeenAt: Date.now(),
    };

    const [
      cloudTotalUsers,
      cloudDailyUsers,
      cloudTodayWeeklyUsers,
      pastStats,
    ] = await Promise.all([
      callCloudCounter(
        shouldCountAllTime ? "hit" : "get",
        "v2-unique-users-total"
      ),
      callCloudCounter(
        shouldCountDaily ? "hit" : "get",
        `v2-daily-users-${today}`
      ),
      callCloudCounter(
        shouldCountWeekly ? "hit" : "get",
        `v2-weekly-users-${today}`
      ),
      fetchPast6DaysUniqueStats(store, past6Keys),
    ]);

    const todayUsers = Math.max(cloudDailyUsers ?? 0, day.seenKeys.size > 0 ? 1 : 0);
    const pastWeeklyUsersSum = past6Keys.reduce(
      (sum, d) => sum + pastStats[d].weeklyNewUsers,
      0
    );
    const todayWeeklyUsers = Math.max(
      cloudTodayWeeklyUsers ?? 0,
      day.weeklyNewCount
    );
    const weeklyUsers = Math.max(
      pastWeeklyUsersSum + todayWeeklyUsers,
      todayUsers,
      1
    );
    const totalUniqueUsers = Math.max(
      cloudTotalUsers ?? 0,
      store.totalUniqueUsers > 0 ? 1 : 0,
      weeklyUsers,
      todayUsers,
      1
    );

    const weeklyBreakdown: WeeklyDayStat[] = last7Keys.map((d) => {
      const users = d === today ? todayUsers : pastStats[d].dailyUsers;
      return {
        date: d,
        label: formatDayShortLabel(d, today),
        visits: users,
        users,
      };
    });

    const { pageCounts, deviceList } = aggregateWeeklyMemory(store);

    const res = NextResponse.json({
      configured: true,
      totalVisitors: totalUniqueUsers,
      dailyVisitors: todayUsers,
      uniqueDevicesToday: todayUsers,
      totalUniqueDevices: totalUniqueUsers,
      weeklyVisitors: weeklyUsers,
      weeklyUsers,
      weeklyBreakdown,
      currentLocation: location,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
    return attachVisitorCookies(res, visitorId, today, isSecure);
  }

  try {
    const pagesKey = getPagesHashKey(today);
    const dailyUsersKey = getDailyUsersSetKeyV2(today);
    const deviceMetaKey = getDailyDeviceMetaHashKey(today);

    let existingVisits = 0;
    try {
      const existingRes = await runRedisPipeline(config, [
        ["HGET", deviceMetaKey, visitorId],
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

    await runRedisPipeline(config, [
      ["SADD", ALL_USERS_KEY_V2, visitorId],
      ["SADD", dailyUsersKey, visitorId],
      ["EXPIRE", dailyUsersKey, SEVEN_DAYS_TTL],
      ["HINCRBY", pagesKey, path, 1],
      ["EXPIRE", pagesKey, SEVEN_DAYS_TTL],
      ["HSET", deviceMetaKey, visitorId, metaValue],
      ["EXPIRE", deviceMetaKey, SEVEN_DAYS_TTL],
    ]);

    const readCmds: (string | number)[][] = [["SCARD", ALL_USERS_KEY_V2]];
    for (const d of last7Keys) {
      readCmds.push(["SCARD", getDailyUsersSetKeyV2(d)]);
      readCmds.push(["HGETALL", getPagesHashKey(d)]);
      readCmds.push(["HGETALL", getDailyDeviceMetaHashKey(d)]);
    }
    readCmds.push(["SUNION", ...last7Keys.map((d) => getDailyUsersSetKeyV2(d))]);

    const results = await runRedisPipeline(config, readCmds);
    const totalUniqueUsers = Number(results[0]?.result ?? 0) || 0;
    const weeklyBreakdown: WeeklyDayStat[] = [];
    const pageCounts: Record<string, number> = {};
    const mergedDevices = new Map<string, DeviceMeta>();

    for (let i = 0; i < last7Keys.length; i++) {
      const offset = 1 + i * 3;
      const d = last7Keys[i];
      const u = Number(results[offset]?.result ?? 0) || 0;
      weeklyBreakdown.push({
        date: d,
        label: formatDayShortLabel(d, today),
        visits: u,
        users: u,
      });

      const dayPages = toNumberMap(parseHashReply(results[offset + 1]?.result));
      for (const [p, cnt] of Object.entries(dayPages)) {
        pageCounts[p] = (pageCounts[p] ?? 0) + cnt;
      }

      const dayDevices = parseDeviceMetaMap(parseHashReply(results[offset + 2]?.result));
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

    const unionResult = results[1 + last7Keys.length * 3]?.result;
    const weeklyUsers = Array.isArray(unionResult) ? unionResult.length : 0;
    const deviceList = Array.from(mergedDevices.values())
      .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
      .slice(0, 50);

    const res = NextResponse.json({
      configured: true,
      totalVisitors: Math.max(totalUniqueUsers, weeklyUsers),
      dailyVisitors: weeklyBreakdown[0]?.users ?? 0,
      uniqueDevicesToday: weeklyBreakdown[0]?.users ?? 0,
      totalUniqueDevices: Math.max(totalUniqueUsers, weeklyUsers),
      weeklyVisitors: weeklyUsers,
      weeklyUsers,
      weeklyBreakdown,
      currentLocation: location,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
    return attachVisitorCookies(res, visitorId, today, isSecure);
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}
