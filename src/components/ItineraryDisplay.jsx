"use client";

import { useEffect, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  MapPin,
  Utensils,
  Lightbulb,
  Calendar,
  Share2,
  Copy,
  CheckSquare,
  Square,
  Clock,
  Navigation,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { UI_TRANSLATIONS } from "@/data/i18n";

export default function ItineraryDisplay({ itinerary, onSaveTrip, isSaved }) {
  const { settings, showToast } = useApp();
  const t = (UI_TRANSLATIONS[settings.language] || UI_TRANSLATIONS.en).itinerary;

  const [packingList, setPackingList] = useState([]);

  useEffect(() => {
    setPackingList(itinerary?.packingChecklist || []);
  }, [itinerary]);

  if (!itinerary) return null;

  const togglePackItem = (id) => {
    setPackingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, packed: !item.packed } : item))
    );
  };

  const handleShareWhatsApp = () => {
    const summaryText = `TRAVIO Trip Plan: ${itinerary.title}\nDestination: ${itinerary.destination}\nDates: ${itinerary.departureDate} to ${itinerary.returnDate} (${itinerary.daysCount} Days)\nEstimated Budget: ${itinerary.estimatedBudget}${
      itinerary.estimatedBudgetLocal ? ` / ${itinerary.estimatedBudgetLocal}` : ""
    }\nHighlights: ${(itinerary.placesToVisit || []).slice(0, 3).join(", ")}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyShareLink = () => {
    // Sanitized public summary only — never exposes user IDs, email, or private notes
    const publicSummary = {
      title: itinerary.title,
      destination: itinerary.destination,
      daysCount: itinerary.daysCount,
      estimatedBudget: itinerary.estimatedBudget,
      tripMode: itinerary.tripMode,
      overview: itinerary.overview,
    };
    const token = encodeURIComponent(
      btoa(unescape(encodeURIComponent(JSON.stringify(publicSummary))))
    );
    const url = `${window.location.origin}/?sharedTrip=${token}#generated-itinerary`;
    navigator.clipboard?.writeText(url);
    showToast("Sanitized trip share link copied");
  };

  const packedCount = packingList.filter((i) => i.packed).length;

  return (
    <section id="generated-itinerary" className="section" style={{ paddingTop: "12px" }}>
      <div className="container">
        <div className="itinerary-shell">
          <div className="itinerary-banner">
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  background: "rgba(255,255,255,0.14)",
                  padding: "5px 12px",
                  borderRadius: "999px",
                  marginBottom: "12px",
                  fontWeight: 700,
                }}
              >
                <Calendar size={13} />
                {t.titleLabel} · {itinerary.tripMode ? `${itinerary.tripMode.toUpperCase()} MODE` : "SAMPLE ENGINE"}
              </div>
              <h3>{itinerary.title}</h3>
              <p>{itinerary.overview}</p>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn ${isSaved ? "btn-ghost-light" : "btn-primary"}`}
                onClick={() => onSaveTrip({ ...itinerary, packingChecklist: packingList })}
                disabled={isSaved}
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 size={17} />
                    {t.savedBtn}
                  </>
                ) : (
                  <>
                    <BookmarkPlus size={17} />
                    {t.saveBtn}
                  </>
                )}
              </button>

              <button type="button" className="btn btn-ghost-light" onClick={handleShareWhatsApp}>
                <Share2 size={16} />
                {t.shareWhatsApp}
              </button>

              <button type="button" className="btn btn-ghost-light" onClick={handleCopyShareLink}>
                <Copy size={16} />
                {t.copyLink}
              </button>
            </div>
          </div>

          <div className="itinerary-meta-row">
            <div className="meta-stat">
              <span className="meta-stat-label">Destination</span>
              <span className="meta-stat-value">{itinerary.destination}</span>
            </div>
            <div className="meta-stat">
              <span className="meta-stat-label">Duration</span>
              <span className="meta-stat-value">
                {itinerary.daysCount} {itinerary.daysCount === 1 ? "Day" : "Days"}
              </span>
            </div>
            <div className="meta-stat">
              <span className="meta-stat-label">Estimated Budget</span>
              <span className="meta-stat-value">
                {itinerary.estimatedBudget}
                {itinerary.estimatedBudgetLocal && itinerary.localCurrency !== itinerary.homeCurrency
                  ? ` (${itinerary.estimatedBudgetLocal})`
                  : ""}
              </span>
              {itinerary.exchangeRateNote && (
                <small style={{ color: "var(--color-muted)", fontSize: "0.75rem" }}>
                  {itinerary.exchangeRateNote} (Est.)
                </small>
              )}
            </div>
            <div className="meta-stat">
              <span className="meta-stat-label">Travelers &amp; Route</span>
              <span className="meta-stat-value">
                {itinerary.travelers} {itinerary.travelers === 1 ? "Guest" : "Guests"} · From{" "}
                {itinerary.startingLocation}
              </span>
            </div>
          </div>

          <div className="itinerary-body">
            <div>
              <h4 style={{ fontSize: "1.2rem", marginBottom: "16px" }}>
                {t.scheduleTitle}
              </h4>
              <div className="days-grid">
                {itinerary.days.map((dayItem) => (
                  <article key={dayItem.day} className="day-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span className="day-pill">Day {dayItem.day}</span>
                      {dayItem.estimatedDaySpend && (
                        <span style={{ fontSize: "0.76rem", color: "var(--color-muted)", fontWeight: 600 }}>
                          Est. {dayItem.estimatedDaySpend}
                        </span>
                      )}
                    </div>
                    <h4>{dayItem.title}</h4>
                    <div className="day-slot">
                      <strong>{t.morning}</strong>
                      <span>{dayItem.morning}</span>
                    </div>
                    <div className="day-slot">
                      <strong>{t.afternoon}</strong>
                      <span>{dayItem.afternoon}</span>
                    </div>
                    <div className="day-slot">
                      <strong>{t.evening}</strong>
                      <span>{dayItem.evening}</span>
                    </div>
                    {(dayItem.travelDistance || dayItem.estimatedDuration) && (
                      <div style={{ paddingTop: "8px", borderTop: "1px solid var(--color-border)", display: "flex", flexWrap: "wrap", gap: "10px", fontSize: "0.78rem", color: "var(--color-muted)" }}>
                        {dayItem.travelDistance && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <Navigation size={12} /> {dayItem.travelDistance}
                          </span>
                        )}
                        {dayItem.estimatedDuration && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <Clock size={12} /> {dayItem.estimatedDuration}
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <div className="highlights-trio">
              <div className="info-panel">
                <h4>
                  <MapPin size={17} color="var(--color-accent)" />
                  {t.placesToVisit}
                </h4>
                <ul className="info-list">
                  {itinerary.placesToVisit.map((place) => (
                    <li key={place}>{place}</li>
                  ))}
                </ul>
              </div>

              <div className="info-panel">
                <h4>
                  <Utensils size={17} color="var(--color-accent)" />
                  {t.foodRecs}
                </h4>
                <ul className="info-list">
                  {itinerary.foodRecommendations.map((food) => (
                    <li key={food}>{food}</li>
                  ))}
                </ul>
              </div>

              <div className="info-panel">
                <h4>
                  <Lightbulb size={17} color="var(--color-accent)" />
                  {t.travelTips}
                </h4>
                <ul className="info-list">
                  {itinerary.travelTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            {packingList.length > 0 && (
              <div className="info-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                  <h4 style={{ marginBottom: 0 }}>
                    {t.packingTitle} ({packedCount}/{packingList.length} packed)
                  </h4>
                  <span style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>
                    Tailored to duration, season, mode &amp; activities
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "10px" }}>
                  {packingList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePackItem(item.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        background: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        textDecoration: item.packed ? "line-through" : "none",
                        color: item.packed ? "var(--color-muted)" : "var(--color-text)",
                        fontSize: "0.88rem",
                      }}
                    >
                      {item.packed ? (
                        <CheckSquare size={17} color="var(--color-success)" />
                      ) : (
                        <Square size={17} color="var(--color-muted)" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
