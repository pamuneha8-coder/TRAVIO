"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Train,
  CloudSun,
  CalendarHeart,
  ShieldAlert,
  ExternalLink,
  Camera,
  Utensils,
  Compass,
  MapPin,
  Search,
  CheckCircle2,
  Info,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  convertCurrencyAmount,
  formatMoney,
  getBudgetTiersInCurrency,
  getCurrencyForCountry,
  getExchangeRateLabel,
} from "@/lib/currency";
import {
  FESTIVALS_CATALOG,
  getEmergencyInfoForCountry,
  getTransportForCountry,
  REGIONAL_FOOD_HIGHLIGHTS,
} from "@/data/internationalData";

export default function TravelToolkitSection() {
  const { settings, countries, ratesInfo } = useApp();
  const [activeTab, setActiveTab] = useState("budget");

  const homeCurr = settings.homeCurrency || "USD";
  const rates = ratesInfo.rates;

  // --- TAB 1: Smart Budget Calculator State ---
  const [budgetCountryCode, setBudgetCountryCode] = useState("US");
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(5);
  const [hotelTier, setHotelTier] = useState("moderate");
  const [foodPref, setFoodPref] = useState("balanced");
  const [transportType, setTransportType] = useState("mixed");
  const [activitiesPerDayUsd, setActivitiesPerDayUsd] = useState(35);
  const [shoppingTotalUsd, setShoppingTotalUsd] = useState(150);
  const [otherTotalUsd, setOtherTotalUsd] = useState(80);
  const [targetCapHome, setTargetCapHome] = useState(3000);

  const budgetTiersHome = useMemo(
    () => getBudgetTiersInCurrency(homeCurr, rates),
    [homeCurr, rates]
  );

  // Sync sensible default target cap when currency changes
  useEffect(() => {
    const convertedDefault = Math.round(convertCurrencyAmount(2500, "USD", homeCurr, rates));
    setTargetCapHome(convertedDefault);
  }, [homeCurr, rates]);

  const destLocalCurr = useMemo(
    () => getCurrencyForCountry(budgetCountryCode, countries),
    [budgetCountryCode, countries]
  );

  const budgetCalculation = useMemo(() => {
    const safeDays = Math.max(1, Number(days) || 1);
    const safeTrav = Math.max(1, Number(travelers) || 1);

    const hotelNightUsd = {
      budget: 55,
      moderate: 130,
      premium: 260,
      ultra: 480,
    }[hotelTier] || 130;

    const foodDayPerPersonUsd = {
      street: 20,
      balanced: 45,
      fine: 110,
    }[foodPref] || 45;

    const transportPerPersonUsd = {
      public: 14 * safeDays,
      mixed: 28 * safeDays + 160,
      private: 75 * safeDays + 260,
    }[transportType] || 200;

    const roomsCount = Math.ceil(safeTrav / 2);
    const hotelTotalUsd = hotelNightUsd * safeDays * roomsCount;
    const foodTotalUsd = foodDayPerPersonUsd * safeDays * safeTrav;
    const transportTotalUsd = transportPerPersonUsd * safeTrav;
    const activitiesTotalUsd = (Number(activitiesPerDayUsd) || 0) * safeDays * safeTrav;
    const shoppingUsd = Number(shoppingTotalUsd) || 0;
    const otherUsd = Number(otherTotalUsd) || 0;

    const totalUsd =
      hotelTotalUsd +
      foodTotalUsd +
      transportTotalUsd +
      activitiesTotalUsd +
      shoppingUsd +
      otherUsd;

    const totalHome = convertCurrencyAmount(totalUsd, "USD", homeCurr, rates);
    const totalLocal = convertCurrencyAmount(totalUsd, "USD", destLocalCurr, rates);
    const perPersonHome = totalHome / safeTrav;
    const dailyHome = totalHome / safeDays;
    const remainingHome = (Number(targetCapHome) || 0) - totalHome;

    const breakdown = [
      { label: "Accommodation", usd: hotelTotalUsd },
      { label: "Food & Dining", usd: foodTotalUsd },
      { label: "Transport", usd: transportTotalUsd },
      { label: "Activities & Tickets", usd: activitiesTotalUsd },
      { label: "Shopping", usd: shoppingUsd },
      { label: "Other / Contingency", usd: otherUsd },
    ].map((item) => {
      const homeAmt = convertCurrencyAmount(item.usd, "USD", homeCurr, rates);
      const localAmt = convertCurrencyAmount(item.usd, "USD", destLocalCurr, rates);
      const pct = totalUsd > 0 ? Math.round((item.usd / totalUsd) * 100) : 0;
      return { ...item, homeAmt, localAmt, pct };
    });

    return {
      totalHome,
      totalLocal,
      perPersonHome,
      dailyHome,
      remainingHome,
      breakdown,
    };
  }, [
    days,
    travelers,
    hotelTier,
    foodPref,
    transportType,
    activitiesPerDayUsd,
    shoppingTotalUsd,
    otherTotalUsd,
    targetCapHome,
    homeCurr,
    destLocalCurr,
    rates,
  ]);

  // --- TAB 2: Transport & Local Guides State ---
  const [transportCountryCode, setTransportCountryCode] = useState("IN");
  const transportInfo = useMemo(() => {
    const cObj = countries.find((c) => c.code === transportCountryCode);
    return getTransportForCountry(transportCountryCode, cObj?.name || "");
  }, [transportCountryCode, countries]);

  // --- TAB 3: Weather, Food & Photo Spots State ---
  const [weatherQuery, setWeatherQuery] = useState("Tokyo");
  const [weatherData, setWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [foodCountryCode, setFoodCountryCode] = useState("IN");
  const [photoSpots, setPhotoSpots] = useState([]);
  const [photoLoading, setPhotoLoading] = useState(false);

  const fetchWeatherAndSpots = async (cityQuery) => {
    if (!cityQuery.trim()) return;
    setWeatherLoading(true);
    setPhotoLoading(true);
    try {
      const wRes = await fetch(`/api/weather?q=${encodeURIComponent(cityQuery.trim())}`);
      const wJson = await wRes.json();
      setWeatherData(wJson);

      if (wJson?.coordinates?.lat && wJson?.coordinates?.lon) {
        const pdRes = await fetch(
          `/api/place-details?title=${encodeURIComponent(cityQuery.trim())}&lat=${wJson.coordinates.lat}&lon=${wJson.coordinates.lon}`
        );
        const pdJson = await pdRes.json();
        setPhotoSpots(pdJson?.details?.photoSpots || []);
      } else {
        setPhotoSpots([]);
      }
    } catch {
      // keep clean state
    } finally {
      setWeatherLoading(false);
      setPhotoLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "weather" && !weatherData) {
      fetchWeatherAndSpots("Tokyo");
    }
  }, [activeTab, weatherData]);

  // --- TAB 4: Festivals & Emergency State ---
  const [festivalFilter, setFestivalFilter] = useState("ALL");
  const [emergencyCountryCode, setEmergencyCountryCode] = useState("IN");
  const [emergencyCityQuery, setEmergencyCityQuery] = useState("Hyderabad");
  const [nearbyEmergencyPlaces, setNearbyEmergencyPlaces] = useState([]);
  const [emergencyLoading, setEmergencyLoading] = useState(false);

  const emergencyCountryInfo = useMemo(() => {
    const cObj = countries.find((c) => c.code === emergencyCountryCode);
    return getEmergencyInfoForCountry(emergencyCountryCode, cObj?.name || "");
  }, [emergencyCountryCode, countries]);

  const filteredFestivals = useMemo(() => {
    if (festivalFilter === "ALL") return FESTIVALS_CATALOG;
    if (festivalFilter === "INTL") return FESTIVALS_CATALOG.filter((f) => f.countryCode !== "IN");
    return FESTIVALS_CATALOG.filter((f) => f.countryCode === festivalFilter);
  }, [festivalFilter]);

  const lookupNearbyEmergency = async (cityName) => {
    if (!cityName.trim()) return;
    setEmergencyLoading(true);
    try {
      const wRes = await fetch(`/api/weather?q=${encodeURIComponent(cityName.trim())}`);
      const wJson = await wRes.json();
      if (wJson?.coordinates?.lat && wJson?.coordinates?.lon) {
        const pdRes = await fetch(
          `/api/place-details?title=${encodeURIComponent(cityName.trim())}&lat=${wJson.coordinates.lat}&lon=${wJson.coordinates.lon}`
        );
        const pdJson = await pdRes.json();
        setNearbyEmergencyPlaces(pdJson?.details?.nearby?.emergency || []);
      } else {
        setNearbyEmergencyPlaces([]);
      }
    } catch {
      setNearbyEmergencyPlaces([]);
    } finally {
      setEmergencyLoading(false);
    }
  };

  const foodHighlights =
    REGIONAL_FOOD_HIGHLIGHTS[foodCountryCode] || REGIONAL_FOOD_HIGHLIGHTS.IN;

  return (
    <section id="toolkit" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Compass size={13} />
            International Travel Toolkit
          </span>
          <h2 className="section-title">
            Budgets, multi-modal transport, live weather, festivals &amp; safety.
          </h2>
          <p className="section-subtitle">
            Every trip calculates costs in both your destination&apos;s local currency and your
            configured home currency (<strong>{homeCurr}</strong>), paired with verified public
            transit links, live Open-Meteo forecasts, and emergency info.
          </p>
        </div>

        <div className="dashboard-shell">
          <div className="dashboard-tabs">
            <div className="tab-group" role="tablist" aria-label="Travel toolkit tools">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "budget"}
                className={`tab-btn ${activeTab === "budget" ? "active" : ""}`}
                onClick={() => setActiveTab("budget")}
              >
                <Calculator size={15} />
                Budget Calculator
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "transport"}
                className={`tab-btn ${activeTab === "transport" ? "active" : ""}`}
                onClick={() => setActiveTab("transport")}
              >
                <Train size={15} />
                Transport &amp; Guides
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "weather"}
                className={`tab-btn ${activeTab === "weather" ? "active" : ""}`}
                onClick={() => setActiveTab("weather")}
              >
                <CloudSun size={15} />
                Weather, Food &amp; Photo Spots
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "culture"}
                className={`tab-btn ${activeTab === "culture" ? "active" : ""}`}
                onClick={() => setActiveTab("culture")}
              >
                <CalendarHeart size={15} />
                Festivals &amp; Emergency
              </button>
            </div>
          </div>

          {/* TAB 1: SMART TRIP BUDGET CALCULATOR */}
          {activeTab === "budget" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="rate-info-banner">
                <Info size={16} color="var(--color-accent)" />
                <span>
                  <strong>Multi-Currency Conversion:</strong>{" "}
                  {getExchangeRateLabel(homeCurr, destLocalCurr, rates)} ·{" "}
                  <em>
                    {ratesInfo.isFallback ? "Cached Reference" : "Estimated Rate"} ({ratesInfo.provider} · Updated:{" "}
                    {ratesInfo.updatedAt})
                  </em>
                </span>
              </div>

              <div className="planner-grid">
                <div className="form-field">
                  <label htmlFor="calc-country" className="form-label">
                    Destination Country ({destLocalCurr})
                  </label>
                  <select
                    id="calc-country"
                    className="form-control"
                    value={budgetCountryCode}
                    onChange={(e) => setBudgetCountryCode(e.target.value)}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.currencyCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="calc-travelers" className="form-label">
                    Number of Travelers
                  </label>
                  <input
                    id="calc-travelers"
                    type="number"
                    min={1}
                    max={30}
                    className="form-control"
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="calc-days" className="form-label">
                    Number of Days
                  </label>
                  <input
                    id="calc-days"
                    type="number"
                    min={1}
                    max={60}
                    className="form-control"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="calc-hotel" className="form-label">
                    Hotel Category ({homeCurr} Tier Guide)
                  </label>
                  <select
                    id="calc-hotel"
                    className="form-control"
                    value={hotelTier}
                    onChange={(e) => setHotelTier(e.target.value)}
                  >
                    {budgetTiersHome.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="calc-food" className="form-label">
                    Food Preference
                  </label>
                  <select
                    id="calc-food"
                    className="form-control"
                    value={foodPref}
                    onChange={(e) => setFoodPref(e.target.value)}
                  >
                    <option value="street">Local Street Food &amp; Cafés</option>
                    <option value="balanced">Balanced Casual &amp; Bistro Dining</option>
                    <option value="fine">Fine Dining &amp; Tasting Menus</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="calc-transport" className="form-label">
                    Transport Type
                  </label>
                  <select
                    id="calc-transport"
                    className="form-control"
                    value={transportType}
                    onChange={(e) => setTransportType(e.target.value)}
                  >
                    <option value="public">Public Transit, Trains &amp; Buses</option>
                    <option value="mixed">Trains + Domestic Flight / Rideshare</option>
                    <option value="private">Private Driver / Car Rental + Flights</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="calc-activities" className="form-label">
                    Activities / Tickets per Person per Day (USD base)
                  </label>
                  <input
                    id="calc-activities"
                    type="number"
                    min={0}
                    className="form-control"
                    value={activitiesPerDayUsd}
                    onChange={(e) => setActivitiesPerDayUsd(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="calc-shopping" className="form-label">
                    Shopping Budget Total (USD base)
                  </label>
                  <input
                    id="calc-shopping"
                    type="number"
                    min={0}
                    className="form-control"
                    value={shoppingTotalUsd}
                    onChange={(e) => setShoppingTotalUsd(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="calc-target" className="form-label">
                    Your Target Budget Cap ({homeCurr})
                  </label>
                  <input
                    id="calc-target"
                    type="number"
                    min={0}
                    className="form-control"
                    value={targetCapHome}
                    onChange={(e) => setTargetCapHome(e.target.value)}
                  />
                </div>
              </div>

              <div className="itinerary-meta-row" style={{ borderRadius: "16px", border: "1px solid var(--color-border)" }}>
                <div className="meta-stat">
                  <span className="meta-stat-label">Estimated Total ({homeCurr})</span>
                  <span className="meta-stat-value">
                    {formatMoney(budgetCalculation.totalHome, homeCurr)}
                  </span>
                  <small style={{ color: "var(--color-muted)" }}>
                    Local: {formatMoney(budgetCalculation.totalLocal, destLocalCurr)}
                  </small>
                </div>

                <div className="meta-stat">
                  <span className="meta-stat-label">Per-Person Cost ({homeCurr})</span>
                  <span className="meta-stat-value">
                    {formatMoney(budgetCalculation.perPersonHome, homeCurr)}
                  </span>
                </div>

                <div className="meta-stat">
                  <span className="meta-stat-label">Daily Group Cost ({homeCurr})</span>
                  <span className="meta-stat-value">
                    {formatMoney(budgetCalculation.dailyHome, homeCurr)} / day
                  </span>
                </div>

                <div className="meta-stat">
                  <span className="meta-stat-label">Budget Remaining ({homeCurr})</span>
                  <span
                    className="meta-stat-value"
                    style={{
                      color:
                        budgetCalculation.remainingHome >= 0
                          ? "var(--color-success)"
                          : "var(--color-danger)",
                    }}
                  >
                    {budgetCalculation.remainingHome >= 0
                      ? `${formatMoney(budgetCalculation.remainingHome, homeCurr)} left`
                      : `${formatMoney(Math.abs(budgetCalculation.remainingHome), homeCurr)} over`}
                  </span>
                </div>
              </div>

              <div className="breakdown-list">
                <h4>Category-Wise Budget Breakdown (Estimated)</h4>
                {budgetCalculation.breakdown.map((row) => (
                  <div key={row.label} className="breakdown-row">
                    <div className="breakdown-top">
                      <span>{row.label}</span>
                      <span>
                        <strong>{formatMoney(row.homeAmt, homeCurr)}</strong> ({formatMoney(row.localAmt, destLocalCurr)}) · {row.pct}%
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: TRANSPORT OPTIONS & LOCAL GUIDES */}
          {activeTab === "transport" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "14px" }}>
                <div className="form-field" style={{ minWidth: "260px" }}>
                  <label htmlFor="transport-country" className="form-label">
                    Select Country for Official Transport Networks
                  </label>
                  <select
                    id="transport-country"
                    className="form-control"
                    value={transportCountryCode}
                    onChange={(e) => setTransportCountryCode(e.target.value)}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <p style={{ fontSize: "0.86rem", color: "var(--color-muted)", maxWidth: "560px" }}>
                  {transportInfo.note}
                </p>
              </div>

              <div className="trips-grid">
                {transportInfo.options.map((opt) => (
                  <article key={`${opt.mode}-${opt.provider}`} className="trip-card">
                    <div className="trip-card-top">
                      <div>
                        <span className="day-pill" style={{ marginBottom: "8px" }}>{opt.mode}</span>
                        <h3>{opt.provider}</h3>
                      </div>
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                      {opt.description}
                    </p>
                    <div className="trip-meta-list">
                      <span>Duration: <strong>{opt.typicalDuration}</strong></span>
                      <span>Fare: <strong>{opt.indicativeFare}</strong></span>
                    </div>
                    <div>
                      <a
                        href={opt.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline"
                      >
                        Official Portal
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <div className="info-panel">
                <h4>
                  <Compass size={17} color="var(--color-accent)" />
                  Verified Local Guides &amp; Driver Services Policy
                </h4>
                <p style={{ fontSize: "0.91rem", color: "var(--color-text)", lineHeight: 1.65 }}>
                  TRAVIO never generates or fabricates personal phone numbers, unverified driver
                  contacts, or fake tour operator ratings. To hire licensed guides or regional
                  transport safely in <strong>{transportInfo.country}</strong>, use official tourism
                  board directories (such as{" "}
                  <a
                    href="https://www.incredibleindia.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--color-accent)", fontWeight: 600 }}
                  >
                    Incredible India
                  </a>
                  ,{" "}
                  <a
                    href="https://www.japan.travel/en/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--color-accent)", fontWeight: 600 }}
                  >
                    JNTO
                  </a>
                  , or municipal visitor centers displayed in Global Discovery).
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: LIVE WEATHER, FOOD DISCOVERY & PHOTO SPOTS */}
          {activeTab === "weather" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "flex-end" }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    fetchWeatherAndSpots(weatherQuery);
                  }}
                  style={{ display: "flex", gap: "10px", flex: "1 1 320px", maxWidth: "520px" }}
                >
                  <div className="search-input-wrap" style={{ flex: 1 }}>
                    <Search size={17} className="search-input-icon" />
                    <input
                      type="search"
                      className="search-input"
                      placeholder="City for live weather & photo spots (e.g., Hyderabad, Paris, Tokyo)"
                      value={weatherQuery}
                      onChange={(e) => setWeatherQuery(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={weatherLoading}>
                    {weatherLoading ? "Loading..." : "Check"}
                  </button>
                </form>

                <div className="form-field" style={{ minWidth: "220px" }}>
                  <label htmlFor="food-country" className="form-label">
                    <Utensils size={14} /> Regional Food Guide
                  </label>
                  <select
                    id="food-country"
                    className="form-control"
                    value={foodCountryCode}
                    onChange={(e) => setFoodCountryCode(e.target.value)}
                  >
                    <option value="IN">India</option>
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="FR">France</option>
                    <option value="JP">Japan</option>
                    <option value="AE">United Arab Emirates</option>
                  </select>
                </div>
              </div>

              {weatherData && (
                <div className="info-panel" style={{ background: "var(--color-bg)" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "10px", marginBottom: "14px" }}>
                    <div>
                      <span className="day-pill">
                        {weatherData.isLiveWeather ? "Live Weather · Open-Meteo" : "Seasonal Guidance"}
                      </span>
                      <h4 style={{ marginTop: "6px" }}>{weatherData.location}</h4>
                    </div>
                    {weatherData.isLiveWeather && weatherData.current && (
                      <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center" }}>
                        <strong style={{ fontSize: "1.5rem", color: "var(--color-primary)" }}>
                          {weatherData.current.temperatureC}°C
                        </strong>
                        <span style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                          {weatherData.current.condition} · Rain: {weatherData.current.rainMm} mm · Wind:{" "}
                          {weatherData.current.windKmh} km/h
                        </span>
                      </div>
                    )}
                  </div>

                  {Array.isArray(weatherData.forecast) && weatherData.forecast.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px", marginBottom: "14px" }}>
                      {weatherData.forecast.map((day) => (
                        <div key={day.date} className="detail-meta-card">
                          <span className="meta-stat-label">{day.date}</span>
                          <strong style={{ fontSize: "0.95rem" }}>
                            {day.tempMaxC}° / {day.tempMinC}°C
                          </strong>
                          <span style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                            {day.condition}
                            {day.rainProbPercent !== null ? ` · ${day.rainProbPercent}% rain` : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                    <strong>General Seasonal Guidance:</strong> {weatherData.seasonalRecommendation}
                  </p>
                </div>
              )}

              {/* Food Discovery */}
              <div className="highlights-trio">
                <div className="info-panel">
                  <h4>Vegetarian Specialties</h4>
                  <ul className="info-list">
                    {foodHighlights.veg.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className="info-panel">
                  <h4>Non-Vegetarian Specialties</h4>
                  <ul className="info-list">
                    {foodHighlights.nonVeg.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className="info-panel">
                  <h4>Street Food &amp; Price Guide</h4>
                  <ul className="info-list">
                    {foodHighlights.streetFood.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <p style={{ marginTop: "10px", fontSize: "0.82rem", color: "var(--color-muted)" }}>
                    {foodHighlights.priceEstimate}
                  </p>
                </div>
              </div>

              {/* Verified Photography Spots (Wikimedia Commons) */}
              <div>
                <h4 style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                  <Camera size={18} color="var(--color-accent)" />
                  Verified Photography Spots near {weatherData?.location || weatherQuery} (Up to 5 Wikimedia Commons Locations)
                </h4>

                {photoLoading ? (
                  <p style={{ color: "var(--color-muted)" }}>Loading verified photography spots...</p>
                ) : photoSpots.length === 0 ? (
                  <p style={{ color: "var(--color-muted)" }}>
                    Search a city above to load georeferenced Wikimedia Commons photography locations.
                  </p>
                ) : (
                  <div className="explore-grid">
                    {photoSpots.map((spot) => (
                      <article key={spot.id} className="explore-card">
                        <div className="explore-media">
                          <img src={spot.imageUrl} alt={spot.title} loading="lazy" />
                        </div>
                        <div className="explore-body">
                          <h3 style={{ fontSize: "1rem" }}>{spot.title}</h3>
                          <p style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                            <MapPin size={12} style={{ display: "inline", marginRight: "4px" }} />
                            {spot.address} ({spot.lat.toFixed(4)}°, {spot.lon.toFixed(4)}°)
                          </p>
                          <p style={{ fontSize: "0.85rem" }}>{spot.tip}</p>
                          <span style={{ fontSize: "0.75rem", color: "var(--color-muted)" }}>
                            Credit: {spot.attribution} ({spot.license})
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: FESTIVALS & EMERGENCY SAFETY */}
          {activeTab === "culture" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              <div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                  <h3>Festival Travel Planner</h3>
                  <div className="category-pills">
                    <button
                      type="button"
                      className={`category-pill ${festivalFilter === "ALL" ? "active" : ""}`}
                      onClick={() => setFestivalFilter("ALL")}
                    >
                      All Festivals
                    </button>
                    <button
                      type="button"
                      className={`category-pill ${festivalFilter === "IN" ? "active" : ""}`}
                      onClick={() => setFestivalFilter("IN")}
                    >
                      India (Bathukamma, Bonalu &amp; More)
                    </button>
                    <button
                      type="button"
                      className={`category-pill ${festivalFilter === "INTL" ? "active" : ""}`}
                      onClick={() => setFestivalFilter("INTL")}
                    >
                      International
                    </button>
                  </div>
                </div>

                <div className="trips-grid">
                  {filteredFestivals.map((fest) => (
                    <article key={fest.id} className="trip-card">
                      <div className="trip-card-top">
                        <div>
                          <span className="day-pill" style={{ marginBottom: "6px" }}>
                            {fest.country}
                          </span>
                          <h4>{fest.name}</h4>
                        </div>
                      </div>
                      <p style={{ fontSize: "0.86rem", color: "var(--color-accent)", fontWeight: 600 }}>
                        {fest.location} · {fest.seasonWindow}
                      </p>
                      <p style={{ fontSize: "0.9rem", color: "var(--color-text)" }}>
                        {fest.description}
                      </p>
                      <p style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                        <strong>Travel Tip:</strong> {fest.travelTip}
                      </p>
                      <p style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                        <CheckCircle2 size={12} style={{ display: "inline", marginRight: "4px" }} />
                        {fest.dateNote}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div style={{ paddingTop: "20px", borderTop: "1px solid var(--color-border)", display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "14px" }}>
                  <div>
                    <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <ShieldAlert size={20} color="var(--color-danger)" />
                      Emergency Contacts &amp; Nearby Hospitals
                    </h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                      Verified country emergency helplines plus live OpenStreetMap lookup for nearby
                      hospitals, pharmacies, and police stations.
                    </p>
                  </div>

                  <div className="form-field" style={{ minWidth: "240px" }}>
                    <label htmlFor="emergency-country" className="form-label">
                      Country Emergency Helplines
                    </label>
                    <select
                      id="emergency-country"
                      className="form-control"
                      value={emergencyCountryCode}
                      onChange={(e) => setEmergencyCountryCode(e.target.value)}
                    >
                      {countries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="detail-meta-grid">
                  {emergencyCountryInfo.numbers.map((item) => (
                    <div key={`${item.label}-${item.number}`} className="detail-meta-card">
                      <span className="meta-stat-label">{item.label}</span>
                      <p style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-danger)" }}>
                        {item.number}
                      </p>
                      <span style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                        {item.note}
                      </span>
                    </div>
                  ))}
                </div>

                <p style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                  {emergencyCountryInfo.guidance}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    lookupNearbyEmergency(emergencyCityQuery);
                  }}
                  style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}
                >
                  <input
                    type="text"
                    className="form-control"
                    style={{ maxWidth: "340px" }}
                    placeholder="City to locate nearby hospitals/police (e.g., Hyderabad, Paris)"
                    value={emergencyCityQuery}
                    onChange={(e) => setEmergencyCityQuery(e.target.value)}
                  />
                  <button type="submit" className="btn btn-navy btn-sm" disabled={emergencyLoading}>
                    {emergencyLoading ? "Searching OpenStreetMap..." : "Find Nearby Hospitals & Police"}
                  </button>
                </form>

                {nearbyEmergencyPlaces.length > 0 && (
                  <div className="trips-grid">
                    {nearbyEmergencyPlaces.map((srv) => (
                      <div key={`${srv.name}-${srv.distanceKm}`} className="detail-meta-card">
                        <span className="meta-stat-label">{srv.serviceType}</span>
                        <strong>{srv.name}</strong>
                        <span style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>
                          {srv.distanceKm} km away ·{" "}
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${srv.lat},${srv.lon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "var(--color-accent)", fontWeight: 600 }}
                          >
                            Directions
                          </a>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
