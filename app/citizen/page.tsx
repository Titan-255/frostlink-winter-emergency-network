"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import { CATEGORY_LABELS, IncidentStatus } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "@/components/PriorityBadge";
import { formatTimeAgo, formatTimestamp } from "@/lib/utils";

const PROGRESS_STEPS: { status: IncidentStatus; label: string }[] = [
  { status: "reported", label: "Reported" },
  { status: "acknowledged", label: "Acknowledged" },
  { status: "assigned", label: "Assigned" },
  { status: "accepted", label: "Accepted" },
  { status: "en_route", label: "En Route" },
  { status: "assistance_delivered", label: "Delivered" },
  { status: "resolved", label: "Resolved" },
];

export default function CitizenPortalPage() {
  const { incidents, volunteers, shelters, lastSubmittedIncidentId } = useFrostlink();
  const [lookupId, setLookupId] = useState(lastSubmittedIncidentId || incidents[0]?.id || "");

  const trackedIncident = useMemo(() => {
    const q = lookupId.trim().toUpperCase();
    if (!q) return incidents[0] || null;
    return incidents.find((i) => i.id.toUpperCase() === q) || null;
  }, [incidents, lookupId]);

  const assignedVolunteer = trackedIncident?.assignedVolunteerId
    ? volunteers.find((v) => v.id === trackedIncident.assignedVolunteerId)
    : null;

  const matchedShelter = trackedIncident?.shelterId
    ? shelters.find((s) => s.id === trackedIncident.shelterId)
    : null;

  const currentStepIdx = trackedIncident
    ? PROGRESS_STEPS.findIndex((s) => s.status === trackedIncident.status)
    : -1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="frost-card-elevated rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            <ShieldAlert className="w-4 h-4 text-[#FF4D5A]" />
            Citizen Winter Portal (Simulated)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Request Winter Assistance or Track Your Report
          </h1>
          <p className="text-sm text-[#93A4B8]">
            Submit a structured SOS report with optional vulnerability indicators so coordinators
            can prioritize urgent heating, shelter, or welfare needs.
          </p>
        </div>

        <Link
          href="/citizen/report"
          className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-[#FF4D5A] hover:bg-[#ff626d] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF4D5A]/25 transition-colors shrink-0"
        >
          <ShieldAlert className="w-4 h-4" />
          Report an Emergency (SOS)
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Incident Lookup */}
      <section className="frost-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#F5F8FC]">Track Incident Status</h2>
            <p className="text-xs text-[#93A4B8]">
              Enter your generated Incident ID or select a simulated report below. Private
              vulnerability details are kept hidden from public tracking views.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#93A4B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="e.g. FL-2026-001"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs font-mono text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
              aria-label="Search Incident ID"
            />
          </div>
        </div>

        {/* Quick-select pills */}
        <div className="flex flex-wrap gap-2">
          {incidents.slice(0, 6).map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => setLookupId(inc.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                trackedIncident?.id === inc.id
                  ? "bg-[#56C8F5]/20 text-[#56C8F5] border-[#56C8F5]/50 font-semibold"
                  : "bg-[#07111F] text-[#93A4B8] border-[#56C8F5]/15 hover:text-[#F5F8FC]"
              }`}
            >
              {inc.id}
            </button>
          ))}
        </div>

        {!trackedIncident ? (
          <div className="rounded-xl bg-[#07111F]/70 border border-[#56C8F5]/15 p-8 text-center text-sm text-[#93A4B8]">
            No simulated incident found matching <span className="font-mono text-[#F5F8FC]">{lookupId}</span>.
          </div>
        ) : (
          <div className="space-y-6 pt-2 border-t border-[#56C8F5]/15">
            {/* Summary Row */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm font-bold text-[#56C8F5]">
                    {trackedIncident.id}
                  </span>
                  <PriorityBadge level={trackedIncident.priorityLevel} compact />
                  <StatusBadge status={trackedIncident.status} />
                </div>
                <h3 className="text-base font-bold text-[#F5F8FC]">{trackedIncident.title}</h3>
                <div className="text-xs text-[#93A4B8] flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
                    {trackedIncident.location.neighborhood}
                  </span>
                  <span className="inline-flex items-center gap-1" suppressHydrationWarning>
                    <Clock className="w-3.5 h-3.5 text-[#FFB547]" />
                    Reported {formatTimeAgo(trackedIncident.reportedAt)}
                  </span>
                  <span>Category: {CATEGORY_LABELS[trackedIncident.category]}</span>
                </div>
              </div>

              <div className="text-right text-xs text-[#93A4B8]">
                <div>Last Update</div>
                <div className="font-mono text-[#F5F8FC]">
                  {formatTimestamp(
                    trackedIncident.updates[trackedIncident.updates.length - 1]?.timestamp ||
                      trackedIncident.reportedAt
                  )}
                </div>
              </div>
            </div>

            {/* Step Progress Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
              {PROGRESS_STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div
                    key={step.status}
                    className={`rounded-lg p-2.5 text-center border text-[11px] font-medium ${
                      done
                        ? "bg-[#35C98A]/15 border-[#35C98A]/40 text-[#35C98A]"
                        : "bg-[#07111F]/70 border-[#56C8F5]/10 text-[#93A4B8]"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      {done && <CheckCircle2 className="w-3 h-3" />}
                      <span>{step.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Assignment & Shelter Info */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#07111F]/80 border border-[#56C8F5]/15 p-4 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#56C8F5]" />
                  Coordinator / Volunteer Status
                </div>
                {assignedVolunteer ? (
                  <div className="text-sm text-[#F5F8FC] font-medium">
                    {assignedVolunteer.name} —{" "}
                    <span className="text-[#56C8F5]">{trackedIncident.status.replaceAll("_", " ")}</span>
                  </div>
                ) : (
                  <div className="text-sm text-[#FFB547]">
                    In coordinator queue — awaiting volunteer assignment
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#07111F]/80 border border-[#56C8F5]/15 p-4 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#35C98A]" />
                  Suggested Warming Shelter
                </div>
                {matchedShelter ? (
                  <div className="text-sm text-[#35C98A] font-medium">
                    {matchedShelter.name} ({matchedShelter.availableCapacity} beds open)
                  </div>
                ) : (
                  <div className="text-sm text-[#93A4B8]">
                    View available shelters in the{" "}
                    <Link href="/shelters" className="text-[#56C8F5] underline">
                      Shelter Directory
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
                Status Timeline
              </h4>
              <div className="space-y-2 border-l-2 border-[#56C8F5]/25 pl-4">
                {[...trackedIncident.updates].reverse().map((u) => (
                  <div key={u.id} className="text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#56C8F5]">{u.actorName}</span>
                      <span className="font-mono text-[11px] text-[#93A4B8]">
                        {formatTimestamp(u.timestamp)}
                      </span>
                    </div>
                    <p className="text-[#F5F8FC]/90">{u.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Emergency Notice */}
      <div className="rounded-xl bg-[#FFB547]/10 border border-[#FFB547]/30 p-4 flex items-start gap-3 text-xs text-[#FFB547]">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Reminder: FROSTLINK is a simulated demonstration prototype. If you are experiencing a real
          life-threatening emergency, call your local emergency number immediately.
        </p>
      </div>
    </div>
  );
}
