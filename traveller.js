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
const NEPALI = {
  "Is the road open?": "बाटो खुला छ?",
  "Check your highway for landslides before you leave. Bato Khulla reads road news, marks danger on the map, and finds a safer road.": "यात्रा सुरु गर्नु अघि आफ्नो राजमार्गमा पहिरो छ कि छैन हेर्नुहोस्। बाटो खुलाले सडकको समाचार पढ्छ, खतरा नक्सामा देखाउँछ र सुरक्षित बाटो खोज्छ।",
  "Open hazard map": "खतरा नक्सा खोल्नुहोस्",
  "How it works": "यो कसरी चल्छ",
  "Landslide · Live": "पहिरो · अहिले चालु",
  "Flood · Later": "बाढी · पछि",
  "Earthquake · Later": "भूकम्प · पछि",
  "Glacial lake flood · Later": "हिमताल बाढी · पछि",
  "Real": "वास्तविक",
  "Simulation": "सिमुलेसन",
  "Plan your trip": "यात्राको योजना",
  "Start": "सुरु हुने ठाउँ",
  "Destination": "गन्तव्य",
  "Swap start and destination": "सुरु र गन्तव्य साट्नुहोस्",
  "Check the road": "बाटो जाँच्नुहोस्",
  "Select start": "सुरु हुने ठाउँ छान्नुहोस्",
  "Select destination": "गन्तव्य छान्नुहोस्",
  "Save for offline use": "इन्टरनेट बिना चलाउन सेभ गर्नुहोस्",
  "Online": "इन्टरनेट छ",
  "No internet": "इन्टरनेट छैन",
  "Latest reports": "पछिल्ला खबरहरू",
  "Simulated news feed": "सिमुलेसनका खबरहरू",
  "Restart": "फेरि सुरु",
  "Blocked": "बाटो बन्द",
  "One-way or warning": "एकतर्फी वा सावधानी",
  "Your route": "तपाईंको बाटो",
  "Safer route": "सुरक्षित बाटो",
  "Back": "पछाडि",
  "Clear": "खुला",
  "One-way": "एकतर्फी",
  "Warning": "सावधान",
  "Checking…": "जाँच हुँदैछ…",
  "Finding the road route.": "बाटो खोजिँदैछ।",
  "No route": "बाटो भेटिएन",
  "No blockage reported on this route.": "यो बाटोमा कुनै अवरोधको खबर छैन।",
  "One-way traffic at {names}. Expect delay and drive with care.": "{names} मा एकतर्फी यातायात छ। ढिलाइ हुन सक्छ, सावधानीसाथ चलाउनुहोस्।",
  "Hazard reported at {names}. Expect delay and drive with care.": "{names} मा खतराको खबर छ। सावधानीसाथ चलाउनुहोस्।",
  "Blocked at {names}. Take the safer route via {via}.": "{names} मा बाटो बन्द छ। {via} हुँदै सुरक्षित बाटो जानुहोस्।",
  "Blocked at {names}. No safe road found. Wait until the road opens.": "{names} मा बाटो बन्द छ। सुरक्षित बाटो भेटिएन। बाटो नखुलेसम्म पर्खनुहोस्।",
  "{km} km, {time}": "{km} किमी, {time}",
  "Safer route: {km} km, {time}": "सुरक्षित बाटो: {km} किमी, {time}",
  "about {h} h {m} min": "लगभग {h} घण्टा {m} मिनेट",
  "about {m} min": "लगभग {m} मिनेट",
  " and ": " र ",
  "A traveller checks Kathmandu to Chitwan.": "एक यात्रीले काठमाडौंदेखि चितवनसम्मको बाटो हेर्छन्।",
  "Bato Khulla AI reads the news: landslide at Malekhu.": "बाटो खुला AI ले समाचार पढ्छ: मलेखुमा पहिरो।",
  "It finds a safer road via Hetauda.": "हेटौंडा हुँदै सुरक्षित बाटो भेटियो।",
  "Saved on your phone, so it works with no signal too.": "फोनमै सेभ हुन्छ, त्यसैले नेटवर्क नहुँदा पनि चल्छ।",
  "Loading the live demo…": "प्रत्यक्ष डेमो खुल्दैछ…",
  "Eek! Landslide ahead!": "आत्था! अगाडि पहिरो!",
  "Taking the green road…": "हरियो बाटो लिन्छु…",
  "Safe road. Made it!": "सुरक्षित पुगियो!",
  "Road is clear. Made it!": "बाटो खुला, पुगियो!",
  "Made it! Slow down near the yellow sign.": "पुगियो! पहेँलो चिन्ह नजिक बिस्तारै।",
  "Landslide! Let us wait here.": "पहिरो! यहीँ पर्खौं।",
  "Dark mode": "अँध्यारो मोड",
  "Light mode": "उज्यालो मोड"
};

let lang = "en";
try { lang = localStorage.getItem("bk-lang") || "en"; } catch {}
const originals = new WeakMap();

function t(text, vars = {}) {
  let out = lang === "ne" && NEPALI[text] ? NEPALI[text] : text;
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
}

function applyLang() {
  document.documentElement.lang = lang === "ne" ? "ne" : "en";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: node => (node.parentElement.closest("#map, .lang-btn, .theme-btn") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const en = originals.get(node);
    const key = en.trim();
    if (!NEPALI[key]) continue;
    node.nodeValue = en.replace(key, lang === "ne" ? NEPALI[key] : key);
  }
  for (const btn of document.querySelectorAll(".lang-btn")) btn.textContent = lang === "ne" ? "English" : "नेपाली";
  for (const btn of document.querySelectorAll(".theme-btn")) btn.textContent = t(document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode");
}

function toggleLang() {
  lang = lang === "ne" ? "en" : "ne";
  try { localStorage.setItem("bk-lang", lang); } catch {}
  applyLang();
  if (!$("answer").hidden) checkRoad(false);
}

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
    L.circleMarker([spot.lat, spot.lng], { radius: isRed(hazard.status) ? 38 : 26, weight: 0, fillColor: color, fillOpacity: 0.22, className: "zone-pulse", interactive: false }).addTo(zoneLayer);
    L.marker([spot.lat, spot.lng], { icon: warnIcon(isRed(hazard.status)) })
      .bindTooltip(tip, { sticky: true, className: "hz-tip", direction: "top" })
      .addTo(zoneLayer);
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
        found.push({ spot, hazard, index: i });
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
  return h ? t("about {h} h {m} min", { h, m }) : t("about {m} min", { m });
}

function fitPad() {
  return window.innerWidth < 768 ? { paddingTopLeft: [20, 60], paddingBottomRight: [20, window.innerHeight * 0.55] } : { paddingTopLeft: [400, 80], paddingBottomRight: [60, 60] };
}

function placeById(id) {
  return PLACES.find(p => p.id === id);
}

function setAnswer(state, word, message, meta) {
  $("answer").hidden = false;
  $("answer-word").textContent = t(word);
  $("answer-word").className = `answer-word is-${state}`;
  $("answer-message").textContent = t(message);
  $("answer-meta").textContent = meta;
}

const isDark = () => document.documentElement.dataset.theme === "dark";
const routeColor = () => (isDark() ? "#E5E8CE" : ROUTE);
const casingColor = () => (isDark() ? "#12160F" : "#FFFFFF");

function drawLine(path, color, dashed) {
  L.polyline(path, { color: casingColor(), weight: 9, opacity: 0.9 }).addTo(routeLayer);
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
  const names = list => list.map(d => d.spot.name).join(t(" and "));
  const routeMeta = t("{km} km, {time}", { km: main.km, time: duration(main.hours) });

  if (!red.length) {
    drawLine(main.path, routeColor(), false);
    drawEnds(from, to);
    if (yellow.length) {
      const oneWay = yellow.some(d => d.hazard.status === "one-way");
      setAnswer("warning", oneWay ? "One-way" : "Warning", t(oneWay ? "One-way traffic at {names}. Expect delay and drive with care." : "Hazard reported at {names}. Expect delay and drive with care.", { names: names(yellow) }), routeMeta);
    } else {
      setAnswer("clear", "Clear", "No blockage reported on this route.", routeMeta);
    }
    if (fitMap) walk(main.path, null).then(ok => ok && say(yellow.length ? "Made it! Slow down near the yellow sign." : "Road is clear. Made it!", false));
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
    setAnswer("blocked", "Blocked", t("Blocked at {names}. Take the safer route via {via}.", { names: names(red), via: safe.via }), t("Safer route: {km} km, {time}", { km: safe.km, time: duration(safe.hours) }));
    if (fitMap) map.fitBounds([...main.path, ...safe.path], fitPad());
    if (fitMap) walkAroundDanger(main.path, red[0].index, safe.path);
  } else {
    drawEnds(from, to);
    setAnswer("blocked", "Blocked", t("Blocked at {names}. No safe road found. Wait until the road opens.", { names: names(red) }), routeMeta);
    if (fitMap) map.fitBounds(main.path, fitPad());
    if (fitMap) walk(main.path, Math.max(0, red[0].index - 2)).then(ok => ok && say("Landslide! Let us wait here.", true));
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
  demoOn = false;
  walkToken++;
  demoLayer.clearLayers();
  hideMascot();
  document.body.classList.add("is-opening");
  map.flyToBounds(NEPAL_BOUNDS, { duration: 1.1, paddingTopLeft: window.innerWidth < 768 ? [0, 0] : [380, 60] });
  setTimeout(() => {
    $("landing").hidden = true;
    $("app").hidden = false;
    document.body.classList.remove("is-landing", "is-opening");
    map.invalidateSize();
  }, 700);
}

function showInfo(show) {
  $("info").hidden = !show;
}

function warnIcon(red) {
  const fill = red ? RED : YELLOW;
  return L.divIcon({
    className: `warn ${red ? "warn-red" : "warn-yellow"}`,
    iconSize: [36, 34],
    iconAnchor: [18, 30],
    html: `<svg viewBox="0 0 36 34" width="36" height="34" aria-hidden="true"><path d="M18 3 L33 30 H3 Z" fill="${fill}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/><rect x="16.5" y="11" width="3" height="10" rx="1.5" fill="#FFFFFF"/><circle cx="18" cy="25.5" r="1.9" fill="#FFFFFF"/></svg>`
  });
}

const MASCOT_SVG = `<svg viewBox="0 0 48 58" width="46" height="56" aria-hidden="true">
  <ellipse cx="24" cy="54" rx="12" ry="3" fill="rgba(0,0,0,0.25)"/>
  <rect class="leg leg-l" x="15" y="40" width="5" height="12" rx="2.5" fill="#1F2A1D"/>
  <rect class="leg leg-r" x="28" y="40" width="5" height="12" rx="2.5" fill="#1F2A1D"/>
  <path d="M8 30 C8 16 40 16 40 30 L40 37 C40 46 8 46 8 37 Z" fill="#789575" stroke="#1F2A1D" stroke-width="2"/>
  <path d="M11 21 C12 9 36 9 37 21 Z" fill="#E0A100" stroke="#1F2A1D" stroke-width="2"/>
  <rect x="7" y="20" width="34" height="3.5" rx="1.75" fill="#E0A100" stroke="#1F2A1D" stroke-width="1.5"/>
  <circle cx="18" cy="30" r="4.2" fill="#FFFFFF" stroke="#1F2A1D" stroke-width="1"/>
  <circle cx="30" cy="30" r="4.2" fill="#FFFFFF" stroke="#1F2A1D" stroke-width="1"/>
  <circle class="pupil" cx="18.6" cy="30.6" r="2" fill="#1F2A1D"/>
  <circle class="pupil" cx="30.6" cy="30.6" r="2" fill="#1F2A1D"/>
  <path class="mouth-happy" d="M20 36 Q24 39.5 28 36" stroke="#1F2A1D" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth-scared" cx="24" cy="37.5" rx="2.6" ry="3.2" fill="#1F2A1D"/>
  <circle cx="13" cy="35" r="2" fill="#E59A8A" opacity="0.8"/>
  <circle cx="35" cy="35" r="2" fill="#E59A8A" opacity="0.8"/>
</svg>`;

const mascotIcon = L.divIcon({
  className: "mascot",
  iconSize: [46, 56],
  iconAnchor: [23, 54],
  html: `<div class="mascot-body">${MASCOT_SVG}</div><p class="bubble"></p><p class="mascot-name">Bato AI</p>`
});

let mascot = null;
let walkToken = 0;

function mascotEl() {
  return mascot && mascot.getElement();
}

function hideMascot() {
  if (mascot) mascot.remove();
  mascot = null;
}

function say(text, scared) {
  const el = mascotEl();
  if (!el) return;
  el.classList.toggle("is-scared", scared);
  el.classList.remove("is-walking");
  el.querySelector(".bubble").textContent = t(text);
}

function walk(path, stopIndex) {
  const token = ++walkToken;
  const pts = path.slice(0, (stopIndex ?? path.length - 1) + 1);
  if (pts.length < 2) return Promise.resolve(true);
  if (!mascot) mascot = L.marker(pts[0], { icon: mascotIcon, interactive: false, zIndexOffset: 2000 }).addTo(map);
  mascot.setLatLng(pts[0]);
  const el = mascotEl();
  el.classList.add("is-walking");
  el.classList.remove("is-scared");
  el.querySelector(".bubble").textContent = "";

  const dist = [0];
  for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + kmBetween(pts[i - 1], pts[i]));
  const total = dist[dist.length - 1];
  const ms = Math.min(7000, Math.max(2500, total * 30));
  const start = performance.now();

  return new Promise(resolve => {
    const step = now => {
      if (token !== walkToken) return resolve(false);
      const target = Math.min(1, (now - start) / ms) * total;
      let i = 1;
      while (i < dist.length - 1 && dist[i] < target) i++;
      const span = dist[i] - dist[i - 1] || 1;
      const t = Math.min(1, Math.max(0, (target - dist[i - 1]) / span));
      mascot.setLatLng([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]);
      if (target >= total) {
        el.classList.remove("is-walking");
        return resolve(true);
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function walkAroundDanger(mainPath, dangerIndex, safePath) {
  // stop a bit before the slide, he's scared not reckless
  if (!(await walk(mainPath, Math.max(0, dangerIndex - 2)))) return false;
  say("Eek! Landslide ahead!", true);
  const token = walkToken;
  await sleep(1800);
  if (token !== walkToken) return false;
  say("Taking the green road…", false);
  await sleep(900);
  if (token !== walkToken) return false;
  if (!(await walk(safePath, null))) return false;
  say("Safe road. Made it!", false);
  return true;
}

const demoLayer = L.layerGroup().addTo(map);
let demoOn = true;

function caption(step, text) {
  $("demo-step").textContent = step;
  $("demo-text").textContent = t(text);
}

function drawAnimated(path, color, dashed, ms) {
  const casing = L.polyline([], { color: casingColor(), weight: 9, opacity: 0.9 }).addTo(demoLayer);
  const line = L.polyline([], { color, weight: 5, dashArray: dashed ? "10 8" : null }).addTo(demoLayer);
  const start = performance.now();
  return new Promise(resolve => {
    const step = now => {
      if (!demoOn) return resolve(false);
      const n = Math.max(2, Math.ceil(Math.min(1, (now - start) / ms) * path.length));
      casing.setLatLngs(path.slice(0, n));
      line.setLatLngs(path.slice(0, n));
      if (n >= path.length) return resolve(line);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

async function runDemo() {
  const ktm = placeById("kathmandu");
  const chitwan = placeById("bharatpur");
  const malekhu = [27.8137, 84.8272];
  const pad = window.innerWidth < 768 ? { paddingTopLeft: [20, 20], paddingBottomRight: [20, window.innerHeight * 0.5] } : { paddingTopLeft: [560, 60], paddingBottomRight: [60, 60] };
  let main, safe;
  try {
    main = await fetchRoute([ktm, chitwan]);
    safe = await fetchRoute([ktm, placeById("hetauda"), chitwan]);
  } catch {
    caption("Demo", "Connect to the internet to see the live demo.");
    return;
  }
  map.fitBounds([...main.path, ...safe.path], pad);
  let dangerIndex = 0;
  for (let i = 1; i < main.path.length; i++) {
    if (kmToSegment(malekhu, main.path[i - 1], main.path[i]) <= NEAR_ROUTE_KM) { dangerIndex = i; break; }
  }

  while (demoOn) {
    demoLayer.clearLayers();
    hideMascot();
    caption("1", "A traveller checks Kathmandu to Chitwan.");
    const line = await drawAnimated(main.path, routeColor(), false, 2200);
    if (!line || !demoOn) return;
    caption("2", "Bato Khulla AI reads the news: landslide at Malekhu.");
    L.circleMarker(malekhu, { radius: 38, weight: 0, fillColor: RED, fillOpacity: 0.22, className: "zone-pulse", interactive: false }).addTo(demoLayer);
    L.marker(malekhu, { icon: warnIcon(true), interactive: false }).addTo(demoLayer);
    line.setStyle({ color: RED, dashArray: "10 8" });
    if (!(await walk(main.path, Math.max(0, dangerIndex - 2))) || !demoOn) return;
    say("Eek! Landslide ahead!", true);
    await sleep(1800);
    if (!demoOn) return;
    caption("3", "It finds a safer road via Hetauda.");
    if (!(await drawAnimated(safe.path, SAFE, false, 2200)) || !demoOn) return;
    say("Taking the green road…", false);
    if (!(await walk(safe.path, null)) || !demoOn) return;
    say("Safe road. Made it!", false);
    caption("4", "Saved on your phone, so it works with no signal too.");
    await sleep(3500);
  }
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
  $("offline-state").textContent = t(online ? "Online" : "No internet");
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

if (hashMode !== "map" && hashMode !== "sim") runDemo();

for (const btn of document.querySelectorAll(".lang-btn")) btn.addEventListener("click", toggleLang);
if (new URLSearchParams(location.search).get("lang") === "ne") lang = "ne";
applyLang();

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("bk-theme", theme); } catch {}
  applyLang();
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("bk-theme"); } catch {}
setTheme(new URLSearchParams(location.search).get("theme") || savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
for (const btn of document.querySelectorAll(".theme-btn")) btn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
