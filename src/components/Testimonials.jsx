"use client";

import { Star, Quote } from "lucide-react";
import { SAMPLE_TESTIMONIALS } from "@/data/travelData";

export default function Testimonials() {
  return (
    <section className="section section-secondary" aria-labelledby="testimonials-heading">
      <div className="container">
        <div className="section-header centered">
          <span className="section-eyebrow">
            <Star size={13} />
            Traveler Stories (Sample Preview)
          </span>
          <h2 id="testimonials-heading" className="section-title">
            Designed for journeys you&apos;ll remember for years.
          </h2>
          <p className="section-subtitle">
            Preview stories illustrating how TRAVIO helps travelers organize thoughtful,
            unhurried itineraries.
          </p>
        </div>

        <div className="testimonials-grid">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <article key={item.id} className="testimonial-card">
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "14px",
                  }}
                >
                  <Quote size={22} color="var(--color-accent)" />
                  <div style={{ display: "flex", gap: "3px" }} aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={14}
                        fill="#e5a93c"
                        color="#e5a93c"
                      />
                    ))}
                  </div>
                </div>
                <p className="testimonial-quote">&ldquo;{item.quote}&rdquo;</p>
              </div>

              <div className="testimonial-author">
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "var(--color-accent)",
                    background: "var(--color-accent-light)",
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {item.trip}
                </span>
              </div>
            </article>
          ))}
        </div>

        <p className="sample-disclaimer">
          Note: These testimonials are sample preview content displayed until verified
          traveler reviews are collected.
        </p>
      </div>
    </section>
  );
}
