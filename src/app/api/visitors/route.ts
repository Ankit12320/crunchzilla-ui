import { NextRequest, NextResponse } from "next/server";

const TOTAL_KEY = "crunchzilla:visitors:total";
const ALL_DEVICES_KEY = "crunchzilla:visitors:devices:all";
const CLOUD_COUNTER_BASE = "https://abacus.jasoncameron.dev";
const CLOUD_NAMESPACE = "crunchzilla-in";

function getTodayDateKey(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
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

const UNCONFIGURED_PAYLOAD = {
  configured: false,
  totalVisitors: null,
  dailyVisitors: null,
  uniqueDevicesToday: null,
  totalUniqueDevices: null,
  currentLocation: null,
  locationCounts: {},
  pageCounts: {},
  deviceList: [],
};

interface FallbackMemoryStore {
  totalVisitors: number;
  totalUniqueDevices: number;
  allDeviceIds: Set<string>;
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
      daily: {},
    };
  }
  const store = globalForVisitors.__crunchzillaVisitorMem;
  if (!store.daily[today]) {
    // Keep only current date in memory to prevent unbounded growth
    store.daily = {
      [today]: {
        dailyVisitors: 0,
        deviceIds: new Set<string>(),
        pages: {},
        devices: {},
      },
    };
  }
  return { store, day: store.daily[today] };
}

async function callCloudCounter(
  action: "get" | "hit",
  key: string
): Promise<number | null> {
  try {
    const res = await fetch(`${CLOUD_COUNTER_BASE}/${action}/${CLOUD_NAMESPACE}/${key}`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return res.status === 404 ? 0 : null;
    const data = (await res.json()) as { value?: unknown };
    const val = Number(data?.value);
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

async function handleCloudGet(currentLocation: string) {
  const today = getTodayDateKey();
  const { store, day } = getMemoryStore(today);

  const [cloudTotalVisits, cloudDailyVisits, cloudTotalUsers, cloudDailyUsers] =
    await Promise.all([
      callCloudCounter("get", "total-visits"),
      callCloudCounter("get", `daily-visits-${today}`),
      callCloudCounter("get", "total-users"),
      callCloudCounter("get", `daily-users-${today}`),
    ]);

  const totalVisitors = Math.max(cloudTotalVisits ?? 0, store.totalVisitors);
  const dailyVisitors = Math.max(cloudDailyVisits ?? 0, day.dailyVisitors);
  const uniqueDevicesToday = Math.max(
    cloudDailyUsers ?? 0,
    day.deviceIds.size
  );
  const totalUniqueDevices = Math.max(
    cloudTotalUsers ?? 0,
    store.totalUniqueDevices,
    uniqueDevicesToday
  );

  const deviceList = Object.values(day.devices)
    .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
    .slice(0, 50);

  return NextResponse.json({
    configured: true,
    totalVisitors: Math.max(totalVisitors, totalUniqueDevices),
    dailyVisitors: Math.max(dailyVisitors, uniqueDevicesToday),
    uniqueDevicesToday,
    totalUniqueDevices,
    currentLocation,
    locationCounts: buildLocationCounts(deviceList),
    pageCounts: day.pages,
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
}) {
  const today = getTodayDateKey();
  const { store, day } = getMemoryStore(today);

  store.totalVisitors += 1;
  day.dailyVisitors += 1;
  day.pages[options.path] = (day.pages[options.path] ?? 0) + 1;

  let shouldCountNewGlobalUser = options.isNewUser;
  let shouldCountNewDailyUser = options.isNewUserToday;

  if (options.deviceId) {
    if (!store.allDeviceIds.has(options.deviceId)) {
      store.allDeviceIds.add(options.deviceId);
    } else if (options.isNewUser) {
      shouldCountNewGlobalUser = false;
    }

    if (!day.deviceIds.has(options.deviceId)) {
      day.deviceIds.add(options.deviceId);
    } else if (options.isNewUserToday) {
      shouldCountNewDailyUser = false;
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

  if (shouldCountNewGlobalUser) {
    store.totalUniqueDevices = Math.max(
      store.totalUniqueDevices + 1,
      store.allDeviceIds.size
    );
  }

  const [cloudTotalVisits, cloudDailyVisits, cloudTotalUsers, cloudDailyUsers] =
    await Promise.all([
      callCloudCounter("hit", "total-visits"),
      callCloudCounter("hit", `daily-visits-${today}`),
      callCloudCounter(shouldCountNewGlobalUser ? "hit" : "get", "total-users"),
      callCloudCounter(
        shouldCountNewDailyUser ? "hit" : "get",
        `daily-users-${today}`
      ),
    ]);

  const uniqueDevicesToday = Math.max(
    cloudDailyUsers ?? 0,
    day.deviceIds.size,
    1
  );
  const totalUniqueDevices = Math.max(
    cloudTotalUsers ?? 0,
    store.totalUniqueDevices,
    uniqueDevicesToday,
    1
  );
  const totalVisitors = Math.max(
    cloudTotalVisits ?? 0,
    store.totalVisitors,
    totalUniqueDevices
  );
  const dailyVisitors = Math.max(
    cloudDailyVisits ?? 0,
    day.dailyVisitors,
    uniqueDevicesToday
  );

  const deviceList = Object.values(day.devices)
    .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
    .slice(0, 50);

  return NextResponse.json({
    configured: true,
    totalVisitors,
    dailyVisitors,
    uniqueDevicesToday,
    totalUniqueDevices,
    currentLocation: options.location,
    locationCounts: buildLocationCounts(deviceList),
    pageCounts: day.pages,
    deviceList,
  });
}

/** GET /api/visitors — returns global total, daily, unique device, and location stats (Redis/KV or Cloud Counter). */
export async function GET(request: NextRequest) {
  const currentLocation = extractVisitorLocation(request);
  const config = getRedisConfig();
  if (!config) {
    return handleCloudGet(currentLocation);
  }

  try {
    const today = getTodayDateKey();
    const results = await runRedisPipeline(config, [
      ["GET", TOTAL_KEY],
      ["GET", getDailyKey(today)],
      ["HGETALL", getPagesHashKey(today)],
      ["SCARD", getDailyDevicesSetKey(today)],
      ["SCARD", ALL_DEVICES_KEY],
      ["HGETALL", getDailyDeviceMetaHashKey(today)],
    ]);
    const totalVisitors = Number(results[0]?.result ?? 0);
    const dailyVisitors = Number(results[1]?.result ?? 0);
    const pageCounts = toNumberMap(parseHashReply(results[2]?.result));
    const uniqueDevicesToday = Number(results[3]?.result ?? 0);
    const totalUniqueDevices = Number(results[4]?.result ?? 0);
    const deviceList = parseDeviceMetaMap(parseHashReply(results[5]?.result));

    return NextResponse.json({
      configured: true,
      totalVisitors: Number.isFinite(totalVisitors) ? totalVisitors : 0,
      dailyVisitors: Number.isFinite(dailyVisitors) ? dailyVisitors : 0,
      uniqueDevicesToday: Number.isFinite(uniqueDevicesToday) ? uniqueDevicesToday : 0,
      totalUniqueDevices: Number.isFinite(totalUniqueDevices) ? totalUniqueDevices : 0,
      currentLocation,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}

/** POST /api/visitors — increments global total, daily page count, unique device, and location stats (Redis/KV or Cloud Counter). */
export async function POST(request: NextRequest) {
  let path = "/";
  let deviceId = "";
  let deviceLabel = "Web Browser";
  let clientLocation = "";
  let isNewUser = false;
  let isNewUserToday = false;
  try {
    const body = (await request.json()) as {
      path?: unknown;
      deviceId?: unknown;
      deviceLabel?: unknown;
      location?: unknown;
      isNewUser?: unknown;
      isNewUserToday?: unknown;
    };
    path = sanitizePath(body?.path);
    deviceId = sanitizeDeviceId(body?.deviceId);
    deviceLabel = sanitizeDeviceLabel(body?.deviceLabel);
    clientLocation = sanitizeLocation(body?.location);
    isNewUser = body?.isNewUser === true;
    isNewUserToday = body?.isNewUserToday === true;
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
    });
  }

  try {
    const today = getTodayDateKey();
    const dailyKey = getDailyKey(today);
    const pagesKey = getPagesHashKey(today);
    const dailyDevicesKey = getDailyDevicesSetKey(today);
    const deviceMetaKey = getDailyDeviceMetaHashKey(today);

    const commands: (string | number)[][] = [
      ["INCR", TOTAL_KEY],
      ["INCR", dailyKey],
      ["EXPIRE", dailyKey, 60 * 60 * 48],
      ["HINCRBY", pagesKey, path, 1],
      ["EXPIRE", pagesKey, 60 * 60 * 48],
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
        ["EXPIRE", dailyDevicesKey, 60 * 60 * 48],
        ["SADD", ALL_DEVICES_KEY, deviceId],
        ["HSET", deviceMetaKey, deviceId, metaValue],
        ["EXPIRE", deviceMetaKey, 60 * 60 * 48]
      );
    }

    commands.push(
      ["HGETALL", pagesKey],
      ["SCARD", dailyDevicesKey],
      ["SCARD", ALL_DEVICES_KEY],
      ["HGETALL", deviceMetaKey]
    );

    const results = await runRedisPipeline(config, commands);
    const tailOffset = results.length - 4;
    const totalVisitors = Number(results[0]?.result ?? 0);
    const dailyVisitors = Number(results[1]?.result ?? 0);
    const pageCounts = toNumberMap(parseHashReply(results[tailOffset]?.result));
    const uniqueDevicesToday = Number(results[tailOffset + 1]?.result ?? 0);
    const totalUniqueDevices = Number(results[tailOffset + 2]?.result ?? 0);
    const deviceList = parseDeviceMetaMap(
      parseHashReply(results[tailOffset + 3]?.result)
    );

    return NextResponse.json({
      configured: true,
      totalVisitors: Number.isFinite(totalVisitors) ? totalVisitors : 0,
      dailyVisitors: Number.isFinite(dailyVisitors) ? dailyVisitors : 0,
      uniqueDevicesToday: Number.isFinite(uniqueDevicesToday) ? uniqueDevicesToday : 0,
      totalUniqueDevices: Number.isFinite(totalUniqueDevices) ? totalUniqueDevices : 0,
      currentLocation: location,
      locationCounts: buildLocationCounts(deviceList),
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}
