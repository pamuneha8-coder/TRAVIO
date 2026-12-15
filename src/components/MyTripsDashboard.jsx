"use client";

import { useState } from "react";
import {
  Briefcase,
  Calendar,
  Users,
  Wallet,
  Eye,
  Pencil,
  Trash2,
  Heart,
  Sparkles,
  X,
  RotateCcw,
  MapPin,
  Share2,
  Lock,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function MyTripsDashboard({
  trips,
  savedDestinations,
  onUpdateTrip,
  onDeleteTrip,
  onRemoveSaved,
  onPlanDestination,
  onRestoreSamples,
}) {
  const { isFirebaseConfigured, isPrivateUnlocked, openAuthModal, showToast } = useApp();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [viewingTrip, setViewingTrip] = useState(null);
  const [editingTrip, setEditingTrip] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editError, setEditError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const upcomingTrips = trips.filter((t) => t.status !== "previous");
  const previousTrips = trips.filter((t) => t.status === "previous");

  const startEditing = (trip) => {
    setEditingTrip(trip);
    setEditForm({
      title: trip.title || "",
      destination: trip.destination || "",
      departureDate: trip.departureDate || "",
      returnDate: trip.returnDate || "",
      travelers: trip.travelers || 1,
      estimatedBudget: trip.estimatedBudget || "",
      status: trip.status || "upcoming",
      notes: trip.notes || "",
    });
    setEditError("");
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.destination.trim()) {
      setEditError("Trip title and destination are required.");
      return;
    }
    if (
      editForm.departureDate &&
      editForm.returnDate &&
      new Date(editForm.returnDate) < new Date(editForm.departureDate)
    ) {
      setEditError("Return date cannot be earlier than departure date.");
      return;
    }
    const travelersCount = Number(editForm.travelers);
    if (!Number.isInteger(travelersCount) || travelersCount < 1 || travelersCount > 20) {
      setEditError("Travelers must be between 1 and 20.");
      return;
    }

    onUpdateTrip(editingTrip.id, {
      ...editForm,
      title: editForm.title.trim(),
      destination: editForm.destination.trim(),
      travelers: travelersCount,
    });
    setEditingTrip(null);
  };

  const renderTripCard = (trip) => (
    <article key={trip.id} className="trip-card">
      <div className="trip-card-top">
        <div>
          <h3 style={{ fontSize: "1.14rem", marginBottom: "4px" }}>{trip.title}</h3>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "0.86rem",
              color: "var(--color-muted)",
            }}
          >
            <MapPin size={13} />
            {trip.startingLocation ? `${trip.startingLocation} → ` : ""}
            {trip.destination}
          </span>
        </div>

        <span
          className={`trip-status-pill ${
            trip.status === "previous" ? "previous" : "upcoming"
          }`}
        >
          {trip.status === "previous" ? "Previous" : "Upcoming"}
        </span>
      </div>

      <div className="trip-meta-list">
        <span className="trip-meta-item">
          <Calendar size={14} />
          {trip.departureDate} – {trip.returnDate}
        </span>
        <span className="trip-meta-item">
          <Users size={14} />
          {trip.travelers} {trip.travelers === 1 ? "Traveler" : "Travelers"}
        </span>
        <span className="trip-meta-item">
          <Wallet size={14} />
          {trip.estimatedBudget}
        </span>
      </div>

      {trip.notes && (
        <p
          style={{
            fontSize: "0.86rem",
            color: "var(--color-text)",
            background: "var(--color-bg-secondary)",
            padding: "9px 12px",
            borderRadius: "10px",
          }}
        >
          {trip.notes}
        </p>
      )}

      <div className="trip-card-actions">
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => setViewingTrip(trip)}
        >
          <Eye size={14} />
          View Details
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => {
            const text = `TRAVIO Trip: ${trip.title} (${trip.destination}) · ${trip.departureDate} to ${trip.returnDate} · Est. ${trip.estimatedBudget}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
          }}
        >
          <Share2 size={14} />
          WhatsApp
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => startEditing(trip)}
        >
          <Pencil size={14} />
          Edit
        </button>

        {confirmDeleteId === trip.id ? (
          <>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: "var(--color-danger)", color: "#fff" }}
              onClick={() => {
                onDeleteTrip(trip.id);
                setConfirmDeleteId(null);
              }}
            >
              Confirm Delete
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => setConfirmDeleteId(null)}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ color: "var(--color-danger)" }}
            onClick={() => setConfirmDeleteId(trip.id)}
          >
            <Trash2 size={14} />
            Delete
          </button>
        )}
      </div>
    </article>
  );

  return (
    <section id="my-trips" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Briefcase size={13} />
            My Trips Dashboard
          </span>
          <h2 className="section-title">Your upcoming journeys & saved places.</h2>
          <p className="section-subtitle">
            Manage generated itineraries, update dates or travel notes, revisit past
            escapes, and keep your dream destinations organized in browser storage.
          </p>
        </div>

        <div className="dashboard-shell">
          {!isPrivateUnlocked && isFirebaseConfigured ? (
            <div className="empty-state">
              <Lock size={28} color="var(--color-primary)" />
              <h3>Sign in to view your private My Trips Dashboard</h3>
              <p>
                Your saved trips, wishlist destinations, and notes are securely isolated per
                account in Cloud Firestore.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => openAuthModal("login")}>
                Sign In to Access My Trips
              </button>
            </div>
          ) : (
            <>
          <div className="dashboard-tabs">
            <div className="tab-group" role="tablist" aria-label="My trips sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "upcoming"}
                className={`tab-btn ${activeTab === "upcoming" ? "active" : ""}`}
                onClick={() => setActiveTab("upcoming")}
              >
                Upcoming Trips ({upcomingTrips.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "previous"}
                className={`tab-btn ${activeTab === "previous" ? "active" : ""}`}
                onClick={() => setActiveTab("previous")}
              >
                Previous Trips ({previousTrips.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "saved"}
                className={`tab-btn ${activeTab === "saved" ? "active" : ""}`}
                onClick={() => setActiveTab("saved")}
              >
                Saved Destinations ({savedDestinations.length})
              </button>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {trips.length === 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={onRestoreSamples}
                >
                  <RotateCcw size={14} />
                  Load Sample Trips
                </button>
              )}
              <a href="#planner" className="btn btn-sm btn-primary">
                <Sparkles size={14} />
                Plan New Trip
              </a>
            </div>
          </div>

          {activeTab === "upcoming" &&
            (upcomingTrips.length > 0 ? (
              <div className="trips-grid">{upcomingTrips.map(renderTripCard)}</div>
            ) : (
              <div className="empty-state">
                <h3>No upcoming trips yet</h3>
                <p>
                  Create a personalized itinerary using the Smart Trip Planner above and
                  save it here to track dates and details.
                </p>
                <a href="#planner" className="btn btn-primary btn-sm">
                  Create Your First Trip
                </a>
              </div>
            ))}

          {activeTab === "previous" &&
            (previousTrips.length > 0 ? (
              <div className="trips-grid">{previousTrips.map(renderTripCard)}</div>
            ) : (
              <div className="empty-state">
                <h3>No previous trips logged</h3>
                <p>
                  Trips with past dates or itineraries marked as previous will appear
                  here as your travel archive.
                </p>
              </div>
            ))}

          {activeTab === "saved" &&
            (savedDestinations.length > 0 ? (
              <div className="trips-grid">
                {savedDestinations.map((dest) => (
                  <article
                    key={dest.id}
                    className="trip-card"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "110px 1fr",
                      gap: "16px",
                      alignItems: "center",
                    }}
                  >
                    <img
                      src={dest.image}
                      alt={dest.name}
                      style={{
                        width: "110px",
                        height: "92px",
                        borderRadius: "12px",
                        objectFit: "cover",
                      }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div>
                        <h3 style={{ fontSize: "1.08rem" }}>{dest.name}</h3>
                        <span style={{ fontSize: "0.83rem", color: "var(--color-muted)" }}>
                          {dest.country}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => onPlanDestination(dest.name)}
                        >
                          Plan Trip
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => onRemoveSaved(dest.id)}
                        >
                          <Heart size={13} fill="#d9415d" color="#d9415d" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No saved destinations yet</h3>
                <p>
                  Tap the heart icon on any destination in Popular Destinations or
                  Explore to bookmark ideas for later.
                </p>
                <a href="#destinations" className="btn btn-outline btn-sm">
                  Browse Destinations
                </a>
              </div>
            ))}
            </>
          )}
        </div>
      </div>

      {/* Trip Details Modal */}
      {viewingTrip && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trip-view-title"
          onClick={() => setViewingTrip(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="trip-status-pill upcoming" style={{ marginBottom: "6px", display: "inline-block" }}>
                  {viewingTrip.destination} · {viewingTrip.daysCount || viewingTrip.days?.length || 1} Days
                </span>
                <h3 id="trip-view-title" style={{ fontSize: "1.4rem" }}>
                  {viewingTrip.title}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close trip details"
                onClick={() => setViewingTrip(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <p style={{ color: "var(--color-muted)" }}>{viewingTrip.overview}</p>

              <div className="trip-meta-list" style={{ background: "var(--color-bg-secondary)", padding: "14px", borderRadius: "12px" }}>
                <span className="trip-meta-item">
                  <Calendar size={14} />
                  {viewingTrip.departureDate} to {viewingTrip.returnDate}
                </span>
                <span className="trip-meta-item">
                  <Users size={14} />
                  {viewingTrip.travelers} {viewingTrip.travelers === 1 ? "Traveler" : "Travelers"}
                </span>
                <span className="trip-meta-item">
                  <Wallet size={14} />
                  Est. {viewingTrip.estimatedBudget}
                </span>
              </div>

              {viewingTrip.days && viewingTrip.days.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <h4>Day-by-Day Plan</h4>
                  {viewingTrip.days.map((d) => (
                    <div key={d.day} className="day-card">
                      <span className="day-pill">Day {d.day}</span>
                      <strong>{d.title}</strong>
                      <p style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                        <strong>Morning:</strong> {d.morning}
                      </p>
                      <p style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                        <strong>Afternoon:</strong> {d.afternoon}
                      </p>
                      <p style={{ fontSize: "0.88rem", color: "var(--color-muted)" }}>
                        <strong>Evening:</strong> {d.evening}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Trip Modal */}
      {editingTrip && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trip-edit-title"
          onClick={() => setEditingTrip(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="trip-edit-title" style={{ fontSize: "1.3rem" }}>
                Edit Trip Details
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close edit trip modal"
                onClick={() => setEditingTrip(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form className="modal-body" onSubmit={handleSaveEdit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {editError && (
                <p className="field-error" role="alert">
                  {editError}
                </p>
              )}

              <div className="form-field">
                <label htmlFor="edit-title" className="form-label">
                  Trip Title
                </label>
                <input
                  id="edit-title"
                  type="text"
                  className="form-control"
                  value={editForm.title}
                  onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div className="form-field">
                  <label htmlFor="edit-destination" className="form-label">
                    Destination
                  </label>
                  <input
                    id="edit-destination"
                    type="text"
                    className="form-control"
                    value={editForm.destination}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, destination: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-status" className="form-label">
                    Trip Status
                  </label>
                  <select
                    id="edit-status"
                    className="form-control"
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="previous">Previous</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div className="form-field">
                  <label htmlFor="edit-depart" className="form-label">
                    Departure Date
                  </label>
                  <input
                    id="edit-depart"
                    type="date"
                    className="form-control"
                    value={editForm.departureDate}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, departureDate: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-return" className="form-label">
                    Return Date
                  </label>
                  <input
                    id="edit-return"
                    type="date"
                    className="form-control"
                    value={editForm.returnDate}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, returnDate: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div className="form-field">
                  <label htmlFor="edit-travelers" className="form-label">
                    Travelers
                  </label>
                  <input
                    id="edit-travelers"
                    type="number"
                    min={1}
                    max={20}
                    className="form-control"
                    value={editForm.travelers}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, travelers: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-budget" className="form-label">
                    Estimated Budget
                  </label>
                  <input
                    id="edit-budget"
                    type="text"
                    className="form-control"
                    value={editForm.estimatedBudget}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, estimatedBudget: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="edit-notes" className="form-label">
                  Trip Notes
                </label>
                <textarea
                  id="edit-notes"
                  rows={3}
                  className="form-control"
                  style={{ height: "auto", padding: "12px 14px" }}
                  placeholder="Flight reminders, restaurant bookings, packing notes..."
                  value={editForm.notes}
                  onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingTrip(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
