import { OFFICES, buildWeatherPayload, cacheTtlSeconds, fetchFixedOffice, validateJmaPayload } from "../../weather-engine.mjs";

export const dynamic = "force-dynamic";

type CachedJma = { fetchedAt: string; payload: unknown };

const memoryCache = new Map<string, CachedJma>();

function safeCache(): Cache | null {
  try {
    return (globalThis.caches as unknown as { default?: Cache })?.default ?? null;
  } catch {
    return null;
  }
}

function cacheRequest(officeCode: string) {
  return new Request(`https://family-companion.internal/jma/${officeCode}`, { method: "GET" });
}

async function readLastSuccess(officeCode: string): Promise<CachedJma | null> {
  const memory = memoryCache.get(officeCode);
  if (memory) return memory;
  const cache = safeCache();
  if (!cache) return null;
  try {
    const response = await cache.match(cacheRequest(officeCode));
    if (!response) return null;
    const value = await response.json() as CachedJma;
    return value && typeof value.fetchedAt === "string" && validateJmaPayload(value.payload) ? value : null;
  } catch {
    return null;
  }
}

async function saveLastSuccess(officeCode: string, value: CachedJma) {
  memoryCache.set(officeCode, value);
  const cache = safeCache();
  if (!cache) return;
  try {
    await cache.put(cacheRequest(officeCode), new Response(JSON.stringify(value), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=2592000" },
    }));
  } catch {
    // Memory cache remains available in this isolate.
  }
}

export async function GET() {
  const results = await Promise.all(Object.keys(OFFICES).map((officeCode) => fetchFixedOffice(officeCode, {
    readFallback: readLastSuccess,
    saveSuccess: saveLastSuccess,
    timeoutMs: 8000,
  })));
  const officePayloads = Object.fromEntries(results.filter((item) => item.payload).map((item) => [item.officeCode, item.payload]));
  const staleOffices = results.filter((item) => item.stale).map((item) => item.officeCode);
  const failedOffices = results.filter((item) => item.failed).map((item) => item.officeCode);
  const fetchedAt = new Date().toISOString();
  const payload = buildWeatherPayload(officePayloads, { fetchedAt, staleOffices, failedOffices });
  const ttl = cacheTtlSeconds(new Date());

  return Response.json(payload, {
    status: 200,
    headers: {
      "cache-control": `public, max-age=0, s-maxage=${ttl}, stale-while-revalidate=86400`,
      "content-type": "application/json; charset=utf-8",
      "x-weather-cache-ttl": String(ttl),
      "x-content-type-options": "nosniff",
    },
  });
}
