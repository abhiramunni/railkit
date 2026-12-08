# RailKit — Train Travel, Sorted

Plan a train journey, pick the berth you actually want, beat the Tatkal rush, decode your PNR in plain words — and know the fare before you book. Built for the Kozhikode ↔ Bengaluru overnight run, and every Indian train after it.

**Live:** https://abhiramunni.github.io/railkit/

## What it does

- **Plan a journey** — 14 stations (Kozhikode, KSR Bengaluru, Yesvantpur, Ernakulam, Chennai, Mangaluru, Kannur, Thrissur, Palakkad, Coimbatore, Salem, Tirupati, Kochuveli, Thiruvananthapuram Pettah) with saved corridors: Kozhikode–Bengaluru 370 km in ~9 hrs via Shoranur–Palakkad–Coimbatore–Salem, Ernakulam–Bengaluru 560 km, Kozhikode–Chennai 690 km. Save journeys with PNR and status.
- **Pick your berth** — an interactive coach map for Sleeper (72 berths) and AC 3 Tier (64 berths). Tap any berth and the card explains it: Lower is easiest, Upper is most private, Side Lower doubles as a daytime seat, Side Upper is shorter and narrower.
- **Tatkal countdown** — live ticking countdown to the next window (AC 10:00 AM, non-AC 11:00 AM, one day before travel) plus a 5-minute Tatkal drill checklist.
- **PNR decoder** — CNF, RAC, WL, GNWL, PQWL, RLWL, TQWL and chart status, each in plain words with what to do next, plus the chart timeline (first chart ~4 hrs before departure, final chart ~30 min before).
- **Fare estimator** — distance × class with typical base fares plus reservation and superfast charges. Kozhikode–Bengaluru, 370 km, AC 3 Tier ≈ ₹622 for one person. Clearly labelled as an estimate; IRCTC shows the exact fare.
- **Cancellation charges** — flat charges per class when cancelling 48+ hours ahead (₹240/200/180/120/60), plus the 25% / 50% / no-refund bands.
- **Journey checklist** — 12 tasks with a progress ring, saved on-device, plus a food-on-the-train guide.
- **6 plain-language guides** — Sleeper vs AC 3 Tier, Tatkal step by step, what RAC really means, your berth and your rights, food/water/night, and refunds in short.

## Facts & sources

- Train fact: 16525 Kanniyakumari–KSR Bengaluru Express runs daily, departs Kanniyakumari 10:10, arrives KSR Bengaluru 07:00 next day, 932 km in 20 hrs 50 min (checked 8 Dec 2026).
- Tatkal timings, chart timings, RAC/WL behaviour and cancellation charges follow published IRCTC rules (checked 8 Dec 2026). Fares are indicative estimates — the railway's own sites are the final word.

## How it works

- One self-contained `index.html` — no backend, no signup. Everything is saved in your browser (localStorage) only.
- The published repo holds `index.html` plus the two photo files (`railkit-hero.webp`, `railkit-flatlay.webp`) in the repo root.
- Cinematic train intro (tap to skip, quick on return visits) and a 3-step tour on first visit.

## Tech

- Single HTML file, vanilla JS, Fraunces + Inter, warm editorial palette (ivory paper, espresso ink, bronze/gold).
- QA: 67/67 headless jsdom assertions (`qa-test.js`), `node --check` clean, zero uncaught JS errors.
QA: 67/67 jsdom assertions, node --check clean, zero uncaught JS errors (8 Dec 2026).
