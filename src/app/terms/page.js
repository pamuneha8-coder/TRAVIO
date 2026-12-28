import Link from "next/link";

export const metadata = { title: "Terms and Conditions — TRAVIO" };

export default function TermsPage() {
  return (
    <main className="section">
      <div className="container" style={{ maxWidth: "760px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <h1>Terms &amp; Conditions</h1>
        <p style={{ color: "var(--color-muted)" }}>
          TRAVIO provides travel discovery, itinerary planning, and indicative budget tools. Entry fees,
          opening hours, transport fares, exchange rates, and festival dates labeled as estimated or
          unverified must be confirmed directly with official tourism boards and service operators before travel.
        </p>
        <h3>User Reviews &amp; Content</h3>
        <p style={{ color: "var(--color-muted)" }}>
          Users submitting reviews agree to post truthful, respectful experiences. Administrators reserve
          the right to moderate abusive or spam submissions.
        </p>
        <Link href="/" className="btn btn-primary" style={{ width: "fit-content" }}>
          Return to TRAVIO
        </Link>
      </div>
    </main>
  );
}
