// Complete India Explorer dataset: 28 States + 8 Union Territories
// Follows the schema: verified unknown fields are set to `null` (never invented).
// Live photos, coordinates, addresses, hours, fees, and nearby places are enriched
// dynamically via /api/place-details (Wikipedia, Wikidata, Wikimedia Commons, OpenStreetMap).

export const INDIA_CATEGORIES = [
  "All",
  "Hills",
  "Beaches",
  "Waterfalls",
  "Temples",
  "Forts",
  "Caves",
  "Wildlife",
  "Lakes",
  "Historical",
  "Islands",
  "Adventure",
  "Nature",
];

export const INDIA_REGIONS = [
  // 28 States
  { id: "andhra-pradesh", name: "Andhra Pradesh", type: "State", region: "South", capital: "Amaravati", featured: true },
  { id: "telangana", name: "Telangana", type: "State", region: "South", capital: "Hyderabad", featured: true },
  { id: "tamil-nadu", name: "Tamil Nadu", type: "State", region: "South", capital: "Chennai", featured: true },
  { id: "kerala", name: "Kerala", type: "State", region: "South", capital: "Thiruvananthapuram", featured: true },
  { id: "karnataka", name: "Karnataka", type: "State", region: "South", capital: "Bengaluru", featured: true },
  { id: "goa", name: "Goa", type: "State", region: "West", capital: "Panaji", featured: true },
  { id: "maharashtra", name: "Maharashtra", type: "State", region: "West", capital: "Mumbai", featured: false },
  { id: "gujarat", name: "Gujarat", type: "State", region: "West", capital: "Gandhinagar", featured: false },
  { id: "rajasthan", name: "Rajasthan", type: "State", region: "North", capital: "Jaipur", featured: true },
  { id: "himachal-pradesh", name: "Himachal Pradesh", type: "State", region: "North", capital: "Shimla", featured: true },
  { id: "uttarakhand", name: "Uttarakhand", type: "State", region: "North", capital: "Dehradun", featured: false },
  { id: "uttar-pradesh", name: "Uttar Pradesh", type: "State", region: "North", capital: "Lucknow", featured: false },
  { id: "punjab", name: "Punjab", type: "State", region: "North", capital: "Chandigarh", featured: false },
  { id: "haryana", name: "Haryana", type: "State", region: "North", capital: "Chandigarh", featured: false },
  { id: "madhya-pradesh", name: "Madhya Pradesh", type: "State", region: "Central", capital: "Bhopal", featured: false },
  { id: "chhattisgarh", name: "Chhattisgarh", type: "State", region: "Central", capital: "Raipur", featured: false },
  { id: "west-bengal", name: "West Bengal", type: "State", region: "East", capital: "Kolkata", featured: false },
  { id: "odisha", name: "Odisha", type: "State", region: "East", capital: "Bhubaneswar", featured: false },
  { id: "bihar", name: "Bihar", type: "State", region: "East", capital: "Patna", featured: false },
  { id: "jharkhand", name: "Jharkhand", type: "State", region: "East", capital: "Ranchi", featured: false },
  { id: "assam", name: "Assam", type: "State", region: "Northeast", capital: "Dispur", featured: false },
  { id: "meghalaya", name: "Meghalaya", type: "State", region: "Northeast", capital: "Shillong", featured: true },
  { id: "arunachal-pradesh", name: "Arunachal Pradesh", type: "State", region: "Northeast", capital: "Itanagar", featured: false },
  { id: "sikkim", name: "Sikkim", type: "State", region: "Northeast", capital: "Gangtok", featured: false },
  { id: "nagaland", name: "Nagaland", type: "State", region: "Northeast", capital: "Kohima", featured: false },
  { id: "manipur", name: "Manipur", type: "State", region: "Northeast", capital: "Imphal", featured: false },
  { id: "mizoram", name: "Mizoram", type: "State", region: "Northeast", capital: "Aizawl", featured: false },
  { id: "tripura", name: "Tripura", type: "State", region: "Northeast", capital: "Agartala", featured: false },

  // 8 Union Territories
  { id: "delhi", name: "Delhi", type: "Union Territory", region: "North", capital: "New Delhi", featured: false },
  { id: "jammu-kashmir", name: "Jammu & Kashmir", type: "Union Territory", region: "North", capital: "Srinagar / Jammu", featured: true },
  { id: "ladakh", name: "Ladakh", type: "Union Territory", region: "North", capital: "Leh", featured: true },
  { id: "puducherry", name: "Puducherry", type: "Union Territory", region: "South", capital: "Puducherry", featured: false },
  { id: "chandigarh", name: "Chandigarh", type: "Union Territory", region: "North", capital: "Chandigarh", featured: false },
  { id: "andaman-nicobar", name: "Andaman & Nicobar Islands", type: "Union Territory", region: "Islands", capital: "Sri Vijaya Puram (Port Blair)", featured: true },
  { id: "lakshadweep", name: "Lakshadweep", type: "Union Territory", region: "Islands", capital: "Kavaratti", featured: false },
  { id: "dadra-nagar-haveli-daman-diu", name: "Dadra & Nagar Haveli and Daman & Diu", type: "Union Territory", region: "West", capital: "Daman", featured: false },
];

export const INDIA_DISTRICTS = {
  "andhra-pradesh": [
    "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla",
    "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur",
    "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu",
    "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai",
    "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa",
  ],
  telangana: [
    "Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Warangal", "Hanamkonda",
    "Mulugu", "Bhadradri Kothagudem", "Nagarkurnool", "Nalgonda", "Adilabad",
    "Nizamabad", "Karimnagar", "Khammam", "Mahabubnagar", "Sangareddy", "Yadadri Bhuvanagiri",
  ],
  "tamil-nadu": [
    "Chennai", "Chengalpattu", "Kanchipuram", "Madurai", "Coimbatore", "Nilgiris",
    "Kanyakumari", "Ramanathapuram", "Thanjavur", "Dindigul", "Tiruvallur", "Tiruchirappalli",
  ],
  kerala: [
    "Ernakulam", "Idukki", "Alappuzha", "Wayanad", "Thiruvananthapuram",
    "Kozhikode", "Thrissur", "Kottayam", "Pathanamthitta", "Kannur",
  ],
  karnataka: [
    "Bengaluru Urban", "Mysuru", "Kodagu", "Chikkamagaluru", "Vijayanagara",
    "Uttara Kannada", "Dakshina Kannada", "Udupi", "Hassan", "Shivamogga", "Vijayapura",
  ],
  goa: ["North Goa", "South Goa"],
  rajasthan: ["Jaipur", "Udaipur", "Jodhpur", "Jaisalmer", "Ajmer", "Sawai Madhopur", "Bikaner", "Sirohi"],
  maharashtra: ["Mumbai", "Pune", "Chhatrapati Sambhajinagar", "Raigad", "Satara", "Nashik", "Ratnagiri", "Nagpur"],
  gujarat: ["Ahmedabad", "Kutch", "Gir Somnath", "Narmada", "Junagadh", "Dwarka", "Surat"],
  "himachal-pradesh": ["Shimla", "Kullu", "Kangra", "Lahaul and Spiti", "Kinnaur", "Chamba", "Mandi"],
  uttarakhand: ["Dehradun", "Nainital", "Chamoli", "Rudraprayag", "Uttarkashi", "Haridwar", "Pauri Garhwal"],
  "uttar-pradesh": ["Agra", "Varanasi", "Lucknow", "Ayodhya", "Mathura", "Prayagraj"],
  punjab: ["Amritsar", "Ludhiana", "Patiala", "Rupnagar"],
  haryana: ["Gurugram", "Kurukshetra", "Panchkula", "Faridabad"],
  "madhya-pradesh": ["Bhopal", "Indore", "Chhatarpur", "Umaria", "Gwalior", "Jabalpur", "Raisen", "Ujjain"],
  chhattisgarh: ["Bastar", "Raipur", "Bilaspur", "Surguja"],
  "west-bengal": ["Kolkata", "Darjeeling", "South 24 Parganas", "Alipurduar", "Murshidabad"],
  odisha: ["Puri", "Khordha", "Cuttack", "Koraput", "Mayurbhanj", "Ganjam"],
  bihar: ["Gaya", "Nalanda", "Patna", "West Champaran"],
  jharkhand: ["Ranchi", "Deoghar", "Latehar", "East Singhbhum"],
  assam: ["Kamrup Metropolitan", "Golaghat", "Jorhat", "Majuli", "Sonitpur"],
  meghalaya: ["East Khasi Hills", "West Jaintia Hills", "West Garo Hills", "Ri-Bhoi"],
  "arunachal-pradesh": ["Tawang", "West Kameng", "Lower Subansiri", "Papum Pare"],
  sikkim: ["Gangtok", "Mangan", "Namchi", "Gyalshing"],
  nagaland: ["Kohima", "Dimapur", "Mokokchung"],
  manipur: ["Imphal East", "Imphal West", "Bishnupur", "Ukhrul"],
  mizoram: ["Aizawl", "Champhai", "Lunglei"],
  tripura: ["West Tripura", "Sepahijala", "Gomati"],
  delhi: ["New Delhi", "Central Delhi", "South Delhi", "North Delhi"],
  "jammu-kashmir": ["Srinagar", "Anantnag", "Baramulla", "Jammu", "Reasi"],
  ladakh: ["Leh", "Kargil"],
  puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
  chandigarh: ["Chandigarh"],
  "andaman-nicobar": ["South Andaman", "North and Middle Andaman", "Nicobar"],
  lakshadweep: ["Lakshadweep"],
  "dadra-nagar-haveli-daman-diu": ["Daman", "Diu", "Dadra and Nagar Haveli"],
};

function makeDest(partial) {
  return {
    country: "India",
    images: [],
    coordinates: null,
    address: null,
    openingHours: null,
    entryFee: null,
    bestSeason: [],
    nearbyPlaces: [],
    featured: false,
    hiddenGem: false,
    wikiQuery: partial.name,
    ...partial,
  };
}

export const INDIA_DESTINATIONS = [
  // ================= ANDHRA PRADESH (PRIORITY) =================
  // Hills and Nature
  makeDest({ id: "araku-valley", name: "Araku Valley", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Araku", category: "Hills", secondaryCategories: ["Nature"], description: "Coffee plantations, misty Eastern Ghats slopes, and tribal heritage in the hills west of Visakhapatnam.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "lambasingi", name: "Lambasingi", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Chintapalli", category: "Hills", secondaryCategories: ["Nature"], description: "High-altitude Eastern Ghats village known for crisp winter fog, dawn viewpoints, and strawberry farms.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "vanjangi-hills", name: "Vanjangi Hills", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Paderu", category: "Hills", secondaryCategories: ["Adventure", "Nature"], description: "Sunrise trekking ridge above Paderu famous for sweeping morning cloud beds.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "horsley-hills", name: "Horsley Hills", stateId: "andhra-pradesh", district: "Annamayya", city: "Madanapalle", category: "Hills", secondaryCategories: ["Nature"], description: "Cool forested hill station in southern Andhra Pradesh with eucalyptus drives and valley lookouts.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "ananthagiri-hills-ap", name: "Ananthagiri Hills", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Ananthagiri", category: "Hills", secondaryCategories: ["Nature"], description: "Coffee-covered ridge between Visakhapatnam and Araku Valley offering viewpoints and quiet trails.", bestSeason: ["Oct–Mar"], wikiQuery: "Ananthagiri Hills, Andhra Pradesh" }),
  makeDest({ id: "gudisa-hills", name: "Gudisa Hills", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Maredumilli", category: "Hills", secondaryCategories: ["Adventure", "Nature"], description: "Remote grassy plateau near Maredumilli known for sunrise panoramas and camping terrain.", bestSeason: ["Oct–Feb"], hiddenGem: true }),
  makeDest({ id: "nallamala-forest", name: "Nallamala Forest", stateId: "andhra-pradesh", stateIds: ["andhra-pradesh", "telangana"], district: "Nandyal / Kurnool / Nagarkurnool (spans AP & Telangana)", city: "Srisailam Region", category: "Wildlife", secondaryCategories: ["Nature"], description: "Expansive Eastern Ghats forest belt spanning both Andhra Pradesh and Telangana, home to Nagarjunasagar-Srisailam Tiger Reserve.", bestSeason: ["Oct–Mar"], regionNote: "Spans Andhra Pradesh & Telangana" }),
  makeDest({ id: "kolleru-lake", name: "Kolleru Lake", stateId: "andhra-pradesh", district: "Eluru / West Godavari", city: "Kaikaluru", category: "Lakes", secondaryCategories: ["Wildlife", "Nature"], description: "Large freshwater wetland and Ramsar bird sanctuary situated between the Krishna and Godavari deltas.", bestSeason: ["Nov–Feb"] }),
  makeDest({ id: "pulicat-lake", name: "Pulicat Lake", stateId: "andhra-pradesh", stateIds: ["andhra-pradesh", "tamil-nadu"], district: "Tirupati / Tiruvallur (spans AP & Tamil Nadu)", city: "Sullurpeta", category: "Lakes", secondaryCategories: ["Wildlife", "Nature"], description: "India's second-largest brackish water lagoon spanning Andhra Pradesh and Tamil Nadu, famous for migratory flamingos.", bestSeason: ["Nov–Feb"], regionNote: "Spans Andhra Pradesh & Tamil Nadu" }),
  makeDest({ id: "coringa-wildlife-sanctuary", name: "Coringa Wildlife Sanctuary", stateId: "andhra-pradesh", district: "Kakinada", city: "Kakinada", category: "Wildlife", secondaryCategories: ["Nature"], description: "Coastal mangrove estuary sanctuary with elevated wooden boardwalks near Kakinada Bay.", bestSeason: ["Nov–Feb"], hiddenGem: true }),

  // Beaches & Islands
  makeDest({ id: "rk-beach", name: "RK Beach", stateId: "andhra-pradesh", district: "Visakhapatnam", city: "Visakhapatnam", category: "Beaches", description: "Iconic coastal promenade in Visakhapatnam lined with maritime museums and breezy shoreline walks.", bestSeason: ["Oct–Mar"], featured: true, wikiQuery: "Ramakrishna Mission Beach" }),
  makeDest({ id: "rushikonda-beach", name: "Rushikonda Beach", stateId: "andhra-pradesh", district: "Visakhapatnam", city: "Visakhapatnam", category: "Beaches", secondaryCategories: ["Adventure"], description: "Golden-sand bay backed by green hills, known for water sports and clean Blue Flag beach waters.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "yarada-beach", name: "Yarada Beach", stateId: "andhra-pradesh", district: "Visakhapatnam", city: "Visakhapatnam", category: "Beaches", description: "Crescent-shaped beach framed by dramatic coastal hills south of Visakhapatnam harbour.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "bheemili-beach", name: "Bheemili Beach", stateId: "andhra-pradesh", district: "Visakhapatnam", city: "Bheemunipatnam", category: "Beaches", secondaryCategories: ["Historical"], description: "Quiet coastal stretch featuring Dutch colonial cemetery ruins along the scenic Visakhapatnam–Bheemili beach road.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "suryalanka-beach", name: "Suryalanka Beach", stateId: "andhra-pradesh", district: "Bapatla", city: "Bapatla", category: "Beaches", description: "Wide Bay of Bengal coastline near Bapatla popular for gentle morning waves and sunrise views.", bestSeason: ["Nov–Feb"] }),
  makeDest({ id: "mypadu-beach", name: "Mypadu Beach", stateId: "andhra-pradesh", district: "Sri Potti Sriramulu Nellore", city: "Nellore", category: "Beaches", description: "Peaceful fishing coast near Nellore offering wide golden sands and unhurried sunsets.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "antarvedi-beach", name: "Antarvedi Beach", stateId: "andhra-pradesh", district: "Dr. B.R. Ambedkar Konaseema", city: "Antarvedi", category: "Beaches", secondaryCategories: ["Nature"], description: "Scenic river-sea confluence where the Vasishta Godavari meets the Bay of Bengal.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "hope-island", name: "Hope Island", stateId: "andhra-pradesh", district: "Kakinada", city: "Kakinada", category: "Islands", secondaryCategories: ["Beaches", "Nature"], description: "Narrow crescent sandbank island protecting Kakinada Bay, accessible via boat rides.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "bhavani-island", name: "Bhavani Island", stateId: "andhra-pradesh", district: "NTR", city: "Vijayawada", category: "Islands", secondaryCategories: ["Nature"], description: "Expansive river island on the Krishna River near Prakasam Barrage offering gardens and boating.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "dindi-backwaters", name: "Dindi Backwaters", stateId: "andhra-pradesh", district: "Dr. B.R. Ambedkar Konaseema", city: "Dindi", category: "Lakes", secondaryCategories: ["Nature", "Beaches"], description: "Coconut-lined Godavari backwater canals offering serene houseboat stays in Konaseema.", bestSeason: ["Oct–Mar"], hiddenGem: true }),

  // Waterfalls
  makeDest({ id: "talakona-waterfalls", name: "Talakona Waterfalls", stateId: "andhra-pradesh", district: "Tirupati", city: "Sri Venkateswara National Park", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Tallest waterfall in Andhra Pradesh tucked inside forested hills of Sri Venkateswara National Park.", bestSeason: ["Sep–Jan"], featured: true }),
  makeDest({ id: "katiki-waterfalls", name: "Katiki Waterfalls", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Borra / Araku", category: "Waterfalls", secondaryCategories: ["Adventure", "Nature"], description: "Multi-tiered jungle cascade fed by the Gosthani River near Borra Caves.", bestSeason: ["Sep–Jan"], hiddenGem: true }),
  makeDest({ id: "chaparai-water-cascade", name: "Chaparai Water Cascade", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Araku Valley", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Wide natural rock slide and forest stream picnic spot near Araku Valley.", bestSeason: ["Aug–Jan"] }),
  makeDest({ id: "kothapalli-waterfalls", name: "Kothapalli Waterfalls", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Paderu", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Lesser-known clear cascade framed by dense greenery near Paderu.", bestSeason: ["Sep–Jan"], hiddenGem: true }),
  makeDest({ id: "amruthadhara-waterfalls", name: "Amruthadhara Waterfalls", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Maredumilli", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Seasonal woodland waterfall nestled inside the Maredumilli eco-tourism forest belt.", bestSeason: ["Sep–Jan"], hiddenGem: true }),
  makeDest({ id: "rampa-waterfalls", name: "Rampa Waterfalls", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Rampachodavaram", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Forest trail waterfall near Rampachodavaram surrounded by bamboo groves.", bestSeason: ["Sep–Jan"], hiddenGem: true }),
  makeDest({ id: "ethipothala-falls", name: "Ethipothala Falls", stateId: "andhra-pradesh", district: "Palnadu", city: "Macherla", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Dramatic waterfall near Nagarjuna Sagar formed by three converging streams.", bestSeason: ["Aug–Dec"] }),
  makeDest({ id: "kailasakona-waterfalls", name: "Kailasakona Waterfalls", stateId: "andhra-pradesh", district: "Tirupati", city: "Nagari", category: "Waterfalls", secondaryCategories: ["Nature", "Temples"], description: "Perennial rocky cascade set inside a calm valley in the Nagari hills.", bestSeason: ["Sep–Feb"], hiddenGem: true }),

  // Caves & Heritage
  makeDest({ id: "borra-caves", name: "Borra Caves", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Ananthagiri", category: "Caves", secondaryCategories: ["Nature"], description: "Ancient karstic limestone caves in the Ananthagiri hills featuring dramatic stalactite and stalagmite formations.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "belum-caves", name: "Belum Caves", stateId: "andhra-pradesh", district: "Nandyal", city: "Kolimigundla", category: "Caves", secondaryCategories: ["Adventure", "Historical"], description: "One of the longest cave systems on the Indian plains, with illuminated subterranean passages and chambers.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "undavalli-caves", name: "Undavalli Caves", stateId: "andhra-pradesh", district: "Guntur", city: "Vijayawada / Tadepalli", category: "Caves", secondaryCategories: ["Historical"], description: "Four-storey monolithic rock-cut sandstone caves featuring ancient sculptures overlooking the Krishna valley.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "mogalarajapuram-caves", name: "Mogalarajapuram Caves", stateId: "andhra-pradesh", district: "NTR", city: "Vijayawada", category: "Caves", secondaryCategories: ["Historical"], description: "Early rock-cut cave shrines in Vijayawada noted for historic carved stonework.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "gandikota", name: "Gandikota", stateId: "andhra-pradesh", district: "YSR Kadapa", city: "Jammalamadugu", category: "Forts", secondaryCategories: ["Historical", "Adventure", "Nature"], description: "Red granite fortress and dramatic Penna River gorge widely celebrated as the Grand Canyon of India.", bestSeason: ["Oct–Feb"], featured: true }),
  makeDest({ id: "kondapalli-fort", name: "Kondapalli Fort", stateId: "andhra-pradesh", district: "NTR", city: "Kondapalli", category: "Forts", secondaryCategories: ["Historical"], description: "Hilltop medieval fort near Vijayawada surrounded by forested ridges and artisan toy-making villages.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "chandragiri-fort", name: "Chandragiri Fort", stateId: "andhra-pradesh", district: "Tirupati", city: "Chandragiri", category: "Forts", secondaryCategories: ["Historical"], description: "11th-century fort and Vijayanagara royal palaces showcasing Indo-Islamic architecture near Tirupati.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "penukonda-fort", name: "Penukonda Fort", stateId: "andhra-pradesh", district: "Sri Sathya Sai", city: "Penukonda", category: "Forts", secondaryCategories: ["Historical"], description: "Historic hill fort and former Vijayanagara stronghold with gateways, watchtowers, and stepwells.", bestSeason: ["Oct–Feb"], hiddenGem: true }),
  makeDest({ id: "konda-reddy-fort", name: "Konda Reddy Fort", stateId: "andhra-pradesh", district: "Kurnool", city: "Kurnool", category: "Forts", secondaryCategories: ["Historical"], description: "Landmark stone bastion standing at the heart of Kurnool's historic town center.", bestSeason: ["Oct–Feb"] }),
  makeDest({ id: "bobbili-fort", name: "Bobbili Fort", stateId: "andhra-pradesh", district: "Vizianagaram", city: "Bobbili", category: "Forts", secondaryCategories: ["Historical"], description: "19th-century palace and heritage complex recalling the historic Battle of Bobbili.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "amaravati-buddhist-stupa", name: "Amaravati Buddhist Stupa", stateId: "andhra-pradesh", district: "Palnadu", city: "Amaravati", category: "Historical", description: "Ancient Mahachaitya Buddhist site and museum along the Krishna River known for sculpted limestone reliefs.", bestSeason: ["Oct–Mar"], wikiQuery: "Amaravati Stupa" }),

  // Temples
  makeDest({ id: "tirumala-venkateswara-temple", name: "Tirumala Venkateswara Temple", stateId: "andhra-pradesh", district: "Tirupati", city: "Tirumala", category: "Temples", secondaryCategories: ["Historical"], description: "Revered hilltop temple dedicated to Sri Venkateswara Swamy amidst the Seven Hills of Tirumala.", bestSeason: ["Sep–Mar"], featured: true, wikiQuery: "Venkateswara Temple, Tirumala" }),
  makeDest({ id: "srisailam-mallikarjuna-temple", name: "Srisailam Mallikarjuna Temple", stateId: "andhra-pradesh", district: "Nandyal", city: "Srisailam", category: "Temples", secondaryCategories: ["Historical", "Nature"], description: "Sacred Jyotirlinga and Shakti Peetha complex perched above the Krishna River inside Nallamala hills.", bestSeason: ["Oct–Mar"], featured: true, wikiQuery: "Mallikarjuna Temple, Srisailam" }),
  makeDest({ id: "kanaka-durga-temple", name: "Kanaka Durga Temple", stateId: "andhra-pradesh", district: "NTR", city: "Vijayawada", category: "Temples", description: "Celebrated hilltop temple overlooking the Krishna River on Indrakeeladri Hill in Vijayawada.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "simhachalam-temple", name: "Simhachalam Temple", stateId: "andhra-pradesh", district: "Visakhapatnam", city: "Simhachalam", category: "Temples", secondaryCategories: ["Historical"], description: "Intricately carved hillside temple dedicated to Sri Varaha Lakshmi Narasimha Swamy.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "annavaram-temple", name: "Annavaram Temple", stateId: "andhra-pradesh", district: "Kakinada", city: "Annavaram", category: "Temples", description: "Popular Ratnagiri hilltop temple dedicated to Sri Veera Venkata Satyanarayana Swamy.", bestSeason: ["Oct–Mar"], wikiQuery: "Annavaram" }),
  makeDest({ id: "srikalahasti-temple", name: "Srikalahasti Temple", stateId: "andhra-pradesh", district: "Tirupati", city: "Srikalahasti", category: "Temples", secondaryCategories: ["Historical"], description: "Ancient Chola-era Shiva temple representing the element of Wind (Vayu Lingam).", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "lepakshi-veerabhadra-temple", name: "Lepakshi Veerabhadra Temple", stateId: "andhra-pradesh", district: "Sri Sathya Sai", city: "Lepakshi", category: "Temples", secondaryCategories: ["Historical"], description: "16th-century Vijayanagara architectural gem known for its hanging pillar, ceiling murals, and monolithic Nandi.", bestSeason: ["Oct–Mar"], featured: true, wikiQuery: "Veerabhadra Temple, Lepakshi" }),
  makeDest({ id: "ahobilam", name: "Ahobilam", stateId: "andhra-pradesh", district: "Nandyal", city: "Ahobilam", category: "Temples", secondaryCategories: ["Nature", "Adventure"], description: "Nine sacred Narasimha shrines spread across lower valleys and rugged forested hills of Nallamala.", bestSeason: ["Oct–Feb"] }),
  makeDest({ id: "mahanandi", name: "Mahanandi", stateId: "andhra-pradesh", district: "Nandyal", city: "Mahanandi", category: "Temples", secondaryCategories: ["Nature"], description: "Ancient Shiva shrine famed for crystal-clear perennial natural spring pools (pushkarinis).", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "yaganti", name: "Yaganti", stateId: "andhra-pradesh", district: "Nandyal", city: "Banaganapalle", category: "Temples", secondaryCategories: ["Caves", "Historical"], description: "Historic Uma Maheswara temple surrounded by sandstone caves and scenic rocky ridges.", bestSeason: ["Oct–Feb"] }),
  makeDest({ id: "mantralayam", name: "Mantralayam", stateId: "andhra-pradesh", district: "Kurnool", city: "Mantralayam", category: "Temples", description: "Serene pilgrimage town along the Tungabhadra River housing the Brindavanam of Sri Raghavendra Swamy.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "kanipakam", name: "Kanipakam", stateId: "andhra-pradesh", district: "Chittoor", city: "Kanipakam", category: "Temples", description: "Revered Chola-period Vinayaka temple located near Chittoor.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "amararama", name: "Amararama (Pancharama Kshetram)", stateId: "andhra-pradesh", district: "Palnadu", city: "Amaravati", category: "Temples", secondaryCategories: ["Historical"], description: "One of the five sacred Pancharama Shiva temples, situated on the banks of the Krishna River.", bestSeason: ["Oct–Mar"], wikiQuery: "Amararama" }),
  makeDest({ id: "somarama", name: "Somarama (Pancharama Kshetram)", stateId: "andhra-pradesh", district: "West Godavari", city: "Bhimavaram", category: "Temples", description: "Historic Pancharama Kshetram in Bhimavaram with classical Dravidian temple architecture.", bestSeason: ["Oct–Mar"], wikiQuery: "Somarama" }),
  makeDest({ id: "ksheerarama", name: "Ksheerarama (Pancharama Kshetram)", stateId: "andhra-pradesh", district: "West Godavari", city: "Palakollu", category: "Temples", description: "Known for one of the tallest temple gopurams in Andhra Pradesh, among the five Pancharama shrines.", bestSeason: ["Oct–Mar"], wikiQuery: "Ksheerarama" }),
  makeDest({ id: "draksharama", name: "Draksharama (Pancharama Kshetram)", stateId: "andhra-pradesh", district: "Dr. B.R. Ambedkar Konaseema", city: "Draksharamam", category: "Temples", secondaryCategories: ["Historical"], description: "Monumental two-storey Eastern Chalukya Shiva temple featuring historic inscriptions.", bestSeason: ["Oct–Mar"], wikiQuery: "Draksharama" }),
  makeDest({ id: "kumararama", name: "Kumararama (Pancharama Kshetram)", stateId: "andhra-pradesh", district: "Kakinada", city: "Samalkota", category: "Temples", secondaryCategories: ["Historical"], description: "Sacred Pancharama shrine in Samalkota celebrated for its multi-level stone sanctum.", bestSeason: ["Oct–Mar"], wikiQuery: "Kumararama" }),
  makeDest({ id: "dwaraka-tirumala", name: "Dwaraka Tirumala", stateId: "andhra-pradesh", district: "Eluru", city: "Dwaraka Tirumala", category: "Temples", description: "Revered pilgrimage shrine popularly known as Chinna Tirupati near Eluru.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "mangalagiri-narasimha", name: "Mangalagiri Narasimha Swamy Temple", stateId: "andhra-pradesh", district: "Guntur", city: "Mangalagiri", category: "Temples", secondaryCategories: ["Historical"], description: "Ancient hill and town temple noted for its towering carved Rajagopuram and Panakala tradition.", bestSeason: ["Oct–Mar"], wikiQuery: "Mangalagiri" }),

  // Other AP Experiences
  makeDest({ id: "madagada-viewpoint", name: "Madagada Viewpoint", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Araku Valley", category: "Hills", secondaryCategories: ["Nature"], description: "Early-morning ridge overlook near Araku offering layered mist across Eastern Ghats valleys.", bestSeason: ["Oct–Feb"], hiddenGem: true }),
  makeDest({ id: "galikonda-viewpoint", name: "Galikonda Viewpoint", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Araku Valley", category: "Hills", secondaryCategories: ["Nature"], description: "Windy high-elevation viewpoint between Ananthagiri and Araku framing coffee estates below.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "araku-tribal-museum", name: "Araku Tribal Museum", stateId: "andhra-pradesh", district: "Alluri Sitharama Raju", city: "Araku Valley", category: "Historical", description: "Museum showcasing Eastern Ghats tribal arts, musical instruments, crafts, and traditional lifestyle.", bestSeason: ["Year-round"], wikiQuery: "Araku Valley" }),
  makeDest({ id: "vizag-vistadome-train", name: "Vizag Vistadome Train", stateId: "andhra-pradesh", district: "Visakhapatnam / Alluri Sitharama Raju", city: "Visakhapatnam – Araku", category: "Adventure", secondaryCategories: ["Nature"], description: "Glass-roofed rail journey ascending through tunnels, trestle bridges, and lush valleys from Visakhapatnam to Araku.", bestSeason: ["Oct–Mar"], featured: true, wikiQuery: "Araku Valley" }),
  makeDest({ id: "octopus-viewpoint", name: "Octopus Viewpoint", stateId: "andhra-pradesh", district: "Nandyal", city: "Srisailam Highway", category: "Nature", description: "Dramatic roadside overlook revealing the winding emerald curves of the Krishna River canyon.", bestSeason: ["Oct–Feb"], hiddenGem: true, wikiQuery: "Srisailam" }),
  makeDest({ id: "papikondalu", name: "Papikondalu", stateId: "andhra-pradesh", stateIds: ["andhra-pradesh", "telangana"], district: "Alluri Sitharama Raju / Eluru / East Godavari / Khammam", city: "Godavari River Gorge", category: "Nature", secondaryCategories: ["Hills", "Adventure"], description: "Dramatic mountain gorge flanking the Godavari River across multiple districts, explored via scenic river cruises.", bestSeason: ["Oct–Feb"], featured: true, regionNote: "Spans multiple districts in AP & Telangana border region" }),
  makeDest({ id: "gowthami-ghat", name: "Gowthami Ghat", stateId: "andhra-pradesh", district: "East Godavari", city: "Rajamahendravaram", category: "Temples", secondaryCategories: ["Historical"], description: "Historic riverside bathing ghat along the broad Akhanda Godavari in Rajamahendravaram.", bestSeason: ["Oct–Mar"], wikiQuery: "Rajamahendravaram" }),
  makeDest({ id: "godavari-harathi", name: "Godavari Harathi", stateId: "andhra-pradesh", district: "East Godavari", city: "Rajamahendravaram", category: "Temples", description: "Evening riverfront oil-lamp ceremony celebrating the sacred Godavari River.", bestSeason: ["Year-round"], wikiQuery: "Rajamahendravaram" }),
  makeDest({ id: "kapila-theertham", name: "Kapila Theertham", stateId: "andhra-pradesh", district: "Tirupati", city: "Tirupati", category: "Waterfalls", secondaryCategories: ["Temples"], description: "Shiva temple nestled directly beneath a rocky seasonal waterfall at the foot of the Tirumala hills.", bestSeason: ["Sep–Jan"] }),
  makeDest({ id: "mavullamma-temple", name: "Mavullamma Temple", stateId: "andhra-pradesh", district: "West Godavari", city: "Bhimavaram", category: "Temples", description: "Revered town shrine in Bhimavaram celebrated during annual cultural festivities.", bestSeason: ["Oct–Mar"], wikiQuery: "Bhimavaram" }),

  // ================= TELANGANA =================
  makeDest({ id: "charminar", name: "Charminar", stateId: "telangana", district: "Hyderabad", city: "Hyderabad", category: "Historical", description: "1591 Qutb Shahi monument framed by bustling Laad Bazaar lanes in Old City Hyderabad.", bestSeason: ["Oct–Feb"], featured: true }),
  makeDest({ id: "golconda-fort", name: "Golconda Fort", stateId: "telangana", district: "Hyderabad", city: "Hyderabad", category: "Forts", secondaryCategories: ["Historical"], description: "Grand granite citadel celebrated for acoustic engineering, royal pavilions, and sunset skyline views.", bestSeason: ["Oct–Feb"], featured: true }),
  makeDest({ id: "ramappa-temple", name: "Ramappa Temple", stateId: "telangana", district: "Mulugu", city: "Palampet", category: "Temples", secondaryCategories: ["Historical"], description: "UNESCO World Heritage Kakatiya sandstone temple famed for floating bricks and sculpted brackets.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "thousand-pillar-temple", name: "Thousand Pillar Temple", stateId: "telangana", district: "Hanamkonda", city: "Warangal", category: "Temples", secondaryCategories: ["Historical"], description: "Star-shaped 12th-century Kakatiya temple featuring finely carved basalt pillars and Nandi.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "bogatha-waterfall", name: "Bogatha Waterfall", stateId: "telangana", district: "Mulugu", city: "Wazeedu", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Wide crescent cascade inside lush forest terrain in northern Telangana.", bestSeason: ["Aug–Dec"], hiddenGem: true }),
  makeDest({ id: "laknavaram-lake", name: "Laknavaram Lake", stateId: "telangana", district: "Mulugu", city: "Govindaraopet", category: "Lakes", secondaryCategories: ["Nature"], description: "Tranquil forest lake with suspension bridges linking wooded islands.", bestSeason: ["Sep–Feb"], hiddenGem: true }),

  // ================= TAMIL NADU =================
  makeDest({ id: "meenakshi-temple", name: "Meenakshi Amman Temple", stateId: "tamil-nadu", district: "Madurai", city: "Madurai", category: "Temples", secondaryCategories: ["Historical"], description: "Towering Dravidian temple complex crowned by vibrantly sculpted gopurams.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "ooty", name: "Ooty (Udhagamandalam)", stateId: "tamil-nadu", district: "Nilgiris", city: "Ooty", category: "Hills", secondaryCategories: ["Nature"], description: "Nilgiri tea estates, botanical gardens, and historic mountain rail heritage.", bestSeason: ["Oct–Jun"] }),
  makeDest({ id: "mahabalipuram", name: "Mahabalipuram", stateId: "tamil-nadu", district: "Chengalpattu", city: "Mamallapuram", category: "Historical", secondaryCategories: ["Beaches"], description: "UNESCO-listed Pallava rock-cut shore temples and bas-relief carvings along the Coromandel coast.", bestSeason: ["Nov–Feb"], featured: true }),
  makeDest({ id: "kodaikanal", name: "Kodaikanal", stateId: "tamil-nadu", district: "Dindigul", city: "Kodaikanal", category: "Hills", secondaryCategories: ["Lakes", "Nature"], description: "Misty Palani Hills retreat with star-shaped lake, pine forests, and cliff walks.", bestSeason: ["Oct–Jun"] }),

  // ================= KERALA =================
  makeDest({ id: "munnar", name: "Munnar", stateId: "kerala", district: "Idukki", city: "Munnar", category: "Hills", secondaryCategories: ["Nature"], description: "Emerald rolling tea plantations and misty shola ridges in the Western Ghats.", bestSeason: ["Sep–Mar"], featured: true }),
  makeDest({ id: "alleppey-backwaters", name: "Alleppey Backwaters", stateId: "kerala", district: "Alappuzha", city: "Alappuzha", category: "Lakes", secondaryCategories: ["Nature"], description: "Palm-lined canals and traditional wooden kettuvallam houseboats.", bestSeason: ["Sep–Mar"], featured: true, wikiQuery: "Alappuzha" }),
  makeDest({ id: "athirappilly-falls", name: "Athirappilly Waterfalls", stateId: "kerala", district: "Thrissur", city: "Chalakudy", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Kerala's largest waterfall plunging dramatically beside Sholayar rainforest.", bestSeason: ["Sep–Jan"] }),
  makeDest({ id: "wayanad", name: "Wayanad", stateId: "kerala", district: "Wayanad", city: "Kalpetta", category: "Nature", secondaryCategories: ["Hills", "Wildlife", "Caves"], description: "Spice plantations, Edakkal Caves, and misty wildlife reserves in northern Kerala.", bestSeason: ["Oct–May"], hiddenGem: true }),

  // ================= KARNATAKA =================
  makeDest({ id: "hampi", name: "Hampi", stateId: "karnataka", district: "Vijayanagara", city: "Hampi", category: "Historical", secondaryCategories: ["Temples", "Adventure"], description: "UNESCO boulder-strewn Vijayanagara Empire ruins along the Tungabhadra River.", bestSeason: ["Oct–Feb"], featured: true }),
  makeDest({ id: "coorg", name: "Coorg (Kodagu)", stateId: "karnataka", district: "Kodagu", city: "Madikeri", category: "Hills", secondaryCategories: ["Nature", "Waterfalls"], description: "Coffee-scented Western Ghats highlands with Abbey Falls and misty estates.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "mysore-palace", name: "Mysore Palace", stateId: "karnataka", district: "Mysuru", city: "Mysuru", category: "Historical", description: "Indo-Saracenic royal palace renowned for stained glass and evening illuminations.", bestSeason: ["Oct–Feb"], featured: true }),
  makeDest({ id: "jog-falls", name: "Jog Falls", stateId: "karnataka", district: "Shivamogga", city: "Sagara", category: "Waterfalls", secondaryCategories: ["Nature"], description: "One of India's highest plunge waterfalls sculpted by the Sharavathi River.", bestSeason: ["Aug–Dec"] }),

  // ================= GOA, WEST & NORTH & NORTHEAST & UTs =================
  makeDest({ id: "palolem-beach", name: "Palolem Beach", stateId: "goa", district: "South Goa", city: "Canacona", category: "Beaches", description: "Crescent bay in South Goa framed by swaying palms and calm kayaking waters.", bestSeason: ["Nov–Feb"], featured: true }),
  makeDest({ id: "chapora-fort", name: "Chapora Fort", stateId: "goa", district: "North Goa", city: "Vagator", category: "Forts", secondaryCategories: ["Historical"], description: "Coastal laterite fort overlooking the Arabian Sea and Vagator headlands.", bestSeason: ["Nov–Feb"] }),
  makeDest({ id: "ajanta-caves", name: "Ajanta Caves", stateId: "maharashtra", district: "Chhatrapati Sambhajinagar", city: "Ajanta", category: "Caves", secondaryCategories: ["Historical"], description: "UNESCO rock-cut Buddhist cave monuments famed for classical murals and sculptures.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "lonavala", name: "Lonavala", stateId: "maharashtra", district: "Pune", city: "Lonavala", category: "Hills", secondaryCategories: ["Waterfalls", "Nature"], description: "Sahyadri hill getaway popular for monsoon waterfalls and scenic valley forts.", bestSeason: ["Jul–Feb"] }),
  makeDest({ id: "rann-of-kutch", name: "Rann of Kutch", stateId: "gujarat", district: "Kutch", city: "Dhordo", category: "Nature", secondaryCategories: ["Adventure"], description: "Vast shimmering white salt desert celebrated for moonlit winter horizons and crafts.", bestSeason: ["Nov–Feb"], featured: true }),
  makeDest({ id: "amer-fort", name: "Amber Fort", stateId: "rajasthan", district: "Jaipur", city: "Jaipur", category: "Forts", secondaryCategories: ["Historical"], description: "Hilltop Rajput palace-fort featuring mirrored Sheesh Mahal halls and courtyard ramparts.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "jaisalmer-fort", name: "Jaisalmer Fort", stateId: "rajasthan", district: "Jaisalmer", city: "Jaisalmer", category: "Forts", secondaryCategories: ["Historical"], description: "Living golden sandstone fortress rising out of the Thar Desert.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "taj-mahal", name: "Taj Mahal", stateId: "uttar-pradesh", district: "Agra", city: "Agra", category: "Historical", description: "Iconic white-marble UNESCO mausoleum along the Yamuna River in Agra.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "varanasi-ghats", name: "Varanasi Ghats", stateId: "uttar-pradesh", district: "Varanasi", city: "Varanasi", category: "Temples", secondaryCategories: ["Historical"], description: "Ancient stone steps along the Ganges alive with sunrise boat rides and evening aarti.", bestSeason: ["Oct–Mar"], featured: true, wikiQuery: "Ghats in Varanasi" }),
  makeDest({ id: "spiti-valley", name: "Spiti Valley", stateId: "himachal-pradesh", district: "Lahaul and Spiti", city: "Kaza", category: "Hills", secondaryCategories: ["Adventure", "Nature"], description: "High-altitude cold desert valley dotted with cliffside Tibetan monasteries.", bestSeason: ["May–Oct"], hiddenGem: true }),
  makeDest({ id: "valley-of-flowers", name: "Valley of Flowers National Park", stateId: "uttarakhand", district: "Chamoli", city: "Govindghat", category: "Wildlife", secondaryCategories: ["Nature", "Hills"], description: "Alpine UNESCO meadow bursting with seasonal Himalayan wildflowers.", bestSeason: ["Jul–Sep"], hiddenGem: true }),
  makeDest({ id: "golden-temple", name: "Golden Temple (Harmandir Sahib)", stateId: "punjab", district: "Amritsar", city: "Amritsar", category: "Temples", secondaryCategories: ["Historical"], description: "Luminous gilded Sikh shrine reflected in the sacred Amrit Sarovar.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "sultanpur-national-park", name: "Sultanpur National Park", stateId: "haryana", district: "Gurugram", city: "Farrukhnagar", category: "Wildlife", secondaryCategories: ["Nature"], description: "Ramsar bird wetland sanctuary hosting winter migratory waterfowl near NCR.", bestSeason: ["Nov–Feb"], hiddenGem: true }),
  makeDest({ id: "khajuraho", name: "Khajuraho Group of Monuments", stateId: "madhya-pradesh", district: "Chhatarpur", city: "Khajuraho", category: "Historical", secondaryCategories: ["Temples"], description: "UNESCO medieval temples acclaimed for extraordinary sandstone sculpture.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "chitrakote-falls", name: "Chitrakote Falls", stateId: "chhattisgarh", district: "Bastar", city: "Jagdalpur", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Broad horseshoe waterfall on the Indravati River in Bastar.", bestSeason: ["Aug–Dec"], hiddenGem: true }),
  makeDest({ id: "darjeeling", name: "Darjeeling", stateId: "west-bengal", district: "Darjeeling", city: "Darjeeling", category: "Hills", secondaryCategories: ["Nature"], description: "Himalayan tea slopes, heritage mountain railway, and Kanchenjunga sunrises.", bestSeason: ["Oct–Apr"] }),
  makeDest({ id: "konark-sun-temple", name: "Konark Sun Temple", stateId: "odisha", district: "Puri", city: "Konark", category: "Historical", secondaryCategories: ["Temples"], description: "13th-century stone chariot temple aligned to sunrise along the Bay of Bengal coast.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "bodh-gaya", name: "Mahabodhi Temple, Bodh Gaya", stateId: "bihar", district: "Gaya", city: "Bodh Gaya", category: "Temples", secondaryCategories: ["Historical"], description: "UNESCO Buddhist pilgrimage site beside the sacred Bodhi Tree.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "hundru-falls", name: "Hundru Falls", stateId: "jharkhand", district: "Ranchi", city: "Ranchi", category: "Waterfalls", secondaryCategories: ["Nature"], description: "Scenic Subarnarekha River cascade plunging into a rocky pool outside Ranchi.", bestSeason: ["Aug–Jan"], hiddenGem: true }),
  makeDest({ id: "kaziranga", name: "Kaziranga National Park", stateId: "assam", district: "Golaghat", city: "Kohora", category: "Wildlife", secondaryCategories: ["Nature"], description: "UNESCO floodplains famed for the Indian one-horned rhinoceros.", bestSeason: ["Nov–Apr"], featured: true }),
  makeDest({ id: "dawki-umngot", name: "Umngot River, Dawki", stateId: "meghalaya", district: "West Jaintia Hills", city: "Dawki", category: "Lakes", secondaryCategories: ["Nature", "Adventure"], description: "Crystal-clear emerald river valley in Meghalaya ideal for boating.", bestSeason: ["Oct–Apr"], hiddenGem: true }),
  makeDest({ id: "tawang-monastery", name: "Tawang Monastery", stateId: "arunachal-pradesh", district: "Tawang", city: "Tawang", category: "Temples", secondaryCategories: ["Hills", "Historical"], description: "Largest monastery in India set high in the snow-framed Eastern Himalayas.", bestSeason: ["Mar–Jun & Sep–Oct"], hiddenGem: true }),
  makeDest({ id: "tsomgo-lake", name: "Tsomgo Lake", stateId: "sikkim", district: "Gangtok", city: "Gangtok", category: "Lakes", secondaryCategories: ["Hills", "Nature"], description: "High-altitude glacial lake east of Gangtok surrounded by steep alpine peaks.", bestSeason: ["Mar–Jun & Oct–Dec"] }),
  makeDest({ id: "dzukou-valley", name: "Dzüko Valley", stateId: "nagaland", district: "Kohima", city: "Viswema", category: "Hills", secondaryCategories: ["Adventure", "Nature"], description: "Rolling emerald alpine valley along the Nagaland–Manipur border famed for trekking.", bestSeason: ["Jun–Sep & Oct–Nov"], hiddenGem: true }),
  makeDest({ id: "loktak-lake", name: "Loktak Lake", stateId: "manipur", district: "Bishnupur", city: "Moirang", category: "Lakes", secondaryCategories: ["Wildlife", "Nature"], description: "Freshwater lake famed for floating phumdis and Keibul Lamjao National Park.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "reiek-tlang", name: "Reiek Tlang", stateId: "mizoram", district: "Aizawl", city: "Reiek", category: "Hills", secondaryCategories: ["Nature"], description: "Lush Mizo mountain ridge offering panoramic vistas over rolling forested hills.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "neermahal", name: "Neermahal", stateId: "tripura", district: "Sepahijala", city: "Melaghar", category: "Historical", secondaryCategories: ["Lakes"], description: "Royal palace rising directly from the middle of Rudrasagar Lake.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
  makeDest({ id: "qutb-minar", name: "Qutb Minar", stateId: "delhi", district: "South Delhi", city: "New Delhi", category: "Historical", description: "UNESCO red-sandstone victory tower surrounded by medieval Indo-Islamic ruins.", bestSeason: ["Oct–Mar"], featured: true }),
  makeDest({ id: "dal-lake", name: "Dal Lake", stateId: "jammu-kashmir", district: "Srinagar", city: "Srinagar", category: "Lakes", secondaryCategories: ["Nature", "Hills"], description: "Mirror-calm Himalayan lake famous for wooden shikaras and floating gardens.", bestSeason: ["Apr–Oct"], featured: true }),
  makeDest({ id: "pangong-tso", name: "Pangong Tso", stateId: "ladakh", district: "Leh", city: "Leh", category: "Lakes", secondaryCategories: ["Hills", "Adventure"], description: "High-altitude azure lake framed by stark golden Himalayan peaks.", bestSeason: ["May–Sep"], featured: true }),
  makeDest({ id: "promenade-beach-puducherry", name: "Promenade Beach (Rock Beach)", stateId: "puducherry", district: "Puducherry", city: "Puducherry", category: "Beaches", secondaryCategories: ["Historical"], description: "French-quarter seaside boulevard framed by heritage villas and calm ocean breeze.", bestSeason: ["Oct–Mar"], wikiQuery: "Promenade Beach" }),
  makeDest({ id: "yanam-godavari", name: "Yanam Godavari Waterfront", stateId: "puducherry", district: "Yanam", city: "Yanam", category: "Nature", secondaryCategories: ["Historical"], description: "Puducherry Union Territory enclave nestled along the Godavari estuary next to Andhra Pradesh.", bestSeason: ["Oct–Mar"], hiddenGem: true, regionNote: "Yanam belongs to Puducherry UT", wikiQuery: "Yanam" }),
  makeDest({ id: "rock-garden-chandigarh", name: "Rock Garden of Chandigarh", stateId: "chandigarh", district: "Chandigarh", city: "Chandigarh", category: "Historical", secondaryCategories: ["Nature"], description: "Sculpture garden built from recycled industrial and domestic ceramics across terraced waterfalls.", bestSeason: ["Oct–Mar"] }),
  makeDest({ id: "radhanagar-beach", name: "Radhanagar Beach", stateId: "andaman-nicobar", district: "South Andaman", city: "Swaraj Dweep (Havelock)", category: "Beaches", secondaryCategories: ["Islands", "Nature"], description: "Silky white-sand shoreline framed by tropical rainforest on Swaraj Dweep.", bestSeason: ["Nov–Apr"], featured: true }),
  makeDest({ id: "bangaram-island", name: "Bangaram Atoll", stateId: "lakshadweep", district: "Lakshadweep", city: "Bangaram", category: "Islands", secondaryCategories: ["Beaches", "Nature"], description: "Turquoise coral lagoon atoll in the Arabian Sea.", bestSeason: ["Oct–Apr"], hiddenGem: true }),
  makeDest({ id: "naida-caves-diu", name: "Naida Caves", stateId: "dadra-nagar-haveli-daman-diu", district: "Diu", city: "Diu", category: "Caves", secondaryCategories: ["Historical"], description: "Sun-streaked sandstone caverns carved outside the historic walls of Diu Fort.", bestSeason: ["Oct–Mar"], hiddenGem: true }),
];

export function getIndiaStateById(stateId) {
  return INDIA_REGIONS.find((s) => s.id === stateId) || null;
}

export function getDestinationById(id) {
  return INDIA_DESTINATIONS.find((d) => d.id === id) || null;
}

export function getDestinationsByState(stateId) {
  return INDIA_DESTINATIONS.filter(
    (d) => d.stateId === stateId || (Array.isArray(d.stateIds) && d.stateIds.includes(stateId))
  );
}
