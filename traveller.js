const NEPAL_BOUNDS = [[27.35, 83.85], [28.3, 86.1]];
const NEAR_ROUTE_KM = 1.5;
const SIM_STEP_MS = 8000;

const PLACES = [
  { id: "kathmandu", name: "Kathmandu", lat: 27.7083, lng: 85.3206 },
  { id: "naubise", name: "Naubise", lat: 27.7171, lng: 85.1518 },
  { id: "malekhu", name: "Malekhu", lat: 27.8137, lng: 84.8272 },
  { id: "mugling", name: "Mugling", lat: 27.8568, lng: 84.5619 },
  { id: "bharatpur", name: "Bharatpur (Chitwan)", lat: 27.6812, lng: 84.4302 },
  { id: "pokhara", name: "Pokhara", lat: 28.2095, lng: 83.9914 },
  { id: "hetauda", name: "Hetauda", lat: 27.4296, lng: 85.0327 },
  { id: "banepa", name: "Banepa", lat: 27.6474, lng: 85.5175 },
  { id: "dhulikhel", name: "Dhulikhel", lat: 27.6189, lng: 85.5529 },
  { id: "barhabise", name: "Barhabise", lat: 27.7878, lng: 85.8996 },
  { id: "kodari", name: "Kodari", lat: 27.9646, lng: 85.9569 },
  { id: "lalitpur", name: "Lalitpur", lat: 27.6766, lng: 85.3166 },
  { id: "bhaktapur", name: "Bhaktapur", lat: 27.6711, lng: 85.4262 },
  { id: "dhadingbesi", name: "Dhading Besi", lat: 27.9116, lng: 84.8931 },
  { id: "gorkha", name: "Gorkha", lat: 27.9567, lng: 84.5597 },
  { id: "damauli", name: "Damauli", lat: 27.9828, lng: 84.2656 },
  { id: "butwal", name: "Butwal", lat: 27.7004, lng: 83.4658 },
  { id: "birgunj", name: "Birgunj", lat: 27.0135, lng: 84.8764 },
  { id: "janakpur", name: "Janakpur", lat: 26.7285, lng: 85.9249 },
  { id: "biratnagar", name: "Biratnagar", lat: 26.4623, lng: 87.2816 },
  { id: "nepalgunj", name: "Nepalgunj", lat: 28.1023, lng: 81.6623 }
];
const DETOURS = [{ name: "Hetauda", lat: 27.4296, lng: 85.0327 }];

// made up on purpose, every line is labelled simulated in the ui
const SIM_EVENTS = [
  { time: "06:00", spot: "malekhu", status: "warning", source: "Reddit r/Nepal", title: "Cracks seen on the hill above Malekhu after heavy night rain." },
  { time: "06:10", spot: "malekhu", status: "blocked", source: "The Kathmandu Post", title: "Landslide blocks Prithvi Highway at Malekhu. Vehicles stopped both ways." },
  { time: "06:20", spot: "jalbire", status: "one-way", source: "Nepal Police post", title: "Jalbire: one-way traffic on Mugling–Narayanghat road after a dry landslide." },
  { time: "06:30", spot: "sanga", status: "blocked", source: "eKantipur", title: "साँगामा पहिरो, अरनिको राजमार्ग दुवैतर्फ अवरुद्ध।" },
  { time: "06:40", spot: "kodari", status: "warning", source: "Reddit r/Nepal", title: "Small rocks falling near Kodari. Drive with care." },
  { time: "06:50", spot: "malekhu", status: "open", source: "The Kathmandu Post", title: "Malekhu cleared. Two-way traffic resumes on Prithvi Highway." }
];

const WORD = { blocked: "Blocked", "one-way": "One-way", warning: "Warning", open: "Open" };
const RED = "#C8341F";
const YELLOW = "#E0A100";
const ROUTE = "#1F2A1D";
const SAFE = "#2F7D4F";

const $ = id => document.getElementById(id);
const map = L.map("map", { zoomControl: false, attributionControl: true });
L.control.zoom({ position: "bottomright" }).addTo(map);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Terrain and roads © Esri, OpenStreetMap contributors · Routes © OSRM",
  maxZoom: 16,
  className: "terrain"
}).addTo(map);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 16,
  opacity: 0.55
}).addTo(map);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 16
}).addTo(map);
map.fitBounds(NEPAL_BOUNDS);

const zoneLayer = L.layerGroup().addTo(map);
const routeLayer = L.layerGroup().addTo(map);

let mode = "real";
let spots = [];
let realHazards = {};
let simHazards = {};
let simFeed = [];
let simTimer = null;
let simCountdown = null;
const routeCache = new Map();

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

function ago(iso) {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return mins < 60 ? `${mins} min ago` : `${Math.round(mins / 60)} h ago`;
}

function hazards() {
  return mode === "sim" ? simHazards : realHazards;
}

function isRed(status) {
  return status === "blocked";
}

function isYellow(status) {
  return status === "one-way" || status === "warning";
}

function drawZones() {
  zoneLayer.clearLayers();
  for (const spot of spots) {
    const hazard = hazards()[spot.id];
    if (!hazard || spot.lat === null || !(isRed(hazard.status) || isYellow(hazard.status))) continue;
    const color = isRed(hazard.status) ? RED : YELLOW;
    const tip = `<strong>${WORD[hazard.status]} · ${escapeHtml(spot.name)}</strong>`
      + `<p>${escapeHtml(hazard.title)}</p>`
      + `<small>${escapeHtml(hazard.source)} · ${escapeHtml(hazard.when)}${mode === "sim" ? " · Simulated" : ""}</small>`;
    const rings = isRed(hazard.status) ? [[34, 0.14, "zone-pulse"], [22, 0.25, ""], [10, 0.9, ""]] : [[24, 0.16, "zone-pulse"], [10, 0.9, ""]];
    for (const [radius, fillOpacity, className] of rings) {
      L.circleMarker([spot.lat, spot.lng], { radius, color: "#FFFFFF", weight: radius <= 10 ? 2 : 0, fillColor: color, fillOpacity, className })
        .bindTooltip(tip, { sticky: true, className: "hz-tip", direction: "top" })
        .addTo(zoneLayer);
    }
  }
}

function kmBetween(a, b) {
  const x = (b[1] - a[1]) * 111.32 * Math.cos((a[0] * Math.PI) / 180);
  const y = (b[0] - a[0]) * 110.57;
  return Math.hypot(x, y);
}

function kmToSegment(p, a, b) {
  const scale = Math.cos((p[0] * Math.PI) / 180);
  const ax = (a[1] - p[1]) * 111.32 * scale, ay = (a[0] - p[0]) * 110.57;
  const bx = (b[1] - p[1]) * 111.32 * scale, by = (b[0] - p[0]) * 110.57;
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

function dangersOn(path) {
  const found = [];
  for (const spot of spots) {
    const hazard = hazards()[spot.id];
    if (!hazard || spot.lat === null || !(isRed(hazard.status) || isYellow(hazard.status))) continue;
    const p = [spot.lat, spot.lng];
    for (let i = 1; i < path.length; i++) {
      if (kmToSegment(p, path[i - 1], path[i]) <= NEAR_ROUTE_KM) {
        found.push({ spot, hazard });
        break;
      }
    }
  }
  return found;
}

async function fetchRoute(points) {
  const key = points.map(p => `${p.lng},${p.lat}`).join(";");
  if (routeCache.has(key)) return routeCache.get(key);
  const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${key}?overview=full&geometries=geojson`);
  if (!res.ok) throw new Error("route failed");
  const data = await res.json();
  const route = data.routes[0];
  const result = {
    path: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    km: Math.round(route.distance / 1000),
    hours: route.duration / 3600
  };
  routeCache.set(key, result);
  return result;
}

function duration(hours) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return h ? `about ${h} h ${m} min` : `about ${m} min`;
}

function fitPad() {
  return window.innerWidth < 768 ? { paddingTopLeft: [20, 60], paddingBottomRight: [20, window.innerHeight * 0.55] } : { paddingTopLeft: [400, 80], paddingBottomRight: [60, 60] };
}

function placeById(id) {
  return PLACES.find(p => p.id === id);
}

function setAnswer(state, word, message, meta) {
  $("answer").hidden = false;
  $("answer-word").textContent = word;
  $("answer-word").className = `answer-word is-${state}`;
  $("answer-message").textContent = message;
  $("answer-meta").textContent = meta;
}

function drawLine(path, color, dashed) {
  L.polyline(path, { color: "#FFFFFF", weight: 9, opacity: 0.9 }).addTo(routeLayer);
  L.polyline(path, { color, weight: 5, dashArray: dashed ? "10 8" : null }).addTo(routeLayer);
}

function drawEnds(from, to) {
  for (const place of [from, to]) {
    L.circleMarker([place.lat, place.lng], { radius: 7, color: ROUTE, weight: 3, fillColor: "#FFFFFF", fillOpacity: 1 })
      .bindTooltip(place.name, { permanent: true, direction: "top", className: "place-tip" })
      .addTo(routeLayer);
  }
}

async function checkRoad(fitMap) {
  const from = placeById($("from").value);
  const to = placeById($("to").value);
  if (!from || !to || from === to) return;
  $("answer-trip").textContent = `${from.name} → ${to.name}`;
  if (fitMap) setAnswer("loading", "Checking…", "Finding the road route.", "");

  let main;
  try {
    main = await fetchRoute([from, to]);
  } catch {
    setAnswer("error", "No route", navigator.onLine ? "Can't reach the route service. Try again." : "This route is not saved on this device. Saved routes start or end in Kathmandu.", "");
    return;
  }

  routeLayer.clearLayers();
  const dangers = dangersOn(main.path);
  const red = dangers.filter(d => isRed(d.hazard.status));
  const yellow = dangers.filter(d => isYellow(d.hazard.status));
  const names = list => list.map(d => d.spot.name).join(" and ");
  const routeMeta = `${main.km} km, ${duration(main.hours)}`;

  if (!red.length) {
    drawLine(main.path, ROUTE, false);
    drawEnds(from, to);
    if (yellow.length) {
      const oneWay = yellow.some(d => d.hazard.status === "one-way");
      setAnswer("warning", oneWay ? "One-way" : "Warning", `${oneWay ? "One-way traffic" : "Hazard reported"} at ${names(yellow)}. Expect delay and drive with care.`, routeMeta);
    } else {
      setAnswer("clear", "Clear", "No blockage reported on this route.", routeMeta);
    }
    if (fitMap) map.fitBounds(main.path, fitPad());
    return;
  }

  drawLine(main.path, RED, true);
  let safe = null;
  for (const detour of DETOURS) {
    try {
      const option = await fetchRoute([from, detour, to]);
      if (!dangersOn(option.path).some(d => isRed(d.hazard.status))) {
        safe = { ...option, via: detour.name };
        break;
      }
    } catch {}
  }

  if (safe) {
    drawLine(safe.path, SAFE, false);
    drawEnds(from, to);
    setAnswer("blocked", "Blocked", `Blocked at ${names(red)}. Take the safer route via ${safe.via}.`, `Safer route: ${safe.km} km, ${duration(safe.hours)}`);
    if (fitMap) map.fitBounds([...main.path, ...safe.path], fitPad());
  } else {
    drawEnds(from, to);
    setAnswer("blocked", "Blocked", `Blocked at ${names(red)}. No safe road found. Wait until the road opens.`, routeMeta);
    if (fitMap) map.fitBounds(main.path, fitPad());
  }
}

function renderFeed(items, emptyText) {
  const feed = $("feed");
  feed.replaceChildren();
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "feed-empty";
    li.textContent = emptyText;
    feed.append(li);
    return;
  }
  for (const item of items) {
    const li = document.createElement("li");
    li.className = `feed-item is-${isRed(item.status) ? "red" : isYellow(item.status) ? "yellow" : "open"}`;
    const head = document.createElement("strong");
    head.textContent = `${WORD[item.status] || item.status} · ${item.place}`;
    const body = document.createElement("p");
    body.textContent = item.title;
    const meta = document.createElement("small");
    meta.textContent = `${item.source} · ${item.when}${item.simulated ? " · Simulated" : ""}`;
    li.append(head, body, meta);
    feed.append(li);
  }
}

async function loadReal() {
  try {
    const [spotRes, reportRes] = await Promise.all([fetch("/api/spots"), fetch("/api/reports")]);
    spots = await spotRes.json();
    if (navigator.onLine) store("bk-last-sync", Date.now());
    const reports = await reportRes.json();
    realHazards = {};
    for (const spot of spots) {
      if (!spot.status) continue;
      const latest = reports.find(r => r.verified && r.spotId === spot.id);
      realHazards[spot.id] = {
        status: spot.status,
        title: latest && latest.text ? latest.text : "Report saved by an operator.",
        source: "Operator report",
        when: ago(spot.updatedAt)
      };
    }
    if (mode === "real") {
      const items = reports.filter(r => r.verified).slice(0, 8).map(r => ({
        status: r.status, place: r.place || r.spotId, title: r.text || "", source: "Operator report", when: ago(r.createdAt)
      }));
      renderFeed(items, "No reports saved yet. When an operator saves a report, it shows here.");
      $("feed-status").textContent = "Checks for new reports every 30 seconds.";
      drawZones();
    }
  } catch {
    if (mode === "real") $("feed-status").textContent = "Can't reach the server.";
  }
}

function startSim() {
  clearTimeout(simTimer);
  clearInterval(simCountdown);
  simHazards = {};
  simFeed = [];
  let step = 0;
  let nextAt = Date.now();

  const tick = () => {
    const event = SIM_EVENTS[step];
    const spot = spots.find(s => s.id === event.spot);
    simHazards[event.spot] = { status: event.status, title: event.title, source: event.source, when: event.time };
    simFeed.unshift({ status: event.status, place: spot ? spot.name : event.spot, title: event.title, source: event.source, when: event.time, simulated: true });
    step++;
    if (mode === "sim") {
      renderFeed(simFeed, "");
      drawZones();
      if ($("to").value && $("from").value !== $("to").value && !$("answer").hidden) checkRoad(false);
    }
    if (step < SIM_EVENTS.length) {
      nextAt = Date.now() + SIM_STEP_MS;
      simTimer = setTimeout(tick, SIM_STEP_MS);
    } else {
      nextAt = null;
    }
  };

  simCountdown = setInterval(() => {
    if (mode !== "sim") return;
    $("feed-status").textContent = nextAt
      ? `Simulated clock ${SIM_EVENTS[Math.max(0, step - 1)].time}. Next source check in ${Math.max(0, Math.ceil((nextAt - Date.now()) / 1000))} s (every 10 min in real use).`
      : "Simulation finished. Select Restart to play it again.";
  }, 250);
  tick();
}

function setMode(next) {
  mode = next;
  $("tab-real").setAttribute("aria-selected", String(mode === "real"));
  $("tab-sim").setAttribute("aria-selected", String(mode === "sim"));
  document.body.classList.toggle("is-sim", mode === "sim");
  $("sim-restart").hidden = mode !== "sim";
  $("sources").hidden = mode !== "sim";
  $("feed-title").textContent = mode === "sim" ? "Simulated news feed" : "Latest reports";
  if (mode === "sim") {
    startSim();
  } else {
    clearTimeout(simTimer);
    clearInterval(simCountdown);
    loadReal();
  }
  drawZones();
  if (!$("answer").hidden) checkRoad(false);
}

function fillPlaces() {
  for (const id of ["from", "to"]) {
    const select = $(id);
    select.append(new Option(id === "from" ? "Select start" : "Select destination", ""));
    for (const place of PLACES) select.append(new Option(place.name, place.id));
  }
}

function updateCheckButton() {
  $("check").disabled = !$("from").value || !$("to").value || $("from").value === $("to").value;
}

function openApp() {
  document.body.classList.add("is-opening");
  setTimeout(() => {
    $("landing").hidden = true;
    $("app").hidden = false;
    document.body.classList.remove("is-landing", "is-opening");
    map.invalidateSize();
    map.fitBounds(NEPAL_BOUNDS);
  }, 900);
}

function showInfo(show) {
  $("info").hidden = !show;
}

fillPlaces();
$("from").addEventListener("change", updateCheckButton);
$("to").addEventListener("change", updateCheckButton);
$("swap").addEventListener("click", () => {
  [$("from").value, $("to").value] = [$("to").value, $("from").value];
  updateCheckButton();
});
$("check").addEventListener("click", () => checkRoad(true));
$("tab-real").addEventListener("click", () => setMode("real"));
$("tab-sim").addEventListener("click", () => setMode("sim"));
$("sim-restart").addEventListener("click", startSim);
$("open-map").addEventListener("click", openApp);
$("open-info").addEventListener("click", () => showInfo(true));
$("app-info").addEventListener("click", () => showInfo(true));
$("info-back").addEventListener("click", () => showInfo(false));

loadReal();
setInterval(() => {
  if (mode !== "real") return;
  loadReal().then(() => {
    if (!$("answer").hidden) checkRoad(false);
  });
}, 30000);

const [hashMode, hashFrom, hashTo] = location.hash.slice(1).split(":");
if (hashMode === "map" || hashMode === "sim") {
  openApp();
  setTimeout(() => {
    if (hashMode === "sim") setMode("sim");
    if (hashFrom && hashTo) {
      $("from").value = hashFrom;
      $("to").value = hashTo;
      updateCheckButton();
      setTimeout(() => checkRoad(true), 9000);
    }
  }, 1200);
}

const TILE_LAYERS = [
  "https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile",
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile",
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile"
];

function store(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

function stored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function clock(ms) {
  return new Date(Number(ms)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function tileXY(lat, lng, z) {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return [Math.floor(((lng + 180) / 360) * n), Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)];
}

function offlineUrls() {
  const urls = [];
  for (let z = 8; z <= 10; z++) {
    const [x0, y0] = tileXY(NEPAL_BOUNDS[1][0], NEPAL_BOUNDS[0][1], z);
    const [x1, y1] = tileXY(NEPAL_BOUNDS[0][0], NEPAL_BOUNDS[1][1], z);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (const base of TILE_LAYERS) urls.push({ url: `${base}/${z}/${y}/${x}`, tile: true });
  }
  const ktm = PLACES[0];
  const hetauda = placeById("hetauda");
  const routeUrl = points => `https://router.project-osrm.org/route/v1/driving/${points.map(p => `${p.lng},${p.lat}`).join(";")}?overview=full&geometries=geojson`;
  for (const place of PLACES.slice(1)) {
    urls.push({ url: routeUrl([ktm, place]) }, { url: routeUrl([place, ktm]) });
    if (place !== hetauda) urls.push({ url: routeUrl([ktm, hetauda, place]) });
  }
  return urls;
}

async function saveOffline() {
  const btn = $("save-offline");
  btn.disabled = true;
  try {
    const cache = await caches.open("bk-data-v1");
    for (const path of ["/", "/traveller.js", "/style.css", "/api/spots", "/api/reports"]) {
      await cache.put(path, await fetch(path));
    }
    const urls = offlineUrls();
    let done = 0;
    for (const { url, tile } of urls) {
      try {
        const res = await fetch(url, tile ? { mode: "no-cors" } : {});
        await cache.put(url, res);
        // osrm demo server gets grumpy if we spam it
        if (!tile) await new Promise(r => setTimeout(r, 250));
      } catch {}
      done++;
      btn.textContent = `Saving ${done} of ${urls.length}…`;
    }
    store("bk-saved-at", Date.now());
    btn.textContent = "Saved. Save again to update";
  } catch {
    btn.textContent = "Saving failed. Try again";
  }
  btn.disabled = false;
  updateOnline();
}

function updateOnline() {
  const online = navigator.onLine;
  const savedAt = stored("bk-saved-at");
  const syncAt = stored("bk-last-sync");
  document.body.classList.toggle("is-offline", !online);
  $("offline-state").textContent = online ? "Online" : "No internet";
  $("offline-state").className = `offline-state ${online ? "is-online" : "is-off"}`;
  if (online) {
    $("offline-text").textContent = savedAt
      ? `Saved on this device at ${clock(savedAt)}. If you lose signal, the app shows the saved hazards and routes.`
      : "Save the map, hazards and main routes on this device. Then the app still works when you have no signal on the road.";
  } else {
    $("offline-text").textContent = syncAt
      ? `Showing hazards saved at ${clock(syncAt)}. Routes to and from Kathmandu work offline. Ask locally before you drive.`
      : "No saved data on this device yet.";
  }
}

if ("serviceWorker" in navigator && "caches" in window) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
  $("save-offline").addEventListener("click", saveOffline);
} else {
  $("save-offline").disabled = true;
  $("offline-text").textContent = "Offline saving needs a secure address (https or localhost). It works on the laptop at localhost.";
}
window.addEventListener("online", updateOnline);
window.addEventListener("offline", updateOnline);
updateOnline();
