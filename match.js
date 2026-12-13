const { spots } = require("./spots");

function isDevanagari(value) {
  return /[\u0900-\u097f]/.test(value);
}

function latinAliasPattern(alias) {
  const words = alias.trim().split(/[\s-]+/).map(escapeRegExp);
  return new RegExp(`(?<![A-Za-z0-9_])${words.join("[\\s-]*")}(?![A-Za-z0-9_])`, "i");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchSpot(str) {
  if (typeof str !== "string" || !str) return null;

  const candidates = spots.flatMap(spot => [spot.name, ...spot.aliases].map(value => ({ spot, value })))
    .sort((a, b) => b.value.length - a.value.length);

  for (const candidate of candidates) {
    const matched = isDevanagari(candidate.value)
      ? str.includes(candidate.value)
      : latinAliasPattern(candidate.value).test(str);
    if (matched) return candidate.spot;
  }

  return null;
}

function keywordExtract(text) {
  const value = typeof text === "string" ? text : "";
  const matchedSpot = matchSpot(value);
  let status = null;

  if (/एकतर्फी|ekatarfi|one[- ]way/i.test(value)) status = "one-way";
  else if (/अवरुद्ध|बन्द|block|closed/i.test(value)) status = "blocked";
  else if (/खुल्यो|सञ्चालन|चालु|resum|reopen|open|two[- ]way/i.test(value)) status = "open";

  let highway = null;
  if (/prithvi|पृथ्वी/i.test(value)) highway = "prithvi";
  else if (/narayan|muglin|mugling/i.test(value)) highway = "mugling-narayanghat";
  else if (/araniko|arniko|अरनिको/i.test(value)) highway = "araniko";
  else if (matchedSpot) highway = matchedSpot.highway;

  return { place: matchedSpot ? matchedSpot.name : null, highway, status, time: null };
}

module.exports = { matchSpot, keywordExtract };
