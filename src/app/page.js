"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TripPlanner from "@/components/TripPlanner";
import ItineraryDisplay from "@/components/ItineraryDisplay";
import PopularDestinations from "@/components/PopularDestinations";
import DestinationModal from "@/components/DestinationModal";
import ExploreSection from "@/components/ExploreSection";
import IndiaExplorer from "@/components/IndiaExplorer";
import HiddenGemsSection from "@/components/HiddenGemsSection";
import GlobalDiscovery from "@/components/GlobalDiscovery";
import TravelToolkitSection from "@/components/TravelToolkitSection";
import GroupAndExpensesSection from "@/components/GroupAndExpensesSection";
import WhyChooseTravio from "@/components/WhyChooseTravio";
import MyTripsDashboard from "@/components/MyTripsDashboard";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { RevealSection } from "@/components/MotionPrimitives";
import { useApp } from "@/context/AppContext";

export default function HomePage() {
  const {
    trips,
    savedDestinations,
    saveTrip,
    updateTrip,
    deleteTrip,
    toggleSaveDestination,
    restoreSampleTrips,
    toastMessage,
    showToast,
  } = useApp();

  const [plannerPrefill, setPlannerPrefill] = useState(null);
  const [currentItinerary, setCurrentItinerary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeModalDest, setActiveModalDest] = useState(null);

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

  const savedIds = savedDestinations.map((d) => d.id);
  const isCurrentItinerarySaved = Boolean(
    currentItinerary && trips.some((t) => t.id === currentItinerary.id)
  );

  return (
    <>
      <Navbar savedCount={savedDestinations.length} tripsCount={trips.length} />

      <main>
        <Hero onQuickPlan={handleQuickPlan} />

        <RevealSection>
          <IndiaExplorer onPlanDestination={handlePlanDestination} />
        </RevealSection>

        <RevealSection>
          <HiddenGemsSection />
        </RevealSection>

        <RevealSection>
          <TripPlanner
            prefill={plannerPrefill}
            onItineraryGenerated={handleItineraryGenerated}
            isGenerating={isGenerating}
            setIsGenerating={setIsGenerating}
          />
        </RevealSection>

        <ItineraryDisplay
          itinerary={currentItinerary}
          onSaveTrip={saveTrip}
          isSaved={isCurrentItinerarySaved}
        />

        <RevealSection>
          <PopularDestinations
            savedIds={savedIds}
            onToggleSave={toggleSaveDestination}
            onExploreDestination={(dest) => setActiveModalDest(dest)}
          />
        </RevealSection>

        <RevealSection>
          <ExploreSection
            savedIds={savedIds}
            onToggleSave={toggleSaveDestination}
            onPlanDestination={handlePlanDestination}
          />
        </RevealSection>

        <RevealSection>
          <GlobalDiscovery
            savedIds={savedIds}
            onToggleSave={toggleSaveDestination}
            onPlanDestination={handlePlanDestination}
          />
        </RevealSection>

        <RevealSection>
          <TravelToolkitSection />
        </RevealSection>

        <RevealSection>
          <GroupAndExpensesSection />
        </RevealSection>

        <RevealSection>
          <WhyChooseTravio />
        </RevealSection>

        <RevealSection>
          <MyTripsDashboard
            trips={trips}
            savedDestinations={savedDestinations}
            onUpdateTrip={updateTrip}
            onDeleteTrip={deleteTrip}
            onRemoveSaved={(destId) => {
              const target = savedDestinations.find((d) => d.id === destId);
              if (target) toggleSaveDestination(target);
            }}
            onPlanDestination={handlePlanDestination}
            onRestoreSamples={restoreSampleTrips}
          />
        </RevealSection>

        <RevealSection>
          <Testimonials />
        </RevealSection>
      </main>

      <Footer onSelectDestination={handlePlanDestination} />

      <DestinationModal
        destination={activeModalDest}
        isSaved={Boolean(activeModalDest && savedIds.includes(activeModalDest.id))}
        onToggleSave={toggleSaveDestination}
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
