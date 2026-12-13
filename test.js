const assert = require("node:assert/strict");
const { matchSpot, keywordExtract } = require("./match");
const { answerFor } = require("./answer");

const samples = [
  ["Prithvi Highway blocked at Krishnabhir, Dhading due to landslide since 6 AM. Vehicles diverted via Tribhuvan Highway.", "krishnabhir", "blocked"],
  ["Narayangadh-Muglin road opened one-way near Tuinkhola. Two-way expected by evening.", "tuinkhola", "one-way"],
  ["सुख्खा पहिरो खस्दा पृथ्वी राजमार्ग घोप्टेभीरमा दुवैतर्फ अवरुद्ध।", "ghoptebhir", "blocked"],
  ["अरनिको राजमार्ग लिपिङमा पहिरोले पूर्ण अवरुद्ध, नाका ठप्प।", "liping", "blocked"],
  ["Sanga ma pahiro khasyo, Araniko highway duitarfi block. Bhaktapur-Nala bata janus.", "sanga", "blocked"],
  ["Mugling-Narayangadh road ekatarfi chalu bhayo, Jalbire ma dry landslide.", "jalbire", "one-way"],
  ["Pahiro at Simle bend, Prithvi rajmarga, one-way.", null, "one-way"]
];

for (const [text, expectedSpot, expectedStatus] of samples) {
  const extracted = keywordExtract(text);
  assert.equal(extracted.status, expectedStatus);
  assert.equal(matchSpot(text)?.id ?? null, expectedSpot);
  assert.equal(extracted.place, expectedSpot ? matchSpot(text).name : null);
}

assert.equal(matchSpot("two people injured"), null);
assert.equal(matchSpot("घोप्टेभीरमा बाटो बन्द" ).id, "ghoptebhir");
assert.equal(matchSpot("Krishna-bhir is blocked").id, "krishnabhir");
assert.equal(matchSpot("krishnabhir is blocked").id, "krishnabhir");

const now = Date.parse("2026-12-13T10:00:00.000Z");
const report = (spotId, status, createdAt, verified = true) => ({
  spotId,
  status,
  createdAt: new Date(createdAt).toISOString(),
  verified
});

const blocked = answerFor("kathmandu", "chitwan", [report("ghoptebhir", "blocked", now - 1000)], now);
assert.equal(blocked.state, "blocked");
assert.equal(blocked.message, "Blocked at Ghoptebhir. Wait, or use Tribhuvan Highway via Hetauda.");
assert.deepEqual(blocked.spotIds, ["ghoptebhir"]);
assert.equal(blocked.stale, false);

const oneWay = answerFor("kathmandu", "chitwan", [report("jalbire", "one-way", now - 1000)], now);
assert.equal(oneWay.state, "one-way");
assert.equal(oneWay.message, "One-way at Jalbire. Expect delay.");
assert.deepEqual(oneWay.spotIds, ["jalbire"]);

const clear = answerFor("kathmandu", "chitwan", [], now);
assert.equal(clear.state, "clear");
assert.equal(clear.message, "Clear. No blockage reported.");
assert.deepEqual(clear.spotIds, []);
assert.equal(clear.updatedAt, null);
assert.equal(clear.stale, true);

const multipleBlocked = answerFor("kathmandu", "chitwan", [
  report("ghoptebhir", "blocked", now - 2000),
  report("jalbire", "blocked", now - 1000)
], now);
assert.equal(multipleBlocked.message, "Blocked at Ghoptebhir and Jalbire. Wait, or use Tribhuvan Highway via Hetauda.");
assert.deepEqual(multipleBlocked.spotIds, ["ghoptebhir", "jalbire"]);

const reopened = answerFor("kathmandu", "chitwan", [
  report("ghoptebhir", "blocked", now - 60_000),
  report("ghoptebhir", "open", now - 1000)
], now);
assert.equal(reopened.state, "clear");
assert.equal(reopened.updatedAt, new Date(now - 1000).toISOString());

const unverified = answerFor("kathmandu", "chitwan", [report("ghoptebhir", "blocked", now - 1000, false)], now);
assert.equal(unverified.state, "clear");
assert.equal(unverified.updatedAt, null);

const old = answerFor("kathmandu", "chitwan", [report("ghoptebhir", "open", now - 6 * 60 * 60 * 1000 - 1)], now);
assert.equal(old.stale, true);
assert.equal(answerFor("kathmandu", "unknown", [], now), null);

const sideTrip = answerFor("pokhara", "chitwan", [report("malekhu", "blocked", now - 1000)], now);
assert.equal(sideTrip.state, "clear");
assert.equal(answerFor("chitwan", "kathmandu", [report("malekhu", "blocked", now - 1000)], now).message, "Blocked at Malekhu. Wait, or use Tribhuvan Highway via Hetauda.");
assert.deepEqual(answerFor("kathmandu", "kodari", [], now).path.at(-1), [27.9646, 85.9569]);
assert.equal(answerFor("kathmandu", "kathmandu", [], now), null);
assert.equal(answerFor("constructor", "chitwan", [], now), null);

console.log("All backend logic checks passed.");
