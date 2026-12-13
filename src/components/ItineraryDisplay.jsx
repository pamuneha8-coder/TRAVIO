"use client";

import {
  BookmarkPlus,
  CheckCircle2,
  MapPin,
  Utensils,
  Lightbulb,
  Calendar,
} from "lucide-react";

export default function ItineraryDisplay({ itinerary, onSaveTrip, isSaved }) {
  if (!itinerary) return null;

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
                Personalized Itinerary · Sample Engine
              </div>
              <h3>{itinerary.title}</h3>
              <p>{itinerary.overview}</p>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn ${isSaved ? "btn-ghost-light" : "btn-primary"}`}
                onClick={() => onSaveTrip(itinerary)}
                disabled={isSaved}
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 size={17} />
                    Saved to My Trips
                  </>
                ) : (
                  <>
                    <BookmarkPlus size={17} />
                    Save to My Trips
                  </>
                )}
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
              <span className="meta-stat-value">{itinerary.estimatedBudget}</span>
            </div>
            <div className="meta-stat">
              <span className="meta-stat-label">Travelers & Route</span>
              <span className="meta-stat-value">
                {itinerary.travelers} {itinerary.travelers === 1 ? "Guest" : "Guests"} · From{" "}
                {itinerary.startingLocation}
              </span>
            </div>
          </div>

          <div className="itinerary-body">
            <div>
              <h4 style={{ fontSize: "1.2rem", marginBottom: "16px" }}>
                Day-by-Day Schedule
              </h4>
              <div className="days-grid">
                {itinerary.days.map((dayItem) => (
                  <article key={dayItem.day} className="day-card">
                    <span className="day-pill">Day {dayItem.day}</span>
                    <h4>{dayItem.title}</h4>
                    <div className="day-slot">
                      <strong>Morning</strong>
                      <span>{dayItem.morning}</span>
                    </div>
                    <div className="day-slot">
                      <strong>Afternoon</strong>
                      <span>{dayItem.afternoon}</span>
                    </div>
                    <div className="day-slot">
                      <strong>Evening</strong>
                      <span>{dayItem.evening}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="highlights-trio">
              <div className="info-panel">
                <h4>
                  <MapPin size={17} color="var(--color-accent)" />
                  Places to Visit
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
                  Food Recommendations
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
                  Travel Tips
                </h4>
                <ul className="info-list">
                  {itinerary.travelTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
