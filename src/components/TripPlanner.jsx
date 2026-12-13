"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  Calendar,
  Users,
  Wallet,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react";
import { BUDGET_OPTIONS, PREFERENCE_OPTIONS } from "@/data/travelData";

export default function TripPlanner({
  prefill,
  onItineraryGenerated,
  isGenerating,
  setIsGenerating,
}) {
  const [destination, setDestination] = useState("Paris");
  const [startingLocation, setStartingLocation] = useState("New York");
  const [departureDate, setDepartureDate] = useState("2027-05-10");
  const [returnDate, setReturnDate] = useState("2027-05-14");
  const [travelers, setTravelers] = useState(2);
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
      nextErrors.destination = "Enter a valid destination city or country.";
    }
    if (startingLocation.trim().length < 2) {
      nextErrors.startingLocation = "Enter your departure city or airport.";
    }
    if (!departureDate) {
      nextErrors.departureDate = "Select a departure date.";
    }
    if (!returnDate) {
      nextErrors.returnDate = "Select a return date.";
    }
    if (departureDate && returnDate && new Date(returnDate) < new Date(departureDate)) {
      nextErrors.returnDate = "Return date must be on or after your departure date.";
    }
    const numTravelers = Number(travelers);
    if (!Number.isInteger(numTravelers) || numTravelers < 1 || numTravelers > 20) {
      nextErrors.travelers = "Travelers must be a whole number between 1 and 20.";
    }
    if (preferences.length === 0) {
      nextErrors.preferences = "Choose at least one travel style preference.";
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
          budgetTier,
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

  return (
    <section id="planner" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Sparkles size={13} />
            Smart Trip Planner
          </span>
          <h2 className="section-title">Design a journey shaped around your rhythm.</h2>
          <p className="section-subtitle">
            Tell us where you are heading, your dates, budget comfort, and travel style.
            TRAVIO builds a structured day-by-day itinerary in seconds.
          </p>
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
                  placeholder="e.g., Paris, Bali, Switzerland"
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
                  placeholder="e.g., New York, London, Mumbai"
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
                  Travel Budget
                </label>
                <select
                  id="planner-budget"
                  className="form-control"
                  value={budgetTier}
                  onChange={(e) => setBudgetTier(e.target.value)}
                >
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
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
                Powered by TRAVIO&apos;s server-side itinerary engine (ready for AI API key).
              </span>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Crafting Your Itinerary...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Create My Trip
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
