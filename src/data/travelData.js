export const PREFERENCE_OPTIONS = [
  { id: "Adventure", label: "Adventure" },
  { id: "Nature", label: "Nature" },
  { id: "Beaches", label: "Beaches" },
  { id: "Historical places", label: "Historical places" },
  { id: "Food and culture", label: "Food and culture" },
  { id: "Relaxation", label: "Relaxation" },
  { id: "Shopping", label: "Shopping" },
];

export const BUDGET_OPTIONS = [
  { value: "budget", label: "Smart Budget ($800 - $1,500)", dailyPerPerson: 110 },
  { value: "moderate", label: "Balanced Comfort ($1,500 - $3,500)", dailyPerPerson: 220 },
  { value: "premium", label: "Boutique Luxury ($3,500 - $6,500)", dailyPerPerson: 410 },
  { value: "ultra", label: "Signature Bespoke ($6,500+)", dailyPerPerson: 680 },
];

export const POPULAR_DESTINATIONS = [
  {
    id: "paris",
    name: "Paris",
    country: "France",
    region: "Europe",
    categories: ["Cities", "Historical places"],
    image: "/images/dest-paris.jpg",
    shortDescription:
      "Sunlit boulevards, riverside cafés, iconic museums, and timeless Haussmann architecture.",
    editorialOverview:
      "From morning croissants in Le Marais to golden-hour walks along the Seine, Paris rewards slow exploration. Pair landmark museums with quiet courtyard gardens and neighborhood bistros.",
    bestTime: "April – June & September – October",
    avgDailyBudget: "$240 / day",
    recommendedDays: 5,
    highlights: [
      "Louvre Museum & Tuileries Garden",
      "Sunset cruise on the Seine",
      "Le Marais & Montmartre walking trails",
      "Musée d'Orsay & Saint-Germain cafés",
    ],
    signatureFoods: [
      "Butter croissants & café crème",
      "Duck confit in a classic bistro",
      "Artisanal macarons & cheese boards",
    ],
    tips: [
      "Book Louvre and Eiffel Tower timed entries at least 3 weeks ahead.",
      "Use a Navigo Easy card for fast Metro hops across neighborhoods.",
    ],
  },
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    region: "Southeast Asia",
    categories: ["Beaches", "Nature", "Adventure"],
    image: "/images/dest-bali.jpg",
    shortDescription:
      "Emerald rice terraces, cliffside ocean temples, surf coves, and serene wellness retreats.",
    editorialOverview:
      "Bali effortlessly blends spiritual calm with tropical adventure. Split your stay between misty jungle sanctuaries in Ubud and dramatic limestone cliffs overlooking the Indian Ocean in Uluwatu.",
    bestTime: "April – October (Dry Season)",
    avgDailyBudget: "$130 / day",
    recommendedDays: 6,
    highlights: [
      "Tegalalang Rice Terraces at sunrise",
      "Uluwatu Temple & Kecak fire dance",
      "Nusa Penida coastal cliffs & snorkeling",
      "Ubud wellness spas & artisan markets",
    ],
    signatureFoods: [
      "Nasi Campur & Balinese satay lilit",
      "Fresh smoothie bowls in Canggu",
      "Wood-fired seafood on Jimbaran Bay",
    ],
    tips: [
      "Start temple and terrace visits before 8:00 AM to enjoy peaceful light.",
      "Allow extra travel buffer between Ubud and southern beach towns.",
    ],
  },
  {
    id: "switzerland",
    name: "Switzerland",
    country: "Switzerland",
    region: "Europe",
    categories: ["Mountains", "Nature", "Adventure"],
    image: "/images/dest-switzerland.jpg",
    shortDescription:
      "Snow-dusted alpine peaks, turquoise glacial lakes, and panoramic mountain railways.",
    editorialOverview:
      "Precision rail lines glide past emerald valleys, timber chalets, and crystal lakes. Whether hiking ridge trails above Lauterbrunnen or strolling Lucerne's wooden bridges, every view feels cinematic.",
    bestTime: "June – September & December – March",
    avgDailyBudget: "$310 / day",
    recommendedDays: 6,
    highlights: [
      "Lauterbrunnen Valley & Staubbach Falls",
      "Jungfraujoch alpine ridge excursion",
      "Lake Lucerne & Mount Pilatus loop",
      "Zermatt glacier views of the Matterhorn",
    ],
    signatureFoods: [
      "Traditional Gruyère & Emmental fondue",
      "Crispy golden Rösti with alpine herbs",
      "Swiss artisanal dark chocolate pralines",
    ],
    tips: [
      "A Swiss Half Fare Card or Swiss Travel Pass saves significantly on mountain trains.",
      "Pack layered waterproof outerwear even during bright summer afternoons.",
    ],
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    region: "East Asia",
    categories: ["Cities", "Historical places"],
    image: "/images/dest-tokyo.jpg",
    shortDescription:
      "Lantern-lit alleyways, Michelin-grade street food, serene shrines, and futuristic skylines.",
    editorialOverview:
      "Tokyo is a masterclass in contrast—ancient cedar shrines sit minutes away from architectural towers and vinyl listening bars. Every district holds its own distinct rhythm and craft.",
    bestTime: "March – May & October – November",
    avgDailyBudget: "$210 / day",
    recommendedDays: 6,
    highlights: [
      "Senso-ji Temple & historic Asakusa",
      "Meiji Jingu Shrine & Shibuya Sky",
      "Tsukiji Outer Market morning tasting",
      "Yanaka & Daikanyama boutique strolls",
    ],
    signatureFoods: [
      "Edomae sushi & rich tonkotsu ramen",
      "Crisp tempura & yakitori alleys",
      "Matcha parfaits & Japanese pour-over coffee",
    ],
    tips: [
      "Add a digital Suica or PASMO card to your phone for seamless transit and convenience stores.",
      "Reserve popular observation decks and omakase counters well in advance.",
    ],
  },
  {
    id: "london",
    name: "London",
    country: "United Kingdom",
    region: "Europe",
    categories: ["Cities", "Historical places"],
    image: "/images/dest-london.jpg",
    shortDescription:
      "Royal parks, world-class galleries, riverside architecture, and vibrant neighborhood markets.",
    editorialOverview:
      "London pairs centuries of royal and literary history with modern culinary energy. Wander along the Thames from Tower Bridge to Borough Market, then unwind in leafy Kensington gardens.",
    bestTime: "May – September",
    avgDailyBudget: "$250 / day",
    recommendedDays: 5,
    highlights: [
      "Tower Bridge & South Bank riverside walk",
      "British Museum & Covent Garden",
      "Borough Market & Shoreditch street culture",
      "Notting Hill & Hyde Park morning stroll",
    ],
    signatureFoods: [
      "Artisanal pies & Borough Market street eats",
      "Classic afternoon tea with scones",
      "Modern British & global dining in Soho",
    ],
    tips: [
      "Tap a contactless card directly at Underground gates for automatic daily fare caps.",
      "Many major national museums are free—just reserve a free timed entry slot online.",
    ],
  },
  {
    id: "maldives",
    name: "Maldives",
    country: "Maldives",
    region: "Indian Ocean",
    categories: ["Beaches", "Nature"],
    image: "/images/dest-maldives.jpg",
    shortDescription:
      "Luminous turquoise lagoons, coral reefs, overwater villas, and unhurried island calm.",
    editorialOverview:
      "Designed for pure restoration, the Maldives invites you to wake above glass-clear water, snorkel alongside manta rays, and dine beneath starlit skies on private sandbanks.",
    bestTime: "November – April",
    avgDailyBudget: "$420 / day",
    recommendedDays: 5,
    highlights: [
      "Guided coral reef & manta ray snorkeling",
      "Sunset dhoni sailing across the atoll",
      "Overwater spa & private sandbank picnic",
      "Bioluminescent shoreline evening walks",
    ],
    signatureFoods: [
      "Grilled reef fish with coconut & lime",
      "Maldivian Mas Huni & freshly baked roshi",
      "Oceanfront seafood tasting menus",
    ],
    tips: [
      "Check whether your island requires a seaplane or speedboat transfer before booking flights.",
      "Bring reef-safe mineral sunscreen to protect vibrant coral gardens.",
    ],
  },
  {
    id: "goa",
    name: "Goa",
    country: "India",
    region: "South Asia",
    categories: ["Beaches", "Historical places"],
    image: "/images/dest-goa.jpg",
    shortDescription:
      "Palm-fringed Arabian Sea coves, Portuguese heritage quarters, and laid-back coastal charm.",
    editorialOverview:
      "Beyond its golden beaches, Goa shines in pastel-painted Latin quarters, spice plantations, and tranquil southern coves where sunsets unfold at an unhurried coastal pace.",
    bestTime: "November – February",
    avgDailyBudget: "$95 / day",
    recommendedDays: 4,
    highlights: [
      "Palolem & Agonda golden-sand beaches",
      "Fontainhas Latin Quarter heritage walk",
      "Chapora Fort & coastal sunset viewpoints",
      "Old Goa churches & spice farm tour",
    ],
    signatureFoods: [
      "Goan prawn curry & steamed red rice",
      "Bebinca layered coconut dessert",
      "Fresh coastal catch at beachside shacks",
    ],
    tips: [
      "Split time between vibrant North Goa cafés and peaceful South Goa beaches.",
      "Pre-arrange reputable local cabs or rent a vehicle with proper international permits.",
    ],
  },
  {
    id: "kerala",
    name: "Kerala",
    country: "India",
    region: "South Asia",
    categories: ["Nature", "Beaches"],
    image: "/images/dest-kerala.jpg",
    shortDescription:
      "Tranquil palm-lined backwaters, misty tea hills in Munnar, and warm Ayurvedic hospitality.",
    editorialOverview:
      "Known as God's Own Country, Kerala moves between emerald backwater canals in Alleppey, rolling emerald tea estates in Munnar, and historic spice ports in Fort Kochi.",
    bestTime: "September – March",
    avgDailyBudget: "$105 / day",
    recommendedDays: 6,
    highlights: [
      "Alleppey wooden houseboat cruise",
      "Munnar rolling tea gardens & misty ridges",
      "Fort Kochi Chinese fishing nets & art cafés",
      "Periyar wildlife & spice plantation trails",
    ],
    signatureFoods: [
      "Appam with fragrant coconut vegetable stew",
      "Traditional Kerala Sadya banana-leaf feast",
      "Malabar fish curry & cardamom chai",
    ],
    tips: [
      "Book an overnight houseboat in Alleppey with calm sunrise canal routes.",
      "Carry light cotton clothes for the coast and a warm layer for Munnar's cool evenings.",
    ],
  },
];

export const EXPLORE_CATEGORIES = [
  "All",
  "Beaches",
  "Mountains",
  "Cities",
  "Historical places",
  "Nature",
  "Adventure",
];

export const EXPLORE_PLACES = [
  {
    id: "explore-maldives",
    name: "Baa Atoll Lagoon",
    destinationName: "Maldives",
    country: "Maldives",
    category: "Beaches",
    image: "/images/dest-maldives.jpg",
    rating: "4.9",
    duration: "5 Days",
    summary: "UNESCO biosphere reefs, powder-white sandbanks, and serene overwater sanctuaries.",
  },
  {
    id: "explore-goa",
    name: "Palolem & Agonda Coast",
    destinationName: "Goa",
    country: "India",
    category: "Beaches",
    image: "/images/dest-goa.jpg",
    rating: "4.7",
    duration: "4 Days",
    summary: "Crescent bays framed by swaying palms, sunrise kayaks, and golden coastal horizons.",
  },
  {
    id: "explore-switzerland",
    name: "Lauterbrunnen & Bernese Alps",
    destinationName: "Switzerland",
    country: "Switzerland",
    category: "Mountains",
    image: "/images/dest-switzerland.jpg",
    rating: "4.9",
    duration: "6 Days",
    summary: "72 waterfalls, glacier-carved valleys, and scenic cogwheel rail ascents.",
  },
  {
    id: "explore-patagonia",
    name: "Torres del Paine & Alpine Ridges",
    destinationName: "Patagonia",
    country: "Chile",
    category: "Adventure",
    image: "/images/explore-adventure.jpg",
    rating: "4.9",
    duration: "7 Days",
    summary: "Dramatic granite towers, turquoise glacial lakes, and bucket-list trekking trails.",
  },
  {
    id: "explore-paris",
    name: "Seine & Le Marais Quarter",
    destinationName: "Paris",
    country: "France",
    category: "Cities",
    image: "/images/dest-paris.jpg",
    rating: "4.8",
    duration: "5 Days",
    summary: "Iconic boulevards, art museums, independent bookshops, and golden-hour river walks.",
  },
  {
    id: "explore-tokyo",
    name: "Asakusa & Shibuya Skyline",
    destinationName: "Tokyo",
    country: "Japan",
    category: "Cities",
    image: "/images/dest-tokyo.jpg",
    rating: "4.9",
    duration: "6 Days",
    summary: "Craftsmanship, neighborhood ramen alleys, serene shrines, and neon twilight views.",
  },
  {
    id: "explore-rome",
    name: "Ancient Rome & Piazzas",
    destinationName: "Rome",
    country: "Italy",
    category: "Historical places",
    image: "/images/explore-history.jpg",
    rating: "4.8",
    duration: "4 Days",
    summary: "Two millennia of stone arches, sunlit piazzas, classical art, and trattoria culture.",
  },
  {
    id: "explore-london",
    name: "Thames Heritage & Tower Bridge",
    destinationName: "London",
    country: "United Kingdom",
    category: "Historical places",
    image: "/images/dest-london.jpg",
    rating: "4.8",
    duration: "5 Days",
    summary: "Centuries of riverside landmarks paired with world-class museums and royal parks.",
  },
  {
    id: "explore-kerala",
    name: "Alleppey Backwaters & Munnar",
    destinationName: "Kerala",
    country: "India",
    category: "Nature",
    image: "/images/dest-kerala.jpg",
    rating: "4.9",
    duration: "6 Days",
    summary: "Slow houseboat mornings along emerald canals and misty highland tea estates.",
  },
  {
    id: "explore-bali",
    name: "Ubud Terraces & Uluwatu Cliffs",
    destinationName: "Bali",
    country: "Indonesia",
    category: "Adventure",
    image: "/images/dest-bali.jpg",
    rating: "4.8",
    duration: "6 Days",
    summary: "Volcanic sunrise treks, lush jungle waterfalls, and dramatic cliffside surf coves.",
  },
];

export const WHY_CHOOSE_FEATURES = [
  {
    id: "personalized",
    icon: "Compass",
    title: "Personalized Trip Planning",
    description:
      "Every itinerary adapts to your travel pace, group size, and favorite styles—from hidden cafés to alpine trails.",
  },
  {
    id: "gems",
    icon: "Sparkles",
    title: "Discover Hidden Gems",
    description:
      "Go beyond standard checklists with curated neighborhood strolls, quiet viewpoints, and authentic regional dining.",
  },
  {
    id: "budget",
    icon: "Wallet",
    title: "Smart Budget Planning",
    description:
      "Clear daily cost estimates and balanced tier recommendations keep luxury experiences aligned with your target spend.",
  },
  {
    id: "organization",
    icon: "CalendarCheck",
    title: "Easy Travel Organization",
    description:
      "Save destinations, customize day-by-day plans, and manage upcoming or past journeys in one calm dashboard.",
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: "rev-1",
    name: "Elena Rostova",
    role: "Sample Reviewer · Product Designer",
    trip: "6 Days in Switzerland",
    quote:
      "Travio turned three scattered notes into a calm, balanced alpine itinerary. Having morning hikes and train timings separated by day saved hours of planning.",
    rating: 5,
  },
  {
    id: "rev-2",
    name: "Arjun Mehta",
    role: "Sample Reviewer · Architect",
    trip: "5 Days in Tokyo",
    quote:
      "The blend of cultural districts, realistic daily budgets, and food recommendations felt like advice from a well-traveled friend rather than a generic list.",
    rating: 5,
  },
  {
    id: "rev-3",
    name: "Clara Lindqvist",
    role: "Sample Reviewer · Editorial Director",
    trip: "6 Days in Kerala",
    quote:
      "Clean, unhurried, and genuinely thoughtful. Saving favorite destinations first and building the full trip once our dates were locked made organizing effortless.",
    rating: 5,
  },
];

export const SAMPLE_STARTER_TRIPS = [
  {
    id: "sample-trip-paris",
    title: "Autumn Escape to Paris",
    destination: "Paris",
    startingLocation: "New York",
    departureDate: "2027-04-14",
    returnDate: "2027-04-18",
    daysCount: 5,
    travelers: 2,
    budgetTier: "moderate",
    estimatedBudget: "$2,200",
    preferences: ["Historical places", "Food and culture", "Shopping"],
    status: "upcoming",
    notes: "Book Louvre morning slot and riverside bistro dinner.",
    createdAt: "2026-12-01T10:00:00.000Z",
    overview:
      "A 5-day cultural and culinary journey from New York to Paris, blending iconic riverside landmarks with neighborhood patisseries and boutique strolls.",
    placesToVisit: [
      "Louvre Museum & Tuileries Garden",
      "Le Marais & Place des Vosges",
      "Montmartre & Sacré-Cœur",
      "Musée d'Orsay & Seine River",
    ],
    foodRecommendations: [
      "Morning croissants and café crème in Le Marais",
      "Classic bistro duck confit near Saint-Germain",
      "Artisanal cheese and wine tasting along Canal Saint-Martin",
    ],
    travelTips: [
      "Reserve museum timed-entry tickets 2–3 weeks before arrival.",
      "Walk along the Seine at golden hour for effortless sightseeing.",
    ],
    days: [
      {
        day: 1,
        title: "Arrival, Seine Stroll & Saint-Germain",
        morning: "Arrive from New York, check into your central boutique hotel, and enjoy an espresso along Boulevard Saint-Germain.",
        afternoon: "Take a gentle orientation walk across Pont Neuf, Île de la Cité, and the Tuileries Garden.",
        evening: "Sunset river cruise on the Seine followed by a warm neighborhood bistro dinner.",
      },
      {
        day: 2,
        title: "The Louvre & Palais-Royal Courtyards",
        morning: "Enter the Louvre early for the Denon Wing highlights and classical sculpture halls.",
        afternoon: "Lunch beneath the arcades of Palais-Royal and browse independent boutiques along Rue Saint-Honoré.",
        evening: "Aperitif in Opera district and contemporary French tasting menu.",
      },
      {
        day: 3,
        title: "Le Marais Galleries & Food Market",
        morning: "Explore Picasso Museum or Carnavalet Museum and relax in Place des Vosges.",
        afternoon: "Sample street crepes, falafel, and artisanal pastries at Marché des Enfants Rouges.",
        evening: "Golden-hour stroll along Canal Saint-Martin with casual wine bar dining.",
      },
      {
        day: 4,
        title: "Musée d'Orsay & Montmartre Hilltop",
        morning: "Admire Impressionist masterpieces inside the sunlit Musée d'Orsay.",
        afternoon: "Ride up to Montmartre to wander cobbled lanes, artisan squares, and Sacré-Cœur steps.",
        evening: "Eiffel Tower sparkle view from Trocadéro followed by late-evening brasserie dessert.",
      },
      {
        day: 5,
        title: "Morning Markets & Departure",
        morning: "Pick up macarons, books, and gifts at a local market before packing.",
        afternoon: "Smooth transfer to the airport for your return flight.",
        evening: "Arrive home with curated memories and saved photo spots.",
      },
    ],
  },
  {
    id: "sample-trip-bali",
    title: "Bali Jungle & Coast Retreat",
    destination: "Bali",
    startingLocation: "Singapore",
    departureDate: "2026-08-10",
    returnDate: "2026-08-14",
    daysCount: 5,
    travelers: 2,
    budgetTier: "moderate",
    estimatedBudget: "$1,350",
    preferences: ["Nature", "Beaches", "Relaxation"],
    status: "previous",
    notes: "Loved the early morning rice terrace walk and Uluwatu sunset.",
    createdAt: "2026-07-15T10:00:00.000Z",
    overview:
      "A restorative 5-day retreat pairing Ubud's emerald rice terraces with Uluwatu's dramatic ocean cliffs.",
    placesToVisit: [
      "Tegalalang Rice Terraces",
      "Ubud Sacred Monkey Forest & Art Market",
      "Uluwatu Cliffside Temple",
      "Padang Padang Cove",
    ],
    foodRecommendations: [
      "Balinese Nasi Campur in Ubud",
      "Organic smoothie bowls overlooking the jungle",
      "Fresh grilled seafood on Jimbaran Bay",
    ],
    travelTips: [
      "Visit Tegalalang right at sunrise for soft mist and quiet paths.",
      "Carry modest sarong cover-ups when entering Balinese temples.",
    ],
    days: [
      {
        day: 1,
        title: "Arrival in Ubud Sanctuary",
        morning: "Fly in from Singapore and transfer to a peaceful jungle villa in Ubud.",
        afternoon: "Unwind with a Balinese massage and stroll along Campuhan Ridge Walk.",
        evening: "Candlelit Indonesian dinner surrounded by tropical palms.",
      },
      {
        day: 2,
        title: "Rice Terraces & Waterfall Morning",
        morning: "Explore Tegalalang Rice Terraces at sunrise before breakfast overlooking the valley.",
        afternoon: "Visit Tirta Empul water temple and browse local woodcarving studios.",
        evening: "Restful evening yoga and herbal tea.",
      },
      {
        day: 3,
        title: "Transfer to Southern Limestone Cliffs",
        morning: "Drive south toward Uluwatu with a coffee stop overlooking coastal hills.",
        afternoon: "Relax at Padang Padang or Bingin beach cove.",
        evening: "Watch the sunset Kecak performance at Uluwatu Temple.",
      },
      {
        day: 4,
        title: "Slow Coastal Beach Day",
        morning: "Leisurely oceanfront breakfast and snorkeling in clear reef waters.",
        afternoon: "Beach club lounging and coastal cliffside walks.",
        evening: "Toes-in-the-sand grilled seafood dinner at Jimbaran Bay.",
      },
      {
        day: 5,
        title: "Morning Swim & Departure",
        morning: "Final sunrise swim and souvenir shopping for local coffee and crafts.",
        afternoon: "Depart to airport for your return flight.",
        evening: "Return home refreshed.",
      },
    ],
  },
];
