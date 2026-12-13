"use client";

import { Compass, Sparkles, Wallet, CalendarCheck, ShieldCheck } from "lucide-react";
import { WHY_CHOOSE_FEATURES } from "@/data/travelData";

const ICON_MAP = {
  Compass,
  Sparkles,
  Wallet,
  CalendarCheck,
};

export default function WhyChooseTravio() {
  return (
    <section id="about" className="section section-secondary">
      <div className="container">
        <div className="section-header centered">
          <span className="section-eyebrow">
            <ShieldCheck size={13} />
            Why Choose Travio?
          </span>
          <h2 className="section-title">Calm clarity from first spark to boarding pass.</h2>
          <p className="section-subtitle">
            Built for travelers who value editorial curation, realistic pacing, and
            effortless organization over cluttered booking tabs.
          </p>
        </div>

        <div className="features-grid">
          {WHY_CHOOSE_FEATURES.map((feature) => {
            const IconComponent = ICON_MAP[feature.icon] || Compass;
            return (
              <article key={feature.id} className="feature-card">
                <div className="feature-icon-box">
                  <IconComponent size={23} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>

        <div className="about-banner">
          <div>
            <h3>About TRAVIO</h3>
            <p>
              Every journey begins with an idea. TRAVIO brings together smart itinerary
              generation, transparent budget modeling, and a clutter-free trip dashboard
              so modern travelers can spend less time coordinating spreadsheets and more
              time experiencing the world.
            </p>
          </div>
          <div className="about-stats">
            <div className="about-stat-box">
              <strong>8+ Regions</strong>
              <span>Curated global guides</span>
            </div>
            <div className="about-stat-box">
              <strong>Day-by-Day</strong>
              <span>Structured pacing</span>
            </div>
            <div className="about-stat-box">
              <strong>4 Tiers</strong>
              <span>Transparent budgets</span>
            </div>
            <div className="about-stat-box">
              <strong>Instant Sync</strong>
              <span>Local trip storage</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
