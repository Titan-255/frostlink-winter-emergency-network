# FROSTLINK — The Winter Emergency Response Network

> **When winter strikes, no one gets left behind.**

**Hackathon:** Hackstead: Winterfest — *Winter Emergency Services*  
**Live Application:** [https://frostlink-eight.vercel.app](https://frostlink-eight.vercel.app)  
**Public Repository:** [https://github.com/Titan-255/frostlink-winter-emergency-network](https://github.com/Titan-255/frostlink-winter-emergency-network)

---

## 1. Project Overview

**FROSTLINK** is an intelligent winter emergency coordination platform connecting **citizens**, **emergency coordinators**, **community volunteers**, and **warming shelters** during severe winter storms.

While conventional weather applications stop at forecasting snowstorms and issuing alerts, FROSTLINK manages the **entire emergency response lifecycle** — from structured SOS reporting and explainable prioritization through volunteer acceptance, shelter matching, and confirmed resolution.

---

## 2. Problem Statement

During severe winter storms and sub-zero cold snaps:
- Residents lose heating and electricity simultaneously.
- Families and motorists become stranded in whiteout conditions.
- Community volunteers want to help but do not know where urgent needs exist.
- Emergency coordinators receive unstructured requests across disconnected channels.
- **Vulnerable residents** — elderly people living alone, households without heat, people with mobility limitations, and families with infants — are at the highest risk of being overlooked.

---

## 3. Proposed Solution & Signature Innovation

### The Forgotten People Protocol
FROSTLINK's signature differentiator is the **Forgotten People Protocol**, a transparent, consent-based flagging and human-review system integrated directly into the Emergency Command Center (**"People Who May Be Overlooked"**).

It evaluates:
- Elderly residents living alone (voluntarily reported)
- Loss of indoor heating during severe cold
- Simultaneous power and heating failure
- Mobility limitations, infants, or power-dependent medical equipment
- Extended waiting duration (>45 minutes without resolution)
- Multiple concurrent vulnerability indicators

**Ethical Safeguards:**
- Strictly voluntary reporting — never inferred without user consent.
- Private vulnerability details stay in the coordinator view, never on public tracking screens.
- Never used to deny or delay assistance to anyone.
- Human coordinators retain complete authority over dispatch and priority overrides.

---

## 4. Core Features

- **Landing Page (`/`)**: Winter operations hero with atmospheric navy/ice design, live state telemetry, workflow walkthrough, and Forgotten People Protocol spotlight.
- **Emergency Command Center (`/command`)**: Real-time KPI cards, Forgotten People Protocol review panel, interactive Leaflet map (with offline SVG tactical grid fallback), searchable/filterable incident table, Incident Detail Drawer with human priority override, and Recharts analytics.
- **Citizen Portal & SOS Form (`/citizen`, `/citizen/report`)**: Mobile-first winter emergency reporting with validation, manual neighborhood selection or optional browser geolocation, generated Incident IDs (`FL-2026-XXX`), and 7-stage status timeline tracking.
- **Explainable Triage Engine (`/api/triage`, `lib/triage.ts`)**: Deterministic 0–100 scoring across `P1`–`P4` with factor-by-factor explanations, plus optional server-side Gemini API JSON enrichment when `GEMINI_API_KEY` is configured (clearly labeled *"Rule-based demo mode"* when no key is set).
- **Volunteer Coordination (`/volunteer`)**: Demo volunteer profiles and explicit state progression: **Assigned → Accepted → En Route → Assistance Delivered → Complete & Resolved**.
- **Shelter & Resource Directory (`/shelters`)**: Live capacity adjustment (`+/-`), heating/food/medical/accessibility indicators, resource inventory, add-shelter modal, and ranked **Resource Recommendation Engine**.
- **Guided Judge Demo (`/demo`) & About/Safety (`/about`)**: Interactive 6-step judge walkthrough and complete safety/ethics documentation.

---

## 5. Application Screenshots

| Landing Page | Emergency Command Center |
| :---: | :---: |
| ![Landing Page](deliverables/screenshots/01-landing.png) | ![Command Center](deliverables/screenshots/02-command-center.png) |

| Citizen SOS Reporting | Forgotten People Protocol & Triage |
| :---: | :---: |
| ![Citizen SOS](deliverables/screenshots/03-citizen-report.png) | ![Forgotten People Protocol](deliverables/screenshots/04-forgotten-people.png) |

| Volunteer Field Portal | Shelter & Resource Directory |
| :---: | :---: |
| ![Volunteer Portal](deliverables/screenshots/05-volunteer-dashboard.png) | ![Shelter Directory](deliverables/screenshots/06-shelter-directory.png) |

---

## 6. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16.5.3 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling & Motion | Tailwind CSS v4, Framer Motion, Lucide React |
| Mapping | Leaflet 1.9.4, OpenStreetMap tiles (+ offline SVG grid fallback) |
| Data Visualization | Recharts 3.11 |
| AI & Triage | Deterministic Rule Engine + Optional Server-Side Gemini REST API |
| Persistence | Browser `localStorage` (`FrostlinkProvider`) with JSON export & reset |
| Testing & Video | Playwright (Chromium E2E), FFmpeg (H.264 MP4) |
| Hosting | Vercel |

---

## 7. System Architecture & Workflow

```text
Citizen / Coordinator / Volunteer
        │
        ▼
Next.js App Router Frontend (Tailwind v4 + Leaflet + Recharts)
        │
        ├──► POST /api/triage (Input Validation -> Deterministic 0-100 Rules -> Optional Gemini JSON)
        │
        ▼
Central FrostlinkProvider Store (localStorage persistence, JSON export, Demo Reset)
        │
        ▼
Synchronized Lifecycle: Reported -> Acknowledged -> Assigned -> Accepted -> En Route -> Delivered -> Resolved
```

---

## 8. Local Setup & Usage

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure .env.local from .env.example for live Gemini summaries
# Works 100% out-of-the-box in deterministic rule-based demo mode without any API keys.

# 3. Start development server
npm run dev

# 4. Run production build & start
npm run build
npm run start
```

### Environment Variables (`.env.example`)
- `GEMINI_API_KEY` *(optional, server-side only)*: Enables Gemini JSON triage summaries and follow-up prompts. Never exposed via `NEXT_PUBLIC_`.
- `GEMINI_MODEL` *(optional)*: Defaults to `gemini-2.0-flash`.

---

## 9. Testing & Verification

```bash
# TypeScript typecheck
npx tsc --noEmit

# ESLint check
npm run lint

# End-to-end Playwright workflow test (requires app running on http://127.0.0.1:3000)
node scripts/test-workflow.mjs
```

All 9 automated checks (all 8 routes, Citizen SOS validation & refresh persistence, Explainable Triage & Human Override, Forgotten People Protocol review, Volunteer lifecycle, Shelter capacity & matching, Mobile layout & reset, and 0 console errors) pass against the production build.

---

## 10. Demo Role Switcher & Seeded Scenarios

Use the **Demo View** switcher in the top header (`Coordinator`, `Citizen`, `Volunteer`) to explore all perspectives without creating accounts. Pre-seeded simulated Minneapolis scenarios include **FL-2026-001** (Signature Forgotten People case: elderly resident living alone without heat/power), stranded vehicle, family needing warm shelter, black-ice hazard, and supply request.

---

## 11. Safety Limitations

> **Disclaimer:** FROSTLINK is a demonstration prototype, not an official emergency dispatch service. It does not replace local emergency services. In immediate danger, contact your local emergency number. All incidents, volunteers, and shelter records shown are simulated.

AI never autonomously dispatches emergency services, decides whether a person deserves assistance, overrides a human coordinator, or promises rescue.

---

## 12. AI-Assisted Development & Project Owner Review

This prototype was built with AI-assisted development inside Google Antigravity (Next.js App Router, TypeScript, triage engine, Playwright E2E suite, demo recording automation, and documentation scripts), verified locally and on Vercel. Before final Devpost submission, the project owner may review and personalize the narrative in `SUBMISSION_READY.md` and `FROSTLINK_Project_Description.docx`.

## License

MIT License — built for Hackstead: Winterfest.
