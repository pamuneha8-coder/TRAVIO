"use client";

import { useEffect, useRef, useState } from "react";
import { Navigation, LocateFixed, ExternalLink } from "lucide-react";

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export default function PlaceMap({
  lat,
  lon,
  name,
  address,
  nearbyAttractions = [],
  nearbyRestaurants = [],
  nearbyHotels = [],
  showDirectionsBar = false,
  onSaveDirections,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  const [originText, setOriginText] = useState("");
  const [travelMode, setTravelMode] = useState("driving");
  const [userCoords, setUserCoords] = useState(null);
  const [geoStatus, setGeoStatus] = useState("");

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!containerRef.current || typeof lat !== "number" || typeof lon !== "number") {
        return;
      }

      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (!active || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [lat, lon],
        zoom: 13,
        scrollWheelZoom: false,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      const mainIcon = L.divIcon({
        className: "travio-map-pin-wrap",
        html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#14243A;border:3px solid #ffffff;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(20,36,58,0.4);"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
      });

      const makeDotIcon = (color) =>
        L.divIcon({
          className: "travio-map-dot-wrap",
          html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

      const escapeHtml = (str = "") =>
        String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      L.marker([lat, lon], { icon: mainIcon })
        .addTo(map)
        .bindPopup(
          `<strong>${escapeHtml(name)}</strong><br/><span style="font-size:12px;color:#555;">${escapeHtml(
            address || `${lat.toFixed(4)}, ${lon.toFixed(4)}`
          )}</span>`
        )
        .openPopup();

      nearbyAttractions.slice(0, 5).forEach((item) => {
        if (typeof item.lat !== "number" || typeof item.lon !== "number") return;
        L.marker([item.lat, item.lon], { icon: makeDotIcon("#3978D5") })
          .addTo(map)
          .bindPopup(
            `<strong>${escapeHtml(item.name)}</strong><br/><span style="font-size:12px;">Attraction · ${item.distanceKm} km away</span>`
          );
      });

      nearbyRestaurants.slice(0, 4).forEach((item) => {
        if (typeof item.lat !== "number" || typeof item.lon !== "number") return;
        L.marker([item.lat, item.lon], { icon: makeDotIcon("#1b7f5a") })
          .addTo(map)
          .bindPopup(
            `<strong>${escapeHtml(item.name)}</strong><br/><span style="font-size:12px;">Dining · ${item.distanceKm} km away</span>`
          );
      });

      nearbyHotels.slice(0, 4).forEach((item) => {
        if (typeof item.lat !== "number" || typeof item.lon !== "number") return;
        L.marker([item.lat, item.lon], { icon: makeDotIcon("#d97706") })
          .addTo(map)
          .bindPopup(
            `<strong>${escapeHtml(item.name)}</strong><br/><span style="font-size:12px;">Stay · ${item.distanceKm} km away</span>`
          );
      });

      setTimeout(() => {
        if (mapRef.current) mapRef.current.invalidateSize();
      }, 200);
    }

    initMap();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lat, lon, name, address, nearbyAttractions, nearbyRestaurants, nearbyHotels]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported in this browser.");
      return;
    }
    setGeoStatus("Requesting location permission...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setUserCoords(c);
        setOriginText(`${c.lat.toFixed(5)},${c.lon.toFixed(5)}`);
        const straightKm = haversineKm(c.lat, c.lon, lat, lon);
        setGeoStatus(`Approx. straight-line distance: ${straightKm} km (road distance via Google Maps)`);
      },
      () => {
        setGeoStatus("Location permission declined. Enter your starting location manually.");
      }
    );
  };

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}${
    originText.trim() ? `&origin=${encodeURIComponent(originText.trim())}` : ""
  }&travelmode=${travelMode}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {showDirectionsBar && (
        <div className="directions-toolbar">
          <input
            type="text"
            className="form-control"
            style={{ flex: "1 1 200px", height: "40px" }}
            placeholder="Starting city or address (optional)"
            value={originText}
            onChange={(e) => setOriginText(e.target.value)}
          />
          <select
            aria-label="Travel mode"
            className="form-control"
            style={{ width: "auto", height: "40px" }}
            value={travelMode}
            onChange={(e) => setTravelMode(e.target.value)}
          >
            <option value="driving">Driving</option>
            <option value="transit">Transit</option>
            <option value="walking">Walking</option>
          </select>
          <button type="button" className="btn btn-sm btn-outline" onClick={handleUseMyLocation}>
            <LocateFixed size={14} /> Use My Location
          </button>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-navy"
          >
            <Navigation size={14} /> Open Google Maps
            <ExternalLink size={12} />
          </a>
          {onSaveDirections && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onSaveDirections(directionsUrl, originText || "Custom Origin", travelMode)}
            >
              Save Route
            </button>
          )}
        </div>
      )}
      {geoStatus && (
        <span style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>{geoStatus}</span>
      )}
      <div
        ref={containerRef}
        className="leaflet-map-box"
        aria-label={`Interactive map centered on ${name}`}
      />
      <div className="map-legend">
        <span><i style={{ background: "#14243A" }} /> Destination</span>
        <span><i style={{ background: "#3978D5" }} /> Nearby Attractions</span>
        <span><i style={{ background: "#1b7f5a" }} /> Restaurants</span>
        <span><i style={{ background: "#d97706" }} /> Hotels</span>
      </div>
    </div>
  );
}
