# Bato Khulla? · बाटो खुला?

**Is the road open?** One question every Nepali traveller asks during the monsoon. We built the app that answers it, in Nepali or English, even when your phone has no signal.

---

## The night that started this

Dashain, September 2025. A landslide falls at Tuinkhola on the Mugling–Narayanghat road on a Friday evening. About **11,500 vehicles** stop behind it. Families going home for the biggest festival of the year spend **two nights** on the highway.

The warning existed. Traffic police posted it. News sites printed it. But the post sat in a Facebook feed, the news line sat in a national list of fifty roads, and half of it was in Nepali, half in English, and some of it in both at once: *"Sanga ma pahiro khasyo, highway block."*

**The news was everywhere. The answer was nowhere.**

And it keeps happening. On 20 July 2026, landslides blocked **nine highways at once**. In September 2026, one slide at Krishnabhir choked the road into Kathmandu for about two weeks. During Tihar, Ghoptebhir slid twice in two days. Climate change brings heavier monsoon rain to the Himalaya, and heavier rain brings more slides. We can't stop the rain. We can stop people from driving into it blind.

## Who we built it for

We asked ourselves a hard question first. *If you have internet, why open our app instead of Facebook?*

Honest answer: you might not. So we built for the two people social media fails.

1. **The traveller stuck on a hillside with no signal.** Bato Khulla saves the map, the latest danger zones and the main routes on the phone while it is online. When the signal dies, the app still opens, shows what it knew and when, and still draws the safe road.
2. **The parent who doesn't read English.** One tap on **EN | ने** turns the whole app into plain Nepali: every button, every place name, every answer, even the mascot.

**Online, everyone has social media. Stuck on a hillside, nobody does.**

## What you see

- **A live demo before you touch anything.** The first screen is the real terrain of Nepal. A route draws itself from Kathmandu to Chitwan. A red warning appears at Malekhu. Our little guide, **Bato AI**, walks the road, sees the landslide, shakes, and shouts *"Eek! Landslide ahead!"* Then a green road appears through Hetauda, and he walks it to safety. You understand the product in fifteen seconds, without reading a word.
- **Pick any two places.** 21 towns and cities, from Kathmandu and Pokhara to Biratnagar and Nepalgunj.
- **Real roads, not straight lines.** Routes follow the actual highway, over the actual hills.
- **Danger you can't miss.** A red sign that pulses means the road is blocked. A yellow sign means one-way traffic or a warning. Hover over a sign to read the report behind it: the headline, the source and its age.
- **A way around.** If your road passes a red zone, the app draws a safer road and tells you its distance and time. If no safe road exists, it tells you to wait. It never pretends.
- **Real and Practice.** *Real* shows only reports that an operator confirmed. *Practice* (अभ्यास) plays a made-up monsoon morning, one news source every few seconds, so judges can watch the system react. Every practice report is labelled. None of it is presented as news.
- **Light or dark,** with a circle that wipes the new theme across the screen. The language switch slides and the whole screen blurs into the new language.

## Where the AI works, and where it doesn't

The AI has **one job**: read a messy road post and pull out four facts: **place, highway, status, time**.

An operator pastes a post such as *"मलेखुमा सुख्खा पहिरो खस्दा पृथ्वी राजमार्ग अवरुद्ध"*. The server sends it to **Google Gemini** with our own instructions. Gemini understands Nepali suffixes, Romanised Nepali and English, and returns clean JSON.

Then we stop trusting it.

- The server **checks every field**. A status that is not *blocked*, *one-way* or *open* is rejected.
- The place must match our **list of known landslide spots**. A match is verified. No match is marked **unverified** and **never goes on the map**. A wrong pin can send a bus into danger. An honest "unverified" can't.
- A **human confirms** every report before it is saved.
- If the AI is down, a **keyword reader** we wrote takes over, so the demo, and the road, never go dark.

**The AI reads. The list verifies. The human decides.**

## Where the data comes from

- **Landslide spots and history:** news reports from The Kathmandu Post, eKantipur, Ratopati, Khabarhub, B360 and The Himalayan Times (2024–2026). Facebook posts reach us through the operator, because Facebook doesn't allow automatic collection.
- **Coordinates:** OpenStreetMap's search service. Spots it could not find stay off the map. We never guess a location.
- **Road routes:** OSRM, a free routing engine built on OpenStreetMap roads.
- **Terrain and roads on the map:** Esri hillshade and transportation layers, tinted in our own colours.
- **Map library:** Leaflet.

## How it is built

Plain HTML, CSS and JavaScript. One Node.js server with **zero packages**. We kept it that simple on purpose: every one of us, four Grade XI students in Kathmandu, can read and change every file. Automated tests cover the place matching, the keyword reader and the server's road answers.

## What we'd build next

- **Voice.** A traveller presses one button and asks, *"बाटो खुला छ, पोखरा जान?"* Bato Khulla answers aloud, in Nepali. For drivers, eyes stay on the road. For grandparents, no reading at all.
- **Missed-call and SMS answers** for phones without data.
- **Automatic news collection** every 10 minutes from news sites, with the same verify-then-confirm rules.
- **Floods, earthquakes and glacial lake floods,** on the same map.

## Run it

```
node server.js
```

Open `http://localhost:3000` for travellers and `http://localhost:3000/operator.html` for operators. To turn the AI on, put `GEMINI_API_KEY=your-key` in a file named `.env` and run `node --env-file=.env server.js`. Without a key, the keyword reader handles every post.

---

## Voice script (about 90 seconds)

> Dashain, 2025. A landslide falls at Tuinkhola. Eleven and a half thousand vehicles stop. Families spend two nights on the highway.
>
> The warning was out there. In a police post. In a news list. In two languages. Nobody on that road could find it.
>
> This is Bato Khulla. Is the road open?
>
> Pick where you are. Pick where you're going. The map draws the real road over the real hills. A red sign means blocked. Yellow means careful. And if your road is blocked, Bato Khulla draws a safer one.
>
> Our AI reads messy road posts, in Nepali, in English, in both, and pulls out the place, the road and the status. But we never let it guess. Every place is checked against our list of known landslide spots, and a person confirms every report.
>
> When you have signal, the app saves everything on your phone. When the signal dies on a mountain road, it still works.
>
> One tap, and the whole app speaks Nepali, for the parents who never learned English.
>
> We can't stop the rain. We can stop people from driving into it blind.
>
> Bato Khulla. बाटो खुला।
