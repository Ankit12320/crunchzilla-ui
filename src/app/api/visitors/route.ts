import { NextRequest, NextResponse } from "next/server";

const TOTAL_KEY = "crunchzilla:visitors:total";

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyKey(date: string): string {
  return `crunchzilla:visitors:daily:${date}`;
}

function getPagesHashKey(date: string): string {
  return `crunchzilla:visitors:pages:${date}`;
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

function parseHashReply(raw: unknown): Record<string, number> {
  const map: Record<string, number> = {};
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length - 1; i += 2) {
      const key = String(raw[i]);
      const val = Number(raw[i + 1] ?? 0);
      if (Number.isFinite(val)) map[key] = val;
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, val] of Object.entries(raw)) {
      const num = Number(val ?? 0);
      if (Number.isFinite(num)) map[key] = num;
    }
  }
  return map;
}

/** GET /api/visitors — returns global total and daily page visit counts when Redis/KV is configured. */
export async function GET() {
  const config = getRedisConfig();
  if (!config) {
    return NextResponse.json({
      configured: false,
      totalVisitors: null,
      dailyVisitors: null,
      pageCounts: {},
    });
  }

  try {
    const today = getTodayDateKey();
    const results = await runRedisPipeline(config, [
      ["GET", TOTAL_KEY],
      ["GET", getDailyKey(today)],
      ["HGETALL", getPagesHashKey(today)],
    ]);
    const totalVisitors = Number(results[0]?.result ?? 0);
    const dailyVisitors = Number(results[1]?.result ?? 0);
    const pageCounts = parseHashReply(results[2]?.result);

    return NextResponse.json({
      configured: true,
      totalVisitors: Number.isFinite(totalVisitors) ? totalVisitors : 0,
      dailyVisitors: Number.isFinite(dailyVisitors) ? dailyVisitors : 0,
      pageCounts,
    });
  } catch {
    return NextResponse.json({
      configured: false,
      totalVisitors: null,
      dailyVisitors: null,
      pageCounts: {},
    });
  }
}

/** POST /api/visitors — increments global total, daily count, and per-page daily count when Redis/KV is configured. */
export async function POST(request: NextRequest) {
  const config = getRedisConfig();
  if (!config) {
    return NextResponse.json({
      configured: false,
      totalVisitors: null,
      dailyVisitors: null,
      pageCounts: {},
    });
  }

  let path = "/";
  try {
    const body = (await request.json()) as { path?: unknown };
    path = sanitizePath(body?.path);
  } catch {
    path = "/";
  }

  try {
    const today = getTodayDateKey();
    const dailyKey = getDailyKey(today);
    const pagesKey = getPagesHashKey(today);
    const results = await runRedisPipeline(config, [
      ["INCR", TOTAL_KEY],
      ["INCR", dailyKey],
      ["EXPIRE", dailyKey, 60 * 60 * 48],
      ["HINCRBY", pagesKey, path, 1],
      ["EXPIRE", pagesKey, 60 * 60 * 48],
      ["HGETALL", pagesKey],
    ]);

    const totalVisitors = Number(results[0]?.result ?? 0);
    const dailyVisitors = Number(results[1]?.result ?? 0);
    const pageCounts = parseHashReply(results[5]?.result);

    return NextResponse.json({
      configured: true,
      totalVisitors: Number.isFinite(totalVisitors) ? totalVisitors : 0,
      dailyVisitors: Number.isFinite(dailyVisitors) ? dailyVisitors : 0,
      pageCounts,
    });
  } catch {
    return NextResponse.json({
      configured: false,
      totalVisitors: null,
      dailyVisitors: null,
      pageCounts: {},
    });
  }
}
