"use client";

import { useEffect, useState } from "react";
import { Menu, X, ArrowRight, Globe, User, Settings } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGES, UI_TRANSLATIONS } from "@/data/i18n";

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
  const {
    user,
    settings,
    updateSettings,
    openAuthModal,
    setSettingsModalOpen,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = (UI_TRANSLATIONS[settings.language] || UI_TRANSLATIONS.en).nav;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: t.home, href: "#home" },
    { label: t.world, href: "#global-discovery" },
    { label: t.planner, href: "#planner" },
    { label: t.toolkit, href: "#toolkit" },
    { label: t.group, href: "#group-expenses" },
    { label: t.myTrips, href: "#my-trips", count: tripsCount + savedCount },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container navbar-inner">
        <TravioLogo />

        <nav aria-label="Primary navigation">
          <ul className="nav-links" style={{ gap: "20px" }}>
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
          <select
            aria-label="Select interface language"
            className="nav-compact-select"
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSettingsModalOpen(true)}
            title="Home country & currency settings"
          >
            <Globe size={14} />
            {settings.homeCurrency}
          </button>

          {user ? (
            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={() => setSettingsModalOpen(true)}
            >
              <User size={14} />
              {user.displayName?.split(" ")[0] || t.account}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => openAuthModal("login")}
            >
              {t.signIn}
              <ArrowRight size={14} />
            </button>
          )}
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

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", paddingTop: "8px" }}>
          <select
            aria-label="Select language"
            className="form-control"
            style={{ flex: "1 1 120px", height: "40px" }}
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setMobileOpen(false);
              setSettingsModalOpen(true);
            }}
          >
            <Settings size={14} />
            {settings.homeCurrency} / {t.account}
          </button>
        </div>

        {!user && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setMobileOpen(false);
              openAuthModal("login");
            }}
          >
            {t.signIn}
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </header>
  );
}
