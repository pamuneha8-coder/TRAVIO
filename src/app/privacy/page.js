import Link from "next/link";

export const metadata = { title: "Privacy Policy — TRAVIO" };

export default function PrivacyPage() {
  return (
    <main className="section">
      <div className="container" style={{ maxWidth: "760px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <h1>Privacy Policy</h1>
        <p style={{ color: "var(--color-muted)" }}>
          TRAVIO respects your privacy. This platform stores trips, saved destinations, expenses,
          and travel diary notes strictly scoped to your authenticated user ID via Firebase Cloud
          Firestore security rules (or locally in your browser when Firebase keys are not configured).
        </p>
        <h3>Data Isolation &amp; Location</h3>
        <p style={{ color: "var(--color-muted)" }}>
          Your browser geolocation is only requested when you explicitly click &ldquo;Use My Location&rdquo;
          for route distance calculations. Passwords are handled exclusively by Firebase Authentication
          and are never stored in plaintext.
        </p>
        <h3>Third-Party Public APIs</h3>
        <p style={{ color: "var(--color-muted)" }}>
          Destination details and photography are sourced from Wikipedia, Wikidata, Wikimedia Commons,
          OpenStreetMap Nominatim/Overpass, Open-Meteo, and Open Exchange Rates.
        </p>
        <Link href="/" className="btn btn-primary" style={{ width: "fit-content" }}>
          Return to TRAVIO
        </Link>
      </div>
    </main>
  );
}
