const form = document.querySelector("#report-form");
const postInput = document.querySelector("#post-text");
const resultFields = document.querySelector("#result-fields");
const placeInput = document.querySelector("#place");
const highwayInput = document.querySelector("#highway");
const timeInput = document.querySelector("#time");
const saveButton = document.querySelector("#save-button");
const readButton = document.querySelector("#read-button");
const badge = document.querySelector("#verification-badge");
const sourceNote = document.querySelector("#source-note");
const formMessage = document.querySelector("#form-message");
const reportsList = document.querySelector("#reports-list");

let currentSpotId = null;
let markers = [];

const map = L.map("map", { zoomControl: false });
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles © Esri, © OpenStreetMap contributors",
  maxZoom: 16
}).addTo(map);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 16
}).addTo(map);
L.control.zoom({ position: "bottomright" }).addTo(map);
map.fitBounds([[27.55, 84.35], [28.05, 86.05]]);

function setBadge(verified, place) {
  badge.classList.toggle("is-unverified", !verified);
  badge.textContent = verified
    ? `Verified: ${place}`
    : "Unverified. Won't be pinned on the map.";
}

function selectedStatus() {
  return form.querySelector('input[name="status"]:checked');
}

function updateSaveButton() {
  saveButton.disabled = !selectedStatus();
}

function clearResult() {
  form.reset();
  currentSpotId = null;
  resultFields.hidden = true;
  badge.textContent = "";
  sourceNote.textContent = "";
  formMessage.textContent = "";
  updateSaveButton();
}

function minutesAgo(dateValue) {
  if (!dateValue) return "time unknown";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(dateValue).getTime()) / 60000));
  return `${minutes} min ago`;
}

function statusLabel(status) {
  return status === "one-way" ? "One-way" : status ? status[0].toUpperCase() + status.slice(1) : "Unknown";
}

function renderReports(reports) {
  reportsList.replaceChildren();
  if (!reports.length) {
    const empty = document.createElement("li");
    empty.className = "operator-empty";
    empty.textContent = "No reports yet.";
    reportsList.append(empty);
    return;
  }

  reports.forEach((report) => {
    const row = document.createElement("li");
    row.className = "operator-report-row";
    const dot = document.createElement("span");
    dot.className = "operator-status-dot";
    dot.dataset.status = report.status || "";
    dot.setAttribute("aria-hidden", "true");

    const main = document.createElement("div");
    main.className = "operator-report-main";
    const place = document.createElement("span");
    place.className = "operator-report-place";
    place.textContent = report.place || "Unknown place";
    const meta = document.createElement("span");
    meta.className = "operator-report-meta";
    meta.textContent = `${statusLabel(report.status)}${report.verified ? "" : " · unverified"}`;
    main.append(place, meta);

    const time = document.createElement("span");
    time.className = "operator-report-time";
    time.textContent = minutesAgo(report.createdAt);
    row.append(dot, main, time);
    reportsList.append(row);
  });
}

function markerColor(status) {
  const styles = getComputedStyle(document.documentElement);
  if (status === "blocked") return styles.getPropertyValue("--blocked").trim();
  if (status === "one-way") return styles.getPropertyValue("--oneway").trim();
  if (status === "open") return styles.getPropertyValue("--open").trim();
  return styles.getPropertyValue("--nodata").trim();
}

async function loadPins() {
  const response = await fetch("/api/spots");
  if (!response.ok) throw new Error("Couldn't load map spots.");
  const spots = await response.json();
  markers.forEach((marker) => map.removeLayer(marker));
  markers = [];

  spots.forEach((spot) => {
    if (spot.lat === null || spot.lng === null || !Number.isFinite(spot.lat) || !Number.isFinite(spot.lng)) return;
    const color = markerColor(spot.status);
    const marker = L.circleMarker([spot.lat, spot.lng], {
      radius: spot.status ? 9 : 5,
      color: "#E5E8CE",
      weight: 2,
      fillColor: color,
      fillOpacity: 1
    });
    marker.bindPopup(`${spot.name} · ${statusLabel(spot.status)} · updated ${minutesAgo(spot.updatedAt)}`);
    marker.addTo(map);
    markers.push(marker);
  });
}

async function loadReports() {
  const response = await fetch("/api/reports");
  if (!response.ok) throw new Error("Couldn't load reports.");
  renderReports(await response.json());
}

async function refreshPage() {
  const results = await Promise.allSettled([loadPins(), loadReports()]);
  if (results.some((result) => result.status === "rejected")) {
    formMessage.textContent = "Can't reach the server. Try again.";
  }
}

async function readPost() {
  formMessage.textContent = "";
  const text = postInput.value.trim();
  if (!text || text.length > 2000) {
    formMessage.textContent = "Paste a post up to 2000 characters.";
    postInput.focus();
    return;
  }

  readButton.disabled = true;
  formMessage.textContent = "Reading post…";
  try {
    const response = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Couldn't read this post.");

    placeInput.value = result.place || "";
    highwayInput.value = result.highway || "";
    timeInput.value = result.time || "";
    form.querySelectorAll('input[name="status"]').forEach((radio) => {
      radio.checked = radio.value === result.status;
    });
    currentSpotId = result.spotId || null;
    setBadge(Boolean(result.verified && currentSpotId), result.place || "");
    sourceNote.textContent = result.source === "ai" ? "Read by AI" : "Read by keywords (AI unavailable)";
    resultFields.hidden = false;
    formMessage.textContent = "";
    updateSaveButton();
  } catch (error) {
    formMessage.textContent = error.message || "Can't reach the server. Try again.";
  } finally {
    readButton.disabled = false;
  }
}

async function saveReport(event) {
  event.preventDefault();
  const status = selectedStatus();
  if (!status) return;

  saveButton.disabled = true;
  formMessage.textContent = "Saving report…";
  const report = {
    spotId: currentSpotId,
    place: placeInput.value.trim() || null,
    highway: highwayInput.value || null,
    status: status.value,
    time: timeInput.value.trim() || null,
    text: postInput.value.trim()
  };

  try {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Couldn't save this report.");
    clearResult();
    formMessage.textContent = "Report saved.";
    await refreshPage();
  } catch (error) {
    formMessage.textContent = error.message || "Can't reach the server. Try again.";
    updateSaveButton();
  }
}

readButton.addEventListener("click", readPost);
form.addEventListener("submit", saveReport);
placeInput.addEventListener("input", () => {
  currentSpotId = null;
  setBadge(false);
});
form.querySelectorAll('input[name="status"]').forEach((radio) => {
  radio.addEventListener("change", updateSaveButton);
});

refreshPage();
window.setInterval(refreshPage, 30000);
