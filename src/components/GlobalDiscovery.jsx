"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Globe,
  Search,
  MapPin,
  Heart,
  ArrowUpRight,
  Compass,
  ImageOff,
  Languages,
  Coins,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import {
  BUDGET_FILTERS,
  DISCOVERY_CATEGORIES,
  HOME_CURRENCIES,
  LANGUAGES,
  POPULARITY_TIERS,
  UI_TRANSLATIONS,
} from "@/data/i18n";
import { FALLBACK_COUNTRIES } from "@/data/countriesFallback";
import { useApp } from "@/context/AppContext";
import GlobalPlaceModal from "./GlobalPlaceModal";

const FEATURED_COUNTRY_CODES = ["IN", "US", "GB", "FR", "JP", "AE", "IT", "CH"];

export default function GlobalDiscovery({
  savedIds,
  onToggleSave,
  onPlanDestination,
}) {
  const { settings, updateSettings, countries: ctxCountries } = useApp();
  const [countries, setCountries] = useState(ctxCountries?.length ? ctxCountries : FALLBACK_COUNTRIES);
  const [selectedCode, setSelectedCode] = useState("IN");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTier, setSelectedTier] = useState("all");
  const [selectedBudget, setSelectedBudget] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const lang = settings.language || "en";
  const homeCurrency = settings.homeCurrency || "USD";

  const [regionsAndCities, setRegionsAndCities] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePlace, setActivePlace] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  const t = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en;

  const selectedCountry = useMemo(() => {
    return (
      countries.find((c) => c.code === selectedCode) ||
      FALLBACK_COUNTRIES.find((c) => c.code === selectedCode) ||
      FALLBACK_COUNTRIES[0]
    );
  }, [countries, selectedCode]);

  // Load worldwide countries list once
  useEffect(() => {
    let active = true;
    fetch("/api/countries")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.countries) && data.countries.length > 0) {
          setCountries(data.countries);
        }
      })
      .catch(() => {
        // Keep FALLBACK_COUNTRIES cleanly
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch places when country, region, or submitted search changes
  useEffect(() => {
    if (!selectedCountry) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    setBrokenImages({});

    const params = new URLSearchParams({
      country: selectedCountry.name,
      code: selectedCountry.code,
      city: selectedRegion,
      q: appliedSearch,
    });

    fetch(`/api/discover?${params.toString()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load destinations");
        if (!cancelled) {
          setPlaces(Array.isArray(data.places) ? data.places : []);
          setRegionsAndCities(
            Array.isArray(data.regionsAndCities) ? data.regionsAndCities : []
          );
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Unable to fetch destinations for this country.");
          setPlaces([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCountry, selectedRegion, appliedSearch]);

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return places.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" ||
        p.category === selectedCategory ||
        (selectedCategory === "hidden-gems" && p.popularityTier === "hidden-gems") ||
        (selectedCategory === "famous" && p.popularityTier === "famous") ||
        (selectedCategory === "local" && p.popularityTier === "local");

      const matchesTier =
        selectedTier === "all" || p.popularityTier === selectedTier;

      const matchesBudget =
        selectedBudget === "all" || p.feeStatus === selectedBudget;

      const matchesRegion =
        !selectedRegion ||
        p.city.toLowerCase().includes(selectedRegion.toLowerCase()) ||
        p.state.toLowerCase().includes(selectedRegion.toLowerCase()) ||
        p.name.toLowerCase().includes(selectedRegion.toLowerCase()) ||
        p.description.toLowerCase().includes(selectedRegion.toLowerCase());

      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.labels?.[lang] || "").toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      return matchesCategory && matchesTier && matchesBudget && matchesRegion && matchesSearch;
    });
  }, [places, selectedCategory, selectedTier, selectedBudget, selectedRegion, searchQuery, lang]);

  const handleCountrySelect = (code) => {
    setSelectedCode(code);
    setSelectedRegion("");
    setSelectedCategory("all");
    setSelectedTier("all");
    setSelectedBudget("all");
    setSearchQuery("");
    setAppliedSearch("");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchQuery.trim());
  };

  const handleSaveGlobalPlace = (place, details) => {
    const destRecord = {
      id: `global-${place.qid}`,
      name: place.labels?.[lang] || place.name,
      country: [place.city, place.country].filter(Boolean).join(", "),
      image: details?.photos?.[0]?.url || place.image || "/images/hero-travel.jpg",
      shortDescription: details?.summary || place.description,
      lat: place.lat,
      lon: place.lon,
      address: details?.address?.formatted || place.streetAddress || "",
    };
    onToggleSave(destRecord);
  };

  return (
    <section id="global-discovery" className="section section-secondary">
      <div className="container">
        <div className="discovery-top-row">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-eyebrow">
              <Globe size={13} />
              {t.eyebrow}
            </span>
            <h2 className="section-title">{t.title}</h2>
            <p className="section-subtitle">{t.subtitle}</p>
          </div>

          <div className="intl-controls-box">
            <div className="intl-select-group">
              <label htmlFor="global-lang-select">
                <Languages size={14} />
                {t.languageLabel}
              </label>
              <select
                id="global-lang-select"
                value={lang}
                onChange={(e) => updateSettings({ language: e.target.value })}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel} ({l.label})
                  </option>
                ))}
              </select>
            </div>

            <div className="intl-select-group">
              <label htmlFor="global-currency-select">
                <Coins size={14} />
                {t.currencyLabel}
              </label>
              <select
                id="global-currency-select"
                value={homeCurrency}
                onChange={(e) => updateSettings({ homeCurrency: e.target.value })}
              >
                {HOME_CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.code} · {cur.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Quick-Pick Countries Bar */}
        <div className="country-quick-strip" role="group" aria-label="Featured countries">
          {FEATURED_COUNTRY_CODES.map((code) => {
            const c = countries.find((item) => item.code === code) ||
              FALLBACK_COUNTRIES.find((item) => item.code === code);
            if (!c) return null;
            return (
              <button
                key={c.code}
                type="button"
                className={`country-pill ${selectedCode === c.code ? "active" : ""}`}
                onClick={() => handleCountrySelect(c.code)}
              >
                <span>{c.name}</span>
                <small>{c.currencyCode}</small>
              </button>
            );
          })}
        </div>

        {/* Control Panel */}
        <div className="discovery-control-panel">
          <div className="discovery-filters-grid">
            <div className="form-field">
              <label htmlFor="country-dropdown" className="form-label">
                <Globe size={15} />
                {t.countryLabel} ({countries.length} worldwide)
              </label>
              <select
                id="country-dropdown"
                className="form-control"
                value={selectedCode}
                onChange={(e) => handleCountrySelect(e.target.value)}
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="region-dropdown" className="form-label">
                <MapPin size={15} />
                {t.cityLabel}
              </label>
              <select
                id="region-dropdown"
                className="form-control"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
              >
                <option value="">{t.allRegions}</option>
                {regionsAndCities.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="category-dropdown" className="form-label">
                <Compass size={15} />
                {t.categoryLabel}
              </label>
              <select
                id="category-dropdown"
                className="form-control"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {DISCOVERY_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="budget-dropdown" className="form-label">
                <Coins size={15} />
                {t.budgetLabel}
              </label>
              <select
                id="budget-dropdown"
                className="form-control"
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
              >
                {BUDGET_FILTERS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="discovery-search-row">
            <form className="search-input-wrap" style={{ maxWidth: "460px" }} onSubmit={handleSearchSubmit}>
              <Search size={18} className="search-input-icon" />
              <input
                type="search"
                className="search-input"
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            <div className="category-pills" role="group" aria-label="Popularity filters">
              {POPULARITY_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  className={`category-pill ${selectedTier === tier.id ? "active" : ""}`}
                  aria-pressed={selectedTier === tier.id}
                  onClick={() => setSelectedTier(tier.id)}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          {/* Country Metadata + Regions Chips */}
          <div className="country-context-bar">
            <div className="country-context-meta">
              <strong>{selectedCountry.name}</strong>
              {selectedCountry.capital && <span>Capital: {selectedCountry.capital}</span>}
              <span>Region: {selectedCountry.subregion || selectedCountry.region}</span>
              <span>
                Local Currency: {selectedCountry.currencyCode} ({selectedCountry.currencySymbol.trim()})
              </span>
              <span>Showing {filteredPlaces.length} verified places</span>
            </div>

            {regionsAndCities.length > 0 && (
              <div className="region-chips-row">
                <span className="region-chips-label">{t.statesTitle}:</span>
                <button
                  type="button"
                  className={`region-chip ${selectedRegion === "" ? "active" : ""}`}
                  onClick={() => setSelectedRegion("")}
                >
                  All
                </button>
                {regionsAndCities.slice(0, 12).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    className={`region-chip ${selectedRegion === reg ? "active" : ""}`}
                    onClick={() =>
                      setSelectedRegion((prev) => (prev === reg ? "" : reg))
                    }
                  >
                    {reg}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="discovery-loading-state">
            <span className="spinner spinner-dark" aria-hidden="true" />
            <p>{t.loadingPlaces}</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <AlertCircle size={28} color="var(--color-danger)" />
            <h3>Unable to load destinations</h3>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleCountrySelect(selectedCode)}
            >
              <RotateCcw size={14} />
              Retry
            </button>
          </div>
        ) : filteredPlaces.length === 0 ? (
          <div className="empty-state">
            <h3>{t.noResults}</h3>
            <p>
              Try switching back to &ldquo;All Categories&rdquo; or clearing the city/search filter to view all curated places in {selectedCountry.name}.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSelectedRegion("");
                setSelectedCategory("all");
                setSelectedTier("all");
                setSelectedBudget("all");
                setSearchQuery("");
                setAppliedSearch("");
              }}
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="explore-grid">
            {filteredPlaces.slice(0, 24).map((place) => {
              const wishlistId = `global-${place.qid}`;
              const isSaved = savedIds.includes(wishlistId);
              const localizedName = place.labels?.[lang] || place.name;
              const localizedDesc = place.descriptions?.[lang] || place.description;
              const catLabel =
                DISCOVERY_CATEGORIES.find((c) => c.id === place.category)?.label ||
                place.category;
              const tierLabel =
                POPULARITY_TIERS.find((x) => x.id === place.popularityTier)?.label ||
                "Destination";
              const imgFailed = brokenImages[place.id] || !place.image;

              return (
                <article key={place.id} className="explore-card">
                  <div className="explore-media">
                    {!imgFailed ? (
                      <img
                        src={place.image}
                        alt={`${localizedName}, ${place.country}`}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [place.id]: true }))
                        }
                      />
                    ) : (
                      <div className="card-img-placeholder">
                        <ImageOff size={26} color="var(--color-muted)" />
                        <span>No Wikimedia photo</span>
                      </div>
                    )}

                    <span className="explore-category-badge">{catLabel}</span>
                    <span className={`tier-badge tier-${place.popularityTier}`}>
                      {tierLabel}
                    </span>

                    <button
                      type="button"
                      className={`save-icon-btn ${isSaved ? "saved" : ""}`}
                      aria-label={
                        isSaved
                          ? `Remove ${localizedName} from wishlist`
                          : `Save ${localizedName} to wishlist`
                      }
                      aria-pressed={isSaved}
                      onClick={() => handleSaveGlobalPlace(place, null)}
                    >
                      <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="explore-body">
                    <div className="explore-meta">
                      <span>
                        {[place.city || place.state, place.country].filter(Boolean).join(", ")}
                      </span>
                      <span style={{ fontSize: "0.76rem", fontFamily: "monospace" }}>
                        {place.lat.toFixed(2)}°, {place.lon.toFixed(2)}°
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.12rem" }}>{localizedName}</h3>
                    <p style={{ fontSize: "0.89rem", color: "var(--color-muted)", flex: 1 }}>
                      {localizedDesc || `${catLabel} in ${place.country}`}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        paddingTop: "10px",
                        borderTop: "1px solid var(--color-border)",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => setActivePlace(place)}
                      >
                        {t.viewDetails}
                        <ArrowUpRight size={14} />
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() =>
                          onPlanDestination(place.city || place.name, place.country)
                        }
                      >
                        {t.addToItinerary}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <GlobalPlaceModal
        place={activePlace}
        lang={lang}
        localCurrencyCode={selectedCountry?.currencyCode || "USD"}
        homeCurrencyCode={homeCurrency}
        isSaved={Boolean(activePlace && savedIds.includes(`global-${activePlace.qid}`))}
        onToggleSave={handleSaveGlobalPlace}
        onPlanHere={(destName) => {
          setActivePlace(null);
          onPlanDestination(destName);
        }}
        onClose={() => setActivePlace(null)}
      />
    </section>
  );
}
