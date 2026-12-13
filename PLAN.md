# Bato Khulla? (बाटो खुला?) Build plan

Repo: `github.com/tanishbhatta/bato-khulla` · Hard rules for agents: `AGENTS.md` · Background and sources: `research.md`, `Bato-Khulla-Brief.pdf`

**One line:** paste a messy road post, AI turns it into a pin on the map, and travellers get one clear answer: go, wait, or take the other road.

---

## 1. Who does what

| Who | Role |
|---|---|
| **Claude (lead)** | Owns this plan, `AGENTS.md`, `README.md`. Reviews every pull request before it reaches `main`. Checks for secrets, wrong files and contract breaks. Writes code only when the team asks it to unblock something. |
| **Laptop A: Tanish** | **Backend.** Branch `backend`. Agents: Antigravity Pro, Codex free, Cursor free. |
| **Laptop B: Jebisha** | **Frontend.** Branch `frontend`. Agents: Antigravity free, Codex free, Cursor free. |

Both laptops work at the same time. They never touch the same file, so merges can't conflict.

---

## 2. What we build (and what we don't)

### Operator screen: `operator.html`
1. Paste box for a road post in English, Nepali or mixed Nepali-English.
2. "Read post" button. The server's AI returns place, highway, status, time.
3. The server checks the place against our known landslide spots. Match → **verified**. No match → **unverified** (never pinned).
4. Editable fields so the operator can fix the AI's result. Nothing is saved until they click **Save**.
5. Full-screen map with a pin per spot, coloured by its latest status.
6. List of saved reports, newest first.

### Traveller screen: `index.html` (phone first)
7. Four destination buttons from Kathmandu: Pokhara, Chitwan, Kodari, Dhulikhel.
8. One answer: `Blocked at Krishnabhir. Wait, or use Tribhuvan Highway via Hetauda.` / `One-way at Jalbire. Expect delay.` / `Clear. No blockage reported.`
9. "Updated 25 min ago" and a warning when the news is old or missing.
10. Map zooms to that route's spots.

### Server: `server.js`
11. If the AI fails (no key, no internet, bad reply), a keyword matcher fills the fields instead, so the demo never dies.

### Not building (say "future work" if judges ask)
Facebook/news scraping, SMS/Viber alerts, login, Nepali UI, landslide prediction, editing or deleting reports, routes outside the three below, Supabase or any hosted database, deployment to the internet.

---

## 3. Decisions (locked)

| Topic | Decision | Why |
|---|---|---|
| App type | Web app in the browser, phone friendly | No install. Judges open a link. |
| Frontend | Plain HTML + CSS + JS, Leaflet 1.9.4 | Everyone can read every file. |
| Backend | One `server.js`, Node built-ins only, no npm | Nothing to install, nothing to break. |
| Storage | `reports.json` on Tanish's laptop | Laptop and judges' phones share it over the same Wi-Fi. |
| Supabase | **Not used** | One server and a JSON file already share data. Supabase would add an account, keys, table rules and an internet dependency for zero demo gain. (The coding agents could write Supabase code fine. Claude's connector isn't why we skip it.) Upgrade path if we ever go public. |
| AI in the app | Claude API, model `claude-haiku-5-5`, called only from `server.js` | Fast for a live demo, reads Nepali. The key stays in `.env` on Tanish's laptop. |
| No API key? | The app still works through the keyword fallback | Tell the lead if there's no Anthropic key. Swapping the provider is one function. |
| Where logic lives | Matching, keyword fallback and the traveller answer all live **on the server** | The frontend only shows what the API returns, so the two laptops never wait on each other's logic. |

---

## 4. Code structure

```
bato-khulla/
├── AGENTS.md         rules for agents                        lead
├── PLAN.md           this file                               lead
├── README.md         how to run                              lead
├── research.md       sources, spots, sample posts            lead
├── .gitignore / .env.example                                 lead
│
├── server.js         http server, static files, all /api     BACKEND
├── spots.js          known spots + routes (data only)        BACKEND
├── match.js          matchSpot(), keywordExtract()           BACKEND
├── answer.js         answerFor()                             BACKEND
├── test.js           node:assert checks                      BACKEND
│
├── index.html        traveller page                          FRONTEND
├── traveller.js      traveller page logic                    FRONTEND
├── operator.html     operator page                           FRONTEND
├── operator.js       operator page logic                     FRONTEND
├── style.css         tokens + shared + traveller styles      FRONTEND
└── operator.css      operator-only styles                    FRONTEND
```

`reports.json` is created by the server at runtime and is git-ignored.
**Delete `travellor.html`** (typo file, already pushed). Tanish runs `git rm travellor.html` on `backend` in setup.

---

## 5. File ownership per agent

One agent per file. When an agent runs out of free credits, hand **its** files to Cursor on the same laptop. Never give one file to two agents.

### Laptop A: Tanish (backend, branch `backend`)
| Agent | Owns |
|---|---|
| Antigravity Pro | `server.js` |
| Codex free | `spots.js`, `match.js`, `answer.js`, `test.js` |
| Cursor free | Spare. Takes over a finished agent's files, or reviews. |

### Laptop B: Jebisha (frontend, branch `frontend`)
| Agent | Owns |
|---|---|
| Antigravity free | `style.css`, `index.html`, `traveller.js` |
| Codex free | `operator.html`, `operator.js`, `operator.css` |
| Cursor free | Spare. Takes over a finished agent's files, or reviews. |

`operator.html` links both `style.css` and `operator.css`. The operator agent uses the shared classes from `style.css` and never edits it. If it needs a shared change, it asks.

---

## 6. The contract (locked, both sides build to this)

Server runs on `http://localhost:3000` and listens on `0.0.0.0` so phones on the same Wi-Fi can reach it.
All API responses are JSON. Errors are `{ "error": "short message" }` with status 400 / 404 / 500.

### 6.1 Ids
- **Highway ids:** `prithvi`, `mugling-narayanghat`, `araniko`
- **Destination ids:** `pokhara`, `chitwan`, `kodari`, `dhulikhel`
- **Report status:** `blocked`, `one-way`, `open`
- **Answer state:** `blocked`, `one-way`, `clear`

### 6.2 `POST /api/extract`
Request:
```json
{ "text": "सुख्खा पहिरो खस्दा पृथ्वी राजमार्ग घोप्टेभीरमा दुवैतर्फ अवरुद्ध।" }
```
Response 200:
```json
{
  "place": "Ghoptebhir",
  "highway": "prithvi",
  "status": "blocked",
  "time": null,
  "spotId": "ghoptebhir",
  "verified": true,
  "source": "ai"
}
```
- `place`: the name as written in the post, or `null`. `highway`: highway id or `null`. `status`: one of three or `null`. `time`: free text from the post (`"6 AM"`), or `null`.
- `spotId`: id from `spots.js`, or `null` if no match. `verified` is `true` only when `spotId` is not null.
- `source`: `"ai"` or `"keywords"` (fallback used).
- Empty or missing `text`, or `text` over 2000 characters → 400.

### 6.3 `GET /api/spots`
Every known spot plus its latest **verified** status. Spots without coordinates have `lat`/`lng` `null`, and the frontend skips them on the map.
```json
[
  { "id": "ghoptebhir", "name": "Ghoptebhir", "highway": "prithvi",
    "lat": 27.0, "lng": 84.0,
    "status": "blocked", "updatedAt": "2026-12-13T08:15:00.000Z" },
  { "id": "sanga", "name": "Sanga", "highway": "araniko",
    "lat": null, "lng": null, "status": null, "updatedAt": null }
]
```
(Coordinates above are placeholders. Real ones come from §8.)

### 6.4 `GET /api/reports`
Newest first.
```json
[
  { "id": "r_1734078900000", "spotId": "ghoptebhir", "place": "Ghoptebhir",
    "highway": "prithvi", "status": "blocked", "time": null, "verified": true,
    "text": "सुख्खा पहिरो ...", "createdAt": "2026-12-13T08:15:00.000Z" }
]
```

### 6.5 `POST /api/reports`
Request (what the operator confirmed):
```json
{ "spotId": "ghoptebhir", "place": "Ghoptebhir", "highway": "prithvi",
  "status": "blocked", "time": null, "text": "सुख्खा पहिरो ..." }
```
- The server sets `id`, `createdAt`, and `verified` (`true` only if `spotId` exists in `spots.js`). The client never decides `verified`.
- `status` not one of the three → 400. Unknown `spotId` → saved with `spotId: null`, `verified: false`.
- Response 201: the saved report (same shape as in 6.4).

### 6.6 `GET /api/answer?to=chitwan`
```json
{
  "to": "chitwan",
  "state": "blocked",
  "message": "Blocked at Ghoptebhir. Wait, or use Tribhuvan Highway via Hetauda.",
  "spotIds": ["ghoptebhir"],
  "updatedAt": "2026-12-13T08:15:00.000Z",
  "stale": false
}
```
- Unknown `to` → 404.
- `updatedAt`: newest verified report on that route, or `null` if none.
- `stale`: `true` when `updatedAt` is `null` or older than 6 hours.

---

## 7. Backend spec (Laptop A)

### 7.1 `server.js`
- `http.createServer`, port 3000, host `0.0.0.0`. Print the local URL on start.
- **Static files, whitelist only:** `/` → `index.html`, plus `operator.html`, `traveller.js`, `operator.js`, `style.css`, `operator.css`. Anything else → 404. It must **never** serve `.env`, `server.js`, `reports.json` or any other file.
- Read JSON bodies with a 10 KB limit (bigger → 413). Bad JSON → 400.
- `reports.json`: create `[]` if missing. Read it, prepend the new report, write it back.
- `/api/extract`: call the AI (7.2). On any failure (no `ANTHROPIC_API_KEY`, network error, non-200, unparseable or invalid JSON) use `keywordExtract(text)` and set `source: "keywords"`. Then run `matchSpot` on the place, and if that fails, on the whole text.
- Validate the AI result before using it: `status` must be one of three or `null`, `highway` one of three ids or `null`.
- `/api/answer` calls `answerFor(to, reports, Date.now())` from `answer.js`.
- Read the key from `process.env.ANTHROPIC_API_KEY`. Run with `node --env-file=.env server.js`.
- **First commit by 14:35:** a stub that serves the static files and returns the example JSON from §6 for every endpoint. This unblocks the frontend. Then replace each stub with the real thing.

### 7.2 AI call
- `POST https://api.anthropic.com/v1/messages`
- Headers: `x-api-key: <key>`, `anthropic-version: 2023-06-01`, `content-type: application/json`
- Body: `model: "claude-haiku-5-5"`, `max_tokens: 300`, `system: <prompt below>`, `messages: [{ role: "user", content: text }]`
- Reply text is in `content[0].text`. Parse it as JSON.

System prompt (use as is):
```
You read Nepal road-status posts written in English, Nepali, or mixed Nepali-English.
Return ONLY a JSON object, no other text:
{"place": string|null, "highway": "prithvi"|"mugling-narayanghat"|"araniko"|null, "status": "blocked"|"one-way"|"open"|null, "time": string|null}
Rules:
- place: the landslide spot name exactly as written in the post, in Latin letters if the post has them, otherwise as written. Never invent a place.
- highway: Prithvi Highway / पृथ्वी राजमार्ग = "prithvi". Narayangadh/Narayanghat-Muglin/Mugling road = "mugling-narayanghat". Araniko/Arniko/अरनिको = "araniko". Otherwise null.
- status: blocked/closed/अवरुद्ध/बन्द/block = "blocked". one-way/एकतर्फी/ekatarfi = "one-way". open/resumed/reopened/खुल्यो/सञ्चालन/चालु/two-way = "open".
- time: the time as written in the post, else null.
- Anything not in the post is null.
```

### 7.3 `spots.js` (data only)
```js
module.exports = { spots: [...], routes: {...} }
```
Spot: `{ id, name, highway, aliases: [], lat: null, lng: null, alternative?: "..." }`

| id | name | highway | aliases | alternative (override) |
|---|---|---|---|---|
| pataleban | Pataleban | prithvi | Nagdhunga | Small vehicles: use Nagdhunga tunnel |
| jawangkhola | Jawangkhola | prithvi | Jabangkhola, Jawang Khola | |
| malekhu | Malekhu | prithvi | मलेखु | |
| krishnabhir | Krishnabhir | prithvi | Krishna Bhir, कृष्णभीर | |
| jyamire | Jyamire | prithvi | | |
| chambas | Chambas | prithvi | | |
| jaharekhet | Jaharekhet | prithvi | | |
| wange | Wange | prithvi | | |
| ratmate | Ratmate | prithvi | | |
| gajuri | Gajuri | prithvi | Galaudi | |
| galchhi | Galchhi | prithvi | Galchi | |
| phisling | Phisling | prithvi | | |
| ghoptebhir | Ghoptebhir | prithvi | Ghopte Bhir, घोप्टेभीर | |
| tuinkhola | Tuinkhola | mugling-narayanghat | Tuin Khola | |
| jalbire | Jalbire | mugling-narayanghat | | |
| namsikhola | Namsi Khola | mugling-narayanghat | Namsikhola | |
| sanga | Sanga | araniko | साँगा | Use Bhaktapur–Nala road |
| dhulikhel | Dhulikhel | araniko | | Use Bhaktapur–Nala road |
| mahabhir | Mahabhir | araniko | | |
| jure | Jure | araniko | | |
| eco | Eco landslide | araniko | Ikko | |
| jurikhola | Jurikhola | araniko | Juri Khola | |
| charkilo | Charkilo | araniko | | |
| liping | Liping | araniko | लिपिङ | |
| ghattekhola | Ghattekhola | araniko | Ghattaykhola, Ghatte Khola | |
| kodari | Kodari | araniko | कोदारी | |

Routes (spot lists are **unordered**. We don't claim which spot comes first on the road):
| destination | name | spots | default alternative |
|---|---|---|---|
| pokhara | Pokhara | all `prithvi` spots | Wait, or go via Hetauda–Narayanghat–Mugling |
| chitwan | Chitwan | all `prithvi` + all `mugling-narayanghat` spots | Wait, or use Tribhuvan Highway via Hetauda |
| kodari | Kodari | all `araniko` spots | Wait. No other road |
| dhulikhel | Dhulikhel | `sanga`, `dhulikhel` | Use Bhaktapur–Nala road |

**Never guess coordinates.** Leave `lat`/`lng` as `null`. A human fills them in (see §8).

### 7.4 `match.js`
- `matchSpot(str)` checks the spot `name` and every alias, longest first, and returns the first spot that matches, else `null`:
  - **Devanagari** alias: plain substring of `str` (Nepali suffixes stick to the name, so `घोप्टेभीरमा` must match `घोप्टेभीर`).
  - **Latin** alias: case-insensitive **whole-word** regex where spaces in the alias may be a space, a hyphen or nothing. So `Krishna Bhir`, `krishna-bhir` and `krishnabhir` all match, but `jure` must **not** match inside `injured`.
- `keywordExtract(text)` returns `{ place, highway, status, time: null }`:
  - status, checked in this order: `एकतर्फी|ekatarfi|one-way|one way` → one-way, then `अवरुद्ध|बन्द|block|closed` → blocked, then `खुल्यो|सञ्चालन|चालु|resum|reopen|open|two-way` → open. ("Opened one-way" must come out one-way.)
  - place: the name of `matchSpot(text)`, else `null`.
  - highway: from keywords (`prithvi|पृथ्वी`, `narayan|muglin|mugling`, `araniko|arniko|अरनिको`), else the matched spot's highway.
- Export with `module.exports`.

### 7.5 `answer.js`
`answerFor(to, reports, now)`:
1. Unknown `to` → return `null` (the server sends 404).
2. Use only reports where `verified` is true and `spotId` is on the route.
3. Latest report per spot (by `createdAt`) is that spot's status.
4. Any `blocked` → state `blocked`, message `Blocked at A and B. <alternative>.` The alternative is the first blocked spot's override if it has one, else the route default.
5. Else any `one-way` → `One-way at A. Expect delay.`
6. Else → `clear`, `Clear. No blockage reported.`
7. `updatedAt` = newest `createdAt` among the route's verified reports, or `null`. `stale` = `updatedAt` is null or older than 6 h.

### 7.6 `test.js`
`node test.js` uses `node:assert` and exits non-zero on failure. Covers:
- The 7 sample posts in `research.md` §3 through `keywordExtract` + `matchSpot`. Expected: 1 → krishnabhir/blocked, 2 → tuinkhola/one-way, 3 → ghoptebhir/blocked, 4 → liping/blocked, 5 → sanga/blocked, 6 → jalbire/one-way, 7 → no spot (unverified)/one-way.
- `matchSpot("two people injured")` → `null` (whole-word check).
- `answerFor`: blocked, one-way, clear, newer `open` overriding older `blocked`, unverified report ignored, stale after 6 h, unknown destination → null.

---

## 8. Coordinates (human job, not agents)
One teammate searches each spot on openstreetmap.org, right-clicks → "Show address" and copies lat/lng into a message for Tanish. Tanish's agent pastes them into `spots.js`. If a spot can't be found, it stays `null` and simply isn't pinned. That's fine and honest.
**Time is short, so do the demo spots first:** ghoptebhir, krishnabhir, tuinkhola, jalbire, sanga, liping, kodari. Do the rest only if there's time.

---

## 9. Frontend spec (Laptop B)

### 9.1 Look and feel
Layout idea from **windy.com**: a full-screen map with small floating panels on top. Colours are our own: **`#E5E8CE`** (cream) + **`#789575`** (sage). Calm, flat, useful. It should look made by people, not generated.

**Tokens (top of `style.css`, use only these):**
```css
:root {
  --cream: #E5E8CE;        /* panel background */
  --cream-2: #D6DABB;      /* hover, inset fields, dividers */
  --sage: #789575;         /* primary buttons, selected state */
  --sage-ink: #4E6A4B;     /* green text on cream (4.8:1) */
  --ink: #1F2A1D;          /* main text; also text on sage buttons (4.5:1) */
  --muted: #5E6A57;        /* secondary text */
  --line: #B9BF9C;         /* borders */
  --blocked: #D64534;
  --oneway: #D49500;
  --open: #789575;
  --nodata: #9B9B9B;
  --radius-sm: 5px;  --radius-md: 9px;  --radius-lg: 14px;
  --shadow: 0 0 4px rgba(0,0,0,.45);
  --ease: cubic-bezier(0, 0, .25, 1);
  --font: -apple-system, "Segoe UI", Helvetica, Arial, "Nirmala UI", "Noto Sans Devanagari", sans-serif;
}
```
- Text on `--sage` buttons is `--ink`, not white (white fails contrast).
- Spacing only from: 4, 8, 12, 16, 24, 32 px.
- Font sizes only from: 11, 12, 14, 16, 18, 20, 30, 50 px. Weights 500 and 700 only.
- Radius: 5 px buttons and inputs, 9 px small boxes, 14 px panels. Nothing rounder (no pills except tiny status dots).
- One shadow everywhere: `--shadow` on floating panels only.
- Transitions: background/colour only, 200 ms, `--ease`. No other animation.

**Map (keep it windy-like):**
- Leaflet 1.9.4 from `https://unpkg.com/leaflet@1.9.4/dist/leaflet.css` and `.../leaflet.js`.
- Dark tiles (no key needed; CARTO now requires one, so don't use it): base `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}` plus labels on top `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, both `maxZoom: 16`, attribution `Tiles © Esri, © OpenStreetMap contributors`. Note it's `{y}/{x}`, not `{x}/{y}`.
- Map fills the whole viewport behind everything. Zoom control bottom-right.
- Start view: `fitBounds([[27.55, 84.35], [28.05, 86.05]])` (covers all three routes).
- Pins: `L.circleMarker`, radius 9, fill = status colour, fillOpacity 1, stroke `#E5E8CE` weight 2. Spot with no status → radius 5, `--nodata`. Popup: name, status word, "updated X min ago".
- Spots with `lat === null` are skipped.

**Banned (instant redo):** gradients, glassmorphism / `backdrop-filter` blur, neumorphism, claymorphism, glow, big soft shadows, purple/blue "AI" colours, emoji or sparkle icons, icon fonts, hero sections, marketing copy ("Revolutionize your journey"), centred landing pages, cards inside cards, rounded-everything, skeleton shimmer, Tailwind-looking utility soup, placeholder lorem ipsum, fake stats.

**Copy:** short and plain. Sentence case. Say what happens: "Read post", "Save report", "Going to". Header shows `Bato Khulla?` and `बाटो खुला?` in `--muted`.

### 9.2 Traveller page: `index.html` + `traveller.js` + `style.css`
- **Phone (< 768 px):** map on top, a cream bottom sheet pinned to the bottom, about 55% of the height, scrollable.
- **Desktop:** cream floating panel, top-left, 360 px wide, 16 px from the edges.
- Panel contents, top to bottom:
  1. Header: `Bato Khulla?` (18/700) + `बाटो खुला?` (14, muted).
  2. Label "Going from Kathmandu to" (14, muted).
  3. 2×2 grid of `<button>`s: Pokhara, Chitwan, Kodari, Dhulikhel. At least 44 px tall. Selected = `--sage` background.
  4. Answer card (hidden until a tap): a status word in caps (`BLOCKED` / `ONE-WAY` / `CLEAR`) at 30 px mobile / 50 px desktop, weight 700, coloured with the status colour plus a 12 px dot. Then `message` (16). Then "Updated 25 min ago" (12, muted).
  5. If `stale`: a line in `--sage-ink` with a 2 px left border saying "No recent news. Check before you leave." If `updatedAt` is null: "No reports yet. Check before you leave."
- On tap: `GET /api/answer?to=<id>` → render. Also `GET /api/spots` → redraw pins and `fitBounds` to that route's spots that have coordinates.
- Loading: disable the buttons and show "Checking…" in the answer card.
- Fetch error: "Can't reach the server. Try again." in the answer card.
- Refresh the open answer every 30 s.

### 9.3 Operator page: `operator.html` + `operator.js` + `operator.css`
- Desktop first (the operator uses the laptop). Cream floating panel, top-left, 400 px wide, scrollable, max height = viewport − 32 px. Map fills the rest.
- Header: `Bato Khulla? · Operator`.
- Panel contents, top to bottom:
  1. `<textarea>` with a label ("Paste a road post"), 6 rows, max 2000 characters.
  2. Button **Read post** → `POST /api/extract`.
  3. Result fields (shown after reading), all editable:
     - Place: text input.
     - Highway: `<select>` with Prithvi, Mugling–Narayanghat, Araniko, Unknown.
     - Status: three radio buttons styled as a segmented control: Blocked / One-way / Open.
     - Time: text input.
     - Badge: `Verified: <spot name>` (sage) or `Unverified. Won't be pinned on the map.` (muted, dashed border).
     - Small text: `Read by AI` or `Read by keywords (AI unavailable)` from `source`.
  4. Button **Save report** → `POST /api/reports` with the edited fields and the `spotId` from extract. Disabled until a status is chosen. After saving: clear the form, reload pins and the list.
  5. "Reports" list (`GET /api/reports`): each row shows a status dot, place, status word, "X min ago", and "unverified" if so.
- If the operator edits Place, the verified badge goes stale. Simplest honest rule: editing Place sets `spotId` to `null` and shows "Unverified" until they press **Read post** again.
- Load pins and the list on page open, and refresh both every 30 s.

### 9.4 Accessibility (not optional)
- Real `<button>`, `<label for>`, `<select>`, radio inputs. No clickable divs.
- Visible focus: `outline: 2px solid var(--ink); outline-offset: 2px`.
- Status is never colour-only: there's always a word next to the colour.
- Touch targets at least 44 px. No horizontal scroll at 360 px.
- `<html lang="en">`, a page `<title>`, and the viewport meta.

---

## 10. Git workflow

### Setup (each laptop, once)
```bash
git pull origin main
git checkout -b backend      # Tanish
git checkout -b frontend     # Jebisha
git push -u origin <branch>
```
Tanish also runs: `git rm travellor.html` and commits `backend: remove typo file`.

### During work
- Small commits, exact file names (`AGENTS.md` §6). Push your branch often.
- To get the other side's merged work: `git pull origin main` while on your branch.

### Merge into `main` (only at checkpoints)
1. The human opens a pull request on GitHub: `backend → main` or `frontend → main`.
2. Tell Claude: "review PR #N". Claude checks the files (lane, no secrets, no `reports.json`, contract kept, tests pass), then says merge or fix.
3. Merge with "Create a merge commit". Then both laptops run `git pull origin main`.

Files never overlap, so there are no conflicts. If git ever reports one, stop and call the lead.

---

## 11. Timeline: hard deadline **16:00** (clock times, Nepal time)

| Time | Backend (Laptop A) | Frontend (Laptop B) |
|---|---|---|
| 14:00–14:10 | Pull `main` (has PLAN + AGENTS), make branch, paste starter prompts | Same |
| 14:10–14:35 | Stub `server.js` (static + example JSON). `spots.js` data. | `style.css` tokens, static layout of both pages, map with dark tiles |
| **14:35 checkpoint 1** | **PR `backend → main`: stub server** | Pull `main`, run the server, pages load at localhost:3000 |
| 14:35–15:20 | Real extract (AI + fallback), `match.js`, `answer.js`, reports file, `test.js` | Wire traveller page, then operator page (read, edit, save, list, pins) |
| **15:20 checkpoint 2** | **PR `backend → main`** | **PR `frontend → main`** |
| 15:20–15:40 | Run all 7 sample posts, demo-spot coordinates (§8), fix bugs | Phone check at 360 px, error states, fix bugs |
| **15:40 code freeze** | **Last merge. No new code after this.** | **Same** |
| 15:40–16:00 | Run on Tanish's laptop, phones join over Wi-Fi, rehearse the demo once | Same |

**If running late, cut in this order (and skip nothing else):**
1. Coordinates for non-demo spots.
2. 30-second auto refresh on both pages.
3. Reports list on the operator page (keep the pins).
4. `test.js` beyond the 7 sample posts.

**Never cut:** the keyword fallback, the "unverified, not pinned" rule, the API key staying in `.env`, the static file whitelist.

---

## 12. Demo script (3 min)
1. Story: Dashain 2025, Tuinkhola landslide, ~11,500 vehicles, two nights on the road.
2. Phone: tap **Chitwan** → "Clear".
3. Laptop: paste `मलेखुमा सुख्खा पहिरो खस्दा पृथ्वी राजमार्ग अवरुद्ध` → Read post → Save → red pin at Malekhu.
4. Phone: tap **Chitwan** → "Blocked at Malekhu. Wait, or use Tribhuvan Highway via Hetauda."
5. Laptop: paste `Pahiro at Simle bend, Prithvi rajmarga, one-way.` → **Unverified**, no pin. "We never guess."
6. Close: climate change brings heavier monsoon rain and more blocked roads. AI turns scattered posts into one clear answer.

## 13. Run
```bash
copy .env.example .env               # put the real key in .env (never commit it)
node --env-file=.env server.js       # http://localhost:3000 and /operator.html
```
Phones: same Wi-Fi as Tanish's laptop, open `http://<laptop-IP>:3000` (find the IP with `ipconfig`). If Windows asks, allow Node through the firewall on private networks.

---

## 14. Starter prompts (paste one into each agent)

**Laptop A, Antigravity Pro (`server.js`):**
> Read AGENTS.md and PLAN.md fully. You own only `server.js` on branch `backend`. First build the stub from PLAN.md §7.1 (static whitelist + example JSON from §6 for every endpoint). Stop and tell me when it runs. Then implement §7.1–7.2 for real, importing from `spots.js`, `match.js` and `answer.js` (another agent writes those to the contract).

**Laptop A, Codex (`spots.js`, `match.js`, `answer.js`, `test.js`):**
> Read AGENTS.md and PLAN.md fully. You own only `spots.js`, `match.js`, `answer.js`, `test.js` on branch `backend`. Build §7.3–7.6 exactly. Leave every lat/lng as null. Run `node test.js` until it passes.

**Laptop B, Antigravity (`style.css`, `index.html`, `traveller.js`):**
> Read AGENTS.md and PLAN.md fully. You own only `style.css`, `index.html`, `traveller.js` on branch `frontend`. Build §9.1, §9.2 and §9.4 exactly. Write `style.css` first with the tokens and the shared classes (panel, button, field, status dot, status word), because the operator page reuses them. Follow the banned list strictly.

**Laptop B, Codex (`operator.html`, `operator.js`, `operator.css`):**
> Read AGENTS.md and PLAN.md fully. You own only `operator.html`, `operator.js`, `operator.css` on branch `frontend`. Build §9.3 and §9.4 exactly. Link `style.css` and reuse its classes, but never edit it. Put only operator-specific styles in `operator.css`, using the tokens from `style.css`.
