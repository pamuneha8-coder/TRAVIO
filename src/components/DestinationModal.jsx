"use client";

import { useEffect } from "react";
import { X, MapPin, Calendar, Wallet, Heart, Sparkles, Utensils } from "lucide-react";

export default function DestinationModal({
  destination,
  isSaved,
  onToggleSave,
  onPlanHere,
  onClose,
}) {
  useEffect(() => {
    if (!destination) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [destination, onClose]);

  if (!destination) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dest-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontSize: "0.82rem",
                fontWeight: 600,
                color: "var(--color-accent)",
                marginBottom: "4px",
              }}
            >
              <MapPin size={14} />
              {destination.country} · {destination.region}
            </div>
            <h3 id="dest-modal-title" style={{ fontSize: "1.5rem" }}>
              {destination.name}
            </h3>
          </div>

          <button
            type="button"
            className="modal-close"
            aria-label="Close destination details"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ borderRadius: "16px", overflow: "hidden", height: "250px" }}>
            <img
              src={destination.image}
              alt={`${destination.name}, ${destination.country}`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <p style={{ color: "var(--color-text)", lineHeight: 1.68 }}>
            {destination.editorialOverview}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "12px",
              background: "var(--color-bg-secondary)",
              padding: "16px",
              borderRadius: "14px",
            }}
          >
            <div>
              <span className="meta-stat-label">Best Season</span>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, fontSize: "0.92rem", marginTop: "4px" }}>
                <Calendar size={14} color="var(--color-accent)" />
                {destination.bestTime}
              </div>
            </div>
            <div>
              <span className="meta-stat-label">Typical Daily Spend</span>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, fontSize: "0.92rem", marginTop: "4px" }}>
                <Wallet size={14} color="var(--color-accent)" />
                {destination.avgDailyBudget}
              </div>
            </div>
            <div>
              <span className="meta-stat-label">Ideal Stay</span>
              <div style={{ fontWeight: 600, fontSize: "0.92rem", marginTop: "4px" }}>
                {destination.recommendedDays} Days
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
            <div className="info-panel">
              <h4>
                <Sparkles size={16} color="var(--color-accent)" />
                Must-See Highlights
              </h4>
              <ul className="info-list">
                {destination.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="info-panel">
              <h4>
                <Utensils size={16} color="var(--color-accent)" />
                Local Flavors
              </h4>
              <ul className="info-list">
                {destination.signatureFoods.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px", paddingTop: "8px" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onToggleSave(destination)}
            >
              <Heart
                size={16}
                fill={isSaved ? "#d9415d" : "none"}
                color={isSaved ? "#d9415d" : "currentColor"}
              />
              {isSaved ? "Saved in My Trips" : "Save Destination"}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onPlanHere(destination.name)}
            >
              <Sparkles size={16} />
              Plan Trip to {destination.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
