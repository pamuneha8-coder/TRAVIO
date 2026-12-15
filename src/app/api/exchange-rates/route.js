import { NextResponse } from "next/server";
import { DEFAULT_FALLBACK_RATES } from "@/lib/currency";

const cacheStore = globalThis.__travioRateCache || { data: null, expiresAt: 0 };
globalThis.__travioRateCache = cacheStore;

export async function GET() {
  if (cacheStore.data && Date.now() < cacheStore.expiresAt) {
    return NextResponse.json(cacheStore.data, { status: 200 });
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      headers: { "User-Agent": "TRAVIO-GlobalDiscovery/1.0" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (json?.rates) {
      const payload = {
        base: "USD",
        rates: json.rates,
        updatedAt: json.time_last_update_utc || new Date().toISOString(),
        fetchedAt: new Date().toISOString(),
        provider: "open.er-api.com",
        isEstimated: true,
        isFallback: false,
      };
      cacheStore.data = payload;
      cacheStore.expiresAt = Date.now() + 6 * 60 * 60 * 1000;
      return NextResponse.json(payload, { status: 200 });
    }
  } catch {
    // Fall through to cached fallback
  }

  return NextResponse.json(
    {
      base: "USD",
      rates: DEFAULT_FALLBACK_RATES,
      updatedAt: "Offline Fallback Reference",
      fetchedAt: new Date().toISOString(),
      provider: "TRAVIO Fallback Reference",
      isEstimated: true,
      isFallback: true,
    },
    { status: 200 }
  );
}
