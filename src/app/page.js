"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TripPlanner from "@/components/TripPlanner";
import ItineraryDisplay from "@/components/ItineraryDisplay";
import PopularDestinations from "@/components/PopularDestinations";
import DestinationModal from "@/components/DestinationModal";
import ExploreSection from "@/components/ExploreSection";
import GlobalDiscovery from "@/components/GlobalDiscovery";
import WhyChooseTravio from "@/components/WhyChooseTravio";
import MyTripsDashboard from "@/components/MyTripsDashboard";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { POPULAR_DESTINATIONS, SAMPLE_STARTER_TRIPS } from "@/data/travelData";

const TRIPS_STORAGE_KEY = "travio_trips_v1";
const SAVED_STORAGE_KEY = "travio_saved_destinations_v1";

export default function HomePage() {
  const [trips, setTrips] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [plannerPrefill, setPlannerPrefill] = useState(null);
  const [currentItinerary, setCurrentItinerary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeModalDest, setActiveModalDest] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    try {
      const storedTrips = localStorage.getItem(TRIPS_STORAGE_KEY);
      const storedSaved = localStorage.getItem(SAVED_STORAGE_KEY);

      if (storedTrips) {
        setTrips(JSON.parse(storedTrips));
      } else {
        setTrips(SAMPLE_STARTER_TRIPS);
      }

      if (storedSaved) {
        setSavedDestinations(JSON.parse(storedSaved));
      } else {
        setSavedDestinations([POPULAR_DESTINATIONS[2], POPULAR_DESTINATIONS[3]]);
      }
    } catch {
      setTrips(SAMPLE_STARTER_TRIPS);
      setSavedDestinations([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [trips, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedDestinations));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [savedDestinations, hydrated]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 3200);
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickPlan = (quickData) => {
    setPlannerPrefill({ ...quickData, nonce: Date.now() });
    scrollToSection("planner");
    showToast(`Prefilled planner for ${quickData.destination}`);
  };

  const handlePlanDestination = (destName, countryName = "") => {
    const formattedDest =
      countryName && !destName.toLowerCase().includes(countryName.toLowerCase())
        ? `${destName}, ${countryName}`
        : destName;
    setActiveModalDest(null);
    setPlannerPrefill({ destination: formattedDest, nonce: Date.now() });
    scrollToSection("planner");
    showToast(`Ready to plan your trip to ${formattedDest}`);
  };

  const handleItineraryGenerated = (itinerary) => {
    setCurrentItinerary(itinerary);
    setTimeout(() => {
      scrollToSection("generated-itinerary");
    }, 80);
  };

  const handleSaveTrip = (itinerary) => {
    const alreadyExists = trips.some((t) => t.id === itinerary.id);
    if (alreadyExists) return;
    setTrips((prev) => [itinerary, ...prev]);
    showToast(`Saved "${itinerary.title}" to My Trips`);
  };

  const handleUpdateTrip = (tripId, updatedFields) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, ...updatedFields } : t))
    );
    showToast("Trip details updated");
  };

  const handleDeleteTrip = (tripId) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
    showToast("Trip removed from My Trips");
  };

  const handleToggleSaveDestination = (dest) => {
    const exists = savedDestinations.some((item) => item.id === dest.id);
    if (exists) {
      setSavedDestinations((prev) => prev.filter((item) => item.id !== dest.id));
      showToast(`Removed ${dest.name} from saved destinations`);
    } else {
      setSavedDestinations((prev) => [dest, ...prev]);
      showToast(`Saved ${dest.name} to My Trips`);
    }
  };

  const handleRemoveSaved = (destId) => {
    setSavedDestinations((prev) => prev.filter((d) => d.id !== destId));
    showToast("Destination removed from saved list");
  };

  const handleRestoreSamples = () => {
    setTrips(SAMPLE_STARTER_TRIPS);
    showToast("Sample trips restored");
  };

  const savedIds = savedDestinations.map((d) => d.id);
  const isCurrentItinerarySaved = Boolean(
    currentItinerary && trips.some((t) => t.id === currentItinerary.id)
  );

  return (
    <>
      <Navbar savedCount={savedDestinations.length} tripsCount={trips.length} />

      <main>
        <Hero onQuickPlan={handleQuickPlan} />

        <TripPlanner
          prefill={plannerPrefill}
          onItineraryGenerated={handleItineraryGenerated}
          isGenerating={isGenerating}
          setIsGenerating={setIsGenerating}
        />

        <ItineraryDisplay
          itinerary={currentItinerary}
          onSaveTrip={handleSaveTrip}
          isSaved={isCurrentItinerarySaved}
        />

        <PopularDestinations
          savedIds={savedIds}
          onToggleSave={handleToggleSaveDestination}
          onExploreDestination={(dest) => setActiveModalDest(dest)}
        />

        <ExploreSection
          savedIds={savedIds}
          onToggleSave={handleToggleSaveDestination}
          onPlanDestination={handlePlanDestination}
        />

        <GlobalDiscovery
          savedIds={savedIds}
          onToggleSave={handleToggleSaveDestination}
          onPlanDestination={handlePlanDestination}
        />

        <WhyChooseTravio />

        <MyTripsDashboard
          trips={trips}
          savedDestinations={savedDestinations}
          onUpdateTrip={handleUpdateTrip}
          onDeleteTrip={handleDeleteTrip}
          onRemoveSaved={handleRemoveSaved}
          onPlanDestination={handlePlanDestination}
          onRestoreSamples={handleRestoreSamples}
        />

        <Testimonials />
      </main>

      <Footer onSelectDestination={handlePlanDestination} />

      <DestinationModal
        destination={activeModalDest}
        isSaved={Boolean(activeModalDest && savedIds.includes(activeModalDest.id))}
        onToggleSave={handleToggleSaveDestination}
        onPlanHere={handlePlanDestination}
        onClose={() => setActiveModalDest(null)}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={17} color="#63d297" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
