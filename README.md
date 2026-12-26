# Anvaya Nādu (ಅನ್ವಯ ನಾಡು)

### Karnataka's Digital Heritage & 3D Architectural Exploration Platform

> **"Where Karnataka's Past Comes Alive."**

**Anvaya Nādu** is a full-stack cultural archive and interactive architectural exploration platform dedicated to the sacred stonecraft, dynasties, and archaeological monuments of Karnataka. Built with a hardened Node.js + Express backend, Three.js 3D viewport, Google Maps Platform heritage circuits, and grounded `@google/genai` AI guides.

---

## Core Modules

1. **Explore Karnataka (`#/explore`) & 3D World (`#/3d-world`)**
   - 13 historic Karnataka destinations across Northern, Southern, Central, and Coastal regions.
   - Interactive Three.js WebGL inspection for authentic `.glb` monument models (`hampistonechariot.glb`, `Chennakeshava.glb`, `Narasimhaswamy.glb`, `virupaksha.glb`, `Sringeri-Stone-Temple.glb`) with keyboard orbit/zoom shortcuts and touch gestures.
   - Curated Senior Citizen & Accessibility profiles (wheelchair/battery-buggy availability, terrain notes, nearby medical centers) for every destination.

2. **Interactive Heritage Map (`#/map`)**
   - Powered by Google Maps Platform (`maps`, `marker`, `places`, `routes`), featuring live site lookup, route circuits, and nearby Hospitals / Pharmacies search for senior travelers.

3. **Historical Timelines (`#/timeline`) & Heritage Stories (`#/stories`)**
   - Chronological dynasty timelines (`450 CE–2023 CE`) and 5-chapter audio narration stories with Web Speech playback and custom AI story persistence.

4. **AI Heritage Guide (`#/ai-guide`)**
   - Retrieval-augmented generation (RAG) grounded in curated Karnataka archaeological archive sources with inline source citations.

5. **AI Travel Roadmap (`#/roadmap`) & Budget Planner (`#/budget`)**
   - Day-by-day route generator (including Senior Citizen Package Mode) paired with an interactive 6-category INR calculator, JSON export, and print summary.

6. **Accessibility Suite (`accessibility.js`)**
   - Global quick-access controls for text scaling, high contrast, dyslexia-friendly spacing, reduced motion, skip links, route announcements, and read-aloud triggers.

---

## Backend Architecture & Production Features

- **Express Server (`server.js`)**: Compression (`gzip`), ETag static caching (`max-age=86400` for `.glb`/images, `no-store` for `/api/*`), strict static asset protection, same-origin CORS guard, per-IP sliding-window rate limiting, request IDs (`X-Request-Id`), timeout guards on upstream AI calls, and `SIGTERM`/`SIGINT` graceful shutdown.
- **API Endpoints**:
  - `GET /api/health` & `GET /api/ready` — Service status, uptime, catalog metrics, and integration readiness flags.
  - `GET /api/catalog` & `GET /api/catalog/:slug` — Filterable destination and monument REST endpoints (`?region=`, `?seniorFriendly=true`, `?q=`).
  - `GET /api/heritage-guide/sources` — Curated RAG archive source index.
  - `GET /api/maps/config` — Google Maps client bootstrap configuration.
  - `POST /api/heritage-guide/ask` — Grounded heritage Q&A (`gemini-4-hydrogen`).
  - `POST /api/trip-planner/generate` — Structured itinerary & budget generation.
  - `POST /api/stories/generate` — 5-chapter audio narration script generation.

---

## Running Locally & Production Scripts

```bash
# Install dependencies
npm install

# Configure environment variables (see .env.example)
# GEMINI_API_KEY=...
# VITE_GOOGLE_MAPS_API_KEY=...

# Run development or production server (port 3000)
npm start

# Verify syntax across all server & client modules
npm run build
npm run lint

# Run automated backend API & security test suite
npm test
```
