export const COUNTRY_EMERGENCY_CONTACTS = {
  IN: {
    country: "India",
    verified: true,
    numbers: [
      { label: "National Emergency", number: "112", note: "Unified emergency response" },
      { label: "Police", number: "100", note: "Local police dispatch" },
      { label: "Ambulance", number: "108", note: "Emergency medical & trauma" },
      { label: "Fire Services", number: "101", note: "Fire & rescue" },
    ],
    guidance: "Save your hotel address in local script and keep digital ID copies ready.",
  },
  US: {
    country: "United States",
    verified: true,
    numbers: [
      { label: "Emergency (Police / Fire / Medical)", number: "911", note: "Nationwide emergency dispatch" },
      { label: "Non-Emergency Municipal Info", number: "311", note: "Available in major cities" },
    ],
    guidance: "Travel medical insurance is strongly advised as emergency care bills separately.",
  },
  GB: {
    country: "United Kingdom",
    verified: true,
    numbers: [
      { label: "Emergency (Police / Fire / Ambulance)", number: "999", note: "Also reachable via 112" },
      { label: "NHS Non-Emergency Medical", number: "111", note: "24/7 medical advice line" },
      { label: "Police Non-Emergency", number: "101", note: "Non-urgent reporting" },
    ],
    guidance: "EU/UK 112 works from mobile phones alongside 999.",
  },
  FR: {
    country: "France",
    verified: true,
    numbers: [
      { label: "European Emergency", number: "112", note: "Multilingual operator support" },
      { label: "SAMU (Medical Ambulance)", number: "15", note: "Urgent medical response" },
      { label: "Police", number: "17", note: "Police Secours" },
      { label: "Fire & Rescue", number: "18", note: "Sapeurs-Pompiers" },
    ],
    guidance: "Pharmacies display green illuminated crosses and provide first-line advice.",
  },
  JP: {
    country: "Japan",
    verified: true,
    numbers: [
      { label: "Police", number: "110", note: "Law enforcement" },
      { label: "Fire & Ambulance", number: "119", note: "Medical & fire emergencies" },
      { label: "JNTO Visitor Hotline", number: "050-3816-2787", note: "24/7 English tourist support" },
    ],
    guidance: "Carry your passport when visiting clinics; cash or IC cards help at pharmacies.",
  },
  AE: {
    country: "United Arab Emirates",
    verified: true,
    numbers: [
      { label: "Police", number: "999", note: "Emergency police" },
      { label: "Ambulance", number: "998", note: "Emergency medical services" },
      { label: "Fire / Civil Defence", number: "997", note: "Fire & rescue" },
    ],
    guidance: "Keep prescriptions for any regulated personal medications in original packaging.",
  },
};

export function getEmergencyInfoForCountry(countryCode = "", countryName = "") {
  const code = countryCode.toUpperCase();
  if (COUNTRY_EMERGENCY_CONTACTS[code]) {
    return COUNTRY_EMERGENCY_CONTACTS[code];
  }
  return {
    country: countryName || "International",
    verified: false,
    numbers: [
      { label: "International GSM Emergency", number: "112", note: "Supported in EU & many regions; confirm local police/medical number upon arrival" },
    ],
    guidance:
      "Country-specific numbers vary outside listed regions. Confirm emergency numbers with your accommodation or embassy upon arrival.",
  };
}

export const TRANSPORT_DIRECTORY = {
  IN: {
    country: "India",
    note: "Indicative official portals—verify live schedules and ticket availability directly on each operator website.",
    options: [
      {
        mode: "Train",
        provider: "IRCTC (Indian Railways)",
        typicalDuration: "2–18 hrs intercity",
        indicativeFare: "₹350 – ₹3,500 (Class dependent, Est.)",
        url: "https://www.irctc.co.in/",
        description: "Official nationwide railway booking portal for Express, Vande Bharat & Shatabdi routes.",
      },
      {
        mode: "Bus (Telangana)",
        provider: "TGSRTC / TSRTC Official",
        typicalDuration: "2–10 hrs regional",
        indicativeFare: "₹250 – ₹1,400 (Est.)",
        url: "https://www.tgsrtcbus.in/",
        description: "Telangana state intercity & Garuda/Rajdhani express bus booking.",
      },
      {
        mode: "Bus (Andhra Pradesh)",
        provider: "APSRTC Official",
        typicalDuration: "2–12 hrs regional",
        indicativeFare: "₹250 – ₹1,500 (Est.)",
        url: "https://www.apsrtconline.in/",
        description: "Andhra Pradesh state bus reservations across coastal and temple routes.",
      },
      {
        mode: "Flight",
        provider: "DGCA / Airport & Airline Portals",
        typicalDuration: "1–3 hrs domestic",
        indicativeFare: "₹3,500 – ₹9,500 (Est.)",
        url: "https://www.airindia.com/",
        description: "Compare domestic & international air routes; check terminal transfer times.",
      },
      {
        mode: "Local Transit",
        provider: "City Metro / Suburban Rail / Auto",
        typicalDuration: "15–45 mins urban hops",
        indicativeFare: "₹20 – ₹250 per ride (Est.)",
        url: "https://www.delhimetrorail.com/",
        description: "Use official metro smart cards or metered rickshaws & verified ride-hailing apps.",
      },
    ],
  },
  US: {
    country: "United States",
    note: "Indicative official portals—verify schedules and fares directly with the carrier.",
    options: [
      {
        mode: "Train",
        provider: "Amtrak",
        typicalDuration: "2–8 hrs corridor",
        indicativeFare: "$35 – $180 (Est.)",
        url: "https://www.amtrak.com/",
        description: "Northeast Corridor, Pacific Surfliner, and cross-country scenic rail.",
      },
      {
        mode: "Bus",
        provider: "Greyhound / FlixBus USA",
        typicalDuration: "3–9 hrs intercity",
        indicativeFare: "$20 – $90 (Est.)",
        url: "https://www.greyhound.com/",
        description: "Budget intercity coach network connecting major metropolitan hubs.",
      },
      {
        mode: "Flight",
        provider: "Domestic & International Carriers",
        typicalDuration: "1.5–6 hrs",
        indicativeFare: "$120 – $450 (Est.)",
        url: "https://www.faa.gov/",
        description: "Essential for coast-to-coast distances across multiple time zones.",
      },
      {
        mode: "Local Transit",
        provider: "City Subway / Light Rail (e.g., MTA)",
        typicalDuration: "15–50 mins",
        indicativeFare: "$2.75 – $3.50 per ride (Est.)",
        url: "https://new.mta.info/",
        description: "Contactless OMNY/tap-to-pay transit in major US cities.",
      },
    ],
  },
  GB: {
    country: "United Kingdom",
    note: "Indicative official portals—advance rail tickets can differ significantly from walk-up fares.",
    options: [
      {
        mode: "Train",
        provider: "National Rail Enquiries",
        typicalDuration: "1–4.5 hrs",
        indicativeFare: "£25 – £130 (Est.)",
        url: "https://www.nationalrail.co.uk/",
        description: "Official UK rail journey planner across England, Scotland, and Wales.",
      },
      {
        mode: "Bus",
        provider: "National Express",
        typicalDuration: "2–6 hrs",
        indicativeFare: "£10 – £45 (Est.)",
        url: "https://www.nationalexpress.com/",
        description: "Nationwide coach connections including major airports.",
      },
      {
        mode: "Local Transit",
        provider: "Transport for London (TfL)",
        typicalDuration: "10–40 mins",
        indicativeFare: "£2.80 – £5.60 per zone ride (Est.)",
        url: "https://tfl.gov.uk/",
        description: "London Underground, Overground, buses, and river boats with daily contactless caps.",
      },
      {
        mode: "Flight",
        provider: "UK Domestic & Regional Aviation",
        typicalDuration: "1–1.5 hrs",
        indicativeFare: "£50 – £180 (Est.)",
        url: "https://www.britishairways.com/",
        description: "Useful between London and Scottish Highlands or islands.",
      },
    ],
  },
  FR: {
    country: "France",
    note: "Indicative official portals—TGV reservations often require seat booking.",
    options: [
      {
        mode: "Train",
        provider: "SNCF Connect (TGV & TER)",
        typicalDuration: "1.5–4 hrs",
        indicativeFare: "€25 – €120 (Est.)",
        url: "https://www.sncf-connect.com/",
        description: "High-speed TGV network linking Paris with Lyon, Nice, Marseille, and Bordeaux.",
      },
      {
        mode: "Bus",
        provider: "BlaBlaCar Bus / FlixBus",
        typicalDuration: "3–8 hrs",
        indicativeFare: "€12 – €45 (Est.)",
        url: "https://www.blablacar.fr/bus",
        description: "Affordable intercity coach routes across France.",
      },
      {
        mode: "Local Transit",
        provider: "RATP / Île-de-France Mobilités",
        typicalDuration: "10–35 mins",
        indicativeFare: "€2.15 single metro/RER (Est.)",
        url: "https://www.ratp.fr/en",
        description: "Metro, RER, tramways, and city buses across Paris and regional networks.",
      },
      {
        mode: "Flight",
        provider: "Air France / Domestic",
        typicalDuration: "1–1.5 hrs",
        indicativeFare: "€65 – €190 (Est.)",
        url: "https://www.airfrance.com/",
        description: "Fast regional air connections for Corsica and southern hubs.",
      },
    ],
  },
  JP: {
    country: "Japan",
    note: "Indicative official portals—check JR Pass coverage vs point-to-point Shinkansen tickets.",
    options: [
      {
        mode: "Train",
        provider: "JR Group / Shinkansen",
        typicalDuration: "1.5–3.5 hrs (Tokyo–Kyoto/Osaka)",
        indicativeFare: "¥13,000 – ¥15,000 (Est.)",
        url: "https://www.japanrailpass.net/en/",
        description: "High-speed Shinkansen bullet trains and regional JR lines.",
      },
      {
        mode: "Bus",
        provider: "Willer Express / Highway Buses",
        typicalDuration: "5–9 hrs",
        indicativeFare: "¥3,500 – ¥9,000 (Est.)",
        url: "https://willerexpress.com/en/",
        description: "Day and overnight highway coaches between major cities and Mount Fuji.",
      },
      {
        mode: "Local Transit",
        provider: "Tokyo Metro / Suica & PASMO",
        typicalDuration: "10–35 mins",
        indicativeFare: "¥180 – ¥330 per ride (Est.)",
        url: "https://www.tokyometro.jp/en/",
        description: "Punctual subway and commuter rail networks using reloadable IC cards.",
      },
      {
        mode: "Flight",
        provider: "ANA / JAL Domestic",
        typicalDuration: "1–2 hrs",
        indicativeFare: "¥12,000 – ¥28,000 (Est.)",
        url: "https://www.japan.travel/en/",
        description: "Ideal for Hokkaido (Sapporo) or Okinawa island hops.",
      },
    ],
  },
  AE: {
    country: "United Arab Emirates",
    note: "Indicative official portals—verify Nol card zones and inter-emirate bus timings.",
    options: [
      {
        mode: "Local Transit",
        provider: "RTA Dubai (Metro, Tram & Abra)",
        typicalDuration: "15–45 mins",
        indicativeFare: "AED 4 – AED 8.50 (Est.)",
        url: "https://www.rta.ae/",
        description: "Air-conditioned automated Metro, trams, and traditional creek abra boats via Nol card.",
      },
      {
        mode: "Bus",
        provider: "RTA Intercity / Darbi Abu Dhabi",
        typicalDuration: "1.5–2 hrs (Dubai–Abu Dhabi)",
        indicativeFare: "AED 25 – AED 35 (Est.)",
        url: "https://www.itc.gov.ae/",
        description: "Frequent inter-emirate express buses connecting Dubai, Abu Dhabi, Sharjah, and Al Ain.",
      },
      {
        mode: "Train",
        provider: "Etihad Rail (Network Info)",
        typicalDuration: "Inter-emirate corridor",
        indicativeFare: "Check official passenger rollout status",
        url: "https://www.etihadrail.ae/",
        description: "National railway infrastructure; verify active passenger routes on official portal.",
      },
      {
        mode: "Flight",
        provider: "Emirates / Etihad / Flydubai",
        typicalDuration: "International hub connections",
        indicativeFare: "Route dependent",
        url: "https://www.visitdubai.com/",
        description: "Global aviation gateways at DXB and AUH.",
      },
    ],
  },
};

export function getTransportForCountry(countryCode = "", countryName = "") {
  const code = countryCode.toUpperCase();
  if (TRANSPORT_DIRECTORY[code]) return TRANSPORT_DIRECTORY[code];
  return {
    country: countryName || "International",
    note: "Indicative transport modes—verify live schedules and ticket availability on official local transit websites.",
    options: [
      {
        mode: "Flight",
        provider: "Major National & International Airlines",
        typicalDuration: "Route dependent",
        indicativeFare: "Check carrier portal",
        url: `https://www.google.com/travel/flights?q=${encodeURIComponent(countryName || "")}`,
        description: "Search regional hubs and international gateway airports.",
      },
      {
        mode: "Train",
        provider: "National Railway Operator",
        typicalDuration: "Intercity rail corridors",
        indicativeFare: "Check local rail authority",
        url: `https://www.seat61.com/`,
        description: "Independent international rail route reference and national rail links.",
      },
      {
        mode: "Bus",
        provider: "Regional Coach & Intercity Buses",
        typicalDuration: "Intercity & rural routes",
        indicativeFare: "Check local bus operators",
        url: `https://www.rome2rio.com/`,
        description: "Multi-modal coach and regional bus connection reference.",
      },
      {
        mode: "Local Transit",
        provider: "City Metro, Tram & Licensed Taxis",
        typicalDuration: "15–45 mins urban rides",
        indicativeFare: "Local transit card fares apply",
        url: `https://www.openstreetmap.org/`,
        description: "Verify local transit passes and metered taxi rules at arrival terminals.",
      },
    ],
  };
}

export const FESTIVALS_CATALOG = [
  {
    id: "bathukamma",
    name: "Bathukamma",
    country: "India",
    countryCode: "IN",
    location: "Telangana (Hyderabad, Warangal, Karimnagar)",
    seasonWindow: "September – October (Ashwayuja Masam, 9 days)",
    dateNote: "Follows the Telugu lunar calendar each autumn; verify exact annual dates on Telangana Tourism.",
    description:
      "Vibrant floral festival celebrated across Telangana where women craft concentric flower stacks (Tangedu, Gunugu, Marigold) and sing folk songs around lakes and temples.",
    travelTip: "Visit Tank Bund in Hyderabad or Thousand Pillar Temple in Warangal on Saddula Bathukamma evening.",
  },
  {
    id: "bonalu",
    name: "Bonalu",
    country: "India",
    countryCode: "IN",
    location: "Hyderabad & Secunderabad, Telangana",
    seasonWindow: "July – August (Ashada Masam Sundays)",
    dateNote: "Celebrated on successive Sundays during Ashada Masam; confirm exact temple dates locally.",
    description:
      "Traditional thanksgiving festival honoring Goddess Mahankali with decorated brass/earthen pots, Pothuraju processions, and festive Golconda Fort & Ujjaini Mahankali rituals.",
    travelTip: "Start early morning around Golconda Fort or Secunderabad Ujjaini Mahankali Temple due to heavy crowds.",
  },
  {
    id: "sammakka-saralamma",
    name: "Sammakka Saralamma Jatara (Medaram)",
    country: "India",
    countryCode: "IN",
    location: "Medaram, Mulugu District, Telangana",
    seasonWindow: "Biennial (February, Magha Purnima — every 2 years)",
    dateNote: "Held once every two years; verify official Telangana Govt / Medaram Jatara calendar before planning.",
    description:
      "One of the largest tribal congregations in Asia honoring mothers-and-daughters Sammakka and Saralamma amidst forest shrines in Mulugu.",
    travelTip: "Use designated TGSRTC festival special buses and pre-book stays in Warangal or Hanamkonda.",
  },
  {
    id: "sankranti",
    name: "Makar Sankranti / Pongal",
    country: "India",
    countryCode: "IN",
    location: "Across India (Andhra Pradesh, Telangana, Tamil Nadu, Gujarat)",
    seasonWindow: "Mid-January (typically January 14–16)",
    dateNote: "Solar calendar festival around January 14; check regional Bhogi/Kanuma schedule.",
    description:
      "Harvest celebration featuring colorful rangoli/muggulu courtyards, kite flying in Hyderabad and Ahmedabad, Haridasu folk traditions, and traditional sweets.",
    travelTip: "Book IRCTC trains and APSRTC/TGSRTC buses 4–6 weeks early during Sankranti travel rush.",
  },
  {
    id: "ganesh-chaturthi",
    name: "Ganesh Chaturthi",
    country: "India",
    countryCode: "IN",
    location: "Maharashtra (Mumbai, Pune), Telangana (Hyderabad), Karnataka",
    seasonWindow: "August – September (Bhadrapada Shukla Chaturthi, 10–11 days)",
    dateNote: "Lunar calendar date varies yearly; confirm Anant Chaturdashi immersion schedule locally.",
    description:
      "Ten-day civic and spiritual celebration featuring artisanal pandals, classical music, modak sweets, and grand immersion processions.",
    travelTip: "Explore heritage pandals in Pune or Khairatabad in Hyderabad during morning hours for smoother access.",
  },
  {
    id: "mysuru-dasara",
    name: "Mysuru Dasara (Nadahabba)",
    country: "India",
    countryCode: "IN",
    location: "Mysuru, Karnataka",
    seasonWindow: "September – October (Navratri, 10 days culminating on Vijayadashami)",
    dateNote: "Follows Ashvin lunar month; verify official Mysuru Palace illumination schedule.",
    description:
      "Royal state festival where Mysuru Palace glows with nearly 100,000 bulbs, accompanied by classical dance, craft fairs, and the Jumbo Savari procession.",
    travelTip: "Reserve Mysuru hotels and palace illumination passes weeks in advance.",
  },
  {
    id: "onam",
    name: "Onam",
    country: "India",
    countryCode: "IN",
    location: "Kerala (Kochi, Thrissur, Alleppey, Thiruvananthapuram)",
    seasonWindow: "August – September (Chingam month, 10 days)",
    dateNote: "Thiruvonam falls on lunar star Thiruvonam in Chingam; check Kerala Tourism dates.",
    description:
      "Kerala's harvest festival marked by Pookkalam floral carpets, grand banana-leaf Onam Sadya feasts, Pulikali tiger dances, and Vallam Kali snake boat races.",
    travelTip: "Pair Kochi heritage walks with an Alleppey backwater boat race viewing.",
  },
  {
    id: "pushkar-fair",
    name: "Pushkar Camel Fair (Kartik Mela)",
    country: "India",
    countryCode: "IN",
    location: "Pushkar, Rajasthan",
    seasonWindow: "October – November (Kartik Purnima, ~8 days)",
    dateNote: "Tied to Kartik full moon; confirm Rajasthan Tourism dates each year.",
    description:
      "Historic desert gathering blending livestock trading, Rajasthani folk music, hot-air balloons, and evening lamps along Pushkar Lake ghats.",
    travelTip: "Carry warm evening layers for crisp desert nights and book desert camps early.",
  },
  {
    id: "hanami-japan",
    name: "Cherry Blossom Season (Hanami) & Gion Matsuri",
    country: "Japan",
    countryCode: "JP",
    location: "Tokyo, Kyoto, Osaka, Nara",
    seasonWindow: "Late March – Early April (Hanami) & July (Gion Matsuri)",
    dateNote: "Bloom dates shift annually by weather; follow official Japan Meteorological Agency sakura forecasts.",
    description:
      "Spring blossom viewing beneath illuminated sakura parks, plus Kyoto's historic summer Yamaboko float procession.",
    travelTip: "Reserve Shinkansen seats and Kyoto lodging 2–3 months ahead during peak sakura weeks.",
  },
  {
    id: "bastille-day",
    name: "Bastille Day (Fête Nationale)",
    country: "France",
    countryCode: "FR",
    location: "Paris & Nationwide, France",
    seasonWindow: "Annual · July 14",
    dateNote: "Fixed national holiday on July 14 each year.",
    description:
      "France's national day featuring daytime Champs-Élysées parades, neighborhood firehouse balls (Bals des Pompiers), and Eiffel Tower fireworks.",
    travelTip: "Arrive at Champ de Mars or Seine bridges 2 hours before dusk fireworks.",
  },
  {
    id: "edinburgh-fringe",
    name: "Edinburgh Festival Fringe",
    country: "United Kingdom",
    countryCode: "GB",
    location: "Edinburgh, Scotland",
    seasonWindow: "August (3 weeks annually)",
    dateNote: "Verify exact annual August festival program at edfringe.com.",
    description:
      "The world's largest performing arts festival transforming historic Old Town wynds, theatres, and castles into open stages.",
    travelTip: "Book LNER/ScotRail trains and central accommodation several months ahead.",
  },
  {
    id: "albuquerque-balloon",
    name: "Albuquerque International Balloon Fiesta",
    country: "United States",
    countryCode: "US",
    location: "Albuquerque, New Mexico",
    seasonWindow: "Early October (9 days annually)",
    dateNote: "Verify exact October launch schedule at balloonfiesta.com.",
    description:
      "Hundreds of hot-air balloons lift off simultaneously at dawn above the Rio Grande valley in a vibrant autumn sky spectacle.",
    travelTip: "Arrive before sunrise for the Dawn Patrol glow and pack a light jacket.",
  },
  {
    id: "dubai-shopping-fest",
    name: "Dubai Shopping & Winter Cultural Season",
    country: "United Arab Emirates",
    countryCode: "AE",
    location: "Dubai & Abu Dhabi, UAE",
    seasonWindow: "December – January (Cool Winter Season)",
    dateNote: "Confirm official Visit Dubai calendar for exact annual festival dates.",
    description:
      "Pleasant winter temperatures paired with Global Village cultural pavilions, Al Fahidi heritage nights, drone light shows, and open-air souk markets.",
    travelTip: "Use Dubai Metro to bypass peak evening traffic near major venues.",
  },
];

export const REGIONAL_FOOD_HIGHLIGHTS = {
  IN: {
    veg: ["Masala Dosa & Filter Coffee", "Hyderabadi Baghara Baingan / Mirchi ka Salan", "Paneer Tikka & Dal Tadka", "Pesarattu & Upma"],
    nonVeg: ["Hyderabadi Dum Biryani", "Goan Prawn Curry", "Butter Chicken", "Malabar Fish Curry"],
    streetFood: ["Pani Puri / Golgappa", "Irani Chai & Osmania Biscuits", "Vada Pav", "Punugulu"],
    priceEstimate: "Street food ₹40–₹150 · Casual meal ₹200–₹600 · Fine dining ₹1,200+ (Estimated)",
  },
  US: {
    veg: ["California Avocado & Grain Bowls", "Wood-Fired Margherita Pizza", "Tex-Mex Black Bean Tacos", "New England Corn Chowder"],
    nonVeg: ["New York Pastrami / Bagel Lox", "Louisiana Gumbo & Jambalaya", "Maine Lobster Roll", "Texas Brisket BBQ"],
    streetFood: ["NYC Pretzels & Hot Dogs", "Food Truck Tacos", "Philly Cheesesteaks", "Gourmet Donuts"],
    priceEstimate: "Casual bite $8–$18 · Sit-down meal $20–$45 · Fine dining $75+ (Estimated)",
  },
  GB: {
    veg: ["Vegetable Shepherd's Pie", "Traditional Cream Tea & Scones", "Borough Market Mushroom Risotto", "Jacket Potato & Cheddar"],
    nonVeg: ["Fish & Chips with Mushy Peas", "Sunday Roast & Yorkshire Pudding", "Scottish Salmon", "Chicken Tikka Masala"],
    streetFood: ["Borough Market Pies & Pastries", "Cornish Pasty", "Brick Lane Beigels", "Welsh Cakes"],
    priceEstimate: "Market bite £6–£12 · Pub meal £15–£28 · Fine dining £55+ (Estimated)",
  },
  FR: {
    veg: ["Ratatouille Provençale", "French Onion Soup (veg broth)", "Galette Complete (buckwheat)", "Fresh Croissants & Tartines"],
    nonVeg: ["Boeuf Bourguignon", "Confit de Canard", "Bouillabaisse (Marseille)", "Steak Frites"],
    streetFood: ["Crêpes Suzette / Nutella Crêpes", "Baguette Jambon-Beurre", "Falafel in Le Marais", "Artisanal Macarons"],
    priceEstimate: "Bakery/Crêpe €4–€10 · Bistro €18–€35 · Fine dining €70+ (Estimated)",
  },
  JP: {
    veg: ["Shojin Ryori (Buddhist temple cuisine)", "Vegetable Tempura & Zaru Soba", "Agedashi Tofu", "Matcha Parfaits & Wagashi"],
    nonVeg: ["Edomae Sushi & Sashimi", "Tonkotsu & Miso Ramen", "Osaka Okonomiyaki", "Yakitori Skewers"],
    streetFood: ["Takoyaki Octopus Balls", "Taiyaki Sweet Cakes", "Melonpan", "Dango Skewers"],
    priceEstimate: "Street snack ¥300–¥800 · Ramen/Casual ¥900–¥1,800 · Omakase ¥8,000+ (Estimated)",
  },
  AE: {
    veg: ["Falafel & Hummus Mezze", "Manakish Cheese Flatbread", "Stuffed Vine Leaves (Warak Enab)", "Luqaimat Date Syrup Dumplings"],
    nonVeg: ["Emirati Chicken Machboos", "Lamb Shawarma", "Grilled Hammour Fish", "Shish Tawook"],
    streetFood: ["Karak Chai & Oman Chips Roll", "Fresh Shawarma", "Regag Emirati Crepe", "Falafel Wraps"],
    priceEstimate: "Street snack AED 5–AED 20 · Casual meal AED 35–AED 85 · Fine dining AED 250+ (Estimated)",
  },
};
