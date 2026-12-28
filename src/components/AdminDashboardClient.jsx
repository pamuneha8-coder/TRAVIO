"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Plus, Trash2, ArrowLeft, Sparkles } from "lucide-react";
import { collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useApp } from "@/context/AppContext";
import { INDIA_CATEGORIES, INDIA_REGIONS } from "@/data/indiaData";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useRouter } from "next/navigation";

export default function AdminDashboardClient() {
  const router = useRouter();
  const { user, isAdmin, openAuthModal, savedDestinations, trips, customDestinations, showToast } = useApp();

  const [form, setForm] = useState({
    id: "",
    name: "",
    country: "India",
    stateId: "andhra-pradesh",
    district: "",
    city: "",
    category: "Hills",
    description: "",
    imageUrl: "",
    address: "",
    openingHours: "",
    entryFee: "",
    bestSeason: "",
    hiddenGem: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSaveDestination = async (e) => {
    e.preventDefault();
    if (!db || !isAdmin) return;
    if (!form.name.trim() || !form.description.trim()) {
      showToast("Name and description are required.");
      return;
    }

    const slug = (form.id.trim() || form.name.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    setSaving(true);
    try {
      await setDoc(doc(collection(db, "customDestinations"), slug), {
        id: slug,
        name: form.name.trim(),
        country: form.country.trim() || "India",
        stateId: form.stateId || null,
        district: form.district.trim() || null,
        city: form.city.trim() || null,
        category: form.category,
        description: form.description.trim(),
        images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        address: form.address.trim() || null,
        openingHours: form.openingHours.trim() || null,
        entryFee: form.entryFee.trim() || null,
        bestSeason: form.bestSeason.trim() ? [form.bestSeason.trim()] : [],
        hiddenGem: Boolean(form.hiddenGem),
        updatedBy: user.uid,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Saved "${form.name}" to Firestore`);
      setForm({
        id: "",
        name: "",
        country: "India",
        stateId: "andhra-pradesh",
        district: "",
        city: "",
        category: "Hills",
        description: "",
        imageUrl: "",
        address: "",
        openingHours: "",
        entryFee: "",
        bestSeason: "",
        hiddenGem: false,
      });
    } catch {
      showToast("Write rejected — verify your UID exists in Firestore admins/{uid}.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (destId) => {
    if (!db || !isAdmin) return;
    try {
      await deleteDoc(doc(db, "customDestinations", destId));
      showToast("Destination removed");
    } catch {
      showToast("Unable to delete destination.");
    }
  };

  return (
    <>
      <Navbar savedCount={savedDestinations.length} tripsCount={trips.length} />

      <main className="section" style={{ minHeight: "65vh" }}>
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
            <div>
              <span className="section-eyebrow">
                <ShieldCheck size={13} /> Admin Destination Management
              </span>
              <h1 style={{ marginTop: "8px", fontSize: "2rem" }}>Administrator Console</h1>
            </div>
            <Link href="/" className="btn btn-outline btn-sm">
              <ArrowLeft size={14} /> Back to Home
            </Link>
          </div>

          {!isFirebaseConfigured ? (
            <div className="dashboard-shell">
              <div className="empty-state">
                <Lock size={28} color="var(--color-primary)" />
                <h3>Firebase Setup Required</h3>
                <p>
                  Configure <code>NEXT_PUBLIC_FIREBASE_*</code> in <code>.env.local</code>, deploy{" "}
                  <code>firestore.rules</code>, and add your Firebase UID document under{" "}
                  <code>admins/&#123;uid&#125;</code> in Firebase Console to enable admin writes.
                </p>
              </div>
            </div>
          ) : !user ? (
            <div className="dashboard-shell">
              <div className="empty-state">
                <Lock size={28} color="var(--color-primary)" />
                <h3>Administrator Sign-In Required</h3>
                <p>Normal users cannot access destination administration.</p>
                <button type="button" className="btn btn-primary" onClick={() => openAuthModal("login")}>
                  Sign In
                </button>
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="dashboard-shell">
              <div className="empty-state">
                <Lock size={28} color="var(--color-danger)" />
                <h3>Access Denied — Admins Only</h3>
                <p>
                  Your account (<code>{user.email}</code>) does not have an entry in the Firestore{" "}
                  <code>admins</code> collection.
                </p>
              </div>
            </div>
          ) : (
            <div className="dashboard-shell" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <form className="info-panel" onSubmit={handleSaveDestination}>
                <h3 style={{ marginBottom: "14px" }}>Add or Update Curated Destination</h3>
                <div className="planner-grid">
                  <div className="form-field">
                    <label className="form-label">Destination Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">State / UT</label>
                    <select
                      className="form-control"
                      value={form.stateId}
                      onChange={(e) => setForm((p) => ({ ...p, stateId: e.target.value }))}
                    >
                      {INDIA_REGIONS.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">District</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.district}
                      onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    >
                      {INDIA_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Verified Address (optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.address}
                      onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Verified Photo URL (optional)</label>
                    <input
                      type="url"
                      className="form-control"
                      value={form.imageUrl}
                      onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Verified Opening Hours</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.openingHours}
                      onChange={(e) => setForm((p) => ({ ...p, openingHours: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Verified Entry Fee</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.entryFee}
                      onChange={(e) => setForm((p) => ({ ...p, entryFee: e.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Best Season</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Oct–Mar"
                      value={form.bestSeason}
                      onChange={(e) => setForm((p) => ({ ...p, bestSeason: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-field" style={{ marginTop: "12px" }}>
                  <label className="form-label">Description *</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    style={{ height: "auto", padding: "12px 14px" }}
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "14px", flexWrap: "wrap", gap: "12px" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}>
                    <input
                      type="checkbox"
                      checked={form.hiddenGem}
                      onChange={(e) => setForm((p) => ({ ...p, hiddenGem: e.target.checked }))}
                    />
                    <Sparkles size={14} /> Mark as Hidden Gem
                  </label>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Plus size={16} /> {saving ? "Saving..." : "Save Destination"}
                  </button>
                </div>
              </form>

              <div>
                <h3 style={{ marginBottom: "14px" }}>
                  Custom Firestore Destinations ({customDestinations.length})
                </h3>
                {customDestinations.length === 0 ? (
                  <p style={{ color: "var(--color-muted)" }}>No custom destinations added yet.</p>
                ) : (
                  <div className="trips-grid">
                    {customDestinations.map((d) => (
                      <article key={d.id} className="trip-card">
                        <strong>{d.name}</strong>
                        <span style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>
                          {d.district} · {d.category}
                        </span>
                        <p style={{ fontSize: "0.88rem" }}>{d.description}</p>
                        <div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            style={{ color: "var(--color-danger)" }}
                            onClick={() => handleDelete(d.id)}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer onSelectDestination={() => router.push("/#planner")} />
    </>
  );
}
