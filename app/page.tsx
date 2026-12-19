"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  HeartHandshake,
  MapPin,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Users,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import { PriorityBadge, StatusBadge } from "@/components/PriorityBadge";

const SNOWFLAKES = [
  { left: "6%", size: 4, duration: 11, delay: 0 },
  { left: "14%", size: 6, duration: 14, delay: 2 },
  { left: "23%", size: 3, duration: 10, delay: 4 },
  { left: "34%", size: 5, duration: 13, delay: 1 },
  { left: "47%", size: 4, duration: 12, delay: 3 },
  { left: "58%", size: 6, duration: 15, delay: 0.5 },
  { left: "69%", size: 3, duration: 11, delay: 2.5 },
  { left: "78%", size: 5, duration: 14, delay: 1.2 },
  { left: "87%", size: 4, duration: 12, delay: 3.8 },
  { left: "94%", size: 5, duration: 13, delay: 0.8 },
];

export default function LandingPage() {
  const { incidents, volunteers, shelters } = useFrostlink();

  const totalBeds = shelters.reduce((sum, s) => sum + s.availableCapacity, 0);
  const forgottenCases = incidents.filter((i) => i.forgottenProtocol.isFlagged);
  const signatureCase = incidents.find((i) => i.id === "FL-2026-001") || incidents[0];

  return (
    <div className="relative overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-14 pb-20 lg:pt-20 lg:pb-28 border-b border-[#56C8F5]/15">
        {/* Atmospheric gradients */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(86, 200, 245, 0.14), transparent 45%), radial-gradient(circle at 80% 10%, rgba(255, 77, 90, 0.08), transparent 40%)",
          }}
          aria-hidden="true"
        />

        {/* Subtle Snow Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="snowflake absolute top-0 rounded-full bg-[#56C8F5]/40"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: `${flake.duration}s`,
                animationDelay: `${flake.delay}s`,
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#101D30] border border-[#56C8F5]/30 text-xs text-[#56C8F5]">
              <Snowflake className="w-3.5 h-3.5" />
              <span>Hackstead: Winterfest • Winter Emergency Response Network</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#F5F8FC]">
              When Winter Strikes,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#56C8F5] to-[#A6E4FF]">
                Every Second Matters.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#93A4B8] max-w-2xl leading-relaxed">
              An intelligent emergency response network connecting citizens, volunteers, shelters,
              and first responders — ensuring no urgent request goes unnoticed.
            </p>

            <p className="text-sm font-medium text-[#56C8F5]">
              “When winter strikes, no one gets left behind.”
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/command"
                className="px-6 py-3.5 rounded-xl bg-[#56C8F5] hover:bg-[#73d4f8] text-[#07111F] font-semibold text-sm flex items-center gap-2 shadow-lg shadow-[#56C8F5]/20 transition-all"
              >
                <Radio className="w-4 h-4" />
                Access Command Center
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/citizen/report"
                className="px-6 py-3.5 rounded-xl bg-[#FF4D5A]/15 hover:bg-[#FF4D5A]/25 text-[#FF8A93] border border-[#FF4D5A]/40 font-semibold text-sm flex items-center gap-2 transition-all"
              >
                <ShieldAlert className="w-4 h-4" />
                Report an Emergency
              </Link>
              <Link
                href="/demo"
                className="px-5 py-3.5 rounded-xl bg-[#101D30] hover:bg-[#15253D] text-[#F5F8FC] border border-[#56C8F5]/25 font-medium text-sm flex items-center gap-2 transition-all"
              >
                Guided Judge Walkthrough
              </Link>
            </div>

            {/* Simulated Live Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              {[
                { label: "Simulated Incidents", value: incidents.length, accent: "text-[#F5F8FC]" },
                {
                  label: "Forgotten Protocol Flags",
                  value: forgottenCases.length,
                  accent: "text-[#FF4D5A]",
                },
                { label: "Demo Volunteers", value: volunteers.length, accent: "text-[#56C8F5]" },
                { label: "Open Shelter Beds", value: totalBeds, accent: "text-[#35C98A]" },
              ].map((stat) => (
                <div key={stat.label} className="frost-card rounded-xl p-3">
                  <div className={`text-2xl font-bold font-mono ${stat.accent}`}>{stat.value}</div>
                  <div className="text-[11px] text-[#93A4B8] mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero Visual: Live Operations Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="frost-card-elevated rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#56C8F5]/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D5A] animate-pulse" />
                  <span className="text-xs font-semibold tracking-wide uppercase text-[#F5F8FC]">
                    Operations Radar Preview (Simulated)
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#56C8F5]">MINNEAPOLIS ZONE</span>
              </div>

              {/* Stylized Vector Emergency Grid */}
              <div className="rounded-xl bg-[#07111F] border border-[#56C8F5]/20 p-3 relative overflow-hidden">
                <svg viewBox="0 0 400 180" className="w-full h-40" aria-hidden="true">
                  <defs>
                    <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(86,200,245,0.12)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="400" height="180" fill="url(#hero-grid)" />
                  <path
                    d="M 20 130 Q 140 90, 210 100 T 380 45"
                    fill="none"
                    stroke="rgba(86,200,245,0.28)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  {/* Signature P1 pulse */}
                  <circle cx="115" cy="72" r="22" fill="rgba(255,77,90,0.15)" />
                  <circle cx="115" cy="72" r="7" fill="#FF4D5A" stroke="#F5F8FC" strokeWidth="1.5" />
                  <text x="130" y="68" fill="#FF8A93" fontSize="10" fontWeight="bold">
                    FL-2026-001 • P1
                  </text>
                  <text x="130" y="80" fill="#93A4B8" fontSize="8.5">
                    Elderly • No Heat • Flagged
                  </text>
                  {/* P2 */}
                  <circle cx="255" cy="118" r="6" fill="#FFB547" />
                  <text x="266" y="121" fill="#FFB547" fontSize="9">
                    Stranded Vehicle
                  </text>
                  {/* Shelter */}
                  <rect x="172" y="34" width="12" height="12" rx="3" fill="#35C98A" />
                  <text x="190" y="44" fill="#35C98A" fontSize="9">
                    Northstar Warming Hub (34 beds)
                  </text>
                  {/* Volunteer */}
                  <circle cx="80" cy="128" r="5" fill="#56C8F5" />
                  <text x="90" y="131" fill="#56C8F5" fontSize="9">
                    Volunteer Ready
                  </text>
                </svg>
              </div>

              {signatureCase && (
                <div className="rounded-xl bg-[#FF4D5A]/10 border border-[#FF4D5A]/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF4D5A] flex items-center gap-1.5">
                      <AlertOctagon className="w-3.5 h-3.5" />
                      Forgotten People Protocol Alert
                    </span>
                    <PriorityBadge level={signatureCase.priorityLevel} compact />
                  </div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">{signatureCase.title}</div>
                  <p className="text-xs text-[#93A4B8] line-clamp-2">{signatureCase.description}</p>
                  <div className="flex items-center justify-between pt-1">
                    <StatusBadge status={signatureCase.status} />
                    <Link
                      href="/command"
                      className="text-xs font-medium text-[#56C8F5] hover:underline flex items-center gap-1"
                    >
                      Inspect in Command Center <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. THE WINTER EMERGENCY PROBLEM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="max-w-3xl space-y-3">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            The Winter Emergency Gap
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Weather apps tell you a storm is coming. They don&apos;t connect isolated people to help.
          </h2>
          <p className="text-sm sm:text-base text-[#93A4B8] leading-relaxed">
            During severe blizzards and sub-zero cold snaps, emergency coordinators are flooded with
            fragmented requests while willing community volunteers lack visibility into who needs
            immediate welfare checks or warm shelter.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: AlertOctagon,
              color: "text-[#FF4D5A]",
              title: "Overlooked Vulnerable Residents",
              body: "Elderly residents living alone, households without heat, and people with mobility limits often cannot self-evacuate or follow up repeatedly.",
            },
            {
              icon: Clock,
              color: "text-[#FFB547]",
              title: "Fragmented Intake & Slow Triage",
              body: "Requests arrive without structured severity context, making it hard for human coordinators to separate life-safety risks from non-urgent advisories.",
            },
            {
              icon: Users,
              color: "text-[#56C8F5]",
              title: "Disconnected Volunteers & Shelters",
              body: "Community volunteers and warming hubs operate in silos without shared status tracking from assignment through confirmed delivery.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="frost-card rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#07111F] border border-[#56C8F5]/20 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <h3 className="font-semibold text-base text-[#F5F8FC]">{card.title}</h3>
                <p className="text-sm text-[#93A4B8] leading-relaxed">{card.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. HOW FROSTLINK WORKS */}
      <section className="border-y border-[#56C8F5]/15 bg-[#0A1627]/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
              End-to-End Response Workflow
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
              From SOS Submission to Confirmed Assistance
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                step: "01",
                title: "Citizen Reports SOS",
                desc: "Structured winter emergency form captures heating, power, danger, and optional vulnerability indicators.",
              },
              {
                step: "02",
                title: "Explainable Triage",
                desc: "Transparent 0–100 scoring rules plus the Forgotten People Protocol surface high-risk cases immediately.",
              },
              {
                step: "03",
                title: "Coordinator Dispatch",
                desc: "Human coordinators review flags, override priority if needed, match open shelters, and assign volunteers.",
              },
              {
                step: "04",
                title: "Volunteer Closure",
                desc: "Volunteers explicitly accept, mark En Route, confirm Assistance Delivered, and close the incident timeline.",
              },
            ].map((item) => (
              <div key={item.step} className="frost-card rounded-2xl p-5 space-y-2.5">
                <span className="font-mono text-xs font-bold text-[#56C8F5] px-2 py-0.5 rounded bg-[#56C8F5]/10 border border-[#56C8F5]/25">
                  STEP {item.step}
                </span>
                <h3 className="font-semibold text-base text-[#F5F8FC] pt-1">{item.title}</h3>
                <p className="text-xs text-[#93A4B8] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THREE USER GROUPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            Built for Every Role in the Storm
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Three Unified Portals, One Source of Truth
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldAlert,
              role: "Citizens",
              href: "/citizen",
              cta: "Open Citizen Portal",
              points: [
                "Fast mobile-first winter SOS reporting",
                "Optional geolocation or manual neighborhood selection",
                "Real-time incident ID and status timeline tracking",
              ],
            },
            {
              icon: Radio,
              role: "Emergency Coordinators",
              href: "/command",
              cta: "Open Command Center",
              points: [
                "Live KPIs, interactive map, and filterable incident table",
                "Forgotten People Protocol review & human priority override",
                "Shelter matching and real-time analytics charts",
              ],
            },
            {
              icon: HeartHandshake,
              role: "Community Volunteers",
              href: "/volunteer",
              cta: "Open Volunteer Dashboard",
              points: [
                "Clear view of assigned tasks & available requests",
                "Explicit Accept → En Route → Delivered → Complete workflow",
                "Instant synchronization with the Command Center",
              ],
            },
          ].map((group) => {
            const Icon = group.icon;
            return (
              <div key={group.role} className="frost-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#56C8F5]/15 border border-[#56C8F5]/30 flex items-center justify-center text-[#56C8F5]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-lg text-[#F5F8FC]">{group.role}</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-[#93A4B8]">
                    {group.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#35C98A] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={group.href}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-xs font-semibold text-[#56C8F5] transition-colors"
                >
                  {group.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. SIGNATURE INNOVATION: THE FORGOTTEN PEOPLE PROTOCOL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="rounded-3xl border border-[#FF4D5A]/35 bg-gradient-to-br from-[#1B1222] via-[#101D30] to-[#0A1627] p-8 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF4D5A]/15 border border-[#FF4D5A]/35 text-xs font-semibold text-[#FF8A93]">
              <AlertOctagon className="w-3.5 h-3.5" />
              Signature Innovation
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#F5F8FC]">
              The Forgotten People Protocol
            </h2>
            <p className="text-sm sm:text-base text-[#93A4B8] leading-relaxed">
              Standard emergency queues sort by loudest or newest calls. The Forgotten People
              Protocol proactively flags residents facing compounded winter risks — such as elderly
              individuals living alone, heating or power loss in sub-zero cold, mobility barriers,
              infants, or long unanswered wait times.
            </p>
            <p className="text-sm font-semibold text-[#F5F8FC]">
              “Every emergency deserves attention. No vulnerable person should be forgotten.”
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <span className="text-xs px-3 py-1.5 rounded-lg bg-[#07111F]/80 border border-[#56C8F5]/20 text-[#93A4B8]">
                ✓ Voluntary reporting only
              </span>
              <span className="text-xs px-3 py-1.5 rounded-lg bg-[#07111F]/80 border border-[#56C8F5]/20 text-[#93A4B8]">
                ✓ Transparent rule explanations
              </span>
              <span className="text-xs px-3 py-1.5 rounded-lg bg-[#07111F]/80 border border-[#56C8F5]/20 text-[#93A4B8]">
                ✓ Human coordinator retains full control
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 frost-card rounded-2xl p-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FFB547]">
              Active Protocol Triggers (Simulated)
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                "Elderly resident living alone without indoor heat",
                "Simultaneous heating & electricity outage in severe cold",
                "Mobility limitation or infant in unheated household",
                "Unresolved request waiting > 45 minutes",
                "2+ concurrent vulnerability indicators reported",
              ].map((rule) => (
                <div
                  key={rule}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#07111F]/70 border border-[#56C8F5]/15 text-[#F5F8FC]"
                >
                  <Cpu className="w-4 h-4 text-[#FF4D5A] shrink-0" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
            <Link
              href="/command"
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF4D5A] hover:bg-[#ff626d] text-white text-xs font-semibold transition-colors"
            >
              Review Flagged Cases in Command Center
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6 & 7. COMMAND CENTER + SHELTER COORDINATION PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-6">
        <div className="frost-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-[#F5F8FC] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#56C8F5]" />
              Live Command Center & Analytics
            </h3>
            <Link href="/command" className="text-xs text-[#56C8F5] hover:underline">
              Open Dashboard →
            </Link>
          </div>
          <p className="text-sm text-[#93A4B8]">
            Inspect all {incidents.length} simulated emergencies on an interactive Leaflet map,
            filter by priority or status, review transparent scoring breakdowns, and track
            volunteer resolution timelines.
          </p>
          <div className="space-y-2">
            {incidents.slice(0, 3).map((inc) => (
              <div
                key={inc.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#07111F]/80 border border-[#56C8F5]/15"
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono text-[#56C8F5]">{inc.id}</div>
                  <div className="text-sm font-medium text-[#F5F8FC] truncate">{inc.title}</div>
                </div>
                <PriorityBadge level={inc.priorityLevel} compact />
              </div>
            ))}
          </div>
        </div>

        <div className="frost-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-[#F5F8FC] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#35C98A]" />
              Shelter & Resource Coordination
            </h3>
            <Link href="/shelters" className="text-xs text-[#35C98A] hover:underline">
              View Directory →
            </Link>
          </div>
          <p className="text-sm text-[#93A4B8]">
            Track heated shelter capacity, blankets, meals, medical support, and wheelchair
            accessibility across {shelters.length} simulated facilities with intelligent matching
            suggestions.
          </p>
          <div className="space-y-2">
            {shelters.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#07111F]/80 border border-[#56C8F5]/15"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#F5F8FC] truncate">{s.name}</div>
                  <div className="text-xs text-[#93A4B8]">{s.location.neighborhood}</div>
                </div>
                <span className="text-xs font-mono font-semibold text-[#35C98A] shrink-0">
                  {s.availableCapacity}/{s.totalCapacity} beds
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8 & 9. IMPACT & SAFETY DISCLAIMER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 space-y-6">
        <div className="frost-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-[#35C98A] text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Responsible AI & Safety Commitment
            </div>
            <h3 className="text-xl font-bold text-[#F5F8FC]">
              Designed for Human-in-the-Loop Emergency Coordination
            </h3>
            <p className="text-sm text-[#93A4B8] leading-relaxed">
              FROSTLINK never autonomously dispatches emergency services, denies aid, or replaces
              official emergency numbers. All triage scores are transparent, explainable, and
              overridable by human coordinators.
            </p>
          </div>
          <Link
            href="/about"
            className="px-5 py-3 rounded-xl bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-xs font-semibold text-[#56C8F5] whitespace-nowrap"
          >
            Read Safety & Architecture
          </Link>
        </div>
      </section>
    </div>
  );
}
