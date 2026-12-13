const { spots, places, roads } = require("./spots");

function tripRoads(from, to) {
  const queue = [[from, []]];
  const seen = new Set([from]);
  while (queue.length) {
    const [at, trail] = queue.shift();
    if (at === to) return trail;
    for (const road of roads) {
      const next = road.from === at ? road.to : road.to === at ? road.from : null;
      if (!next || seen.has(next)) continue;
      seen.add(next);
      queue.push([next, [...trail, { road, reversed: road.to === at }]]);
    }
  }
  return null;
}

function answerFor(from, to, reports, now) {
  if (!Object.hasOwn(places, from) || !Object.hasOwn(places, to) || from === to) return null;
  const trip = tripRoads(from, to);
  if (!trip) return null;

  const spotRoad = new Map();
  for (const { road } of trip) for (const id of road.spots) spotRoad.set(id, road);
  const path = trip.flatMap(({ road, reversed }, i) => {
    const points = reversed ? [...road.path].reverse() : road.path;
    return i === 0 ? points : points.slice(1);
  });

  const latestBySpot = new Map();
  for (const report of reports) {
    if (!report.verified || !spotRoad.has(report.spotId)) continue;
    const current = latestBySpot.get(report.spotId);
    if (!current || Date.parse(report.createdAt) > Date.parse(current.createdAt)) {
      latestBySpot.set(report.spotId, report);
    }
  }

  const latestReports = [...latestBySpot.values()];
  const updatedAt = latestReports.reduce((newest, report) => {
    if (!newest || Date.parse(report.createdAt) > Date.parse(newest)) return report.createdAt;
    return newest;
  }, null);
  const stale = !updatedAt || now - Date.parse(updatedAt) > 6 * 60 * 60 * 1000;
  const blocked = latestReports.filter(report => report.status === "blocked");
  const oneWay = latestReports.filter(report => report.status === "one-way");
  const nameOf = id => spots.find(spot => spot.id === id).name;
  let state = "clear";
  let message = "Clear. No blockage reported.";
  let spotIds = [];

  if (blocked.length) {
    state = "blocked";
    spotIds = blocked.map(report => report.spotId);
    const firstSpot = spots.find(spot => spot.id === spotIds[0]);
    const alternative = firstSpot.alternative || spotRoad.get(firstSpot.id).alternative;
    message = `Blocked at ${spotIds.map(nameOf).join(" and ")}. ${alternative}.`;
  } else if (oneWay.length) {
    state = "one-way";
    spotIds = oneWay.map(report => report.spotId);
    message = `One-way at ${spotIds.map(nameOf).join(" and ")}. Expect delay.`;
  }

  return { from, to, state, message, spotIds, updatedAt, stale, path };
}

module.exports = { answerFor };
