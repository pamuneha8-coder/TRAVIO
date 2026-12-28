"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Heart,
  Compass,
  ExternalLink,
  Gem,
} from "lucide-react";
import {
  INDIA_CATEGORIES,
  INDIA_DISTRICTS,
  INDIA_REGIONS,
  INDIA_DESTINATIONS,
  getDestinationsByState,
} from "@/data/indiaData";
import { useApp } from "@/context/AppContext";

export default function IndiaExplorer({ onPlanDestination }) {
  const { savedDestinations, toggleSaveDestination } = useApp();

  const [regionFilter, setRegionFilter] = useState("All"); // All | State | Union Territory
  const [selectedStateId, setSelectedStateId] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyHiddenGems, setOnlyHiddenGems] = useState(false);

  const selectedState = useMemo(
    () => INDIA_REGIONS.find((s) => s.id === selectedStateId) || null,
    [selectedStateId]
  );

  const filteredStates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INDIA_REGIONS.filter((st) => {
      const matchesType = regionFilter === "All" || st.type === regionFilter;
      if (!matchesType) return false;
      if (!q || selectedStateId) return true;
      const distMatch = (INDIA_DISTRICTS[st.id] || []).some((d) =>
        d.toLowerCase().includes(q)
      );
      const destMatch = getDestinationsByState(st.id).some(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.city.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
      );
      return (
        st.name.toLowerCase().includes(q) ||
        st.capital.toLowerCase().includes(q) ||
        distMatch ||
        destMatch
      );
    }).sort((a, b) => {
      if (a.id === "andhra-pradesh") return -1;
      if (b.id === "andhra-pradesh") return 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [regionFilter, searchQuery, selectedStateId]);

  const districtsForState = useMemo(() => {
    if (!selectedState) return [];
    return INDIA_DISTRICTS[selectedState.id] || [];
  }, [selectedState]);

  const visibleDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pool = selectedState
      ? getDestinationsByState(selectedState.id)
      : INDIA_DESTINATIONS;

    return pool.filter((d) => {
      const matchesDistrict =
        !selectedDistrict ||
        d.district.toLowerCase().includes(selectedDistrict.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" ||
        d.category === selectedCategory ||
        (Array.isArray(d.secondaryCategories) &&
          d.secondaryCategories.includes(selectedCategory));
      const matchesGem = !onlyHiddenGems || d.hiddenGem;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchesDistrict && matchesCategory && matchesGem && matchesQuery;
    });
  }, [selectedState, selectedDistrict, selectedCategory, onlyHiddenGems, searchQuery]);

  const savedIds = useMemo(
    () => savedDestinations.map((s) => s.id),
    [savedDestinations]
  );

  const resetToAllStates = () => {
    setSelectedStateId("");
    setSelectedDistrict("");
    setSelectedCategory("All");
    setOnlyHiddenGems(false);
  };

  return (
    <section id="explore-india" className="section">
      <div className="container">
        <div className="discovery-top-row">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-eyebrow">
              <Compass size={13} />
              Complete India Explorer · 28 States &amp; 8 Union Territories
            </span>
            <h2 className="section-title">
              Discover India from coastal coves to Himalayan passes.
            </h2>
            <p className="section-subtitle">
              Navigate by State or Union Territory → District → Destination. Priority curated
              coverage for Andhra Pradesh alongside iconic and lesser-known gems across every
              region of India.
            </p>
          </div>

          <div className="india-stats-pill">
            <span><strong>28</strong> States</span>
            <span><strong>8</strong> UTs</span>
            <span><strong>{INDIA_DESTINATIONS.length}</strong> Destinations</span>
          </div>
        </div>

        {/* Breadcrumbs */}
        <nav className="india-breadcrumbs" aria-label="India explorer breadcrumb">
          <button
            type="button"
            className={!selectedState ? "crumb active" : "crumb"}
            onClick={resetToAllStates}
          >
            Explore India
          </button>
          {selectedState && (
            <>
              <ChevronRight size={14} />
              <button
                type="button"
                className={!selectedDistrict ? "crumb active" : "crumb"}
                onClick={() => setSelectedDistrict("")}
              >
                {selectedState.name}
              </button>
            </>
          )}
          {selectedDistrict && (
            <>
              <ChevronRight size={14} />
              <span className="crumb active">{selectedDistrict} District</span>
            </>
          )}
          {(selectedState || selectedDistrict) && (
            <button
              type="button"
              className="btn btn-sm btn-outline"
              style={{ marginLeft: "auto" }}
              onClick={() => {
                if (selectedDistrict) setSelectedDistrict("");
                else resetToAllStates();
              }}
            >
              <ArrowLeft size={14} />
              Back
            </button>
          )}
        </nav>

        {/* Search & Filters */}
        <div className="discovery-control-panel">
          <div className="discovery-search-row">
            <div className="search-input-wrap" style={{ maxWidth: "460px" }}>
              <Search size={18} className="search-input-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search state, district, city, Araku, Gandikota, temple..."
                aria-label="Search India states, districts and destinations"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="category-pills" role="group" aria-label="Region type">
              {["All", "State", "Union Territory"].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`category-pill ${regionFilter === type ? "active" : ""}`}
                  onClick={() => {
                    setRegionFilter(type);
                    setSelectedStateId("");
                    setSelectedDistrict("");
                  }}
                >
                  {type === "All" ? "All 36" : type === "State" ? "28 States" : "8 UTs"}
                </button>
              ))}
              <button
                type="button"
                className={`category-pill ${onlyHiddenGems ? "active" : ""}`}
                onClick={() => setOnlyHiddenGems((p) => !p)}
              >
                <Gem size={13} style={{ display: "inline", marginRight: "5px" }} />
                Hidden Gems Only
              </button>
            </div>
          </div>

          <div className="region-chips-row">
            <span className="region-chips-label">Categories:</span>
            {INDIA_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`region-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Step 1: States & UTs Grid (when no state is selected) */}
        {!selectedState && !searchQuery.trim() && selectedCategory === "All" && !onlyHiddenGems && (
          <div className="india-states-grid">
            {filteredStates.map((st) => {
              const count = getDestinationsByState(st.id).length;
              const isAP = st.id === "andhra-pradesh";
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`india-state-card ${isAP ? "priority" : ""}`}
                  onClick={() => {
                    setSelectedStateId(st.id);
                    setSelectedDistrict("");
                  }}
                >
                  <div className="india-state-top">
                    <span className="india-state-type">
                      {isAP ? "Priority Spotlight" : st.type}
                    </span>
                    <span className="india-state-count">{count} places</span>
                  </div>
                  <h3>{st.name}</h3>
                  <p>
                    Capital: {st.capital} · {st.region} India
                  </p>
                  <span className="india-state-cta">
                    Explore districts <ChevronRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 2: Districts inside selected State */}
        {selectedState && districtsForState.length > 0 && (
          <div className="india-districts-panel">
            <div className="region-chips-row">
              <span className="region-chips-label">
                {selectedState.name} Districts ({districtsForState.length}):
              </span>
              <button
                type="button"
                className={`region-chip ${selectedDistrict === "" ? "active" : ""}`}
                onClick={() => setSelectedDistrict("")}
              >
                All Districts
              </button>
              {districtsForState.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  className={`region-chip ${selectedDistrict === dist ? "active" : ""}`}
                  onClick={() =>
                    setSelectedDistrict((prev) => (prev === dist ? "" : dist))
                  }
                >
                  {dist}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Destinations Grid */}
        {(selectedState || searchQuery.trim() || selectedCategory !== "All" || onlyHiddenGems) && (
          <div>
            <div className="india-results-header">
              <h3>
                {selectedState ? selectedState.name : "Filtered Destinations"}{" "}
                {selectedDistrict ? `· ${selectedDistrict}` : ""}{" "}
                <span style={{ color: "var(--color-muted)", fontWeight: 500, fontSize: "1rem" }}>
                  ({visibleDestinations.length} destinations)
                </span>
              </h3>
            </div>

            {visibleDestinations.length === 0 ? (
              <div className="empty-state">
                <h3>No matching destinations found</h3>
                <p>
                  Try clearing your district or category filter, or explore all 28 states &amp; 8
                  Union Territories.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedDistrict("");
                    setSelectedCategory("All");
                    setOnlyHiddenGems(false);
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="explore-grid">
                {visibleDestinations.map((dest) => {
                  const saveId = `india-${dest.id}`;
                  const isSaved = savedIds.includes(saveId);
                  return (
                    <article key={dest.id} className="india-dest-card">
                      <div className="india-dest-top">
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          <span className="day-pill">{dest.category}</span>
                          {dest.hiddenGem && (
                            <span className="gem-badge">
                              <Sparkles size={11} /> Hidden Gem
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          className={`save-icon-btn inline-heart ${isSaved ? "saved" : ""}`}
                          aria-label={isSaved ? `Remove ${dest.name}` : `Save ${dest.name}`}
                          onClick={() =>
                            toggleSaveDestination({
                              id: saveId,
                              name: dest.name,
                              country: `${dest.district}, India`,
                              image: dest.images?.[0]?.url || "/images/hero-travel.jpg",
                              shortDescription: dest.description,
                            })
                          }
                        >
                          <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                        </button>
                      </div>

                      <h3>{dest.name}</h3>
                      <p className="india-dest-loc">
                        <MapPin size={13} />
                        {dest.district} · {dest.city}
                      </p>
                      {dest.regionNote && (
                        <span className="india-region-note">{dest.regionNote}</span>
                      )}
                      <p className="india-dest-desc">{dest.description}</p>
                      {dest.bestSeason?.length > 0 && (
                        <span className="india-dest-season">
                          Best Season (Est.): {dest.bestSeason.join(", ")}
                        </span>
                      )}

                      <div className="india-dest-actions">
                        <Link
                          href={`/destination/${dest.id}`}
                          className="btn btn-sm btn-primary"
                        >
                          View Details
                          <ExternalLink size={13} />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => onPlanDestination?.(dest.name, "India")}
                        >
                          Plan Trip
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
