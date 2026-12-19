# FROSTLINK — The Winter Emergency Response Network
## Project Description & Technical Documentation (Hackstead: Winterfest)

**Tagline:** *When winter strikes, no one gets left behind.*  
**Live Web Application:** https://frostlink-eight.vercel.app  
**Public GitHub Repository:** https://github.com/Titan-255/frostlink-winter-emergency-network  
**Formatted Word Deliverable:** `FROSTLINK_Project_Description.docx`

---

## 1. Executive Summary
FROSTLINK is an intelligent winter emergency coordination platform built for **Hackstead: Winterfest** (Winter Emergency Services). Rather than stopping at weather alerts, FROSTLINK connects citizens, emergency coordinators, community volunteers, and warming shelters across the full response lifecycle — from SOS intake and explainable prioritization to volunteer acceptance, shelter matching, and confirmed resolution.

## 2. Problem Statement
Severe winter storms trigger simultaneous heating failures, power outages, stranded vehicles, and dangerous icy roads. Requests arrive across fragmented channels without structured severity data, volunteers lack clear task assignments, and vulnerable residents — especially elderly individuals living alone or households without heat — risk waiting unnoticed for hours.

## 3. Proposed Solution
FROSTLINK unifies five operational modules around a single typed, persistent data store:
1. **Citizen SOS & Tracking Portal (`/citizen`, `/citizen/report`)**: Validated 8-category winter SOS intake, manual or optional GPS location, unique Incident IDs, and 7-stage status tracking.
2. **Emergency Command Center (`/command`)**: Live state-derived KPIs, interactive Leaflet map with offline SVG fallback, searchable/filterable queue, Incident Detail Drawer, and Recharts analytics.
3. **Explainable Triage Engine (`/api/triage`, `lib/triage.ts`)**: Transparent 0–100 scoring across P1–P4, factor-by-factor explanations, human priority overrides, and optional server-side Gemini JSON summaries.
4. **The Forgotten People Protocol**: Dedicated *"People Who May Be Overlooked"* review panel highlighting isolated, unheated, mobility-limited, infant, or long-waiting cases for compassionate human action.
5. **Volunteer & Shelter Portals (`/volunteer`, `/shelters`)**: Explicit `Assigned -> Accepted -> En Route -> Assistance Delivered -> Resolved` volunteer progression and ranked shelter capacity matching.

## 4. Signature Innovation: The Forgotten People Protocol
Every emergency deserves attention, and no vulnerable person should be forgotten. The protocol transparently flags high-risk winter cases using strictly voluntary indicators and waiting-time thresholds, displays exact flag reasons and recommended actions to coordinators, keeps sensitive vulnerability details private from public tracking views, and preserves full human coordinator authority.

## 5. Technology Stack
- **Frontend:** Next.js 16.5.3 (App Router), TypeScript 5, Tailwind CSS v4, Framer Motion, Lucide React
- **Mapping & Charts:** Leaflet 1.9.4 (OpenStreetMap + offline SVG fallback), Recharts 3.11
- **Triage & AI:** Deterministic rule engine (`lib/triage.ts`) + optional server-side Gemini REST API (`/api/triage`)
- **Persistence:** Browser `localStorage` (`FrostlinkProvider`) with JSON export, malformed-storage recovery, and demo reset
- **QA & Deliverables:** Playwright Chromium E2E testing, FFmpeg 1080p H.264 demo recording, Python `python-docx` + Matplotlib documentation

## 6. What Was Learned
Building FROSTLINK demonstrated the importance of centralized typed state across multi-role portals, separating coordinator assignment from explicit volunteer acceptance, designing explainable rule-based AI that degrades gracefully without external API keys, preventing SSR/client hydration mismatches on live timestamps, and verifying every workflow in a real headless browser.

## 7. Safety & Ethical Boundaries
FROSTLINK is a simulated demonstration prototype, not an official emergency dispatch service. In immediate danger, contact your local emergency number. AI never independently dispatches services, denies assistance, or overrides human coordinators.

## 8. Future Scope
Future production phases would integrate verified National Weather Service feeds, authenticated multi-agency PostgreSQL persistence with role-based access control, two-way SMS fallback for power outages, multilingual SOS forms, and verified municipal shelter feeds.
