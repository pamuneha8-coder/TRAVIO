import { NextResponse } from "next/server";

const weatherCache = globalThis.__travioWeatherCache || new Map();
globalThis.__travioWeatherCache = weatherCache;

const WEATHER_CODE_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Moderate showers",
  82: "Violent showers",
  95: "Thunderstorm",
};

function getSeasonalRecommendation(lat) {
  const absLat = Math.abs(Number(lat) || 0);
  if (absLat < 15) {
    return "Tropical climate: Expect warm humidity year-round; dry season months offer clearest sightseeing and outdoor excursions.";
  }
  if (absLat < 30) {
    return "Subtropical / Desert-Monsoon belt: Cooler months (Oct–Mar in Northern Hemisphere) are generally most comfortable for walking tours.";
  }
  if (absLat < 55) {
    return "Temperate seasons: Spring (Apr–Jun) and Autumn (Sep–Oct) balance mild temperatures with lighter crowds.";
  }
  return "High-latitude climate: Summer brings long daylight hours; pack insulated waterproof layers year-round.";
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  let lat = Number(searchParams.get("lat"));
  let lon = Number(searchParams.get("lon"));
  let resolvedName = query;

  try {
    if ((Number.isNaN(lat) || Number.isNaN(lon)) && query) {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=1&language=en&format=json`,
        { signal: AbortSignal.timeout(5000) }
      );
      const geoData = await geoRes.json();
      const first = geoData?.results?.[0];
      if (!first) {
        return NextResponse.json(
          { error: `Could not locate "${query}" for weather lookup.` },
          { status: 404 }
        );
      }
      lat = first.latitude;
      lon = first.longitude;
      resolvedName = [first.name, first.admin1, first.country].filter(Boolean).join(", ");
    }

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return NextResponse.json(
        { error: "Provide a destination name or coordinates." },
        { status: 400 }
      );
    }

    const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return NextResponse.json(cached.value, { status: 200 });
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const current = data?.current || {};
    const daily = data?.daily || {};

    const forecast = (daily.time || []).map((date, idx) => ({
      date,
      condition: WEATHER_CODE_LABELS[daily.weather_code?.[idx]] || "Variable conditions",
      tempMaxC: daily.temperature_2m_max?.[idx],
      tempMinC: daily.temperature_2m_min?.[idx],
      rainProbPercent: daily.precipitation_probability_max?.[idx] ?? null,
    }));

    const payload = {
      location: resolvedName || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      coordinates: { lat, lon },
      isLiveWeather: true,
      provider: "Open-Meteo Live Forecast",
      observedAt: current.time || new Date().toISOString(),
      current: {
        temperatureC: current.temperature_2m,
        humidityPercent: current.relative_humidity_2m,
        rainMm: current.rain ?? current.precipitation ?? 0,
        windKmh: current.wind_speed_10m,
        condition: WEATHER_CODE_LABELS[current.weather_code] || "Clear / Variable",
      },
      forecast,
      seasonalRecommendation: getSeasonalRecommendation(lat),
    };

    weatherCache.set(cacheKey, { value: payload, expiresAt: Date.now() + 20 * 60 * 1000 });
    return NextResponse.json(payload, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        location: resolvedName || query,
        isLiveWeather: false,
        provider: "Seasonal Guidance Fallback",
        seasonalRecommendation: getSeasonalRecommendation(lat || 20),
        error: "Live weather feed temporarily unavailable; showing general seasonal guidance.",
      },
      { status: 200 }
    );
  }
}
