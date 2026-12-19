import React from "react";
import Link from "next/link";
import { AlertOctagon, AlertTriangle, Cpu, ShieldCheck, Snowflake } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
          <Snowflake className="w-4 h-4" />
          Mission, Architecture & Safety
        </div>
        <h1 className="text-3xl font-bold text-[#F5F8FC]">About FROSTLINK</h1>
        <p className="text-sm sm:text-base text-[#93A4B8] leading-relaxed">
          FROSTLINK — The Winter Emergency Response Network — was designed for Hackstead: Winterfest
          to demonstrate how transparent triage, volunteer coordination, shelter resource matching,
          and vulnerability-aware human review can ensure no person is left behind during severe
          winter storms.
        </p>
      </div>

      {/* Mandatory Safety Disclaimer */}
      <section className="rounded-2xl bg-[#FF4D5A]/10 border border-[#FF4D5A]/35 p-6 space-y-2">
        <h2 className="text-base font-bold text-[#FF8A93] flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#FF4D5A]" />
          Important Safety Disclaimer
        </h2>
        <p className="text-sm text-[#F5F8FC] leading-relaxed">
          FROSTLINK is a demonstration prototype, not an official emergency dispatch service. It
          does not replace local emergency services. In immediate danger, contact your local
          emergency number. All incidents, volunteers, shelters, and coordinates shown in this
          application are fictional demonstration records.
        </p>
      </section>

      {/* Forgotten People Protocol Ethics */}
      <section className="frost-card rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#F5F8FC] flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-[#FF4D5A]" />
          The Forgotten People Protocol — Responsible Design
        </h2>
        <p className="text-sm text-[#93A4B8] leading-relaxed">
          The Forgotten People Protocol highlights emergency reports that carry elevated risk of
          going unnoticed: elderly residents living alone, lack of indoor heating or electricity in
          extreme cold, mobility limitations, infants, and extended waiting durations.
        </p>
        <ul className="space-y-2 text-sm text-[#93A4B8] list-disc pl-5">
          <li>
            <strong className="text-[#F5F8FC]">Voluntary consent only:</strong> Vulnerability
            indicators are strictly optional and never inferred without user input.
          </li>
          <li>
            <strong className="text-[#F5F8FC]">Privacy protection:</strong> Sensitive vulnerability
            details are visible only inside the coordinator review panel, not on public tracking
            views.
          </li>
          <li>
            <strong className="text-[#F5F8FC]">Non-discrimination:</strong> Flags are used solely
            to trigger compassionate human review — never to deny or delay assistance to anyone.
          </li>
          <li>
            <strong className="text-[#F5F8FC]">Human authority:</strong> Coordinators can inspect
            every rule weight and override priority classifications at any time.
          </li>
        </ul>
      </section>

      {/* Explainable Triage & AI Boundaries */}
      <section className="frost-card rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#F5F8FC] flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#56C8F5]" />
          Explainable Triage Engine & AI Safety Boundaries
        </h2>
        <p className="text-sm text-[#93A4B8] leading-relaxed">
          Every incident receives a transparent 0–100 score using deterministic rules (immediate
          danger +40, heating failure +18, power outage +10, voluntarily reported vulnerability
          +15/+25, extended wait +8/+15, household size +5/+10, category urgency). When a server-side
          Gemini API key is configured, FROSTLINK enriches the summary with structured JSON
          follow-up suggestions; without an API key, it runs transparently in{" "}
          <strong className="text-[#F5F8FC]">Rule-based demo mode</strong>.
        </p>
        <div className="rounded-xl bg-[#07111F] border border-[#56C8F5]/20 p-4 text-xs text-[#93A4B8] space-y-1.5">
          <div className="font-semibold text-[#35C98A] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Strict AI Non-Autonomy Guarantees
          </div>
          <p>
            AI never independently dispatches emergency services, decides whether a person deserves
            assistance, overrides a human coordinator, promises rescue, or generates unverified
            emergency navigation instructions.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/command"
          className="px-5 py-2.5 rounded-xl bg-[#56C8F5] text-[#07111F] text-xs font-semibold"
        >
          Open Command Center
        </Link>
        <Link
          href="/demo"
          className="px-5 py-2.5 rounded-xl bg-[#101D30] border border-[#56C8F5]/30 text-[#56C8F5] text-xs font-semibold"
        >
          Start Guided Demo
        </Link>
      </div>
    </div>
  );
}
