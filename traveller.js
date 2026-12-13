const START_BOUNDS = [
  [27.55, 84.35],
  [28.05, 86.05]
];

const STATUS_COLORS = {
  blocked: "#D64534",
  "one-way": "#D49500",
  open: "#789575"
};

const STATE_WORDS = {
  blocked: "BLOCKED",
  "one-way": "ONE-WAY",
  clear: "CLEAR"
};

const SPOT_WORDS = {
  blocked: "BLOCKED",
  "one-way": "ONE-WAY",
  open: "OPEN"
};

const ROUTE_MATCHERS = {
  pokhara: (spot) => spot.highway === "prithvi",
  chitwan: (spot) => spot.highway === "prithvi" || spot.highway === "mugling-narayanghat",
  kodari: (spot) => spot.highway === "araniko",
  dhulikhel: (spot) => spot.id === "sanga" || spot.id === "dhulikhel"
};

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

const pinsLayer = L.layerGroup().addTo(map);
const destButtons = Array.from(document.querySelectorAll(".dest-btn"));
const answerEl = document.getElementById("answer");
const statusEl = document.getElementById("answer-status");
const dotEl = document.getElementById("answer-dot");
const wordEl = document.getElementById("answer-word");
const messageEl = document.getElementById("answer-message");
const metaEl = document.getElementById("answer-meta");
const staleEl = document.getElementById("answer-stale");

function formatAgo(iso) {
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} d ago`;
}

function setSelected(activeTo) {
  for (const btn of destButtons) {
    const selected = btn.dataset.to === activeTo;
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
    btn.classList.toggle("is-selected", selected);
  }
}

function setButtonsDisabled(disabled) {
  for (const btn of destButtons) {
    btn.disabled = disabled;
  }
}

function showLoading() {
  answerEl.hidden = false;
  statusEl.hidden = true;
  messageEl.textContent = "Checking…";
  metaEl.textContent = "";
  staleEl.hidden = true;
  staleEl.textContent = "";
}

function showError() {
  answerEl.hidden = false;
  statusEl.hidden = true;
  messageEl.textContent = "Can't reach the server. Try again.";
  metaEl.textContent = "";
  staleEl.hidden = true;
  staleEl.textContent = "";
}

function showAnswer(data) {
  const state = data.state || "clear";
  answerEl.hidden = false;
  statusEl.hidden = false;

  dotEl.className = `status-dot status-${state}`;
  wordEl.className = `status-word status-${state}`;
  wordEl.textContent = STATE_WORDS[state] || state.toUpperCase();

  messageEl.textContent = data.message || "";
  metaEl.textContent = data.updatedAt ? `Updated ${formatAgo(data.updatedAt)}` : "";

  if (!data.updatedAt) {
    staleEl.hidden = false;
    staleEl.textContent = "No reports yet. Check before you leave.";
  } else if (data.stale) {
    staleEl.hidden = false;
    staleEl.textContent = "No recent news. Check before you leave.";
  } else {
    staleEl.hidden = true;
    staleEl.textContent = "";
  }
}

function buildPopup(spot) {
  const box = document.createElement("div");

  const title = document.createElement("div");
  title.className = "popup-title";
  title.textContent = spot.name;
  box.appendChild(title);

  const statusLine = document.createElement("div");
  const statusWord = document.createElement("span");
  const statusKey = spot.status || "nodata";
  statusWord.className = `status-word status-${statusKey}`;
  statusWord.textContent = SPOT_WORDS[spot.status] || "NO DATA";
  statusLine.appendChild(statusWord);
  box.appendChild(statusLine);

  const meta = document.createElement("div");
  meta.className = "popup-meta";
  meta.textContent = spot.updatedAt ? `updated ${formatAgo(spot.updatedAt)}` : "no reports yet";
  box.appendChild(meta);

  return box;
}

function drawSpots(spots, to) {
  pinsLayer.clearLayers();
  const inRoute = to && ROUTE_MATCHERS[to] ? ROUTE_MATCHERS[to] : null;
  const routePoints = [];

  for (const spot of spots) {
    if (typeof spot.lat !== "number" || typeof spot.lng !== "number") continue;

    const hasStatus = Boolean(spot.status && STATUS_COLORS[spot.status]);
    const marker = L.circleMarker([spot.lat, spot.lng], {
      radius: hasStatus ? 9 : 5,
      fillColor: hasStatus ? STATUS_COLORS[spot.status] : "#9B9B9B",
      fillOpacity: 1,
      color: "#E5E8CE",
      weight: 2
    });

    marker.bindPopup(buildPopup(spot));
    marker.addTo(pinsLayer);

    if (inRoute && inRoute(spot)) {
      routePoints.push([spot.lat, spot.lng]);
    }
  }

  if (routePoints.length > 0) {
    const mobile = window.innerWidth < 768;
    const paddingTopLeft = mobile ? [16, 16] : [392, 24];
    const paddingBottomRight = mobile ? [16, Math.round(window.innerHeight * 0.55) + 16] : [24, 24];
    map.fitBounds(routePoints, { paddingTopLeft, paddingBottomRight, maxZoom: 13 });
  }
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function selectDestination(to) {
  setSelected(to);
  setButtonsDisabled(true);
  showLoading();

  try {
    const [answer, spots] = await Promise.all([
      fetchJson(`/api/answer?to=${encodeURIComponent(to)}`),
      fetchJson("/api/spots").catch(() => null)
    ]);
    showAnswer(answer);
    if (Array.isArray(spots)) {
      drawSpots(spots, to);
    }
  } catch {
    showError();
  } finally {
    setButtonsDisabled(false);
  }
}

for (const btn of destButtons) {
  btn.addEventListener("click", () => {
    selectDestination(btn.dataset.to);
  });
}

fetchJson("/api/spots")
  .then((spots) => {
    if (Array.isArray(spots)) drawSpots(spots, null);
  })
  .catch(() => {});
