"use client";

import { useEffect, useState } from "react";
import { X, Mail, Lock, User, Globe, Coins, AlertCircle, CheckCircle2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getCurrencyForCountry } from "@/lib/currency";
import { HOME_CURRENCIES } from "@/data/i18n";

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authInitialMode,
    isFirebaseConfigured,
    countries,
    loginWithGoogle,
    registerWithEmail,
    loginWithEmail,
    resetPassword,
  } = useApp();

  const [mode, setMode] = useState(authInitialMode || "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [homeCountryCode, setHomeCountryCode] = useState("IN");
  const [homeCurrency, setHomeCurrency] = useState("INR");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(authInitialMode || "login");
    setError("");
    setInfo("");
  }, [authInitialMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setAuthModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, setAuthModalOpen]);

  if (!authModalOpen) return null;

  const handleCountryChange = (code) => {
    setHomeCountryCode(code);
    setHomeCurrency(getCurrencyForCountry(code, countries));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode !== "reset" && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter carefully.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await loginWithEmail(email.trim(), password);
      } else if (mode === "signup") {
        await registerWithEmail({
          name: name.trim(),
          email: email.trim(),
          password,
          homeCountryCode,
          homeCurrency,
        });
      } else {
        await resetPassword(email.trim());
        setInfo("Password reset link sent. Check your inbox.");
      }
    } catch (err) {
      setError(err?.message || "Authentication failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err?.message || "Google sign-in could not be completed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={() => setAuthModalOpen(false)}
    >
      <div className="modal-panel" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="modal-kicker">TRAVIO Account · Firebase Spark</span>
            <h3 id="auth-modal-title" style={{ fontSize: "1.4rem" }}>
              {mode === "login"
                ? "Sign in to TRAVIO"
                : mode === "signup"
                ? "Create your TRAVIO account"
                : "Reset your password"}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close authentication modal"
            onClick={() => setAuthModalOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {!isFirebaseConfigured && (
            <div className="inline-error-bar" role="status" style={{ background: "#fff8eb", color: "#8a5300" }}>
              <AlertCircle size={17} />
              <span>
                Firebase environment keys (<code>NEXT_PUBLIC_FIREBASE_*</code>) are not configured in{" "}
                <code>.env.local</code> yet. You can still use TRAVIO in local browser mode, or add your
                Firebase Spark keys to enable live cloud accounts.
              </span>
            </div>
          )}

          {error && (
            <div className="inline-error-bar" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 14px",
                borderRadius: "12px",
                background: "var(--color-success-bg)",
                color: "var(--color-success)",
                fontSize: "0.88rem",
              }}
            >
              <CheckCircle2 size={16} />
              <span>{info}</span>
            </div>
          )}

          {mode !== "reset" && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleGoogle}
              disabled={submitting || !isFirebaseConfigured}
              style={{ width: "100%" }}
            >
              <Globe size={17} />
              Continue with Google
            </button>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {mode === "signup" && (
              <div className="form-field">
                <label htmlFor="auth-name" className="form-label">
                  <User size={14} /> Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="form-control"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="auth-email" className="form-label">
                <Mail size={14} /> Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== "reset" && (
              <div className="form-field">
                <label htmlFor="auth-password" className="form-label">
                  <Lock size={14} /> Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            {mode === "signup" && (
              <div className="form-field">
                <label htmlFor="auth-confirm-password" className="form-label">
                  <Lock size={14} /> Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            {mode === "signup" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-field">
                  <label htmlFor="auth-country" className="form-label">
                    <Globe size={14} /> Home Country
                  </label>
                  <select
                    id="auth-country"
                    className="form-control"
                    value={homeCountryCode}
                    onChange={(e) => handleCountryChange(e.target.value)}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="auth-currency" className="form-label">
                    <Coins size={14} /> Home Currency
                  </label>
                  <select
                    id="auth-currency"
                    className="form-control"
                    value={homeCurrency}
                    onChange={(e) => setHomeCurrency(e.target.value)}
                  >
                    {HOME_CURRENCIES.map((cur) => (
                      <option key={cur.code} value={cur.code}>
                        {cur.code} ({cur.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !isFirebaseConfigured}
              style={{ width: "100%", marginTop: "4px" }}
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : mode === "signup"
                ? "Create Account"
                : "Send Password Reset Link"}
            </button>
          </form>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px", fontSize: "0.86rem", color: "var(--color-muted)" }}>
            {mode === "login" ? (
              <>
                <button type="button" onClick={() => setMode("signup")} style={{ color: "var(--color-accent)", fontWeight: 600 }}>
                  Create new account
                </button>
                <button type="button" onClick={() => setMode("reset")} style={{ color: "var(--color-muted)" }}>
                  Forgot password?
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setMode("login")} style={{ color: "var(--color-accent)", fontWeight: 600 }}>
                Already have an account? Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
