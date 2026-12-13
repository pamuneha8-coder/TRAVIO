import { BUDGET_OPTIONS, POPULAR_DESTINATIONS } from "@/data/travelData";

function calculateDaysCount(departureDate, returnDate) {
  const start = new Date(departureDate);
  const end = new Date(returnDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 4;
  }
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(diffDays, 14));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

const PREFERENCE_MODULES = {
  Adventure: {
    morning: "Guided sunrise scenic hike or outdoor excursion along dramatic viewpoints",
    afternoon: "Active exploration—kayaking, cycling, or off-the-beaten-path trail",
    evening: "Casual recovery meal at a lively neighborhood spot",
    place: "Panoramic ridge & outdoor adventure trail",
    tip: "Wear breathable layers and confirm local weather before mountain or water activities.",
  },
  Nature: {
    morning: "Early walk through lush botanical gardens, valleys, or quiet reserves",
    afternoon: "Scenic lakeside or coastal nature loop with photography stops",
    evening: "Sunset lookout followed by farm-to-table regional dining",
    place: "Protected natural sanctuary & scenic overlooks",
    tip: "Arrive at natural viewpoints early in the morning for calm light and fewer crowds.",
  },
  Beaches: {
    morning: "Unhurried seaside breakfast and clear-water morning swim",
    afternoon: "Coastal cove exploration, snorkeling, or waterfront lounging",
    evening: "Golden-hour shoreline promenade and fresh coastal seafood",
    place: "Crystal-water cove & coastal boardwalk",
    tip: "Pack reef-safe sunscreen and check tide timings for hidden beach coves.",
  },
  "Historical places": {
    morning: "Guided heritage walk through landmark monuments and old-town squares",
    afternoon: "Museum galleries, historic architecture, and quiet courtyard cafés",
    evening: "Illuminated monument stroll and classic regional dinner",
    place: "UNESCO-listed historic quarter & landmark museum",
    tip: "Book skip-the-line or timed museum tickets in advance to maximize your morning.",
  },
  "Food and culture": {
    morning: "Artisanal bakery stop and bustling local morning market tasting",
    afternoon: "Neighborhood culinary walk or hands-on regional cooking experience",
    evening: "Chef-curated dinner featuring signature local specialties",
    place: "Historic food hall & cultural arts district",
    tip: "Ask local café baristas or market vendors for their favorite nearby lunch spots.",
  },
  Relaxation: {
    morning: "Slow breakfast with panoramic views and unhurried reading time",
    afternoon: "Boutique wellness spa session, thermal bath, or peaceful garden retreat",
    evening: "Quiet candlelit dinner and scenic evening stroll",
    place: "Boutique wellness sanctuary & tranquil promenade",
    tip: "Leave breathing room between bookings so the trip feels genuinely restorative.",
  },
  Shopping: {
    morning: "Specialty coffee followed by artisan craft markets and concept stores",
    afternoon: "Design boutiques, local ateliers, and curated vintage lanes",
    evening: "Stylish bistro dinner near the main pedestrian boulevard",
    place: "Independent design district & artisan market",
    tip: "Keep digital copies of receipts if your destination offers visitor VAT tax refunds.",
  },
};

export function generateSampleItinerary(input) {
  const destinationRaw = String(input.destination || "").trim();
  const startingLocation = String(input.startingLocation || "").trim();
  const departureDate = input.departureDate;
  const returnDate = input.returnDate;
  const travelers = Math.max(1, Math.min(Number(input.travelers) || 1, 20));
  const budgetTier = input.budgetTier || "moderate";
  const preferences =
    Array.isArray(input.preferences) && input.preferences.length > 0
      ? input.preferences
      : ["Food and culture", "Nature"];

  const daysCount = calculateDaysCount(departureDate, returnDate);
  const budgetMeta =
    BUDGET_OPTIONS.find((item) => item.value === budgetTier) || BUDGET_OPTIONS[1];

  const matchedDestination = POPULAR_DESTINATIONS.find(
    (item) => item.name.toLowerCase() === destinationRaw.toLowerCase()
  );

  const destinationName = matchedDestination ? matchedDestination.name : destinationRaw;
  const countryLabel = matchedDestination ? matchedDestination.country : "Curated Destination";

  const estimatedTotal = Math.round(
    daysCount * travelers * budgetMeta.dailyPerPerson * (travelers > 2 ? 0.92 : 1)
  );

  const placesToVisit = matchedDestination
    ? [...matchedDestination.highlights]
    : [
        `${destinationName} Historic Center & Main Square`,
        `${destinationName} Waterfront / Scenic Overlook`,
        `Regional Heritage Museum of ${destinationName}`,
        `Local Artisan Market & Cultural Quarter`,
      ];

  const foodRecommendations = matchedDestination
    ? [...matchedDestination.signatureFoods]
    : [
        `Signature regional breakfast in central ${destinationName}`,
        `Traditional market street tastings & specialty coffee`,
        `Chef-led local bistro dinner featuring seasonal produce`,
      ];

  const travelTips = matchedDestination
    ? [...matchedDestination.tips]
    : [
        `Download offline maps and transit passes before arriving in ${destinationName}.`,
        `Reserve popular cultural venues and evening restaurants 1–2 weeks ahead.`,
      ];

  preferences.forEach((pref) => {
    const mod = PREFERENCE_MODULES[pref];
    if (mod) {
      if (!placesToVisit.includes(mod.place) && placesToVisit.length < 6) {
        placesToVisit.push(mod.place);
      }
      if (!travelTips.includes(mod.tip) && travelTips.length < 4) {
        travelTips.push(mod.tip);
      }
    }
  });

  const days = Array.from({ length: daysCount }, (_, index) => {
    const dayNumber = index + 1;
    const prefKey = preferences[index % preferences.length];
    const prefModule = PREFERENCE_MODULES[prefKey] || PREFERENCE_MODULES["Food and culture"];
    const highlight = placesToVisit[index % placesToVisit.length];
    const foodSpot = foodRecommendations[index % foodRecommendations.length];

    if (dayNumber === 1) {
      return {
        day: 1,
        title: `Arrival in ${destinationName} & Neighborhood Orientation`,
        morning: `Depart ${startingLocation} and arrive in ${destinationName}. Check into your stay and refresh with local coffee.`,
        afternoon: `Gentle orientation walk around ${highlight} to get a feel for the local rhythm.`,
        evening: `Welcome dinner featuring ${foodSpot.toLowerCase()}, followed by an unhurried evening stroll.`,
      };
    }

    if (dayNumber === daysCount && daysCount > 1) {
      return {
        day: dayNumber,
        title: `Slow Morning & Departure from ${destinationName}`,
        morning: `Enjoy a relaxed breakfast, pick up regional keepsakes, and revisit your favorite viewpoint.`,
        afternoon: `Smooth transfer to the terminal for your return journey back to ${startingLocation}.`,
        evening: `Arrive back in ${startingLocation} with your itinerary memories saved in TRAVIO.`,
      };
    }

    return {
      day: dayNumber,
      title: `${prefKey} Focus · ${highlight}`,
      morning: `${prefModule.morning} near ${highlight}.`,
      afternoon: `${prefModule.afternoon}, pausing for ${foodSpot.toLowerCase()}.`,
      evening: `${prefModule.evening} in one of ${destinationName}'s most atmospheric districts.`,
    };
  });

  const prefSummary = preferences.slice(0, 3).join(", ");
  const overview = `A tailored ${daysCount}-day ${budgetMeta.label.split(" (")[0].toLowerCase()} journey from ${startingLocation} to ${destinationName} for ${travelers} ${
    travelers === 1 ? "traveler" : "travelers"
  }, thoughtfully paced around ${prefSummary.toLowerCase()}.`;

  return {
    id: `trip-${Date.now()}`,
    title: `${daysCount} Days in ${destinationName}`,
    destination: destinationName,
    country: countryLabel,
    startingLocation,
    departureDate,
    returnDate,
    daysCount,
    travelers,
    budgetTier,
    budgetLabel: budgetMeta.label,
    estimatedBudget: formatCurrency(estimatedTotal),
    preferences,
    overview,
    placesToVisit,
    foodRecommendations,
    travelTips,
    days,
    generatorMode: "sample-engine",
    status: new Date(departureDate) < new Date() ? "previous" : "upcoming",
    notes: "",
    createdAt: new Date().toISOString(),
  };
}
