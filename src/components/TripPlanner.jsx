"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Navigation,
  Calendar,
  Users,
  Wallet,
  Sparkles,
  Check,
  AlertCircle,
  HeartHandshake,
} from "lucide-react";
import { PREFERENCE_OPTIONS } from "@/data/travelData";
import { UI_TRANSLATIONS } from "@/data/i18n";
import { useApp } from "@/context/AppContext";
import { getBudgetTiersInCurrency } from "@/lib/currency";

export default function TripPlanner({
  prefill,
  onItineraryGenerated,
  isGenerating,
  setIsGenerating,
}) {
  const { settings, ratesInfo } = useApp();
  const lang = settings.language || "en";
  const homeCurrency = settings.homeCurrency || "USD";
  const t = (UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en).planner;

  const budgetOptions = useMemo(
    () => getBudgetTiersInCurrency(homeCurrency, ratesInfo.rates),
    [homeCurrency, ratesInfo.rates]
  );

  const [destination, setDestination] = useState("Paris");
  const [startingLocation, setStartingLocation] = useState("New York");
  const [departureDate, setDepartureDate] = useState("2027-05-10");
  const [returnDate, setReturnDate] = useState("2027-05-14");
  const [travelers, setTravelers] = useState(2);
  const [tripMode, setTripMode] = useState("friends");
  const [budgetTier, setBudgetTier] = useState("moderate");
  const [preferences, setPreferences] = useState(["Food and culture", "Historical places"]);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!prefill) return;
    if (prefill.destination) setDestination(prefill.destination);
    if (prefill.departureDate) setDepartureDate(prefill.departureDate);
    if (prefill.returnDate) setReturnDate(prefill.returnDate);
    if (prefill.travelers) setTravelers(prefill.travelers);
    setErrors({});
    setApiError("");
  }, [prefill]);

  const togglePreference = (prefId) => {
    setPreferences((prev) =>
      prev.includes(prefId) ? prev.filter((item) => item !== prefId) : [...prev, prefId]
    );
    if (errors.preferences) {
      setErrors((prev) => ({ ...prev, preferences: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (destination.trim().length < 2) {
      nextErrors.destination = t.errDest;
    }
    if (startingLocation.trim().length < 2) {
      nextErrors.startingLocation = t.errOrigin;
    }
    if (!departureDate) {
      nextErrors.departureDate = t.errDates;
    }
    if (!returnDate) {
      nextErrors.returnDate = t.errDates;
    }
    if (departureDate && returnDate && new Date(returnDate) < new Date(departureDate)) {
      nextErrors.returnDate = t.errDates;
    }
    const numTravelers = Number(travelers);
    if (!Number.isInteger(numTravelers) || numTravelers < 1 || numTravelers > 20) {
      nextErrors.travelers = t.errTravelers;
    }
    if (preferences.length === 0) {
      nextErrors.preferences = t.errPrefs;
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          startingLocation: startingLocation.trim(),
          departureDate,
          returnDate,
          travelers: Number(travelers),
          tripMode,
          budgetTier,
          homeCurrency,
          preferences,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setApiError(data.error || "Could not generate itinerary. Please review your inputs.");
        return;
      }

      onItineraryGenerated(data.itinerary);
    } catch {
      setApiError("Network issue while building your itinerary. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const tripModes = [
    { id: "friends", label: t.modeFriends },
    { id: "family", label: t.modeFamily },
    { id: "couple", label: t.modeCouple },
  ];

  return (
    <section id="planner" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Sparkles size={13} />
            {t.eyebrow}
          </span>
          <h2 className="section-title">{t.title}</h2>
          <p className="section-subtitle">{t.subtitle}</p>
        </div>

        <div className="planner-layout">
          <form className="planner-card" onSubmit={handleSubmit} noValidate>
            {apiError && (
              <div
                role="alert"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  background: "var(--color-danger-bg)",
                  color: "var(--color-danger)",
                  marginBottom: "20px",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                }}
              >
                <AlertCircle size={18} />
                <span>{apiError}</span>
              </div>
            )}

            <div className="planner-grid">
              <div className="form-field">
                <label htmlFor="planner-destination" className="form-label">
                  <MapPin size={15} />
                  Destination
                </label>
                <input
                  id="planner-destination"
                  type="text"
                  className={`form-control ${errors.destination ? "has-error" : ""}`}
                  placeholder="e.g., Paris, Bali, Tokyo, Hyderabad"
                  value={destination}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    if (errors.destination) setErrors((p) => ({ ...p, destination: "" }));
                  }}
                />
                {errors.destination && (
                  <span className="field-error" role="alert">
                    {errors.destination}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="planner-origin" className="form-label">
                  <Navigation size={15} />
                  Starting Location
                </label>
                <input
                  id="planner-origin"
                  type="text"
                  className={`form-control ${errors.startingLocation ? "has-error" : ""}`}
                  placeholder="e.g., New York, London, Hyderabad"
                  value={startingLocation}
                  onChange={(e) => {
                    setStartingLocation(e.target.value);
                    if (errors.startingLocation)
                      setErrors((p) => ({ ...p, startingLocation: "" }));
                  }}
                />
                {errors.startingLocation && (
                  <span className="field-error" role="alert">
                    {errors.startingLocation}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="planner-travelers" className="form-label">
                  <Users size={15} />
                  Number of Travelers
                </label>
                <input
                  id="planner-travelers"
                  type="number"
                  min={1}
                  max={20}
                  className={`form-control ${errors.travelers ? "has-error" : ""}`}
                  value={travelers}
                  onChange={(e) => {
                    setTravelers(e.target.value);
                    if (errors.travelers) setErrors((p) => ({ ...p, travelers: "" }));
                  }}
                />
                {errors.travelers && (
                  <span className="field-error" role="alert">
                    {errors.travelers}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="planner-depart" className="form-label">
                  <Calendar size={15} />
                  Departure Date
                </label>
                <input
                  id="planner-depart"
                  type="date"
                  className={`form-control ${errors.departureDate ? "has-error" : ""}`}
                  value={departureDate}
                  onChange={(e) => {
                    setDepartureDate(e.target.value);
                    if (errors.departureDate)
                      setErrors((p) => ({ ...p, departureDate: "" }));
                  }}
                />
                {errors.departureDate && (
                  <span className="field-error" role="alert">
                    {errors.departureDate}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="planner-return" className="form-label">
                  <Calendar size={15} />
                  Return Date
                </label>
                <input
                  id="planner-return"
                  type="date"
                  className={`form-control ${errors.returnDate ? "has-error" : ""}`}
                  value={returnDate}
                  onChange={(e) => {
                    setReturnDate(e.target.value);
                    if (errors.returnDate) setErrors((p) => ({ ...p, returnDate: "" }));
                  }}
                />
                {errors.returnDate && (
                  <span className="field-error" role="alert">
                    {errors.returnDate}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="planner-budget" className="form-label">
                  <Wallet size={15} />
                  Travel Budget ({homeCurrency})
                </label>
                <select
                  id="planner-budget"
                  className="form-control"
                  value={budgetTier}
                  onChange={(e) => setBudgetTier(e.target.value)}
                >
                  {budgetOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Trip Mode Selector */}
            <div className="preferences-block">
              <div className="form-label">
                <HeartHandshake size={15} />
                {t.tripMode}
              </div>
              <div className="preferences-grid" role="group" aria-label={t.tripMode}>
                {tripModes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`pref-chip ${tripMode === m.id ? "active" : ""}`}
                    aria-pressed={tripMode === m.id}
                    onClick={() => setTripMode(m.id)}
                  >
                    {tripMode === m.id && <Check size={14} />}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="preferences-block">
              <div className="form-label">Travel Preferences (Select one or more)</div>
              <div className="preferences-grid" role="group" aria-label="Travel preferences">
                {PREFERENCE_OPTIONS.map((pref) => {
                  const isActive = preferences.includes(pref.id);
                  return (
                    <button
                      key={pref.id}
                      type="button"
                      className={`pref-chip ${isActive ? "active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => togglePreference(pref.id)}
                    >
                      {isActive && <Check size={14} />}
                      <span>{pref.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.preferences && (
                <p className="field-error" style={{ marginTop: "10px" }} role="alert">
                  {errors.preferences}
                </p>
              )}
            </div>

            <div className="planner-footer">
              <span className="planner-note">
                <Sparkles size={15} color="var(--color-accent)" />
                Costs converted in {homeCurrency} + local destination currency ({ratesInfo.isFallback ? "Cached Reference" : "Estimated Rate"}).
              </span>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {t.creatingBtn}
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    {t.createBtn}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
