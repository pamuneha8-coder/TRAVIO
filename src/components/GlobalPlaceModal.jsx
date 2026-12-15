"use client";

import { useEffect, useState } from "react";
import {
  X,
  MapPin,
  Navigation,
  Clock,
  Wallet,
  Calendar,
  Heart,
  Sparkles,
  ExternalLink,
  Utensils,
  BedDouble,
  Compass,
  ImageOff,
  Accessibility,
  Info,
} from "lucide-react";
import PlaceMap from "./PlaceMap";
import { DISCOVERY_CATEGORIES, UI_TRANSLATIONS } from "@/data/i18n";

export default function GlobalPlaceModal({
  place,
  lang = "en",
  localCurrencyCode = "USD",
  homeCurrencyCode = "USD",
  isSaved = false,
  onToggleSave,
  onPlanHere,
  onClose,
}) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [failedPhotoUrls, setFailedPhotoUrls] = useState({});

  const t = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en;

  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [place, onClose]);

  useEffect(() => {
    if (!place) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    setDetails(null);
    setSelectedPhotoIdx(0);
    setFailedPhotoUrls({});

    const params = new URLSearchParams({
      qid: place.qid || "",
      title: place.wikiTitle || place.name || "",
      lat: String(place.lat),
      lon: String(place.lon),
      file: place.wikimediaFile || "",
      lang,
      localCurrency: localCurrencyCode,
      homeCurrency: homeCurrencyCode,
      category: place.category || "famous",
    });

    fetch(`/api/place-details?${params.toString()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load details");
        if (!cancelled) setDetails(data.details);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Unable to fetch full details.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [place, lang, localCurrencyCode, homeCurrencyCode]);

  if (!place) return null;

  const localizedName = place.labels?.[lang] || place.name;
  const localizedDesc = place.descriptions?.[lang] || place.description;
  const categoryLabel =
    DISCOVERY_CATEGORIES.find((c) => c.id === place.category)?.label || place.category;

  const photos = details?.photos?.length
    ? details.photos
    : place.image
    ? [
        {
          url: place.image,
          title: localizedName,
          license: "Wikimedia Commons",
          attribution: "Wikimedia Commons contributor",
          descriptionUrl: place.wikimediaFile
            ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(place.wikimediaFile)}`
            : "",
        },
      ]
    : [];

  const activePhoto = photos[selectedPhotoIdx] || photos[0];
  const activePhotoFailed = activePhoto && failedPhotoUrls[activePhoto.url];

  const directionsHref =
    details?.directionsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-place-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-panel modal-panel-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div className="modal-kicker">
              <MapPin size={14} />
              <span>
                {[place.city, place.state, place.country].filter(Boolean).join(", ")} ·{" "}
                {categoryLabel}
              </span>
            </div>
            <h3 id="global-place-modal-title" style={{ fontSize: "1.55rem" }}>
              {localizedName}
            </h3>
          </div>

          <button
            type="button"
            className="modal-close"
            aria-label="Close destination details"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          {/* Multi-photo Genuine Gallery */}
          <div className="gallery-shell">
            {activePhoto && !activePhotoFailed ? (
              <div className="gallery-main">
                <img
                  src={activePhoto.url}
                  alt={localizedName}
                  onError={() =>
                    setFailedPhotoUrls((prev) => ({ ...prev, [activePhoto.url]: true }))
                  }
                />
              </div>
            ) : (
              <div className="gallery-placeholder">
                <ImageOff size={32} color="var(--color-muted)" />
                <span>Verified photograph unavailable for this view</span>
              </div>
            )}

            {photos.length > 1 && (
              <div className="gallery-thumbs" role="list" aria-label="Destination photos">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.url}
                    type="button"
                    className={`gallery-thumb-btn ${idx === selectedPhotoIdx ? "active" : ""}`}
                    onClick={() => setSelectedPhotoIdx(idx)}
                    aria-label={`View photo ${idx + 1} of ${localizedName}`}
                  >
                    {!failedPhotoUrls[photo.url] ? (
                      <img
                        src={photo.url}
                        alt={`${localizedName} ${idx + 1}`}
                        onError={() =>
                          setFailedPhotoUrls((prev) => ({ ...prev, [photo.url]: true }))
                        }
                      />
                    ) : (
                      <ImageOff size={16} />
                    )}
                  </button>
                ))}
              </div>
            )}

            {activePhoto && (
              <div className="photo-attribution">
                <span>
                  <strong>{t.attributionLabel}:</strong> {activePhoto.attribution} (
                  {activePhoto.license})
                </span>
                {activePhoto.descriptionUrl && (
                  <a
                    href={activePhoto.descriptionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Source <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
          </div>

          {loading && (
            <div className="inline-loading-bar">
              <span className="spinner spinner-dark" aria-hidden="true" />
              <span>Loading verified address, OpenStreetMap hours, fees, and nearby places...</span>
            </div>
          )}

          {error && (
            <div className="inline-error-bar" role="alert">
              <Info size={16} />
              <span>{error} Showing base verified Wikidata location information.</span>
            </div>
          )}

          {/* Description & Cultural/Historical Context */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {localizedDesc && (
              <p style={{ fontWeight: 600, color: "var(--color-primary)" }}>{localizedDesc}</p>
            )}
            {details?.summary && (
              <p style={{ color: "var(--color-text)", lineHeight: 1.7 }}>{details.summary}</p>
            )}
            {lang !== "en" && details && details.summaryLanguageUsed === "en" && (
              <p className="fallback-lang-note">
                <Info size={14} />
                <span>{t.translationFallbackNote}</span>
              </p>
            )}
          </div>

          {/* Key Place Metadata Grid */}
          <div className="detail-meta-grid">
            <div className="detail-meta-card">
              <span className="meta-stat-label">{t.addressLabel}</span>
              <p>{details?.address?.formatted || place.streetAddress || `${place.city || ""} ${place.country}`}</p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">{t.coordinatesLabel}</span>
              <p>
                {place.lat.toFixed(5)}°, {place.lon.toFixed(5)}°
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">{t.entryFeeLabel}</span>
              <p>
                <Wallet size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {details?.entryFee?.localText || t.unverifiedTag}
                {details?.entryFee?.homeText ? ` (${details.entryFee.homeText})` : ""}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">{t.hoursLabel}</span>
              <p>
                <Clock size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {details?.openingHours || t.unverifiedTag}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">
                {t.bestTimeLabel} <em className="est-badge">{t.estimatedTag}</em>
              </span>
              <p>
                <Calendar size={14} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
                {details?.estimatedBestTime || place.estimatedBestTime}
              </p>
            </div>

            <div className="detail-meta-card">
              <span className="meta-stat-label">
                {t.durationLabel} <em className="est-badge">{t.estimatedTag}</em>
              </span>
              <p>{details?.estimatedDuration || place.estimatedDuration}</p>
            </div>
          </div>

          <div className="detail-meta-card">
            <span className="meta-stat-label">{t.accessibilityLabel}</span>
            <p>
              <Accessibility size={15} style={{ display: "inline", marginRight: "6px", color: "var(--color-accent)" }} />
              {details?.accessibilityAndTransport || "Check local transit schedules before departure."}
              {(details?.website || place.officialWebsite) && (
                <>
                  {" · "}
                  <a
                    href={details?.website || place.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--color-accent)", fontWeight: 600 }}
                  >
                    Official Website <ExternalLink size={12} style={{ display: "inline" }} />
                  </a>
                </>
              )}
            </p>
          </div>

          {/* Interactive Leaflet OpenStreetMap + Directions */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <h4 style={{ fontSize: "1.08rem" }}>Interactive Location Map (OpenStreetMap)</h4>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-navy"
              >
                <Navigation size={14} />
                {t.getDirections}
                <ExternalLink size={13} />
              </a>
            </div>

            <PlaceMap
              lat={place.lat}
              lon={place.lon}
              name={localizedName}
              address={details?.address?.formatted || ""}
              nearbyAttractions={details?.nearby?.attractions || []}
              nearbyRestaurants={details?.nearby?.restaurants || []}
              nearbyHotels={details?.nearby?.hotels || []}
            />
          </div>

          {/* Nearby Within 20 km */}
          {details?.nearby && (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h4 style={{ fontSize: "1.08rem" }}>{t.nearbyTitle}</h4>
              <div className="highlights-trio">
                <div className="info-panel">
                  <h4>
                    <Compass size={16} color="var(--color-accent)" />
                    {t.nearbyAttractions}
                  </h4>
                  {details.nearby.attractions.length > 0 ? (
                    <ul className="info-list">
                      {details.nearby.attractions.map((item) => (
                        <li key={`${item.name}-${item.distanceKm}`}>
                          {item.name} <strong>({item.distanceKm} km)</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>
                      No nearby attractions indexed within 20 km.
                    </p>
                  )}
                </div>

                <div className="info-panel">
                  <h4>
                    <Utensils size={16} color="var(--color-accent)" />
                    {t.nearbyRestaurants}
                  </h4>
                  {details.nearby.restaurants.length > 0 ? (
                    <ul className="info-list">
                      {details.nearby.restaurants.map((item) => (
                        <li key={`${item.name}-${item.distanceKm}`}>
                          {item.name} <strong>({item.distanceKm} km)</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>
                      No nearby dining indexed in OpenStreetMap for this radius.
                    </p>
                  )}
                </div>

                <div className="info-panel">
                  <h4>
                    <BedDouble size={16} color="var(--color-accent)" />
                    {t.nearbyHotels}
                  </h4>
                  {details.nearby.hotels.length > 0 ? (
                    <ul className="info-list">
                      {details.nearby.hotels.map((item) => (
                        <li key={`${item.name}-${item.distanceKm}`}>
                          {item.name} <strong>({item.distanceKm} km)</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: "0.86rem", color: "var(--color-muted)" }}>
                      No nearby hotels indexed in OpenStreetMap for this radius.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Footer CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px", paddingTop: "8px", borderTop: "1px solid var(--color-border)" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onToggleSave(place, details)}
            >
              <Heart
                size={16}
                fill={isSaved ? "#d9415d" : "none"}
                color={isSaved ? "#d9415d" : "currentColor"}
              />
              {isSaved ? t.savedWishlist : t.saveWishlist}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onPlanHere(place.city || localizedName, place.country)}
            >
              <Sparkles size={16} />
              {t.addToItinerary}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
