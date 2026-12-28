"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Wallet,
  Heart,
  Share2,
  ExternalLink,
  ImageOff,
  Utensils,
  BedDouble,
  Compass,
  CloudSun,
  Info,
  Sparkles,
} from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PlaceMap from "./PlaceMap";
import ReviewsSection from "./ReviewsSection";
import { useApp } from "@/context/AppContext";
import { getIndiaStateById } from "@/data/indiaData";
import { useRouter } from "next/navigation";

export default function DestinationDetailClient({ baseDest }) {
  const router = useRouter();
  const {
    savedDestinations,
    toggleSaveDestination,
    trips,
    saveTrip,
    settings,
    showToast,
  } = useApp();

  const [details, setDetails] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState({});

  const stateObj = baseDest?.stateId ? getIndiaStateById(baseDest.stateId) : null;
  const saveId = baseDest ? `dest-${baseDest.id}` : "";
  const isSaved = savedDestinations.some(
    (s) => s.id === saveId || s.id === `india-${baseDest?.id}` || s.id === baseDest?.id
  );

  useEffect(() => {
    if (!baseDest) return;
    let active = true;
    setLoading(true);

    async function enrich() {
      try {
        // Resolve real coordinates first if not locally stored
        let lat = baseDest.coordinates?.lat ?? null;
        let lon = baseDest.coordinates?.lon ?? null;
        let resolvedTitle = baseDest.wikiQuery || baseDest.name;

        const searchRes = await fetch(
          `/api/weather?q=${encodeURIComponent(
            `${baseDest.wikiQuery || baseDest.name}, ${stateObj?.name || baseDest.country}`
          )}`
        ).catch(() => null);

        if (searchRes && searchRes.ok) {
          const wJson = await searchRes.json();
          if (active) setWeather(wJson);
          if ((lat === null || lon === null) && wJson?.coordinates) {
            lat = wJson.coordinates.lat;
            lon = wJson.coordinates.lon;
          }
        }

        // Fall back to OpenStreetMap discover if still missing coordinates
        if (lat === null || lon === null) {
          const discRes = await fetch(
            `/api/discover?country=${encodeURIComponent(baseDest.country || "India")}&code=${
              baseDest.country === "India" ? "IN" : ""
            }&q=${encodeURIComponent(baseDest.wikiQuery || baseDest.name)}`
          ).catch(() => null);
          if (discRes && discRes.ok) {
            const dJson = await discRes.json();
            const first = dJson?.places?.[0];
            if (first?.lat && first?.lon) {
              lat = first.lat;
              lon = first.lon;
              resolvedTitle = first.wikiTitle || resolvedTitle;
            }
          }
        }

        if (lat !== null && lon !== null) {
          const pdRes = await fetch(
            `/api/place-details?title=${encodeURIComponent(
              resolvedTitle
            )}&lat=${lat}&lon=${lon}&lang=${settings.language || "en"}&localCurrency=${
              baseDest.country === "India" ? "INR" : "USD"
            }&homeCurrency=${settings.homeCurrency || "USD"}`
          ).catch(() => null);
          if (pdRes && pdRes.ok) {
            const pdJson = await pdRes.json();
            if (active) setDetails(pdJson.details);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    enrich();
    return () => {
      active = false;
    };
  }, [baseDest, stateObj, settings.language, settings.homeCurrency]);

  if (!baseDest) {
    return (
      <>
        <Navbar savedCount={savedDestinations.length} tripsCount={trips.length} />
        <main className="section">
          <div className="container">
            <div className="empty-state">
              <h1>Destination not found</h1>
              <p>We could not find a destination record matching this URL.</p>
              <Link href="/#explore-india" className="btn btn-primary">
                <ArrowLeft size={16} /> Back to Explore India
              </Link>
            </div>
          </div>
        </main>
        <Footer onSelectDestination={() => router.push("/#planner")} />
      </>
    );
  }

  const photos = [
    ...(Array.isArray(baseDest.images)
      ? baseDest.images.map((img) =>
          typeof img === "string"
            ? { url: img, title: baseDest.name, attribution: "Curated destination media", license: "" }
            : img
        )
      : []),
    ...(details?.photos || []),
  ];

  const activePhoto = photos[selectedPhotoIdx] || photos[0] || null;
  const coords = details?.coordinates || baseDest.coordinates;
  const verifiedAddr =
    baseDest.address ||
    details?.address?.formatted ||
    null;

  const handleShare = () => {
    const text = `Check out ${baseDest.name} (${baseDest.district ? `${baseDest.district}, ` : ""}${stateObj?.name || baseDest.country}) on TRAVIO: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: baseDest.name, text, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast("Destination link copied to clipboard");
    }
  };

  const handleSaveDirections = (directionsUrl, originLabel, mode) => {
    saveTrip({
      id: `route-${baseDest.id}-${Date.now()}`,
      title: `Route to ${baseDest.name}`,
      destination: baseDest.name,
      startingLocation: originLabel,
      departureDate: new Date().toISOString().slice(0, 10),
      returnDate: new Date().toISOString().slice(0, 10),
      daysCount: 1,
      travelers: 1,
      estimatedBudget: "Route Saved",
      status: "upcoming",
      notes: `Saved ${mode} Google Maps directions: ${directionsUrl}`,
      days: [],
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <>
      <Navbar savedCount={savedDestinations.length} tripsCount={trips.length} />

      <main className="section" style={{ paddingTop: "36px" }}>
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {/* Breadcrumb */}
          <nav className="india-breadcrumbs" aria-label="Destination breadcrumb">
            <Link href="/" className="crumb">Home</Link>
            <span>/</span>
            <Link href="/#explore-india" className="crumb">Explore India</Link>
            {stateObj && (
              <>
                <span>/</span>
                <span className="crumb">{stateObj.name}</span>
              </>
            )}
            <span>/</span>
            <span className="crumb active">{baseDest.name}</span>
            <Link href="/#explore-india" className="btn btn-sm btn-outline" style={{ marginLeft: "auto" }}>
              <ArrowLeft size={14} /> Back
            </Link>
          </nav>

          {/* Title & Action Bar */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                <span className="day-pill">{baseDest.category}</span>
                {baseDest.hiddenGem && (
                  <span className="gem-badge">
                    <Sparkles size={11} /> Hidden Gem
                  </span>
                )}
              </div>
              <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: "8px" }}>
                {baseDest.name}
              </h1>
              <p className="india-dest-loc" style={{ fontSize: "0.98rem" }}>
                <MapPin size={16} />
                {[baseDest.city, baseDest.district, stateObj?.name, baseDest.country]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {baseDest.regionNote && (
                <span className="india-region-note" style={{ marginTop: "8px", display: "inline-block" }}>
                  {baseDest.regionNote}
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  toggleSaveDestination({
                    id: saveId,
                    name: baseDest.name,
                    country: [baseDest.district, stateObj?.name, baseDest.country].filter(Boolean).join(", "),
                    image: activePhoto?.url || "/images/hero-travel.jpg",
                    shortDescription: baseDest.description,
                  })
                }
              >
                <Heart size={16} fill={isSaved ? "#d9415d" : "none"} color={isSaved ? "#d9415d" : "currentColor"} />
                {isSaved ? "Saved" : "Save Destination"}
              </button>

              <button type="button" className="btn btn-outline" onClick={handleShare}>
                <Share2 size={16} /> Share
              </button>

              <Link href="/#planner" className="btn btn-primary">
                <Sparkles size={16} /> Plan Trip Here
              </Link>
            </div>
          </div>

          {/* Genuine Photo Gallery */}
          <div className="gallery-shell">
            {activePhoto && !failedUrls[activePhoto.url] ? (
              <div className="gallery-main" style={{ height: "420px" }}>
                <img
                  src={activePhoto.url}
                  alt={baseDest.name}
                  onError={() =>
                    setFailedUrls((p) => ({ ...p, [activePhoto.url]: true }))
                  }
                />
              </div>
            ) : (
              <div className="gallery-placeholder" style={{ height: "320px" }}>
                <ImageOff size={36} color="var(--color-muted)" />
                <span>
                  {loading
                    ? "Searching Wikimedia Commons for genuine destination photographs..."
                    : "Verified photograph currently unavailable for this destination."}
                </span>
              </div>
            )}

            {photos.length > 1 && (
              <div className="gallery-thumbs">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.url}
                    type="button"
                    className={`gallery-thumb-btn ${idx === selectedPhotoIdx ? "active" : ""}`}
                    onClick={() => setSelectedPhotoIdx(idx)}
                  >
                    <img src={photo.url} alt={`${baseDest.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            {activePhoto && (
              <div className="photo-attribution">
                <span>
                  Photo Credit: {activePhoto.attribution || "Wikimedia Commons"}{" "}
                  {activePhoto.license ? `(${activePhoto.license})` : ""}
                </span>
                {activePhoto.descriptionUrl && (
                  <a href={activePhoto.descriptionUrl} target="_blank" rel="noopener noreferrer">
                    View Source <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Description & Overview */}
          <div className="info-panel" style={{ background: "var(--color-surface)" }}>
            <h2 style={{ fontSize: "1.35rem", marginBottom: "10px" }}>About {baseDest.name}</h2>
            <p style={{ lineHeight: 1.75, marginBottom: "12px" }}>{baseDest.description}</p>
            {details?.summary && details.summary !== baseDest.description && (
              <p style={{ lineHeight: 1.75, color: "var(--color-muted)" }}>{details.summary}</p>
            )}
          </div>

          {/* Verified Key Facts */}
          <div className="detail-meta-grid">
            <div className="detail-meta-card">
              <span className="meta-stat-label">Verified Address</span>
              <p>{verifiedAddr || "Address unavailable in public records"}</p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">Coordinates</span>
              <p>
                {coords
                  ? `${Number(coords.lat).toFixed(5)}°, ${Number(coords.lon).toFixed(5)}°`
                  : "Coordinates unavailable"}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">Opening Hours</span>
              <p>
                <Clock size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {baseDest.openingHours || details?.openingHours || "Unavailable — verify locally"}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">Entry Fee</span>
              <p>
                <Wallet size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {baseDest.entryFee ||
                  details?.entryFee?.localText ||
                  "Unavailable — check official tourism site"}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">Best Season (Estimated)</span>
              <p>
                <Calendar size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {baseDest.bestSeason?.length
                  ? baseDest.bestSeason.join(", ")
                  : details?.estimatedBestTime || "Seasonal info unavailable"}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">Live Weather</span>
              <p>
                <CloudSun size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {weather?.isLiveWeather && weather.current
                  ? `${weather.current.temperatureC}°C · ${weather.current.condition} (Open-Meteo)`
                  : "Live weather unavailable"}
              </p>
            </div>
          </div>

          {loading && (
            <div className="inline-loading-bar">
              <span className="spinner spinner-dark" aria-hidden="true" />
              <span>Fetching live Wikipedia, Wikimedia Commons &amp; OpenStreetMap data...</span>
            </div>
          )}

          {/* Interactive Map & Google Maps Directions */}
          {coords && (
            <div className="info-panel" style={{ background: "var(--color-surface)", display: "flex", flexDirection: "column", gap: "14px" }}>
              <h2 style={{ fontSize: "1.3rem" }}>Interactive Map &amp; Google Maps Directions</h2>
              <PlaceMap
                lat={Number(coords.lat)}
                lon={Number(coords.lon)}
                name={baseDest.name}
                address={verifiedAddr || ""}
                nearbyAttractions={details?.nearby?.attractions || []}
                nearbyRestaurants={details?.nearby?.restaurants || []}
                nearbyHotels={details?.nearby?.hotels || []}
                showDirectionsBar
                onSaveDirections={handleSaveDirections}
              />
            </div>
          )}

          {/* Nearby Attractions, Dining & Hotels */}
          {details?.nearby && (
            <div className="highlights-trio">
              <div className="info-panel">
                <h4><Compass size={16} color="var(--color-accent)" /> Nearby Attractions</h4>
                {details.nearby.attractions?.length ? (
                  <ul className="info-list">
                    {details.nearby.attractions.map((item) => (
                      <li key={`${item.name}-${item.distanceKm}`}>
                        {item.name} <strong>({item.distanceKm} km)</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>None indexed within 20 km.</p>
                )}
              </div>

              <div className="info-panel">
                <h4><Utensils size={16} color="var(--color-accent)" /> Nearby Restaurants</h4>
                {details.nearby.restaurants?.length ? (
                  <ul className="info-list">
                    {details.nearby.restaurants.map((item) => (
                      <li key={`${item.name}-${item.distanceKm}`}>
                        {item.name} <strong>({item.distanceKm} km)</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>None indexed within 20 km.</p>
                )}
              </div>

              <div className="info-panel">
                <h4><BedDouble size={16} color="var(--color-accent)" /> Nearby Hotels</h4>
                {details.nearby.hotels?.length ? (
                  <ul className="info-list">
                    {details.nearby.hotels.map((item) => (
                      <li key={`${item.name}-${item.distanceKm}`}>
                        {item.name} <strong>({item.distanceKm} km)</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>None indexed within 20 km.</p>
                )}
              </div>
            </div>
          )}

          {/* Genuine User Reviews & Ratings */}
          <ReviewsSection destinationSlug={baseDest.id} destinationName={baseDest.name} />

          <div className="fallback-lang-note">
            <Info size={14} />
            <span>
              Unverified addresses, entry fees, and opening hours are never fabricated. Always confirm
              timings and tickets with official local authorities before traveling.
            </span>
          </div>
        </div>
      </main>

      <Footer onSelectDestination={() => router.push("/#planner")} />
    </>
  );
}
