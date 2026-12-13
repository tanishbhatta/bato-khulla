# Bato Khulla?

**Is the road open?** A landslide alert map for Nepal's highways that works in Nepali or English, and keeps working when the signal drops.

## The problem

During Dashain 2025, a single landslide at Tuinkhola stopped about **11,500 vehicles**. Families spent **two nights** on the highway. The warning had already been posted, but it was buried in social media feeds and national road lists, written in a mix of Nepali and English.

On 20 July 2026, landslides blocked **nine highways at once**. Heavier monsoon rain is making this more frequent.

**The news was everywhere. The answer was nowhere.**

## The solution

Bato Khulla turns scattered road posts into one clear answer. An operator pastes a road update, AI extracts the facts, and verified blockages appear on the map. A traveller picks a start and a destination and instantly sees whether the road is clear, where it is blocked, and which safer route to take.

## Who it is for

- **Travellers with no signal.** The app saves the map, danger zones and main routes while online. On a mountain road with no network, it still opens and shows the last known hazards and a safe route.
- **People who don't read English.** One tap switches the entire app to Nepali, including place names and answers.

## Features

- **Live demo on launch.** A route draws itself across real terrain, a landslide appears, and our guide, Bato AI, walks the road, stops at the danger and takes the safe route.
- **Any two places.** 21 towns and cities across Nepal.
- **Real road routes** that follow the highway, not straight lines.
- **Clear warnings.** Red for blocked, yellow for one-way or caution. Each warning shows its source and age.
- **Safer route.** If the road is blocked, the app draws an alternative with distance and travel time.
- **Real and Practice modes.** Real shows confirmed reports only. Practice plays a labelled, simulated monsoon morning.
- **Offline mode, Nepali mode, dark mode,** with smooth transitions between them.

## How the AI is used

The AI does one job: it reads a messy road post and extracts **place, highway, status and time**. It handles Nepali, English and mixed text.

The system does not trust it blindly:

1. Every field is validated by the server.
2. The place must match a list of known landslide spots. Unknown places are marked unverified and never shown on the map.
3. An operator confirms every report before it is saved.
4. If the AI is unavailable, a built-in keyword reader takes over.

**The AI reads. The list verifies. The human decides.**

## Data sources

| Data | Source |
|---|---|
| Landslide spots and history | The Kathmandu Post, eKantipur, Ratopati, Khabarhub, B360, The Himalayan Times (2024–2026) |
| Coordinates | OpenStreetMap |
| Road routes | OSRM |
| Terrain and road layers | Esri |
| AI model | Google Gemini |
| Map library | Leaflet |

## Tech stack

Plain HTML, CSS and JavaScript, with a single Node.js server and no dependencies. Automated tests cover place matching, the keyword reader and route answers.

## Credits

**Libraries and services**

- Leaflet: interactive map
- OpenStreetMap: place coordinates and road data
- OSRM: road routing
- Esri: terrain and road map layers
- Google Gemini: reads road posts inside the app

**AI tools used to build this project**

- Claude Code (Anthropic): planning, code review and parts of the code
- Codex (OpenAI), Antigravity (Google) and Cursor: coding assistants used by the team
- Claude: research on landslide news reports used to build the list of known spots

## Roadmap

- **Voice:** ask the road status aloud and hear the answer in Nepali.
- **SMS and missed-call answers** for phones without data.
- **Automatic news collection** every 10 minutes.
- **More hazards:** floods, earthquakes and glacial lake outbursts.

## Run locally

```bash
node server.js
```

- Traveller app: `http://localhost:3000`
- Operator screen: `http://localhost:3000/operator.html`

To enable the AI, add `GEMINI_API_KEY=your-key` to a `.env` file and run `node --env-file=.env server.js`. Without a key, the keyword reader handles every post.

---

Built by a team of four Grade XI students in Kathmandu.
