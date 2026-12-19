# FROSTLINK — DEVPOST SUBMISSION-READY PACKAGE
## Hackstead: Winterfest | Winter Emergency Services

Copy and paste the sections below directly into the Devpost submission form.

---

## PROJECT TITLE
FROSTLINK — The Winter Emergency Response Network

## SHORT TAGLINE
When winter strikes, no one gets left behind.

## SHORT DESCRIPTION (Elevator Pitch)
FROSTLINK is an intelligent winter emergency coordination platform connecting citizens, coordinators, volunteers, and shelters — featuring the Forgotten People Protocol to ensure vulnerable, unheated, or isolated residents never wait unnoticed during severe winter storms.

---

## FULL PROJECT DESCRIPTION

### Inspiration
During severe winter storms, weather apps warn that a blizzard is coming, but they do not manage what happens next. An elderly resident loses furnace heat in sub-zero windchill, a family with an infant needs warm shelter, a driver is stranded in a whiteout, and willing community volunteers have no coordinated way to know where help is needed most. We built **FROSTLINK** to bridge the gap between reporting a winter emergency and confirming that help actually arrived.

### What It Does
FROSTLINK unifies the entire winter emergency response lifecycle across three synchronized perspectives:
- **Citizens (`/citizen`, `/citizen/report`)** submit structured SOS reports with category, heating/electricity status, immediate danger, manual or optional GPS location, and optional vulnerability indicators, receiving a real tracked Incident ID (`FL-2026-XXX`) and a 7-stage status timeline.
- **Emergency Coordinators (`/command`)** monitor live state-derived KPIs, an interactive Leaflet operations map (with offline SVG fallback), a filterable incident queue, Recharts analytics, explainable 0–100 triage breakdowns, and human priority overrides.
- **The Forgotten People Protocol (Signature Innovation)** automatically surfaces isolated elderly residents, unheated homes, mobility-limited households, infants, and long-waiting requests in a dedicated **"People Who May Be Overlooked"** panel for immediate compassionate human review.
- **Community Volunteers (`/volunteer`)** view assigned and available requests and progress explicitly through **Accept Assignment → En Route → Assistance Delivered → Complete & Resolve**, syncing live with the Command Center.
- **Shelter & Resource Management (`/shelters`)** tracks heated beds, medical support, accessibility, and winter supplies with a ranked **Resource Recommendation Engine**.

### How We Built It
FROSTLINK was built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Leaflet**, and **Recharts**, powered by a centralized `FrostlinkProvider` state store with browser `localStorage` persistence so judges can test the full workflow immediately with zero external setup. Server-side triage runs through `/api/triage` using a transparent deterministic 0–100 rule engine and optional Gemini REST API JSON enrichment when `GEMINI_API_KEY` is configured. Development, automated Playwright E2E testing, 1080p demo video recording, and documentation packaging were built collaboratively using Google Antigravity and verified locally and on Vercel.

### Challenges We Ran Into
- Keeping multi-role state synchronized cleanly across Citizen, Coordinator, Volunteer, and Shelter views without requiring paid external database configuration.
- Ensuring Leaflet maps load cleanly in Next.js App Router and degrade gracefully to an interactive SVG tactical grid if map tiles are unavailable.
- Eliminating React hydration mismatches on live elapsed-time displays during static prerendering.

### Accomplishments That We're Proud Of
- Complete end-to-end citizen → triage → Forgotten People Protocol → volunteer acceptance → shelter matching → resolution loop verified with 9/9 passing Playwright E2E checks and 0 console errors.
- Responsible, human-in-the-loop AI design: transparent rule weights, strict non-autonomy guarantees, privacy-protected vulnerability flags, and full coordinator override control.

### What We Learned
- Separating coordinator assignment (`Assigned`) from explicit volunteer confirmation (`Accepted`, `En Route`, `Assistance Delivered`, `Resolved`) is essential for honest emergency operations UX.
- Explainable rule-based triage combined with optional LLM enrichment creates a system that is both trustworthy and resilient offline.

### What's Next for FROSTLINK
Future iterations would add verified municipal weather/shelter feeds, authenticated multi-agency cloud persistence, two-way SMS fallback during power outages, and multilingual citizen SOS forms.

### Safety Disclaimer
*FROSTLINK is a demonstration prototype, not an official emergency dispatch service. It does not replace local emergency services. In immediate danger, contact your local emergency number.*

---

## BUILT WITH
- Next.js
- TypeScript
- React
- Tailwind CSS
- Leaflet
- OpenStreetMap
- Recharts
- Framer Motion
- Lucide React
- Gemini API (Optional Server-Side Integration)
- Playwright
- Vercel

---

## DELIVERABLE LINKS
- **Live Deployed Web Application (Vercel):** https://frostlink-eight.vercel.app
- **Public GitHub Repository:** https://github.com/Titan-255/frostlink-winter-emergency-network
- **Demo Video (3–5 min MP4, local file ready for upload to YouTube/Vimeo/Devpost):** `deliverables/FROSTLINK_Demo_3-5min.mp4`
- **Project Description DOCX:** `FROSTLINK_Project_Description.docx`
- **Application Screenshots:** `deliverables/screenshots/` (6 verified 1440×900 PNG screenshots)
