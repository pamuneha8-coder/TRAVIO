"use client";

import { useEffect, useRef } from "react";

export default function PlaceMap({
  lat,
  lon,
  name,
  address,
  nearbyAttractions = [],
  nearbyRestaurants = [],
  nearbyHotels = [],
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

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
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
