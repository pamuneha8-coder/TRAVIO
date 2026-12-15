"use client";

import { Mail, Phone, MapPin, Globe, Instagram, Compass } from "lucide-react";
import { TravioLogo } from "./Navbar";

export default function Footer({ onSelectDestination }) {
  const quickDestinations = ["Paris", "Bali", "Switzerland", "Tokyo", "Maldives", "Kerala"];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <TravioLogo light />
            <p className="footer-tagline">
              &ldquo;Every journey begins with an idea.&rdquo; Curated travel inspiration,
              smart itinerary planning, and calm organization in one place.
            </p>
            <div className="social-row" aria-label="Social links">
              <a
                href="#home"
                className="social-btn"
                aria-label="TRAVIO Website"
                title="TRAVIO Global"
              >
                <Globe size={17} />
              </a>
              <a
                href="#explore"
                className="social-btn"
                aria-label="TRAVIO Travel Journal"
                title="Explore Journal"
              >
                <Compass size={17} />
              </a>
              <a
                href="#destinations"
                className="social-btn"
                aria-label="TRAVIO Visual Feed"
                title="Instagram"
              >
                <Instagram size={17} />
              </a>
            </div>
          </div>

          <div>
            <h4>Quick Navigation</h4>
            <ul className="footer-links">
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#planner">Smart Trip Planner</a>
              </li>
              <li>
                <a href="#global-discovery">Global Discovery</a>
              </li>
              <li>
                <a href="#explore">Explore Categories</a>
              </li>
              <li>
                <a href="#destinations">Popular Destinations</a>
              </li>
              <li>
                <a href="#my-trips">My Trips Dashboard</a>
              </li>
              <li>
                <a href="#about">About TRAVIO</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Explore Destinations</h4>
            <ul className="footer-links">
              {quickDestinations.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onSelectDestination(name)}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Contact (Placeholder)</h4>
            <ul className="footer-links">
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Mail size={15} />
                <span>hello@travio.example</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Phone size={15} />
                <span>+1 (555) 234-8910</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <MapPin size={15} />
                <span>San Francisco, CA · Global Remote</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} TRAVIO. All rights reserved.</span>
          <span>Smart Travel Planner · Built with Next.js &amp; React</span>
        </div>
      </div>
    </footer>
  );
}
