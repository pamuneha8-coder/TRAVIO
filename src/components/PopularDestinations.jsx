"use client";

import { Heart, MapPin, ArrowUpRight, Compass } from "lucide-react";
import { POPULAR_DESTINATIONS } from "@/data/travelData";

export default function PopularDestinations({
  savedIds,
  onToggleSave,
  onExploreDestination,
}) {
  return (
    <section id="destinations" className="section section-secondary">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Compass size={13} />
            Popular Destinations
          </span>
          <h2 className="section-title">Curated icons across continents.</h2>
          <p className="section-subtitle">
            Explore eight reader-favorite destinations with handpicked highlights,
            seasonal guidance, and instant trip-planning templates.
          </p>
        </div>

        <div className="destinations-grid">
          {POPULAR_DESTINATIONS.map((dest) => {
            const isSaved = savedIds.includes(dest.id);
            return (
              <article key={dest.id} className="destination-card">
                <div className="destination-media">
                  <img
                    src={dest.image}
                    alt={`${dest.name}, ${dest.country}`}
                    loading="lazy"
                  />
                  <button
                    type="button"
                    className={`save-icon-btn ${isSaved ? "saved" : ""}`}
                    aria-label={
                      isSaved
                        ? `Remove ${dest.name} from saved destinations`
                        : `Save ${dest.name} to destinations`
                    }
                    aria-pressed={isSaved}
                    onClick={() => onToggleSave(dest)}
                  >
                    <Heart size={17} fill={isSaved ? "currentColor" : "none"} />
                  </button>

                  <div className="destination-media-overlay">
                    <span className="destination-country">
                      <MapPin size={12} />
                      {dest.country}
                    </span>
                  </div>
                </div>

                <div className="destination-body">
                  <div className="destination-title-row">
                    <h3>{dest.name}</h3>
                    <span className="destination-budget-tag">{dest.avgDailyBudget}</span>
                  </div>
                  <p className="destination-desc">{dest.shortDescription}</p>
                  <div className="destination-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onExploreDestination(dest)}
                      style={{ width: "100%" }}
                    >
                      Explore
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
