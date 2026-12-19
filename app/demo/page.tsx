"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PlayCircle, RotateCcw } from "lucide-react";
import { useFrostlink } from "@/lib/store";

export default function GuidedDemoPage() {
  const { incidents, resetDemoData } = useFrostlink();

  const signatureCase = incidents.find((i) => i.id === "FL-2026-001");
  const hasCustomSos = incidents.length > 5;
  const forgottenReviewed = Boolean(signatureCase?.forgottenProtocol.acknowledged);
  const volunteerProgressed = incidents.some(
    (i) => i.status === "accepted" || i.status === "en_route" || i.status === "resolved"
  );

  const steps = [
    {
      num: "01",
      title: "Explore the Command Center & Interactive Map",
      desc: "Inspect the 5 pre-seeded simulated Minneapolis winter emergencies, live KPI cards, Leaflet map, and analytics charts.",
      href: "/command",
      cta: "Open Command Center",
      done: true,
    },
    {
      num: "02",
      title: "Submit a Live Citizen SOS Report",
      desc: "Create a new emergency report with heating/power indicators and optional vulnerability flags. Watch it generate a tracked Incident ID.",
      href: "/citizen/report",
      cta: "Submit SOS Report",
      done: hasCustomSos,
    },
    {
      num: "03",
      title: "Review the Forgotten People Protocol",
      desc: "Inspect FL-2026-001 (elderly resident alone without heat), review transparent scoring factors, and acknowledge the flag.",
      href: "/command",
      cta: "Review Flagged Case",
      done: forgottenReviewed,
    },
    {
      num: "04",
      title: "Complete the Volunteer Coordination Loop",
      desc: "Switch to the Volunteer Dashboard to explicitly Accept an assignment, mark En Route, mark Assistance Delivered, and Resolve.",
      href: "/volunteer",
      cta: "Open Volunteer Portal",
      done: volunteerProgressed,
    },
    {
      num: "05",
      title: "Match & Update Warming Shelters",
      desc: "Adjust live bed capacity and test the Resource Recommendation Engine to match open shelters to an active incident.",
      href: "/shelters",
      cta: "Open Shelter Directory",
      done: false,
    },
    {
      num: "06",
      title: "Verify Citizen Status Tracking",
      desc: "Track any Incident ID in the Citizen Portal to see the synchronized timeline without exposing sensitive coordinator flags.",
      href: "/citizen",
      cta: "Track Incident",
      done: false,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            <PlayCircle className="w-4 h-4" />
            Judge Walkthrough Mode
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Guided FROSTLINK Demonstration
          </h1>
          <p className="text-sm text-[#93A4B8]">
            Follow these 6 interactive steps to test the complete citizen-to-coordinator-to-volunteer
            response pipeline. All state persists in browser storage across refreshes.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 rounded-xl bg-[#101D30] hover:bg-[#15253D] border border-[#FFB547]/35 text-[#FFB547] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Dataset
        </button>
      </div>

      <div className="space-y-3">
        {steps.map((step) => (
          <div
            key={step.num}
            className="frost-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 border ${
                  step.done
                    ? "bg-[#35C98A]/15 text-[#35C98A] border-[#35C98A]/40"
                    : "bg-[#101D30] text-[#56C8F5] border-[#56C8F5]/30"
                }`}
              >
                {step.done ? <CheckCircle2 className="w-5 h-5" /> : step.num}
              </div>
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-bold text-[#F5F8FC]">{step.title}</h2>
                <p className="text-xs text-[#93A4B8] leading-relaxed">{step.desc}</p>
              </div>
            </div>
            <Link
              href={step.href}
              className="px-4 py-2 rounded-xl bg-[#56C8F5] hover:bg-[#73d4f8] text-[#07111F] text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              {step.cta}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
