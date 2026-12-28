"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, MapPin, Globe, Clock, ArrowRight } from "lucide-react";
import {
  INDIA_DESTINATIONS,
  INDIA_DISTRICTS,
  INDIA_REGIONS,
} from "@/data/indiaData";
import { POPULAR_DESTINATIONS } from "@/data/travelData";
import { useApp } from "@/context/AppContext";

const RECENT_KEY = "travio_recent_searches_v1";

export default function GlobalSearchModal({ open, onClose }) {
  const router = useRouter();
  const { countries } = useApp();

  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) setRecent(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items = [];

    INDIA_DESTINATIONS.forEach((d) => {
      if (
        d.name.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      ) {
        items.push({
          type: "India Destination",
          label: d.name,
          sub: `${d.district} · ${d.category}`,
          href: `/destination/${d.id}`,
        });
      }
    });

    INDIA_REGIONS.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.capital.toLowerCase().includes(q)) {
        items.push({
          type: s.type,
          label: s.name,
          sub: `Capital: ${s.capital}`,
          href: "/#explore-india",
        });
      }
      (INDIA_DISTRICTS[s.id] || []).forEach((dist) => {
        if (dist.toLowerCase().includes(q)) {
          items.push({
            type: "District",
            label: dist,
            sub: s.name,
            href: "/#explore-india",
          });
        }
      });
    });

    POPULAR_DESTINATIONS.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)) {
        items.push({
          type: "Popular",
          label: p.name,
          sub: p.country,
          href: `/destination/${p.id}`,
        });
      }
    });

    countries.forEach((c) => {
      if (c.name.toLowerCase().includes(q)) {
        items.push({
          type: "Country",
          label: c.name,
          sub: `${c.region} · ${c.currencyCode}`,
          href: "/#global-discovery",
        });
      }
    });

    return items.slice(0, 14);
  }, [query, countries]);

  if (!open) return null;

  const commitSearch = (term, href) => {
    const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    onClose();
    router.push(href);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Global search" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: "640px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="search-input-wrap" style={{ flex: 1, maxWidth: "none" }}>
            <Search size={18} className="search-input-icon" />
            <input
              type="search"
              autoFocus
              className="search-input"
              placeholder="Search countries, states, districts, Araku, Gandikota, Paris..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="button" className="modal-close" aria-label="Close search" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {!query.trim() ? (
            <>
              {recent.length > 0 && (
                <div>
                  <span className="meta-stat-label">Recent Searches</span>
                  <div className="category-pills" style={{ marginTop: "8px" }}>
                    {recent.map((r) => (
                      <button
                        key={r}
                        type="button"
                        className="category-pill"
                        onClick={() => setQuery(r)}
                      >
                        <Clock size={12} style={{ display: "inline", marginRight: "4px" }} />
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <span className="meta-stat-label">Quick Explore</span>
                <div className="category-pills" style={{ marginTop: "8px" }}>
                  {["Araku Valley", "Gandikota", "RK Beach", "Tirumala", "Charminar", "Japan", "Paris"].map(
                    (s) => (
                      <button
                        key={s}
                        type="button"
                        className="category-pill"
                        onClick={() => setQuery(s)}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              </div>
            </>
          ) : results.length === 0 ? (
            <div className="empty-state" style={{ padding: "28px" }}>
              <h3>No matches for &ldquo;{query}&rdquo;</h3>
              <p>Try searching a country, Indian state/district, or landmark name.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {results.map((item, idx) => (
                <button
                  key={`${item.type}-${item.label}-${idx}`}
                  type="button"
                  className="global-search-item"
                  onClick={() => commitSearch(item.label, item.href)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", textAlign: "left" }}>
                    {item.type === "Country" ? (
                      <Globe size={16} color="var(--color-accent)" />
                    ) : (
                      <MapPin size={16} color="var(--color-accent)" />
                    )}
                    <div>
                      <strong style={{ display: "block", color: "var(--color-primary)" }}>
                        {item.label}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>
                        {item.type} · {item.sub}
                      </span>
                    </div>
                  </div>
                  <ArrowRight size={15} color="var(--color-muted)" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
