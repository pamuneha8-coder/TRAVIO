"use client";

import { useEffect } from "react";
import { X, User, Globe, Coins, Languages, LogOut, ShieldCheck, Briefcase, Heart } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { HOME_CURRENCIES, LANGUAGES, UI_TRANSLATIONS } from "@/data/i18n";
import { getCurrencyForCountry } from "@/lib/currency";

export default function ProfileSettingsModal() {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    user,
    isFirebaseConfigured,
    settings,
    updateSettings,
    countries,
    trips,
    savedDestinations,
    ratesInfo,
    logout,
    openAuthModal,
    showToast,
  } = useApp();

  const t = UI_TRANSLATIONS[settings.language] || UI_TRANSLATIONS.en;

  useEffect(() => {
    if (!settingsModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSettingsModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsModalOpen, setSettingsModalOpen]);

  if (!settingsModalOpen) return null;

  const handleHomeCountryChange = (code) => {
    const countryObj = countries.find((c) => c.code === code);
    const autoCurrency = getCurrencyForCountry(code, countries);
    updateSettings({
      homeCountryCode: code,
      homeCountryName: countryObj?.name || code,
      homeCurrency: autoCurrency,
      onboarded: true,
    });
    showToast(`Home country set to ${countryObj?.name || code} (${autoCurrency})`);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={() => setSettingsModalOpen(false)}
    >
      <div className="modal-panel" style={{ maxWidth: "600px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="modal-kicker">
              <ShieldCheck size={14} /> Account & Localization
            </span>
            <h3 id="settings-modal-title" style={{ fontSize: "1.4rem" }}>
              {t.settingsTitle}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close settings modal"
            onClick={() => setSettingsModalOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* User Identity Card */}
          <div className="detail-meta-card" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="feature-icon-box" style={{ width: "44px", height: "44px" }}>
                <User size={20} />
              </div>
              <div>
                <strong style={{ display: "block", color: "var(--color-primary)" }}>
                  {user?.displayName || (isFirebaseConfigured ? "Guest Traveler" : "Local Preview Traveler")}
                </strong>
                <span style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>
                  {user?.email || (isFirebaseConfigured ? "Not signed in" : "Browser storage mode (Firebase optional)")}
                </span>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  logout();
                  setSettingsModalOpen(false);
                }}
              >
                <LogOut size={14} />
                {t.logoutBtn}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setSettingsModalOpen(false);
                  openAuthModal("login");
                }}
              >
                {t.nav.signIn}
              </button>
            )}
          </div>

          {/* Country, Currency & Language Controls */}
          <div className="detail-meta-grid">
            <div className="form-field">
              <label htmlFor="settings-country" className="form-label">
                <Globe size={15} /> Home Country
              </label>
              <select
                id="settings-country"
                className="form-control"
                value={settings.homeCountryCode}
                onChange={(e) => handleHomeCountryChange(e.target.value)}
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="settings-currency" className="form-label">
                <Coins size={15} /> Preferred Home Currency
              </label>
              <select
                id="settings-currency"
                className="form-control"
                value={settings.homeCurrency}
                onChange={(e) => {
                  updateSettings({ homeCurrency: e.target.value });
                  showToast(`Display currency updated to ${e.target.value}`);
                }}
              >
                {HOME_CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.code} · {cur.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="settings-lang" className="form-label">
              <Languages size={15} /> Interface Language
            </label>
            <select
              id="settings-lang"
              className="form-control"
              value={settings.language}
              onChange={(e) => {
                updateSettings({ language: e.target.value });
                showToast("Language preference updated");
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel} ({l.label})
                </option>
              ))}
            </select>
          </div>

          {/* Exchange Rate Transparency Info */}
          <div className="detail-meta-card">
            <span className="meta-stat-label">Exchange Rate Feed Status</span>
            <p style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}>
              Source: <strong>{ratesInfo.provider}</strong> · Last updated:{" "}
              <strong>{ratesInfo.updatedAt}</strong> ({ratesInfo.isFallback ? "Cached Offline Reference" : "Estimated Live Rates"}).
              Changing country or currency updates displays without modifying your saved trips.
            </p>
          </div>

          {/* Quick Account Summary */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <a
              href="#my-trips"
              className="detail-meta-card"
              onClick={() => setSettingsModalOpen(false)}
            >
              <span className="meta-stat-label">Saved Trips</span>
              <p style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Briefcase size={15} color="var(--color-accent)" />
                {trips.length} Trips in Dashboard
              </p>
            </a>
            <a
              href="#my-trips"
              className="detail-meta-card"
              onClick={() => setSettingsModalOpen(false)}
            >
              <span className="meta-stat-label">Saved Destinations</span>
              <p style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Heart size={15} color="#d9415d" />
                {savedDestinations.length} Bookmarked Places
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
