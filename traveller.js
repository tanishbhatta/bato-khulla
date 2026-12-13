const START_BOUNDS = [
  [27.55, 83.9],
  [28.3, 86.05]
];
const STATUS_COLOR = { blocked: "#D64534", "one-way": "#D49500", open: "#789575" };
const WORD = { blocked: "Blocked", "one-way": "One-way", clear: "Clear" };

const map = L.map("map", { zoomControl: false });
L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles © Esri, © OpenStreetMap contributors",
  maxZoom: 16
}).addTo(map);

L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 16
}).addTo(map);

map.fitBounds(START_BOUNDS);

const hazardLayer = L.layerGroup().addTo(map);
const routeLayer = L.layerGroup().addTo(map);
const $ = id => document.getElementById(id);

let places = [];
let trip = { from: null, to: null };

function nameOf(id) {
  const place = places.find(p => p.id === id);
  return place ? place.name : id;
}

function minutesAgo(iso) {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (mins < 60) return `${mins} min ago`;
  return `${Math.round(mins / 60)} h ago`;
}

function showStep(step) {
  $("step-from").hidden = step !== "from";
  $("step-to").hidden = step !== "to";
  $("step-answer").hidden = step !== "answer";
}

function placeButtons(gridId, skipId, onPick) {
  const grid = $(gridId);
  grid.replaceChildren();
  for (const place of places) {
    if (place.id === skipId) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = place.name;
    btn.addEventListener("click", () => onPick(place.id));
    grid.append(btn);
  }
}

function pickFrom(id) {
  trip.from = id;
  $("to-trip").textContent = `From ${nameOf(id)}`;
  placeButtons("to-grid", id, pickTo);
  showStep("to");
}

async function pickTo(id) {
  trip.to = id;
  $("answer-trip").textContent = `${nameOf(trip.from)} → ${nameOf(id)}`;
  showStep("answer");
  await loadAnswer();
}

function restart() {
  trip = { from: null, to: null };
  routeLayer.clearLayers();
  map.fitBounds(START_BOUNDS);
  showStep("from");
}

function setAnswer(state, message, meta, staleText) {
  $("answer-word").textContent = state ? WORD[state] : "";
  $("answer-word").className = `status-word${state ? ` status-${state}` : ""}`;
  $("answer-dot").className = `status-dot${state ? ` status-${state}` : " status-nodata"}`;
  $("answer-message").textContent = message;
  $("answer-meta").textContent = meta;
  $("answer-stale").hidden = !staleText;
  $("answer-stale").textContent = staleText || "";
}

async function loadAnswer() {
  setAnswer(null, "Checking…", "", "");
  try {
    const res = await fetch(`/api/answer?from=${trip.from}&to=${trip.to}`);
    if (!res.ok) throw new Error("bad answer");
    const answer = await res.json();
    const staleText = !answer.updatedAt
      ? "No reports yet. Check before you leave."
      : answer.stale ? "No recent news. Check before you leave." : "";
    setAnswer(answer.state, answer.message, answer.updatedAt ? `Updated ${minutesAgo(answer.updatedAt)}` : "", staleText);
    drawRoute(answer);
  } catch {
    setAnswer(null, "Can't reach the server. Try again.", "", "");
  }
}

function drawRoute(answer) {
  routeLayer.clearLayers();
  const color = answer.state === "clear" ? "#E5E8CE" : STATUS_COLOR[answer.state];
  // dark outline first so the road pops on the dark map
  L.polyline(answer.path, { color: "#1F2A1D", weight: 9, opacity: 0.8 }).addTo(routeLayer);
  L.polyline(answer.path, { color, weight: 5 }).addTo(routeLayer);
  for (const id of [trip.from, trip.to]) {
    const place = places.find(p => p.id === id);
    L.circleMarker([place.lat, place.lng], { radius: 7, color: "#1F2A1D", weight: 2, fillColor: "#E5E8CE", fillOpacity: 1 })
      .bindTooltip(place.name, { permanent: true, direction: "top", className: "place-tip" })
      .addTo(routeLayer);
  }
  map.fitBounds(answer.path, { padding: [40, 40] });
}

async function loadHazards() {
  try {
    const res = await fetch("/api/spots");
    const spots = await res.json();
    hazardLayer.clearLayers();
    for (const spot of spots) {
      if (spot.lat === null || spot.lng === null) continue;
      const color = STATUS_COLOR[spot.status];
      const label = spot.status ? `${spot.name}: ${WORD[spot.status] || "Open"}` : `${spot.name}: known landslide spot`;
      if (spot.status === "blocked" || spot.status === "one-way") {
        L.circle([spot.lat, spot.lng], { radius: 2500, color, weight: 1, fillColor: color, fillOpacity: 0.3 }).addTo(hazardLayer);
      }
      L.circleMarker([spot.lat, spot.lng], {
        radius: spot.status ? 8 : 5,
        color: "#E5E8CE",
        weight: 2,
        fillColor: color || "#9B9B9B",
        fillOpacity: 1
      }).bindPopup(`<div class="popup-title">${label}</div>${spot.updatedAt ? `<div class="popup-meta">Updated ${minutesAgo(spot.updatedAt)}</div>` : ""}`)
        .addTo(hazardLayer);
    }
  } catch {}
}

async function start() {
  try {
    places = await (await fetch("/api/places")).json();
  } catch {
    $("from-title").textContent = "Can't reach the server. Reload the page.";
    return;
  }
  placeButtons("from-grid", null, pickFrom);
  $("back-btn").addEventListener("click", () => showStep("from"));
  $("restart-btn").addEventListener("click", restart);
  loadHazards();
  setInterval(() => {
    loadHazards();
    if (trip.to) loadAnswer();
  }, 30000);
}

start();
