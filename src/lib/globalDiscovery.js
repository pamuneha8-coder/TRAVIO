import { FALLBACK_COUNTRIES } from "@/data/countriesFallback";

const USER_AGENT = "TRAVIO-GlobalDiscovery/1.0 (https://travio.example; contact@travio.example)";

// Persistent server-side in-memory cache across Next.js requests
const globalStore = globalThis.__travioGlobalCache || new Map();
globalThis.__travioGlobalCache = globalStore;

function getCached(key) {
  const entry = globalStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    globalStore.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value, ttlMs) {
  if (globalStore.size > 400) {
    const oldestKey = globalStore.keys().next().value;
    if (oldestKey) globalStore.delete(oldestKey);
  }
  globalStore.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function stripHtml(text = "") {
  return String(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

async function fetchJson(url, options = {}, timeoutMs = 8000) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json();
}

export async function getExchangeRates() {
  const cacheKey = "exchange_rates_usd";
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const fallbackRates = {
    USD: 1,
    INR: 84.5,
    EUR: 0.94,
    GBP: 0.79,
    JPY: 152,
    AED: 3.6725,
    AUD: 1.54,
    CAD: 1.41,
    SGD: 1.34,
    CHF: 0.88,
    THB: 34.2,
    IDR: 15800,
    MVR: 15.4,
  };

  try {
    const data = await fetchJson("https://open.er-api.com/v6/latest/USD", {}, 5000);
    if (data?.rates) {
      setCached(cacheKey, data.rates, 12 * 60 * 60 * 1000);
      return data.rates;
    }
  } catch {
    // Use fallback rates when exchange endpoint is unreachable
  }
  return fallbackRates;
}

export async function getCountriesList() {
  const cacheKey = "countries_worldwide_v2";
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const sources = [
    "https://cdn.jsdelivr.net/npm/world-countries@5.0.0/countries.json",
    "https://restcountries.com/v3.1/all?fields=name,cca2,region,subregion,capital,currencies,latlng",
  ];

  for (const url of sources) {
    try {
      const data = await fetchJson(url, {}, 7000);
      if (Array.isArray(data) && data.length > 50) {
        const normalized = data
          .map((c) => {
            const currEntries = Object.entries(c.currencies || {});
            const [currencyCode, currencyInfo] = currEntries[0] || ["USD", { symbol: "$" }];
            return {
              code: c.cca2,
              name: c.name?.common || "",
              officialName: c.name?.official || "",
              region: c.region || "",
              subregion: c.subregion || "",
              capital: Array.isArray(c.capital) ? c.capital[0] || "" : "",
              currencyCode: currencyCode || "USD",
              currencySymbol: currencyInfo?.symbol || `${currencyCode} `,
              lat: Array.isArray(c.latlng) ? c.latlng[0] : 0,
              lon: Array.isArray(c.latlng) ? c.latlng[1] : 0,
            };
          })
          .filter((c) => c.code && c.name)
          .sort((a, b) => a.name.localeCompare(b.name));

        setCached(cacheKey, normalized, 24 * 60 * 60 * 1000);
        return normalized;
      }
    } catch {
      // Try next worldwide countries provider
    }
  }

  return [...FALLBACK_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name));
}

async function resolveCountryWikidata(countryName, countryCode) {
  const cacheKey = `country_qid_${countryCode || countryName}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Fast exact lookup by ISO 3166-1 alpha-2 (P297) + country metadata
  if (countryCode) {
    try {
      const sparql = `SELECT ?country ?countryLabel ?capital ?capitalLabel WHERE {
        ?country wdt:P297 "${countryCode.toUpperCase()}".
        OPTIONAL { ?country wdt:P36 ?capital. }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      } LIMIT 1`;
      const res = await fetchJson(
        `https://query.wikidata.org/sparql?query=${encodeURIComponent(sparql)}`,
        {},
        7000
      );
      const row = res?.results?.bindings?.[0];
      if (row?.country?.value) {
        const qid = row.country.value.split("/").pop();
        const result = {
          qid,
          label: row.countryLabel?.value || countryName,
          capital: row.capitalLabel?.value || "",
        };
        setCached(cacheKey, result, 24 * 60 * 60 * 1000);
        return result;
      }
    } catch {
      // Fall through to wbsearchentities
    }
  }

  const searchRes = await fetchJson(
    `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(
      countryName
    )}&language=en&format=json&limit=3`,
    {},
    6000
  );
  const match = searchRes?.search?.[0];
  const result = {
    qid: match?.id || "",
    label: match?.label || countryName,
    capital: "",
  };
  setCached(cacheKey, result, 24 * 60 * 60 * 1000);
  return result;
}

const WIKIPEDIA_CATEGORY_BUCKETS = [
  { key: "famous", patterns: ["World_Heritage_Sites_in_{C}", "Tourist_attractions_in_{C}"] },
  { key: "historical", patterns: ["Historic_sites_in_{C}", "Castles_in_{C}", "Forts_in_{C}", "Archaeological_sites_in_{C}", "Monuments_and_memorials_in_{C}"] },
  { key: "beaches", patterns: ["Beaches_of_{C}", "Islands_of_{C}"] },
  { key: "mountains", patterns: ["Mountains_of_{C}", "Hill_stations_in_{C}"] },
  { key: "waterfalls", patterns: ["Waterfalls_of_{C}", "Lakes_of_{C}"] },
  { key: "wildlife", patterns: ["National_parks_of_{C}", "Nature_reserves_in_{C}", "Botanical_gardens_in_{C}"] },
  { key: "museums", patterns: ["Museums_in_{C}", "Art_museums_and_galleries_in_{C}"] },
  { key: "religious", patterns: ["Religious_buildings_and_structures_in_{C}", "Hindu_temples_in_{C}", "Buddhism_in_{C}", "Mosques_in_{C}", "Cathedrals_in_{C}"] },
  { key: "adventure", patterns: ["Caves_of_{C}", "Canyons_and_gorges_of_{C}", "Hiking_trails_in_{C}"] },
  { key: "shopping", patterns: ["Markets_in_{C}", "Shopping_districts_and_streets_in_{C}", "Bazaars_in_{C}"] },
  { key: "local", patterns: ["Parks_in_{C}", "Squares_in_{C}"] },
];

const COUNTRY_WIKI_NAME_OVERRIDES = {
  US: ["the_United_States", "United_States"],
  GB: ["the_United_Kingdom", "England", "Scotland", "Wales"],
  AE: ["the_United_Arab_Emirates", "Dubai", "Abu_Dhabi"],
  MV: ["the_Maldives", "Maldives"],
};

function getCountrySlugVariants(countryName, countryCode) {
  if (COUNTRY_WIKI_NAME_OVERRIDES[countryCode]) {
    return COUNTRY_WIKI_NAME_OVERRIDES[countryCode];
  }
  const clean = countryName.replace(/ /g, "_");
  if (/^(United|Netherlands|Philippines|Bahamas|Maldives|Seychelles)/i.test(countryName)) {
    return [`the_${clean}`, clean];
  }
  return [clean];
}

// Map Wikidata P31 instance QIDs and keywords to TRAVIO's 12 categories
const P31_CATEGORY_MAP = {
  Q570116: "famous",
  Q4989906: "historical",
  Q23413: "historical",
  Q839954: "historical",
  Q57821: "historical", // fortification
  Q16560: "historical", // palace
  Q40080: "beaches",
  Q23442: "beaches",
  Q8502: "mountains",
  Q46831: "mountains",
  Q54050: "mountains",
  Q8074: "mountains",
  Q34038: "waterfalls",
  Q23397: "waterfalls",
  Q46169: "wildlife",
  Q473972: "wildlife",
  Q167346: "wildlife",
  Q43501: "wildlife", // zoo
  Q33506: "museums",
  Q207694: "museums",
  Q44539: "religious",
  Q16970: "religious",
  Q32815: "religious",
  Q2977: "religious", // cathedral
  Q34627: "religious", // synagogue
  Q190107: "adventure",
  Q35509: "adventure",
  Q130003: "adventure",
  Q330284: "shopping",
  Q11315: "shopping",
  Q22698: "local", // park
  Q174782: "local", // town square
  Q12280: "local", // bridge
};

function inferCategoryFromText(title = "", desc = "", bucketHint = "") {
  const text = `${title} ${desc}`.toLowerCase();
  if (/(beach|island|atoll|cove|lagoon|coast)/.test(text)) return "beaches";
  if (/(waterfall|falls|lake|reservoir|lagoon)/.test(text)) return "waterfalls";
  if (/(mountain|peak|hill|ridge|alps|volcano|pass|glacier)/.test(text)) return "mountains";
  if (/(national park|wildlife|sanctuary|reserve|botanical|forest|zoo)/.test(text)) return "wildlife";
  if (/(museum|gallery|art center)/.test(text)) return "museums";
  if (/(temple|shrine|mosque|church|cathedral|abbey|monastery|basilica|pagoda)/.test(text)) return "religious";
  if (/(fort|palace|castle|monument|memorial|ruins|heritage|citadel|tomb|mausoleum|colosseum)/.test(text)) return "historical";
  if (/(market|bazaar|souk|mall|shopping|arcade)/.test(text)) return "shopping";
  if (/(cave|canyon|gorge|trail|trek|adventure|ski|reef|diving)/.test(text)) return "adventure";
  if (/(park|square|plaza|promenade|corniche|garden|bridge|pier|quarter)/.test(text)) return "local";
  return bucketHint || "famous";
}

function estimateVisitDuration(category) {
  switch (category) {
    case "wildlife":
    case "beaches":
    case "adventure":
      return "Half to full day (3–6 hours)";
    case "museums":
    case "mountains":
      return "2.5–4 hours";
    case "historical":
    case "religious":
    case "shopping":
      return "1.5–3 hours";
    case "waterfalls":
    case "local":
      return "1–2 hours";
    default:
      return "2–3 hours";
  }
}

function estimateBestTime(lat, category) {
  const absLat = Math.abs(lat || 0);
  if (category === "waterfalls") {
    return "Early morning or post-rainy season for peak flow (Estimated)";
  }
  if (absLat < 23.5) {
    return "Cooler dry months & early morning / late afternoon (Estimated)";
  }
  if (lat > 23.5) {
    return "Spring (Apr–Jun) & Autumn (Sep–Oct) in mild daylight (Estimated)";
  }
  return "Dry season months & morning hours (Estimated)";
}

async function fetchWikipediaCategoryPages(categoryTitle, limit = 16) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(
    categoryTitle
  )}&gcmtype=page&gcmlimit=${limit}&prop=coordinates|pageimages|description|pageprops&piprop=thumbnail&pithumbsize=720&format=json`;
  const data = await fetchJson(url, {}, 7000);
  return Object.values(data?.query?.pages || {});
}

async function fetchWikipediaSubcategories(categoryTitle, limit = 6) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(
    categoryTitle
  )}&cmtype=subcat&cmlimit=${limit}&format=json`;
  const data = await fetchJson(url, {}, 6000);
  return (data?.query?.categorymembers || []).map((c) => c.title);
}

async function fetchWikidataEntitiesBatch(qids) {
  const map = {};
  for (let i = 0; i < qids.length; i += 45) {
    const chunk = qids.slice(i, i + 45);
    if (!chunk.length) continue;
    try {
      const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${chunk.join(
        "|"
      )}&props=claims|labels|descriptions|sitelinks&languages=en|te|hi&format=json`;
      const res = await fetchJson(url, {}, 8000);
      Object.assign(map, res?.entities || {});
    } catch {
      // Continue with partial batch if a single chunk fails
    }
  }
  return map;
}

function getClaimEntityIds(entity, propId) {
  const claims = entity?.claims?.[propId] || [];
  return claims
    .map((c) => c?.mainsnak?.datavalue?.value?.id)
    .filter(Boolean);
}

function getClaimString(entity, propId) {
  const claims = entity?.claims?.[propId] || [];
  for (const c of claims) {
    const val = c?.mainsnak?.datavalue?.value;
    if (typeof val === "string") return val;
    if (val?.text) return val.text;
  }
  return "";
}

function getClaimCoord(entity) {
  const val = entity?.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
  if (val && typeof val.latitude === "number" && typeof val.longitude === "number") {
    return { lat: val.latitude, lon: val.longitude };
  }
  return null;
}

export async function discoverCountryDestinations({
  countryName,
  countryCode,
  city = "",
  query = "",
}) {
  const normalizedCode = (countryCode || "").toUpperCase();
  const cacheKey = `discover_${normalizedCode}_${countryName.toLowerCase()}_${city.toLowerCase()}_${query.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const countryMeta = await resolveCountryWikidata(countryName, normalizedCode);
  const countryQid = countryMeta.qid;
  const slugVariants = getCountrySlugVariants(countryName, normalizedCode);

  const candidatePages = new Map();

  const addCandidate = (page, bucketHint) => {
    if (!page || !page.title) return;
    if (
      /^(List of|Tourism in|Outline of|Portal:|Category:|Index of)/i.test(page.title)
    ) {
      return;
    }
    const existing = candidatePages.get(page.title);
    if (!existing) {
      candidatePages.set(page.title, {
        ...page,
        bucketHint: bucketHint || "",
      });
    } else if (!existing.bucketHint && bucketHint) {
      existing.bucketHint = bucketHint;
    }
  };

  // 1. Query Wikipedia category buckets in parallel across country variants
  const categoryTasks = [];
  for (const bucket of WIKIPEDIA_CATEGORY_BUCKETS) {
    for (const pattern of bucket.patterns.slice(0, 2)) {
      const catTitle = `Category:${pattern.replace("{C}", slugVariants[0])}`;
      categoryTasks.push(
        fetchWikipediaCategoryPages(catTitle, 14)
          .then((pages) => pages.forEach((p) => addCandidate(p, bucket.key)))
          .catch(() => {})
      );
    }
  }

  // If UK or multi-region variant, also query regional attraction categories
  if (slugVariants.length > 1) {
    for (const variant of slugVariants.slice(1, 4)) {
      categoryTasks.push(
        fetchWikipediaCategoryPages(`Category:Tourist_attractions_in_${variant}`, 12)
          .then((pages) => pages.forEach((p) => addCandidate(p, "famous")))
          .catch(() => {})
      );
      categoryTasks.push(
        fetchWikipediaCategoryPages(`Category:World_Heritage_Sites_in_${variant}`, 10)
          .then((pages) => pages.forEach((p) => addCandidate(p, "historical")))
          .catch(() => {})
      );
    }
  }

  // 2. If user specified a city or search term, add Nominatim + Wikipedia Geosearch around that city/query
  if (city.trim() || query.trim()) {
    const searchTerm = [query.trim(), city.trim(), countryName].filter(Boolean).join(", ");
    categoryTasks.push(
      fetchJson(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          searchTerm
        )}&countrycodes=${normalizedCode.toLowerCase()}&limit=3`,
        {},
        6000
      )
        .then(async (places) => {
          const top = places?.[0];
          if (top?.lat && top?.lon) {
            const geoUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${top.lat}|${top.lon}&ggsradius=10000&ggslimit=30&prop=coordinates|pageimages|description|pageprops&piprop=thumbnail&pithumbsize=720&format=json`;
            const geoData = await fetchJson(geoUrl, {}, 7000);
            Object.values(geoData?.query?.pages || {}).forEach((p) =>
              addCandidate(p, "local")
            );
          }
        })
        .catch(() => {})
    );

    categoryTasks.push(
      fetchJson(
        `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
          `${query.trim()} ${city.trim()} ${countryName}`
        )}&gsrlimit=20&prop=coordinates|pageimages|description|pageprops&piprop=thumbnail&pithumbsize=720&format=json`,
        {},
        7000
      )
        .then((d) => {
          Object.values(d?.query?.pages || {}).forEach((p) => addCandidate(p, ""));
        })
        .catch(() => {})
    );
  }

  await Promise.all(categoryTasks);

  // If sparse results (<18), expand subcategories of Category:Tourist_attractions_in_<C>
  if (candidatePages.size < 18) {
    try {
      const subcats = await fetchWikipediaSubcategories(
        `Category:Tourist_attractions_in_${slugVariants[0]}`,
        6
      );
      await Promise.all(
        subcats.map((sub) =>
          fetchWikipediaCategoryPages(sub, 12)
            .then((pages) => pages.forEach((p) => addCandidate(p, "famous")))
            .catch(() => {})
        )
      );
    } catch {
      // ignore fallback error
    }
  }

  // Filter candidates with QID & coordinates
  const rawList = [...candidatePages.values()].filter(
    (p) => p.pageprops?.wikibase_item && (p.coordinates?.[0] || true)
  );
  const qids = rawList.slice(0, 90).map((p) => p.pageprops.wikibase_item);
  const entitiesMap = await fetchWikidataEntitiesBatch(qids);

  // Collect admin region QIDs (P131) + country P150 subdivisions so we can show real states/regions/cities
  const adminQids = new Set();
  const verifiedCandidates = [];

  for (const page of rawList.slice(0, 90)) {
    const qid = page.pageprops.wikibase_item;
    const ent = entitiesMap[qid];
    if (!ent) continue;

    // Strictly verify country membership via Wikidata P17 when countryQid is resolved
    const p17Ids = getClaimEntityIds(ent, "P17");
    if (countryQid && p17Ids.length > 0 && !p17Ids.includes(countryQid)) {
      continue;
    }
    if (countryQid && p17Ids.length === 0) {
      continue;
    }

    const coord = page.coordinates?.[0]
      ? { lat: page.coordinates[0].lat, lon: page.coordinates[0].lon }
      : getClaimCoord(ent);
    if (!coord) continue;

    const p31Ids = getClaimEntityIds(ent, "P31");
    // Skip pure administrative territories/countries/provinces if they slipped in
    if (
      p31Ids.some((id) =>
        ["Q6256", "Q3624078", "Q10864048", "Q35657", "Q15916867"].includes(id)
      )
    ) {
      continue;
    }

    const p131Ids = getClaimEntityIds(ent, "P131");
    p131Ids.slice(0, 2).forEach((id) => adminQids.add(id));

    verifiedCandidates.push({ page, ent, qid, coord, p31Ids, p131Ids });
  }

  // Also fetch country's top administrative subdivisions (states/regions) from P150
  let countrySubdivisions = [];
  if (countryQid) {
    try {
      const countryBatch = await fetchWikidataEntitiesBatch([countryQid]);
      const countryEnt = countryBatch[countryQid];
      const p150Ids = getClaimEntityIds(countryEnt, "P150").slice(0, 28);
      p150Ids.forEach((id) => adminQids.add(id));
      countrySubdivisions = p150Ids;
    } catch {
      // ignore
    }
  }

  const adminLabelsMap = await fetchWikidataEntitiesBatch([...adminQids].slice(0, 80));

  const getEntityLabel = (id, lang = "en") => {
    const e = adminLabelsMap[id];
    return (
      e?.labels?.[lang]?.value ||
      e?.labels?.en?.value ||
      ""
    );
  };

  const places = verifiedCandidates.map(({ page, ent, qid, coord, p31Ids, p131Ids }) => {
    let category = "";
    for (const id of p31Ids) {
      if (P31_CATEGORY_MAP[id]) {
        category = P31_CATEGORY_MAP[id];
        break;
      }
    }
    if (!category) {
      category = inferCategoryFromText(page.title, page.description || "", page.bucketHint);
    }

    const sitelinksCount = Object.keys(ent?.sitelinks || {}).length;
    let popularityTier = "local";
    if (sitelinksCount >= 22) {
      popularityTier = "famous";
    } else if (sitelinksCount <= 9) {
      popularityTier = "hidden-gems";
    }

    // If user explicitly categorized as hidden-gems when sparse, promote low-sitelink places
    if (popularityTier === "hidden-gems" && category === "famous") {
      category = "hidden-gems";
    }

    const adminNames = p131Ids
      .map((id) => ({
        en: getEntityLabel(id, "en"),
        te: getEntityLabel(id, "te"),
        hi: getEntityLabel(id, "hi"),
      }))
      .filter((x) => x.en);

    const cityOrArea = adminNames[0]?.en || "";
    const stateOrRegion = adminNames[1]?.en || adminNames[0]?.en || "";

    const p18File = getClaimString(ent, "P18");
    const streetAddress = getClaimString(ent, "P6375");
    const officialWebsite = getClaimString(ent, "P856");
    const feeClaim = getClaimString(ent, "P2555");

    const imageUrl =
      page.thumbnail?.source ||
      (p18File
        ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
            p18File
          )}?width=720`
        : "");

    const labels = {
      en: ent?.labels?.en?.value || page.title,
      te: ent?.labels?.te?.value || ent?.labels?.en?.value || page.title,
      hi: ent?.labels?.hi?.value || ent?.labels?.en?.value || page.title,
    };

    const descriptions = {
      en: ent?.descriptions?.en?.value || page.description || "",
      te: ent?.descriptions?.te?.value || ent?.descriptions?.en?.value || page.description || "",
      hi: ent?.descriptions?.hi?.value || ent?.descriptions?.en?.value || page.description || "",
    };

    return {
      id: qid,
      qid,
      wikiTitle: page.title,
      name: labels.en,
      labels,
      descriptions,
      description: descriptions.en,
      category,
      popularityTier,
      sitelinksCount,
      city: cityOrArea,
      state: stateOrRegion,
      country: countryName,
      countryCode: normalizedCode,
      lat: Number(coord.lat.toFixed(5)),
      lon: Number(coord.lon.toFixed(5)),
      image: imageUrl,
      wikimediaFile: p18File || "",
      streetAddress,
      officialWebsite,
      feeStatus: feeClaim ? "ticketed" : "unverified",
      rawFee: feeClaim || "",
      estimatedDuration: estimateVisitDuration(category),
      estimatedBestTime: estimateBestTime(coord.lat, category),
    };
  });

  // Sort balanced: famous icons + local favorites + hidden gems
  places.sort((a, b) => b.sitelinksCount - a.sitelinksCount);

  // Build unique regions/states & cities present in this country
  const regionsSet = new Set();
  countrySubdivisions.forEach((id) => {
    const label = getEntityLabel(id, "en");
    if (label) regionsSet.add(label);
  });
  places.forEach((p) => {
    if (p.city) regionsSet.add(p.city);
    if (p.state) regionsSet.add(p.state);
  });
  if (countryMeta.capital) regionsSet.add(countryMeta.capital);

  const responsePayload = {
    country: {
      name: countryName,
      code: normalizedCode,
      qid: countryQid,
      capital: countryMeta.capital,
    },
    regionsAndCities: [...regionsSet].filter(Boolean).slice(0, 36).sort((a, b) => a.localeCompare(b)),
    places,
    total: places.length,
    sources: ["Wikipedia", "Wikidata", "Wikimedia Commons", "OpenStreetMap Nominatim"],
  };

  setCached(cacheKey, responsePayload, 20 * 60 * 1000);
  return responsePayload;
}

async function fetchWikimediaCommonsPhotos(placeTitle, lat, lon, primaryFile) {
  const photos = [];
  const seenFiles = new Set();

  const addPhotoFromTitle = async (fileTitle) => {
    if (!fileTitle) return;
    const normalizedTitle = fileTitle.startsWith("File:") ? fileTitle : `File:${fileTitle}`;
    if (seenFiles.has(normalizedTitle)) return;
    seenFiles.add(normalizedTitle);

    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        normalizedTitle
      )}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1000&format=json`;
      const res = await fetchJson(url, {}, 6000);
      const page = Object.values(res?.query?.pages || {})[0];
      const info = page?.imageinfo?.[0];
      if (!info || !/^image\/(jpeg|png|webp)/.test(info.mime || "")) return;

      const meta = info.extmetadata || {};
      photos.push({
        url: info.thumburl || info.url,
        fullUrl: info.url,
        descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(normalizedTitle)}`,
        license: stripHtml(meta.LicenseShortName?.value || "Wikimedia Commons"),
        attribution: stripHtml(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor"),
        title: normalizedTitle.replace(/^File:/, ""),
      });
    } catch {
      // ignore failed photo metadata
    }
  };

  if (primaryFile) {
    await addPhotoFromTitle(primaryFile);
  }

  // Also search Commons geosearch around coordinates for authentic nearby photos of the same landmark
  if (typeof lat === "number" && typeof lon === "number") {
    try {
      const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=geosearch&gsprimary=all&gsnamespace=6&gscoord=${lat}|${lon}&gsradius=800&gslimit=8&format=json`;
      const geoRes = await fetchJson(geoUrl, {}, 6000);
      const candidates = (geoRes?.query?.geosearch || []).slice(0, 5);
      await Promise.all(candidates.map((c) => addPhotoFromTitle(c.title)));
    } catch {
      // ignore
    }
  }

  // Fallback Commons search by place title if < 3 photos
  if (photos.length < 3 && placeTitle) {
    try {
      const sUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(
        placeTitle
      )}&srlimit=5&format=json`;
      const sRes = await fetchJson(sUrl, {}, 6000);
      const hits = (sRes?.query?.search || []).slice(0, 4);
      await Promise.all(hits.map((h) => addPhotoFromTitle(h.title)));
    } catch {
      // ignore
    }
  }

  return photos.slice(0, 6);
}

async function fetchWikipediaSummaryByLang(enTitle, qid, langCode) {
  try {
    if (langCode === "en") {
      const data = await fetchJson(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(enTitle)}`,
        {},
        5000
      );
      return {
        extract: data?.extract || "",
        title: data?.title || enTitle,
        langUsed: "en",
      };
    }

    // Resolve sitelink for target language (te or hi) from Wikidata
    if (qid) {
      const entRes = await fetchJson(
        `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(
          qid
        )}&props=sitelinks|labels|descriptions&languages=${langCode}|en&format=json`,
        {},
        5000
      );
      const ent = entRes?.entities?.[qid];
      const wikiKey = `${langCode}wiki`;
      const localizedTitle = ent?.sitelinks?.[wikiKey]?.title;
      if (localizedTitle) {
        const sumData = await fetchJson(
          `https://${langCode}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
            localizedTitle
          )}`,
          {},
          5000
        );
        if (sumData?.extract) {
          return {
            extract: sumData.extract,
            title: sumData.title || localizedTitle,
            langUsed: langCode,
          };
        }
      }
    }
  } catch {
    // Fallback to English below
  }

  // Fallback to English summary
  try {
    const enData = await fetchJson(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(enTitle)}`,
      {},
      5000
    );
    return {
      extract: enData?.extract || "",
      title: enData?.title || enTitle,
      langUsed: "en",
    };
  } catch {
    return { extract: "", title: enTitle, langUsed: "en" };
  }
}

async function runOverpassQuery(query) {
  const mirrors = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];

  for (const endpoint of mirrors) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "User-Agent": USER_AGENT,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const text = await res.text();
      if (!text.trim().startsWith("{")) continue;
      const data = JSON.parse(text);
      return data?.elements || [];
    } catch {
      // Try next mirror
    }
  }
  return [];
}

async function fetchOverpassNearbyAndTags(lat, lon) {
  const qAttractions = `[out:json][timeout:8];
  (
    node(around:350,${lat},${lon})["name"];
    way(around:350,${lat},${lon})["name"];
    node(around:20000,${lat},${lon})["tourism"~"attraction|museum|viewpoint|gallery|theme_park|zoo"];
  );
  out center 35;`;

  const qAmenities = `[out:json][timeout:8];
  (
    node(around:5000,${lat},${lon})["amenity"~"restaurant|cafe"];
    node(around:8000,${lat},${lon})["tourism"~"hotel|guest_house|resort"];
    node(around:12000,${lat},${lon})["amenity"~"hospital|clinic|pharmacy|police"];
  );
  out 60;`;

  const [attrEls, amenEls] = await Promise.all([
    runOverpassQuery(qAttractions),
    runOverpassQuery(qAmenities),
  ]);

  const combined = [...attrEls, ...amenEls];
  return combined.length > 0 ? combined : null;
}

export async function getPlaceFullDetails({
  qid = "",
  wikiTitle = "",
  lat,
  lon,
  primaryFile = "",
  lang = "en",
  localCurrencyCode = "USD",
  homeCurrencyCode = "USD",
  category = "famous",
}) {
  const cacheKey = `place_details_${qid || wikiTitle}_${lat}_${lon}_${lang}_${homeCurrencyCode}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const numLat = Number(lat);
  const numLon = Number(lon);

  const [photos, summary, nominatim, overpassElements, rates, wikiNearby] = await Promise.all([
    fetchWikimediaCommonsPhotos(wikiTitle, numLat, numLon, primaryFile),
    fetchWikipediaSummaryByLang(wikiTitle, qid, lang),
    fetchJson(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${numLat}&lon=${numLon}&addressdetails=1&accept-language=en`,
      {},
      6000
    ).catch(() => null),
    fetchOverpassNearbyAndTags(numLat, numLon),
    getExchangeRates(),
    fetchJson(
      `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${numLat}|${numLon}&gsradius=10000&gslimit=12&format=json`,
      {},
      5000
    ).catch(() => null),
  ]);

  // Format international postal address cleanly
  const addr = nominatim?.address || {};
  const addressParts = [
    addr.house_number && addr.road ? `${addr.house_number} ${addr.road}` : addr.road || addr.pedestrian || addr.attraction,
    addr.suburb || addr.neighbourhood || addr.quarter,
    addr.city || addr.town || addr.village || addr.county,
    addr.state || addr.region,
    addr.postcode,
    addr.country,
  ].filter(Boolean);

  const formattedAddress =
    addressParts.length > 0
      ? [...new Set(addressParts)].join(", ")
      : nominatim?.display_name || "Exact street address not available in OpenStreetMap";

  // Extract verified OSM tags on the matched place (within 350m)
  let openingHours = "";
  let feeTag = "";
  let chargeTag = "";
  let wheelchairTag = "";
  let osmWebsite = "";
  let publicTransportInfo = "";

  const nearbyAttractions = [];
  const nearbyRestaurants = [];
  const nearbyHotels = [];
  const nearbyEmergency = [];
  const seenNames = new Set([wikiTitle.toLowerCase()]);

  if (Array.isArray(overpassElements)) {
    for (const el of overpassElements) {
      const elLat = el.lat ?? el.center?.lat;
      const elLon = el.lon ?? el.center?.lon;
      if (typeof elLat !== "number" || typeof elLon !== "number") continue;
      const dist = haversineKm(numLat, numLon, elLat, elLon);
      const tags = el.tags || {};
      const name = tags["name:en"] || tags.name;

      if (dist <= 0.4) {
        if (!openingHours && tags.opening_hours) openingHours = tags.opening_hours;
        if (!feeTag && tags.fee) feeTag = tags.fee;
        if (!chargeTag && tags.charge) chargeTag = tags.charge;
        if (!wheelchairTag && tags.wheelchair) wheelchairTag = tags.wheelchair;
        if (!osmWebsite && (tags.website || tags["contact:website"])) {
          osmWebsite = tags.website || tags["contact:website"];
        }
      }

      if (!name || seenNames.has(name.toLowerCase())) continue;
      seenNames.add(name.toLowerCase());

      if (dist <= 20 && ["attraction", "museum", "viewpoint", "gallery", "theme_park", "zoo"].includes(tags.tourism)) {
        nearbyAttractions.push({
          name,
          type: tags.tourism,
          distanceKm: dist,
          lat: elLat,
          lon: elLon,
        });
      } else if (dist <= 20 && ["restaurant", "cafe"].includes(tags.amenity)) {
        nearbyRestaurants.push({
          name,
          cuisine: tags.cuisine ? tags.cuisine.replace(/;/g, ", ") : tags.amenity,
          distanceKm: dist,
          lat: elLat,
          lon: elLon,
        });
      } else if (dist <= 20 && ["hotel", "guest_house", "resort"].includes(tags.tourism)) {
        nearbyHotels.push({
          name,
          type: tags.tourism.replace(/_/g, " "),
          distanceKm: dist,
          lat: elLat,
          lon: elLon,
        });
      } else if (dist <= 20 && ["hospital", "clinic", "pharmacy", "police"].includes(tags.amenity)) {
        nearbyEmergency.push({
          name,
          serviceType: tags.amenity,
          distanceKm: dist,
          lat: elLat,
          lon: elLon,
        });
      }
    }
  }

async function fetchNominatimNearby(lat, lon, queryWord) {
  const viewbox = `${lon - 0.12},${lat + 0.12},${lon + 0.12},${lat - 0.12}`;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      queryWord
    )}&viewbox=${viewbox}&bounded=1&limit=6`;
    const list = await fetchJson(url, {}, 5000);
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => {
        const elLat = Number(item.lat);
        const elLon = Number(item.lon);
        const name = item.name || item.display_name?.split(",")[0]?.trim() || "";
        if (!name || Number.isNaN(elLat) || Number.isNaN(elLon)) return null;
        const dist = haversineKm(lat, lon, elLat, elLon);
        if (dist > 20) return null;
        return {
          name,
          type: item.type || queryWord,
          serviceType: queryWord,
          cuisine: queryWord,
          distanceKm: dist,
          lat: elLat,
          lon: elLon,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

  // Fallback / augment nearby attractions from Wikipedia Geosearch (guaranteed 10km radius)
  if (nearbyAttractions.length < 4 && Array.isArray(wikiNearby?.query?.geosearch)) {
    for (const item of wikiNearby.query.geosearch) {
      if (!item.title || seenNames.has(item.title.toLowerCase())) continue;
      seenNames.add(item.title.toLowerCase());
      nearbyAttractions.push({
        name: item.title,
        type: "landmark",
        distanceKm: Math.round((item.dist / 1000) * 10) / 10,
        lat: item.lat,
        lon: item.lon,
      });
    }
  }

  // Fallback to Nominatim bounded search when Overpass mirrors return empty for restaurants/hotels/emergency
  const fallbackTasks = [];
  if (nearbyRestaurants.length === 0) {
    fallbackTasks.push(
      fetchNominatimNearby(numLat, numLon, "restaurant").then((rows) =>
        nearbyRestaurants.push(...rows)
      )
    );
  }
  if (nearbyHotels.length === 0) {
    fallbackTasks.push(
      fetchNominatimNearby(numLat, numLon, "hotel").then((rows) =>
        nearbyHotels.push(...rows)
      )
    );
  }
  if (nearbyEmergency.length === 0) {
    fallbackTasks.push(
      Promise.all([
        fetchNominatimNearby(numLat, numLon, "hospital"),
        fetchNominatimNearby(numLat, numLon, "police"),
      ]).then(([hosps, pols]) => {
        nearbyEmergency.push(...hosps.slice(0, 3), ...pols.slice(0, 3));
      })
    );
  }
  if (fallbackTasks.length > 0) {
    await Promise.all(fallbackTasks);
  }

  nearbyAttractions.sort((a, b) => a.distanceKm - b.distanceKm);
  nearbyRestaurants.sort((a, b) => a.distanceKm - b.distanceKm);
  nearbyHotels.sort((a, b) => a.distanceKm - b.distanceKm);
  nearbyEmergency.sort((a, b) => a.distanceKm - b.distanceKm);

  // Format Entry Fee & Local vs Home Currency conversion when a numeric fee is verified
  let entryFeeDisplay = {
    verified: false,
    localText: "Not verified in public records — check official site",
    homeText: "",
    status: "unverified",
  };

  if (feeTag === "no") {
    entryFeeDisplay = {
      verified: true,
      localText: "Free entry (verified via OpenStreetMap)",
      homeText: "Free",
      status: "free",
    };
  } else if (chargeTag) {
    const numMatch = chargeTag.match(/([\d,.]+)/);
    if (numMatch) {
      const amount = parseFloat(numMatch[1].replace(/,/g, ""));
      const localRate = rates[localCurrencyCode] || 1;
      const homeRate = rates[homeCurrencyCode] || 1;
      const converted = !Number.isNaN(amount)
        ? Math.round((amount / localRate) * homeRate * 100) / 100
        : null;
      entryFeeDisplay = {
        verified: true,
        localText: `${chargeTag} (verified via OpenStreetMap)`,
        homeText:
          converted !== null && homeCurrencyCode !== localCurrencyCode
            ? `≈ ${converted.toLocaleString("en-US")} ${homeCurrencyCode}`
            : "",
        status: "ticketed",
      };
    } else {
      entryFeeDisplay = {
        verified: true,
        localText: `${chargeTag} (verified via OpenStreetMap)`,
        homeText: "",
        status: "ticketed",
      };
    }
  } else if (feeTag === "yes") {
    entryFeeDisplay = {
      verified: true,
      localText: "Paid entry required (exact amount not listed in OpenStreetMap)",
      homeText: "",
      status: "ticketed",
    };
  }

  // Accessibility & Transport summary
  const accessParts = [];
  if (wheelchairTag) {
    accessParts.push(`Wheelchair access: ${wheelchairTag} (OpenStreetMap)`);
  } else {
    accessParts.push("Wheelchair access: Not verified in OpenStreetMap");
  }
  if (addr.city || addr.town || addr.state) {
    accessParts.push(
      `Nearest urban hub: ${addr.city || addr.town || addr.state}${
        addr.country ? `, ${addr.country}` : ""
      }`
    );
  }
  publicTransportInfo = accessParts.join(" · ");

  const payload = {
    qid,
    title: summary.title || wikiTitle,
    summary: summary.extract || "",
    summaryLanguageUsed: summary.langUsed,
    photos,
    address: {
      formatted: formattedAddress,
      city: addr.city || addr.town || addr.village || "",
      state: addr.state || addr.region || "",
      postcode: addr.postcode || "",
      country: addr.country || "",
      countryCode: (addr.country_code || "").toUpperCase(),
    },
    coordinates: {
      lat: numLat,
      lon: numLon,
    },
    openingHours: openingHours || "Not verified in public records — verify on official website",
    openingHoursVerified: Boolean(openingHours),
    entryFee: entryFeeDisplay,
    website: osmWebsite || "",
    accessibilityAndTransport: publicTransportInfo,
    estimatedDuration: estimateVisitDuration(category),
    estimatedBestTime: estimateBestTime(numLat, category),
    nearby: {
      attractions: nearbyAttractions.slice(0, 6),
      restaurants: nearbyRestaurants.slice(0, 6),
      hotels: nearbyHotels.slice(0, 6),
      emergency: nearbyEmergency.slice(0, 6),
    },
    photoSpots: photos.slice(0, 5).map((ph, idx) => ({
      id: `spot-${idx + 1}`,
      title: ph.title.replace(/\.(jpg|jpeg|png|webp)$/i, "").replace(/_/g, " "),
      imageUrl: ph.url,
      attribution: ph.attribution,
      license: ph.license,
      lat: numLat,
      lon: numLon,
      address: formattedAddress,
      tip:
        idx === 0
          ? "Arrive during golden hour (first hour after sunrise or before sunset) for soft directional light."
          : "Verify tripod/photography rules on site, especially inside historic or religious courtyards.",
    })),
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${numLat},${numLon}`,
  };

  setCached(cacheKey, payload, 30 * 60 * 1000);
  return payload;
}
