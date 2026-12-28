"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { Star, Pencil, Trash2, Lock, AlertCircle } from "lucide-react";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useApp } from "@/context/AppContext";

export default function ReviewsSection({ destinationSlug, destinationName }) {
  const { user, isAdmin, openAuthModal, showToast } = useApp();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !destinationSlug) {
      setLoading(false);
      return;
    }
    const colRef = collection(db, "destinations", destinationSlug, "reviews");
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
        setReviews(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub();
  }, [destinationSlug]);

  const stats = useMemo(() => {
    const total = reviews.length;
    if (total === 0) {
      return { avg: null, total: 0, dist: [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: 0, pct: 0 })) };
    }
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    const dist = [5, 4, 3, 2, 1].map((stars) => {
      const count = reviews.filter((r) => Number(r.rating) === stars).length;
      return { stars, count, pct: Math.round((count / total) * 100) };
    });
    return { avg: (sum / total).toFixed(1), total, dist };
  }, [reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!isFirebaseConfigured || !db) {
      setFormError("Firebase Firestore is not configured yet. Connect Firebase to submit live reviews.");
      return;
    }
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (comment.trim().length < 3) {
      setFormError("Please write at least 3 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "destinations", destinationSlug, "reviews", editingId), {
          userId: user.uid,
          rating: Number(rating),
          comment: comment.trim(),
          updatedAt: new Date().toISOString(),
        });
        showToast("Review updated");
      } else {
        const revId = `rev-${Date.now()}-${user.uid.slice(0, 6)}`;
        await setDoc(doc(db, "destinations", destinationSlug, "reviews", revId), {
          userId: user.uid,
          reviewerName: user.displayName || "TRAVIO Traveler",
          rating: Number(rating),
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        });
        showToast("Thank you for sharing your verified review!");
      }
      setComment("");
      setRating(5);
      setEditingId(null);
    } catch {
      setFormError("Unable to save review. Please check permissions and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (revId) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, "destinations", destinationSlug, "reviews", revId));
      showToast("Review deleted");
    } catch {
      showToast("Unable to delete review.");
    }
  };

  return (
    <section className="info-panel" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
        <div>
          <h3 style={{ fontSize: "1.25rem" }}>Traveler Reviews &amp; Ratings</h3>
          <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>
            Only genuine user-submitted reviews are displayed for {destinationName}. No fake ratings or placeholder reviews.
          </p>
        </div>

        <div className="rating-summary-pill">
          <Star size={18} fill={stats.avg ? "#e5a93c" : "none"} color="#e5a93c" />
          <strong>{stats.avg ?? "No ratings yet"}</strong>
          <span>({stats.total} {stats.total === 1 ? "review" : "reviews"})</span>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="rating-dist-grid">
        {stats.dist.map((row) => (
          <div key={row.stars} className="rating-dist-row">
            <span>{row.stars}★</span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${row.pct}%` }} />
            </div>
            <span style={{ minWidth: "28px", textAlign: "right", color: "var(--color-muted)" }}>
              {row.count}
            </span>
          </div>
        ))}
      </div>

      {/* Write / Edit Review Form */}
      {!isFirebaseConfigured ? (
        <div className="inline-error-bar" style={{ background: "#fff8eb", color: "#8a5300" }}>
          <AlertCircle size={16} />
          <span>
            Connect Firebase Firestore (<code>NEXT_PUBLIC_FIREBASE_*</code>) to enable genuine user
            reviews and ratings.
          </span>
        </div>
      ) : !user ? (
        <div className="detail-meta-card" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}>
            <Lock size={15} /> Sign in to rate {destinationName} and share your real experience.
          </span>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => openAuthModal("login")}>
            Sign In to Review
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px", background: "var(--color-surface)", padding: "18px", borderRadius: "14px", border: "1px solid var(--color-border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="form-label">{editingId ? "Edit your rating:" : "Your rating:"}</span>
            <div style={{ display: "flex", gap: "4px" }}>
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  aria-label={`Rate ${starVal} stars`}
                  onClick={() => setRating(starVal)}
                  style={{ padding: "4px" }}
                >
                  <Star
                    size={22}
                    fill={starVal <= rating ? "#e5a93c" : "none"}
                    color={starVal <= rating ? "#e5a93c" : "#9aa5b1"}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            className="form-control"
            style={{ height: "auto", padding: "12px 14px" }}
            placeholder={`Share your genuine travel tips or experience at ${destinationName}...`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          {formError && <p className="field-error" role="alert">{formError}</p>}

          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
            {editingId && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setComment("");
                  setRating(5);
                }}
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn btn-sm btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : editingId ? "Update Review" : "Post Review"}
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      {loading ? (
        <p style={{ color: "var(--color-muted)" }}>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p style={{ color: "var(--color-muted)", fontSize: "0.9rem" }}>
          No traveler reviews yet for {destinationName}. Be the first to share a verified review after signing in.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {reviews.map((rev) => {
            const isAuthor = user && user.uid === rev.userId;
            return (
              <article key={rev.id} className="trip-card" style={{ padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                  <div>
                    <strong>{rev.reviewerName}</strong>
                    <div style={{ display: "flex", gap: "2px", marginTop: "2px" }}>
                      {Array.from({ length: Number(rev.rating) || 0 }).map((_, i) => (
                        <Star key={i} size={13} fill="#e5a93c" color="#e5a93c" />
                      ))}
                    </div>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                    {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
                <p style={{ fontSize: "0.92rem", color: "var(--color-text)" }}>{rev.comment}</p>
                {(isAuthor || isAdmin) && (
                  <div style={{ display: "flex", gap: "8px" }}>
                    {isAuthor && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => {
                          setEditingId(rev.id);
                          setRating(Number(rev.rating) || 5);
                          setComment(rev.comment || "");
                        }}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      style={{ color: "var(--color-danger)" }}
                      onClick={() => handleDelete(rev.id)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
