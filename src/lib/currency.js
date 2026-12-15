import { FALLBACK_COUNTRIES } from "@/data/countriesFallback";

export const CURRENCY_META = {
  USD: { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE" },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", locale: "ja-JP" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "en-AE" },
  AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar", locale: "en-AU" },
  CAD: { code: "CAD", symbol: "C$", name: "Canadian Dollar", locale: "en-CA" },
  SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG" },
  CHF: { code: "CHF", symbol: "CHF", name: "Swiss Franc", locale: "de-CH" },
  THB: { code: "THB", symbol: "฿", name: "Thai Baht", locale: "th-TH" },
  IDR: { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", locale: "id-ID" },
  MVR: { code: "MVR", symbol: "Rf", name: "Maldivian Rufiyaa", locale: "en-US" },
};

export const DEFAULT_FALLBACK_RATES = {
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

export function getCurrencyForCountry(countryCodeOrName, countriesList = FALLBACK_COUNTRIES) {
  if (!countryCodeOrName) return "USD";
  const upper = String(countryCodeOrName).trim().toUpperCase();
  const byCode = countriesList.find((c) => c.code?.toUpperCase() === upper);
  if (byCode?.currencyCode) return byCode.currencyCode;

  const lower = String(countryCodeOrName).trim().toLowerCase();
  const byName = countriesList.find(
    (c) =>
      c.name?.toLowerCase() === lower ||
      lower.includes(c.name?.toLowerCase())
  );
  if (byName?.currencyCode) return byName.currencyCode;

  if (/(india|goa|kerala|hyderabad|mumbai|delhi|bengaluru|bangalore|chennai|kolkata|jaipur|varanasi|udaipur|agra|kochi|mysuru|pune|warangal)/.test(lower)) return "INR";
  if (/(france|paris|nice|lyon|marseille|italy|rome|milan|venice|spain|madrid|barcelona|germany|berlin|munich)/.test(lower)) return "EUR";
  if (/(united kingdom|london|edinburgh|manchester|oxford|uk)/.test(lower)) return "GBP";
  if (/(japan|tokyo|kyoto|osaka|hiroshima|sapporo|nara)/.test(lower)) return "JPY";
  if (/(emirates|dubai|abu dhabi|sharjah|uae)/.test(lower)) return "AED";
  if (/(switzerland|zurich|geneva|lucerne|zermatt)/.test(lower)) return "CHF";
  if (/(bali|indonesia|jakarta)/.test(lower)) return "IDR";
  if (/(maldives|malé)/.test(lower)) return "MVR";
  if (/(united states|new york|los angeles|san francisco|chicago|miami|seattle|usa)/.test(lower)) return "USD";
  return "USD";
}

export function convertCurrencyAmount(amount, fromCode, toCode, rates = DEFAULT_FALLBACK_RATES) {
  const num = Number(amount);
  if (Number.isNaN(num)) return 0;
  const from = (fromCode || "USD").toUpperCase();
  const to = (toCode || "USD").toUpperCase();
  if (from === to) return num;

  const fromRate = rates?.[from] || DEFAULT_FALLBACK_RATES[from] || 1;
  const toRate = rates?.[to] || DEFAULT_FALLBACK_RATES[to] || 1;
  const usdValue = num / fromRate;
  return usdValue * toRate;
}

export function formatMoney(amount, currencyCode = "USD", maxFractionDigits = 0) {
  const code = (currencyCode || "USD").toUpperCase();
  const meta = CURRENCY_META[code];
  const num = Number(amount) || 0;
  const digits = code === "JPY" || code === "IDR" ? 0 : maxFractionDigits;
  try {
    return new Intl.NumberFormat(meta?.locale || "en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    }).format(num);
  } catch {
    return `${code} ${num.toLocaleString("en-US", { maximumFractionDigits: digits })}`;
  }
}

export function getExchangeRateLabel(fromCode, toCode, rates = DEFAULT_FALLBACK_RATES) {
  const oneUnit = convertCurrencyAmount(1, fromCode, toCode, rates);
  const precision = oneUnit < 1 ? 4 : 2;
  return `1 ${fromCode} ≈ ${oneUnit.toFixed(precision)} ${toCode}`;
}

// Reference INR budget tiers converted cleanly into the user's home currency
const REFERENCE_INR_TIERS = [
  { id: "budget", name: "Smart", minInr: 10000, maxInr: 25000, dailyInr: 3200 },
  { id: "moderate", name: "Balanced", minInr: 25000, maxInr: 50000, dailyInr: 6500 },
  { id: "premium", name: "Boutique", minInr: 50000, maxInr: 100000, dailyInr: 13000 },
  { id: "ultra", name: "Signature", minInr: 100000, maxInr: null, dailyInr: 24000 },
];

export function getBudgetTiersInCurrency(homeCurrency = "USD", rates = DEFAULT_FALLBACK_RATES) {
  return REFERENCE_INR_TIERS.map((tier) => {
    const minVal = convertCurrencyAmount(tier.minInr, "INR", homeCurrency, rates);
    const maxVal = tier.maxInr
      ? convertCurrencyAmount(tier.maxInr, "INR", homeCurrency, rates)
      : null;
    const dailyHome = convertCurrencyAmount(tier.dailyInr, "INR", homeCurrency, rates);

    // Round nicely for display
    const roundNice = (v) => {
      if (v >= 10000) return Math.round(v / 500) * 500;
      if (v >= 1000) return Math.round(v / 50) * 50;
      if (v >= 100) return Math.round(v / 10) * 10;
      return Math.round(v);
    };

    const minFormatted = formatMoney(
      homeCurrency === "INR" ? tier.minInr : roundNice(minVal),
      homeCurrency
    );
    const maxFormatted = maxVal
      ? formatMoney(homeCurrency === "INR" ? tier.maxInr : roundNice(maxVal), homeCurrency)
      : null;

    return {
      ...tier,
      label: maxFormatted
        ? `${tier.name} (${minFormatted} – ${maxFormatted})`
        : `${tier.name} (${minFormatted}+)`,
      dailyEstimateHome: dailyHome,
      minHome: homeCurrency === "INR" ? tier.minInr : roundNice(minVal),
      maxHome: maxVal ? (homeCurrency === "INR" ? tier.maxInr : roundNice(maxVal)) : null,
    };
  });
}
