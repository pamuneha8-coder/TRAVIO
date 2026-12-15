"use client";

import { useEffect, useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";

export function TravioLogo({ light = false }) {
  return (
    <a
      href="#home"
      className={`brand-logo ${light ? "brand-logo-light" : ""}`}
      aria-label="TRAVIO Home"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="10"
          fill={light ? "#3978D5" : "#14243A"}
        />
        <path
          d="M16 7L22.5 22.5L16 19.2L9.5 22.5L16 7Z"
          fill="#FAF9F6"
        />
        <circle cx="16" cy="15.5" r="2.1" fill="#3978D5" />
      </svg>
      <span>TRAVIO</span>
    </a>
  );
}

export default function Navbar({ savedCount = 0, tripsCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: "Home", href: "#home" },
    { label: "World Discovery", href: "#global-discovery" },
    { label: "Explore", href: "#explore" },
    { label: "Destinations", href: "#destinations" },
    { label: "My Trips", href: "#my-trips", count: tripsCount + savedCount },
    { label: "About", href: "#about" },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container navbar-inner">
        <TravioLogo />

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="nav-link">
                  {item.label}
                  {typeof item.count === "number" && item.count > 0 && (
                    <span className="nav-badge" title="Saved trips and destinations">
                      {item.count}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <a href="#planner" className="btn btn-primary btn-sm">
            Get Started
            <ArrowRight size={15} />
          </a>
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? "open" : ""}`}>
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="mobile-nav-link"
            onClick={handleLinkClick}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && item.count > 0 && (
              <span className="nav-badge">{item.count}</span>
            )}
          </a>
        ))}
        <a
          href="#planner"
          className="btn btn-primary"
          onClick={handleLinkClick}
          style={{ marginTop: "6px" }}
        >
          Get Started
          <ArrowRight size={16} />
        </a>
      </div>
    </header>
  );
}
