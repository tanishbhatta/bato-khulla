const spots = [
  { id: "pataleban", name: "Pataleban", highway: "prithvi", aliases: ["Nagdhunga"], lat: null, lng: null, alternative: "Small vehicles: use Nagdhunga tunnel" },
  { id: "jawangkhola", name: "Jawangkhola", highway: "prithvi", aliases: ["Jabangkhola", "Jawang Khola"], lat: null, lng: null },
  { id: "malekhu", name: "Malekhu", highway: "prithvi", aliases: ["मलेखु"], lat: 27.8137, lng: 84.8272 },
  { id: "krishnabhir", name: "Krishnabhir", highway: "prithvi", aliases: ["Krishna Bhir", "कृष्णभीर"], lat: null, lng: null },
  { id: "jyamire", name: "Jyamire", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "chambas", name: "Chambas", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "jaharekhet", name: "Jaharekhet", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "wange", name: "Wange", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "ratmate", name: "Ratmate", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "gajuri", name: "Gajuri", highway: "prithvi", aliases: ["Galaudi"], lat: null, lng: null },
  { id: "galchhi", name: "Galchhi", highway: "prithvi", aliases: ["Galchi"], lat: null, lng: null },
  { id: "phisling", name: "Phisling", highway: "prithvi", aliases: [], lat: null, lng: null },
  { id: "ghoptebhir", name: "Ghoptebhir", highway: "prithvi", aliases: ["Ghopte Bhir", "घोप्टेभीर"], lat: null, lng: null },
  { id: "tuinkhola", name: "Tuinkhola", highway: "mugling-narayanghat", aliases: ["Tuin Khola"], lat: null, lng: null },
  { id: "jalbire", name: "Jalbire", highway: "mugling-narayanghat", aliases: [], lat: 27.8248, lng: 84.5225 },
  { id: "namsikhola", name: "Namsi Khola", highway: "mugling-narayanghat", aliases: ["Namsikhola"], lat: null, lng: null },
  { id: "sanga", name: "Sanga", highway: "araniko", aliases: ["साँगा"], lat: 27.6405, lng: 85.4822, alternative: "Use Bhaktapur–Nala road" },
  { id: "dhulikhel", name: "Dhulikhel", highway: "araniko", aliases: [], lat: 27.6189, lng: 85.5529, alternative: "Use Bhaktapur–Nala road" },
  { id: "mahabhir", name: "Mahabhir", highway: "araniko", aliases: [], lat: null, lng: null },
  { id: "jure", name: "Jure", highway: "araniko", aliases: [], lat: null, lng: null },
  { id: "eco", name: "Eco landslide", highway: "araniko", aliases: ["Ikko"], lat: null, lng: null },
  { id: "jurikhola", name: "Jurikhola", highway: "araniko", aliases: ["Juri Khola"], lat: null, lng: null },
  { id: "charkilo", name: "Charkilo", highway: "araniko", aliases: [], lat: null, lng: null },
  { id: "liping", name: "Liping", highway: "araniko", aliases: ["लिपिङ"], lat: null, lng: null },
  { id: "ghattekhola", name: "Ghattekhola", highway: "araniko", aliases: ["Ghattaykhola", "Ghatte Khola"], lat: null, lng: null },
  { id: "kodari", name: "Kodari", highway: "araniko", aliases: ["कोदारी"], lat: 27.9646, lng: 85.9569 }
];

const prithviSpots = spots.filter(spot => spot.highway === "prithvi").map(spot => spot.id);
const muglingSpots = spots.filter(spot => spot.highway === "mugling-narayanghat").map(spot => spot.id);
const aranikoSpots = spots.filter(spot => spot.highway === "araniko").map(spot => spot.id);

const places = {
  kathmandu: { name: "Kathmandu", lat: 27.7083, lng: 85.3206 },
  mugling: { name: "Mugling", lat: 27.8568, lng: 84.5619 },
  chitwan: { name: "Chitwan", lat: 27.6812, lng: 84.4302 },
  pokhara: { name: "Pokhara", lat: 28.2095, lng: 83.9914 },
  dhulikhel: { name: "Dhulikhel", lat: 27.6189, lng: 85.5529 },
  kodari: { name: "Kodari", lat: 27.9646, lng: 85.9569 }
};

// path points are osm town coords along the road, close enough to draw it
const roads = [
  { from: "kathmandu", to: "mugling", spots: prithviSpots, alternative: "Wait, or use Tribhuvan Highway via Hetauda",
    path: [[27.7083, 85.3206], [27.7171, 85.1518], [27.8137, 84.8272], [27.8568, 84.5619]] },
  { from: "mugling", to: "chitwan", spots: muglingSpots, alternative: "Wait, or go round via Pokhara and the Kaligandaki Corridor",
    path: [[27.8568, 84.5619], [27.8248, 84.5225], [27.6812, 84.4302]] },
  { from: "mugling", to: "pokhara", spots: [], alternative: "Wait",
    path: [[27.8568, 84.5619], [28.2095, 83.9914]] },
  { from: "kathmandu", to: "dhulikhel", spots: ["sanga", "dhulikhel"], alternative: "Use Bhaktapur–Nala road",
    path: [[27.7083, 85.3206], [27.6405, 85.4822], [27.6474, 85.5175], [27.6189, 85.5529]] },
  { from: "dhulikhel", to: "kodari", spots: aranikoSpots.filter(id => id !== "sanga" && id !== "dhulikhel"), alternative: "Wait. No other road",
    path: [[27.6189, 85.5529], [27.7878, 85.8996], [27.9646, 85.9569]] }
];

module.exports = { spots, places, roads };
