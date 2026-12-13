"use client";

import { useMemo, useState } from "react";
import { Search, Star, Clock, Heart, ArrowRight, Compass } from "lucide-react";
import { EXPLORE_CATEGORIES, EXPLORE_PLACES, POPULAR_DESTINATIONS } from "@/data/travelData";

export default function ExploreSection({
  savedIds,
  onToggleSave,
  onPlanDestination,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPlaces = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return EXPLORE_PLACES.filter((place) => {
      const matchesCategory =
        selectedCategory === "All" || place.category === selectedCategory;
      const matchesSearch =
        !query ||
        place.name.toLowerCase().includes(query) ||
        place.destinationName.toLowerCase().includes(query) ||
        place.country.toLowerCase().includes(query) ||
        place.category.toLowerCase().includes(query) ||
        place.summary.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const resolveDestinationObject = (place) => {
    const matched = POPULAR_DESTINATIONS.find(
      (d) => d.name.toLowerCase() === place.destinationName.toLowerCase()
    );
    if (matched) return matched;
    return {
      id: place.id,
      name: place.destinationName,
      country: place.country,
      image: place.image,
      shortDescription: place.summary,
      avgDailyBudget: "$180 / day",
    };
  };

  return (
    <section id="explore" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Compass size={13} />
            Explore by Interest
          </span>
          <h2 className="section-title">Filter the world by how you love to travel.</h2>
          <p className="section-subtitle">
            Search destinations or browse by landscape and pace—from serene coastal
            sanctuaries to alpine trails and historic quarters.
          </p>
        </div>

        <div className="explore-controls">
          <div className="search-input-wrap">
            <Search size={18} className="search-input-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search beaches, Alps, Rome, Kyoto..."
              aria-label="Search destinations and experiences"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="category-pills" role="group" aria-label="Filter by category">
            {EXPLORE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`category-pill ${selectedCategory === category ? "active" : ""}`}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredPlaces.length === 0 ? (
          <div className="empty-state">
            <h3>No matching places found</h3>
            <p>
              Try clearing your search or switching back to all travel categories to
              discover curated ideas.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="explore-grid">
            {filteredPlaces.map((place) => {
              const destObj = resolveDestinationObject(place);
              const isSaved = savedIds.includes(destObj.id);

              return (
                <article key={place.id} className="explore-card">
                  <div className="explore-media">
                    <img src={place.image} alt={`${place.name}, ${place.country}`} loading="lazy" />
                    <span className="explore-category-badge">{place.category}</span>
                    <button
                      type="button"
                      className={`save-icon-btn ${isSaved ? "saved" : ""}`}
                      aria-label={
                        isSaved
                          ? `Remove ${place.destinationName} from saved destinations`
                          : `Save ${place.destinationName}`
                      }
                      aria-pressed={isSaved}
                      onClick={() => onToggleSave(destObj)}
                    >
                      <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="explore-body">
                    <div className="explore-meta">
                      <span>
                        {place.destinationName}, {place.country}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontWeight: 600, color: "var(--color-primary)" }}>
                        <Star size={13} fill="#e5a93c" color="#e5a93c" />
                        {place.rating}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.12rem" }}>{place.name}</h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-muted)", flex: 1 }}>
                      {place.summary}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "10px",
                        borderTop: "1px solid var(--color-border)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "0.84rem",
                          color: "var(--color-muted)",
                        }}
                      >
                        <Clock size={14} />
                        Ideal: {place.duration}
                      </span>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => onPlanDestination(place.destinationName)}
                      >
                        Plan Trip
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
