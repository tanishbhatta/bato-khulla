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

const routes = {
  pokhara: { name: "Pokhara", spots: prithviSpots, alternative: "Wait, or go via Hetauda–Narayanghat–Mugling" },
  chitwan: { name: "Chitwan", spots: [...prithviSpots, ...muglingSpots], alternative: "Wait, or use Tribhuvan Highway via Hetauda" },
  kodari: { name: "Kodari", spots: aranikoSpots, alternative: "Wait. No other road" },
  dhulikhel: { name: "Dhulikhel", spots: ["sanga", "dhulikhel"], alternative: "Use Bhaktapur–Nala road" }
};

module.exports = { spots, routes };
