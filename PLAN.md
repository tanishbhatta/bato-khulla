# Bato Khulla? (बाटो खुला?) Build plan

**GitHub repo:** `bato-khulla`
**One line:** paste a messy road post, AI turns it into a pin on the map, and travellers get one clear answer: go, wait, or take the other road.

## Stack (kept small on purpose)
- Plain **HTML + CSS + JavaScript**, with no framework and no build step. Tanish can read every file.
- **Leaflet** (loaded from a CDN) + OpenStreetMap tiles for the map.
- **Node.js `server.js`** with no npm packages. It uses Node's built-in `http`, `fs` and `fetch`. It does three things:
  1. serves the pages,
  2. sends the pasted text to the Claude API and returns JSON (the API key stays on the server and never reaches the browser or GitHub),
  3. saves road reports to `reports.json`, so the operator laptop and the judges' phones see the same data.
- **AI model:** `claude-haiku-5-5`. It's fast and cheap, which helps the live demo. If it misreads Nepali or mixed text, switch to `claude-sonnet-5-5` (one line to change).

## Features we will build (MVP: must work at the demo)

### Collector side (`operator.html`)
1. **Paste box.** Paste any road post in English, Nepali or mixed Nepali-English.
2. **AI extraction.** It returns `{ place, highway, status, time }`, where status is `blocked`, `one-way` or `open`.
3. **No guessing.** The extracted place is matched against our list of known landslide spots (with spelling variations like Krishnabhir / Krishna Bhir / कृष्णभीर).
   - Match found → **verified** and pinned on the map.
   - No match → listed as **unverified** and never pinned.
4. **Operator confirms.** The AI result is shown in editable fields, and nothing is saved until the operator clicks Save.
5. **Map.** Coloured pins: red = blocked, orange = one-way, green = open.
6. **Report list.** Newest first, with the time. For each spot, the latest report counts.
7. **Offline backup.** If the AI or the internet fails, a keyword matcher (`अवरुद्ध / block / बन्द`, `एकतर्फी / one-way`, `खुल्यो / चालु / open`, plus the spots list) still fills the fields.

### Traveller side (`index.html`, works on phones)
8. **One-tap destination.** From Kathmandu: Pokhara, Chitwan (Narayanghat), Kodari / Tatopani, Dhulikhel.
9. **One answer:**
   - `Blocked at Krishnabhir. Wait, or use Tribhuvan Highway.`
   - `One-way at Jalbire. Expect delay.`
   - `Clear. No reports of blockage.`
10. **Freshness.** Shows "updated 25 min ago". If the newest report is older than 6 hours, it warns: "No recent news. Check before you leave."

### Skipped (say "future work" if asked)
Automatic Facebook/news scraping, SMS / Viber alerts, login, Nepali UI text, rain-based landslide risk prediction, routes beyond the three in scope.

## Routes in scope
| Destination | Road checked (in order from Kathmandu) | Alternative if blocked |
|---|---|---|
| Pokhara | Prithvi Hwy Naubise to Mugling | Wait. If blocked for a long time, go via Tribhuvan Hwy and Narayanghat |
| Chitwan (Narayanghat) | Prithvi Hwy Naubise to Mugling, then Mugling to Narayanghat | Tribhuvan Hwy via Hetauda |
| Kodari / Tatopani | Araniko Hwy: Sanga, Dhulikhel ... Kodari | Sanga blocked → Bhaktapur–Nala road. Beyond Kodari / Charkilo → wait |
| Dhulikhel | Araniko Hwy up to Dhulikhel | Bhaktapur–Nala road |

The known spots and their history are in `research.md`. Pin every coordinate by hand on openstreetmap.org and never guess one.

## Code structure
```
bato-khulla/
├── README.md          how to run, demo steps
├── PLAN.md            this file
├── research.md        news sources, known spots, sample posts
├── .env.example       ANTHROPIC_API_KEY=your-key-here
├── .gitignore         .env, reports.json, node_modules
├── server.js          static files + POST /api/extract + GET/POST /api/reports
├── reports.json       saved reports (created at runtime, not committed)
├── index.html         traveller page
├── traveller.js       destination buttons → read reports → one answer
├── operator.html      collector page: paste box, edit fields, map, list
├── operator.js        call /api/extract, match spot, save, draw pins
├── spots.js           known spots {id, name, aliases[], highway, lat, lng, order}
│                      + routes {destination, spots[], alternative}
├── match.js           matchSpot(text) + keywordExtract(text) (offline backup)
├── style.css          shared styles, phone-first
└── test.js            node test.js: asserts for match.js on the sample posts
```

### How data flows
```
operator pastes text
  → operator.js  POST /api/extract {text}
  → server.js    calls Claude, returns {place, highway, status, time}
  → match.js     matchSpot(place) → verified spot or "unverified"
  → operator checks fields, clicks Save → POST /api/reports
  → server.js    appends to reports.json

traveller taps "Chitwan"
  → traveller.js GET /api/reports
  → looks at the route's spots in order, takes the latest report per spot
  → first blocked spot → "Blocked at X. Wait / use Y"; else one-way → delay; else "Clear"
```

### API endpoints (server.js)
| Method | Path | Body / returns |
|---|---|---|
| POST | `/api/extract` | `{text}` → `{place, highway, status, time}` |
| GET | `/api/reports` | → `[report, ...]` |
| POST | `/api/reports` | `{spotId or place, status, time, source, verified}` → saved report |

The prompt for `/api/extract` tells the model to return **only JSON**, to copy the place name exactly as written, and to use `null` for anything not in the text. The server checks that `status` is one of the three values before replying.

## Team split (4 people, 4 hours)
| Who | Builds |
|---|---|
| Tanish | `server.js` (Claude call, reports API), `.env`, wiring |
| Member 2 | `operator.html` + `operator.js` + Leaflet map |
| Member 3 | `spots.js` (coordinates from OSM, aliases), `match.js`, `test.js` |
| Member 4 | `index.html` + `traveller.js` + `style.css`, then the slides and demo script |

## Timeline
| Time | Goal |
|---|---|
| 0:00–0:30 | Repo, files, spots list with coordinates, agree on the JSON shape |
| 0:30–2:00 | Each person builds their part with fake data |
| 2:00–2:45 | Connect everything: paste → pin → traveller answer |
| 2:45–3:30 | Test all 7 sample posts, offline backup, phone layout |
| 3:30–4:00 | Rehearse the demo twice, freeze code |

## Demo script (3 minutes)
1. Story: Dashain 2025, Tuinkhola slide, ~11,500 vehicles and two nights stuck on the road.
2. Traveller taps **Chitwan** → "Clear".
3. Operator pastes the Nepali post `सुख्खा पहिरो खस्दा पृथ्वी राजमार्ग घोप्टेभीरमा दुवैतर्फ अवरुद्ध।` → AI fills the fields → Save → red pin.
4. Traveller taps **Chitwan** again → "Blocked at Ghoptebhir. Wait, or use Tribhuvan Highway."
5. Paste the post with the made-up place (`Simle bend`) → shows as **unverified**, no pin. "We never guess."
6. Close: climate change brings heavier monsoon rain, so roads block more often, and AI turns scattered posts into one clear answer.

## Run
```
copy .env.example .env      (put your key in it)
node --env-file=.env server.js   → http://localhost:3000
```
For judges' phones: put them on the same Wi-Fi and open `http://<laptop-IP>:3000`.
