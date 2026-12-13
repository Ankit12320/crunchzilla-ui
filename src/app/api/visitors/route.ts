import { NextRequest, NextResponse } from "next/server";

const TOTAL_KEY = "crunchzilla:visitors:total";
const ALL_DEVICES_KEY = "crunchzilla:visitors:devices:all";

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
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

const UNCONFIGURED_PAYLOAD = {
  configured: false,
  totalVisitors: null,
  dailyVisitors: null,
  uniqueDevicesToday: null,
  totalUniqueDevices: null,
  pageCounts: {},
  deviceList: [],
};

/** GET /api/visitors — returns global total, daily, and unique device stats when Redis/KV is configured. */
export async function GET() {
  const config = getRedisConfig();
  if (!config) {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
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
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}

/** POST /api/visitors — increments global total, daily page count, and unique device stats when Redis/KV is configured. */
export async function POST(request: NextRequest) {
  const config = getRedisConfig();
  if (!config) {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }

  let path = "/";
  let deviceId = "";
  let deviceLabel = "Web Browser";
  try {
    const body = (await request.json()) as {
      path?: unknown;
      deviceId?: unknown;
      deviceLabel?: unknown;
    };
    path = sanitizePath(body?.path);
    deviceId = sanitizeDeviceId(body?.deviceId);
    deviceLabel = sanitizeDeviceLabel(body?.deviceLabel);
  } catch {
    path = "/";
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
      pageCounts,
      deviceList,
    });
  } catch {
    return NextResponse.json(UNCONFIGURED_PAYLOAD);
  }
}
