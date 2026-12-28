"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Gem, MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import { INDIA_DESTINATIONS, getIndiaStateById } from "@/data/indiaData";

const GEM_FILTERS = [
  "All",
  "Nature",
  "Hills",
  "Waterfalls",
  "Beaches",
  "Historical",
  "Temples",
  "Wildlife",
  "Lakes",
  "Caves",
  "Islands",
];

export default function HiddenGemsSection() {
  const [filter, setFilter] = useState("All");

  const gems = useMemo(() => {
    return INDIA_DESTINATIONS.filter((d) => {
      if (!d.hiddenGem) return false;
      if (filter === "All") return true;
      return (
        d.category === filter ||
        (Array.isArray(d.secondaryCategories) &&
          d.secondaryCategories.includes(filter))
      );
    });
  }, [filter]);

  return (
    <section id="hidden-gems" className="section section-secondary">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Gem size={13} />
            Hidden Gems Across India
          </span>
          <h2 className="section-title">
            Quiet valleys, subterranean caves &amp; unexplored horizons.
          </h2>
          <p className="section-subtitle">
            Step beyond crowded checklists with lesser-known waterfalls, ridge viewpoints,
            remote islands, and ancient caves across India.
          </p>
        </div>

        <div className="category-pills" style={{ marginBottom: "28px" }}>
          {GEM_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-pill ${filter === cat ? "active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="explore-grid">
          {gems.slice(0, 12).map((dest) => {
            const st = getIndiaStateById(dest.stateId);
            return (
              <article key={dest.id} className="india-dest-card">
                <div className="india-dest-top">
                  <span className="gem-badge">
                    <Sparkles size={11} /> Hidden Gem
                  </span>
                  <span className="day-pill">{dest.category}</span>
                </div>
                <h3>{dest.name}</h3>
                <p className="india-dest-loc">
                  <MapPin size={13} />
                  {dest.district} · {st?.name || "India"}
                </p>
                <p className="india-dest-desc">{dest.description}</p>
                <div className="india-dest-actions">
                  <Link href={`/destination/${dest.id}`} className="btn btn-sm btn-navy">
                    Explore Place
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
