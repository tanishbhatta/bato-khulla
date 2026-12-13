const START_BOUNDS = [
  [27.55, 84.35],
  [28.05, 86.05]
];

const map = L.map("map", { zoomControl: false });

L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  attribution: "© OpenStreetMap contributors © CARTO",
  maxZoom: 19
}).addTo(map);

map.fitBounds(START_BOUNDS);
