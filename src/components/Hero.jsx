"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Compass, MapPin, Calendar, Users, ArrowRight, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { UI_TRANSLATIONS } from "@/data/i18n";
import { HeroStagger, HeroItem } from "./MotionPrimitives";

export default function Hero({ onQuickPlan }) {
  const { settings } = useApp();
  const t = (UI_TRANSLATIONS[settings.language] || UI_TRANSLATIONS.en).hero;

  const [quickDest, setQuickDest] = useState("Araku Valley");
  const [quickDepart, setQuickDepart] = useState("2027-05-10");
  const [quickReturn, setQuickReturn] = useState("2027-05-14");
  const [quickTravelers, setQuickTravelers] = useState(2);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    onQuickPlan({
      destination: quickDest.trim() || "Araku Valley",
      departureDate: quickDepart,
      returnDate: quickReturn,
      travelers: Number(quickTravelers) || 2,
    });
  };

  return (
    <section id="home">
      <div className="hero-section">
        <motion.div
          className="hero-bg"
          style={{ backgroundImage: "url('/images/hero-travel.jpg')" }}
          initial={{ scale: 1.02 }}
          animate={{ scale: 1.1 }}
          transition={{ duration: 18, ease: "easeOut", repeat: Infinity, repeatType: "reverse" }}
          role="img"
          aria-label="Sunlit coastal cliffs overlooking deep azure waters"
        />
        <div className="hero-overlay" />

        <div className="container">
          <HeroStagger className="hero-content">
            <HeroItem>
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>{t.tagline}</span>
              </div>
            </HeroItem>

            <HeroItem>
              <h1 className="hero-title">{t.title}</h1>
            </HeroItem>

            <HeroItem>
              <p className="hero-subtitle">{t.subtitle}</p>
            </HeroItem>

            <HeroItem>
              <div className="hero-cta-row">
                <a href="#explore-india" className="btn btn-primary btn-lg">
                  <Compass size={18} />
                  Explore India &amp; World
                </a>
                <a href="#planner" className="btn btn-ghost-light btn-lg">
                  {t.planBtn}
                  <ArrowRight size={18} />
                </a>
              </div>
            </HeroItem>
          </HeroStagger>
        </div>
      </div>

      <motion.div
        className="container floating-search-wrapper"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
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
              placeholder="Where to? (e.g., Araku, Tokyo, Paris)"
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
      </motion.div>
    </section>
  );
}
