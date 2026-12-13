const { routes, spots } = require("./spots");

function answerFor(to, reports, now) {
  const route = routes[to];
  if (!route) return null;

  const routeSpotIds = new Set(route.spots);
  const latestBySpot = new Map();

  for (const report of reports) {
    if (!report.verified || !routeSpotIds.has(report.spotId)) continue;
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
  const blocked = route.spots.map(id => latestBySpot.get(id)).filter(report => report && report.status === "blocked");
  const oneWay = route.spots.map(id => latestBySpot.get(id)).filter(report => report && report.status === "one-way");
  let state = "clear";
  let message = "Clear. No blockage reported.";
  let spotIds = [];

  if (blocked.length) {
    state = "blocked";
    const names = blocked.map(report => spots.find(spot => spot.id === report.spotId).name);
    const firstSpot = spots.find(spot => spot.id === blocked[0].spotId);
    message = `Blocked at ${names.join(" and ")}. ${firstSpot.alternative || route.alternative}.`;
    spotIds = blocked.map(report => report.spotId);
  } else if (oneWay.length) {
    state = "one-way";
    const name = spots.find(spot => spot.id === oneWay[0].spotId).name;
    message = `One-way at ${name}. Expect delay.`;
    spotIds = [oneWay[0].spotId];
  }

  return { to, state, message, spotIds, updatedAt, stale };
}

module.exports = { answerFor };
