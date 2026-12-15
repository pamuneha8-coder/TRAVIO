import { POPULAR_DESTINATIONS } from "@/data/travelData";
import {
  convertCurrencyAmount,
  DEFAULT_FALLBACK_RATES,
  formatMoney,
  getBudgetTiersInCurrency,
  getCurrencyForCountry,
  getExchangeRateLabel,
} from "@/lib/currency";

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

const PREFERENCE_MODULES = {
  Adventure: {
    morning: "Guided sunrise scenic hike or outdoor excursion along dramatic viewpoints",
    afternoon: "Active exploration—kayaking, cycling, or off-the-beaten-path trail",
    evening: "Casual recovery meal at a lively neighborhood spot",
    place: "Panoramic ridge & outdoor adventure trail",
    tip: "Wear breathable layers and confirm local weather before mountain or water activities.",
    distance: "12–28 km local transfer",
    duration: "3–4 hrs active",
  },
  Nature: {
    morning: "Early walk through lush botanical gardens, valleys, or quiet reserves",
    afternoon: "Scenic lakeside or coastal nature loop with photography stops",
    evening: "Sunset lookout followed by farm-to-table regional dining",
    place: "Protected natural sanctuary & scenic overlooks",
    tip: "Arrive at natural viewpoints early in the morning for calm light and fewer crowds.",
    distance: "8–22 km scenic route",
    duration: "2.5–3.5 hrs",
  },
  Beaches: {
    morning: "Unhurried seaside breakfast and clear-water morning swim",
    afternoon: "Coastal cove exploration, snorkeling, or waterfront lounging",
    evening: "Golden-hour shoreline promenade and fresh coastal seafood",
    place: "Crystal-water cove & coastal boardwalk",
    tip: "Pack reef-safe sunscreen and check tide timings for hidden beach coves.",
    distance: "5–15 km coastal hop",
    duration: "3–5 hrs",
  },
  "Historical places": {
    morning: "Guided heritage walk through landmark monuments and old-town squares",
    afternoon: "Museum galleries, historic architecture, and quiet courtyard cafés",
    evening: "Illuminated monument stroll and classic regional dinner",
    place: "Historic quarter & landmark museum",
    tip: "Book skip-the-line or timed museum tickets in advance to maximize your morning.",
    distance: "3–8 km walkable district",
    duration: "2–3.5 hrs",
  },
  "Food and culture": {
    morning: "Artisanal bakery stop and bustling local morning market tasting",
    afternoon: "Neighborhood culinary walk or hands-on regional cooking experience",
    evening: "Chef-curated dinner featuring signature local specialties",
    place: "Historic food hall & cultural arts district",
    tip: "Ask local café baristas or market vendors for their favorite nearby lunch spots.",
    distance: "2–6 km neighborhood loop",
    duration: "2–3 hrs",
  },
  Relaxation: {
    morning: "Slow breakfast with panoramic views and unhurried reading time",
    afternoon: "Boutique wellness spa session, thermal bath, or peaceful garden retreat",
    evening: "Quiet candlelit dinner and scenic evening stroll",
    place: "Boutique wellness sanctuary & tranquil promenade",
    tip: "Leave breathing room between bookings so the trip feels genuinely restorative.",
    distance: "1–5 km minimal transit",
    duration: "2–4 hrs unhurried",
  },
  Shopping: {
    morning: "Specialty coffee followed by artisan craft markets and concept stores",
    afternoon: "Design boutiques, local ateliers, and curated vintage lanes",
    evening: "Stylish bistro dinner near the main pedestrian boulevard",
    place: "Independent design district & artisan market",
    tip: "Keep digital copies of receipts if your destination offers visitor VAT tax refunds.",
    distance: "2–7 km central shopping district",
    duration: "2–3 hrs",
  },
};

const TRIP_MODE_NOTES = {
  friends: {
    label: "Friends",
    pacingNote: "Balanced for shared group activities, lively dining districts, and budget-smart transit.",
    extraTip: "Use TRAVIO's Group Trip Planner to split shared transit, meals, and entry tickets fairly.",
  },
  family: {
    label: "Family",
    pacingNote: "Paced with shorter transit legs, comfortable breaks, and family-accessible landmarks.",
    extraTip: "Verify stroller/step-free access and rest facilities before booking full-day excursions.",
  },
  couple: {
    label: "Couple",
    pacingNote: "Curated around scenic viewpoints, unhurried cafés, and peaceful golden-hour walks.",
    extraTip: "Reserve sunset viewpoint dining or boat rides a week ahead for quieter seating.",
  },
};

function buildSmartPackingChecklist({ destination, daysCount, tripMode, preferences, departureDate }) {
  const month = departureDate ? new Date(departureDate).getMonth() + 1 : 5;
  const items = [
    { id: "pack-docs", label: "Passport / Government ID, booking confirmations & travel insurance", category: "Essentials", packed: false },
    { id: "pack-cards", label: "Multi-currency card / local cash & emergency helpline note", category: "Essentials", packed: false },
    { id: "pack-power", label: `Universal power adapter & portable power bank (${daysCount}-day trip)`, category: "Tech", packed: false },
    { id: "pack-meds", label: "Personal prescription kit, basic first-aid & refillable water bottle", category: "Health", packed: false },
    { id: "pack-shoes", label: "Comfortable broken-in walking shoes", category: "Clothing", packed: false },
  ];

  if (preferences.includes("Beaches")) {
    items.push({ id: "pack-swim", label: "Swimwear, quick-dry towel, sunglasses & reef-safe sunscreen", category: "Activities", packed: false });
  }
  if (preferences.includes("Adventure") || preferences.includes("Nature")) {
    items.push({ id: "pack-daypack", label: "Lightweight daypack, breathable activewear & weatherproof shell", category: "Activities", packed: false });
  }
  if (preferences.includes("Historical places") || preferences.includes("Religious and cultural sites")) {
    items.push({ id: "pack-modest", label: "Light scarf or modest shoulder/knee cover for heritage & temple sites", category: "Clothing", packed: false });
  }
  if (tripMode === "family") {
    items.push({ id: "pack-family", label: "Snacks, wet wipes, extra layers & comfort essentials for family breaks", category: "Family", packed: false });
  }
  if (month >= 11 || month <= 2 || /switzerland|london|paris|tokyo/i.test(destination)) {
    items.push({ id: "pack-layer", label: "Packable warm jacket or umbrella for cooler evenings / light rain", category: "Weather", packed: false });
  }

  return items;
}

export function generateSampleItinerary(input) {
  const destinationRaw = String(input.destination || "").trim();
  const startingLocation = String(input.startingLocation || "").trim();
  const departureDate = input.departureDate;
  const returnDate = input.returnDate;
  const travelers = Math.max(1, Math.min(Number(input.travelers) || 1, 20));
  const budgetTier = input.budgetTier || "moderate";
  const tripMode = TRIP_MODE_NOTES[input.tripMode] ? input.tripMode : "friends";
  const homeCurrency = (input.homeCurrency || "USD").toUpperCase();
  const rates = input.rates || DEFAULT_FALLBACK_RATES;
  const preferences =
    Array.isArray(input.preferences) && input.preferences.length > 0
      ? input.preferences
      : ["Food and culture", "Nature"];

  const daysCount = calculateDaysCount(departureDate, returnDate);
  const tiersHome = getBudgetTiersInCurrency(homeCurrency, rates);
  const budgetMeta = tiersHome.find((item) => item.id === budgetTier) || tiersHome[1];

  const matchedDestination = POPULAR_DESTINATIONS.find(
    (item) => item.name.toLowerCase() === destinationRaw.toLowerCase()
  );

  const destinationName = matchedDestination ? matchedDestination.name : destinationRaw;
  const countryLabel = matchedDestination ? matchedDestination.country : destinationRaw;
  const localCurrency = getCurrencyForCountry(countryLabel || destinationName);

  const estimatedTotalHome = Math.round(
    daysCount * travelers * budgetMeta.dailyEstimateHome * (travelers > 2 ? 0.92 : 1)
  );
  const estimatedTotalLocal = Math.round(
    convertCurrencyAmount(estimatedTotalHome, homeCurrency, localCurrency, rates)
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
        `Local bistro or family kitchen dinner featuring seasonal dishes`,
      ];

  const modeMeta = TRIP_MODE_NOTES[tripMode];
  const travelTips = matchedDestination
    ? [...matchedDestination.tips, modeMeta.extraTip]
    : [
        `Download offline maps and local transit cards before arriving in ${destinationName}.`,
        `Reserve popular cultural venues and evening restaurants 1–2 weeks ahead.`,
        modeMeta.extraTip,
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

  const dailyBudgetHome = Math.round(estimatedTotalHome / daysCount);
  const dailyBudgetLocal = Math.round(estimatedTotalLocal / daysCount);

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
        afternoon: `Gentle orientation walk around ${highlight} (${modeMeta.label} pace).`,
        evening: `Welcome dinner featuring ${foodSpot.toLowerCase()}, followed by an unhurried evening stroll.`,
        travelDistance: "Airport/station transfer + 2–4 km local walk",
        estimatedDuration: "Half day (4–5 hrs active)",
        estimatedDaySpend: `${formatMoney(dailyBudgetHome, homeCurrency)} (${formatMoney(dailyBudgetLocal, localCurrency)})`,
      };
    }

    if (dayNumber === daysCount && daysCount > 1) {
      return {
        day: dayNumber,
        title: `Slow Morning & Departure from ${destinationName}`,
        morning: `Enjoy a relaxed breakfast, pick up regional keepsakes, and revisit your favorite viewpoint.`,
        afternoon: `Smooth transfer to the terminal for your return journey back to ${startingLocation}.`,
        evening: `Arrive back in ${startingLocation} with your itinerary memories saved in TRAVIO.`,
        travelDistance: "2–5 km morning stroll + departure transfer",
        estimatedDuration: "3–4 hrs before departure",
        estimatedDaySpend: `${formatMoney(Math.round(dailyBudgetHome * 0.7), homeCurrency)} (${formatMoney(Math.round(dailyBudgetLocal * 0.7), localCurrency)})`,
      };
    }

    return {
      day: dayNumber,
      title: `${prefKey} Focus · ${highlight}`,
      morning: `${prefModule.morning} near ${highlight}.`,
      afternoon: `${prefModule.afternoon}, pausing for ${foodSpot.toLowerCase()}.`,
      evening: `${prefModule.evening} in one of ${destinationName}'s most atmospheric districts.`,
      travelDistance: prefModule.distance,
      estimatedDuration: prefModule.duration,
      estimatedDaySpend: `${formatMoney(dailyBudgetHome, homeCurrency)} (${formatMoney(dailyBudgetLocal, localCurrency)})`,
    };
  });

  const prefSummary = preferences.slice(0, 3).join(", ");
  const overview = `A tailored ${daysCount}-day ${budgetMeta.name.toLowerCase()} ${modeMeta.label.toLowerCase()} journey from ${startingLocation} to ${destinationName} for ${travelers} ${
    travelers === 1 ? "traveler" : "travelers"
  }, thoughtfully paced around ${prefSummary.toLowerCase()}. ${modeMeta.pacingNote}`;

  const packingChecklist = buildSmartPackingChecklist({
    destination: destinationName,
    daysCount,
    tripMode,
    preferences,
    departureDate,
  });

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
    tripMode,
    budgetTier,
    budgetLabel: budgetMeta.label,
    homeCurrency,
    localCurrency,
    estimatedBudget: formatMoney(estimatedTotalHome, homeCurrency),
    estimatedBudgetLocal: formatMoney(estimatedTotalLocal, localCurrency),
    exchangeRateNote: getExchangeRateLabel(homeCurrency, localCurrency, rates),
    preferences,
    overview,
    placesToVisit,
    foodRecommendations,
    travelTips,
    days,
    packingChecklist,
    generatorMode: "sample-engine",
    status: new Date(departureDate) < new Date() ? "previous" : "upcoming",
    notes: "",
    createdAt: new Date().toISOString(),
  };
}
