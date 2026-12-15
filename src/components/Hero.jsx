"use client";

import { useState } from "react";
import { Compass, MapPin, Calendar, Users, ArrowRight, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { UI_TRANSLATIONS } from "@/data/i18n";

export default function Hero({ onQuickPlan }) {
  const { settings } = useApp();
  const t = (UI_TRANSLATIONS[settings.language] || UI_TRANSLATIONS.en).hero;

  const [quickDest, setQuickDest] = useState("Paris");
  const [quickDepart, setQuickDepart] = useState("2027-05-10");
  const [quickReturn, setQuickReturn] = useState("2027-05-14");
  const [quickTravelers, setQuickTravelers] = useState(2);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    onQuickPlan({
      destination: quickDest.trim() || "Paris",
      departureDate: quickDepart,
      returnDate: quickReturn,
      travelers: Number(quickTravelers) || 2,
    });
  };

  return (
    <section id="home">
      <div className="hero-section">
        <div
          className="hero-bg"
          style={{ backgroundImage: "url('/images/hero-travel.jpg')" }}
          role="img"
          aria-label="Sunlit coastal cliffs overlooking deep azure waters"
        />
        <div className="hero-overlay" />

        <div className="container">
          <div className="hero-content">
            <div className="hero-pill">
              <Sparkles size={14} />
              <span>{t.tagline}</span>
            </div>

            <h1 className="hero-title">{t.title}</h1>

            <p className="hero-subtitle">{t.subtitle}</p>

            <div className="hero-cta-row">
              <a href="#global-discovery" className="btn btn-primary btn-lg">
                <Compass size={18} />
                {t.exploreBtn}
              </a>
              <a href="#planner" className="btn btn-ghost-light btn-lg">
                {t.planBtn}
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="container floating-search-wrapper">
        <form
          className="floating-search-card"
          onSubmit={handleQuickSubmit}
          aria-label="Quick travel planner search"
        >
          <div className="search-field">
            <label htmlFor="quick-destination">
              <MapPin size={13} />
              Destination
            </label>
            <input
              id="quick-destination"
              type="text"
              placeholder="Where to? (e.g., Tokyo, Bali, USA)"
              value={quickDest}
              onChange={(e) => setQuickDest(e.target.value)}
            />
          </div>

          <div className="search-field">
            <label htmlFor="quick-depart">
              <Calendar size={13} />
              Departure
            </label>
            <input
              id="quick-depart"
              type="date"
              value={quickDepart}
              onChange={(e) => setQuickDepart(e.target.value)}
            />
          </div>

          <div className="search-field">
            <label htmlFor="quick-return">
              <Calendar size={13} />
              Return
            </label>
            <input
              id="quick-return"
              type="date"
              value={quickReturn}
              onChange={(e) => setQuickReturn(e.target.value)}
            />
          </div>

          <div className="search-field">
            <label htmlFor="quick-travelers">
              <Users size={13} />
              Travelers
            </label>
            <select
              id="quick-travelers"
              value={quickTravelers}
              onChange={(e) => setQuickTravelers(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Traveler" : "Travelers"}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-navy btn-lg">
            Start Planning
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </section>
  );
}
