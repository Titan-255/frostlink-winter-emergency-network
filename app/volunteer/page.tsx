"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  Navigation,
  PackageCheck,
  ShieldCheck,
  Truck,
  UserCheck,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import { CATEGORY_LABELS } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "@/components/PriorityBadge";
import { formatTimeAgo } from "@/lib/utils";

export default function VolunteerDashboardPage() {
  const {
    incidents,
    volunteers,
    activeVolunteerId,
    setActiveVolunteerId,
    acceptAssignment,
    updateVolunteerProgress,
    completeAssignment,
  } = useFrostlink();

  const [completionNotes, setCompletionNotes] = useState<Record<string, string>>({});
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const currentVolunteer =
    volunteers.find((v) => v.id === activeVolunteerId) || volunteers[0];

  const myIncidents = incidents.filter(
    (inc) => inc.assignedVolunteerId === currentVolunteer?.id
  );

  const availableIncidents = incidents.filter(
    (inc) => !inc.assignedVolunteerId && inc.status !== "resolved"
  );

  const notify = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header + Demo Identity Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            <HeartHandshake className="w-4 h-4" />
            Community Volunteer Portal (Simulated)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Volunteer Field Coordination
          </h1>
          <p className="text-sm text-[#93A4B8]">
            Review assigned winter assistance requests, explicitly accept tasks, and sync field
            updates directly to the Command Center.
          </p>
        </div>

        <div className="frost-card rounded-xl p-3 flex items-center gap-3">
          <span className="text-xs text-[#93A4B8]">Active Demo Volunteer:</span>
          <select
            value={currentVolunteer?.id || ""}
            onChange={(e) => setActiveVolunteerId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#07111F] border border-[#56C8F5]/30 text-xs font-semibold text-[#56C8F5]"
            aria-label="Select Active Demo Volunteer"
          >
            {volunteers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {bannerMsg && (
        <div className="rounded-xl bg-[#35C98A]/15 border border-[#35C98A]/40 px-4 py-3 text-xs text-[#35C98A] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {bannerMsg}
          </span>
          <Link href="/command" className="underline font-semibold">
            View in Command Center →
          </Link>
        </div>
      )}

      {/* Volunteer Profile Card */}
      {currentVolunteer && (
        <div className="frost-card rounded-2xl p-5 grid md:grid-cols-4 gap-4 items-center">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[#56C8F5]">{currentVolunteer.id}</div>
            <div className="text-base font-bold text-[#F5F8FC]">{currentVolunteer.name}</div>
            <div className="text-xs text-[#93A4B8] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
              {currentVolunteer.operatingArea}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#93A4B8]">Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {currentVolunteer.skills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-md text-[11px] bg-[#101D30] border border-[#56C8F5]/25 text-[#F5F8FC]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#93A4B8]">Capabilities</div>
            <div className="flex flex-wrap gap-1.5">
              {currentVolunteer.capabilities.map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-md text-[11px] bg-[#07111F] border border-[#56C8F5]/15 text-[#93A4B8]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="md:text-right space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#93A4B8]">Availability</div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                currentVolunteer.availability === "available"
                  ? "bg-[#35C98A]/15 text-[#35C98A] border-[#35C98A]/35"
                  : "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/35"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {currentVolunteer.availability.replace("_", " ")}
            </span>
          </div>
        </div>
      )}

      {/* Assigned Requests */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#F5F8FC]">
          Your Assigned Requests ({myIncidents.length})
        </h2>

        {myIncidents.length === 0 ? (
          <div className="frost-card rounded-2xl p-8 text-center text-sm text-[#93A4B8]">
            No active incidents assigned to {currentVolunteer?.name}. Accept an available request
            below or assign one from the Command Center.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {myIncidents.map((inc) => (
              <div key={inc.id} className="frost-card-elevated rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#56C8F5]">{inc.id}</span>
                      <PriorityBadge level={inc.priorityLevel} compact />
                      <StatusBadge status={inc.status} />
                    </div>
                    <h3 className="text-base font-bold text-[#F5F8FC]">{inc.title}</h3>
                  </div>
                  <span className="text-xs text-[#93A4B8] font-mono flex items-center gap-1" suppressHydrationWarning>
                    <Clock className="w-3.5 h-3.5" />
                    {formatTimeAgo(inc.reportedAt)}
                  </span>
                </div>

                <p className="text-xs text-[#93A4B8] leading-relaxed">{inc.description}</p>

                <div className="flex flex-wrap gap-3 text-xs text-[#93A4B8]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
                    {inc.location.label}
                  </span>
                  <span>• {CATEGORY_LABELS[inc.category]}</span>
                  <span>• {inc.affectedPeople} affected</span>
                </div>

                {/* Distinct State Progression Workflow */}
                <div className="pt-3 border-t border-[#56C8F5]/15 space-y-3">
                  {inc.status === "assigned" && (
                    <button
                      type="button"
                      onClick={() => {
                        acceptAssignment(inc.id, currentVolunteer.id);
                        notify(`Accepted assignment ${inc.id}. Command Center updated.`);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#56C8F5] hover:bg-[#73d4f8] text-[#07111F] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Accept Assignment
                    </button>
                  )}

                  {inc.status === "accepted" && (
                    <button
                      type="button"
                      onClick={() => {
                        updateVolunteerProgress(inc.id, currentVolunteer.id, "en_route");
                        notify(`Updated ${inc.id} to En Route.`);
                      }}
                      className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Navigation className="w-4 h-4" />
                      Update Status: En Route
                    </button>
                  )}

                  {inc.status === "en_route" && (
                    <button
                      type="button"
                      onClick={() => {
                        updateVolunteerProgress(
                          inc.id,
                          currentVolunteer.id,
                          "assistance_delivered"
                        );
                        notify(`Marked assistance delivered for ${inc.id}.`);
                      }}
                      className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#07111F] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
                      Update Status: Assistance Delivered
                    </button>
                  )}

                  {inc.status === "assistance_delivered" && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={completionNotes[inc.id] || ""}
                        onChange={(e) =>
                          setCompletionNotes((prev) => ({ ...prev, [inc.id]: e.target.value }))
                        }
                        placeholder="Record completion note (e.g. Delivered blankets & confirmed safe)..."
                        className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          completeAssignment(
                            inc.id,
                            currentVolunteer.id,
                            completionNotes[inc.id] ||
                              "Delivered winter assistance and verified resident safety."
                          );
                          notify(`Completed & resolved ${inc.id}. Command Center synced.`);
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#35C98A] hover:bg-[#49d99b] text-[#07111F] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Mark Task Complete & Resolve
                      </button>
                    </div>
                  )}

                  {inc.status === "resolved" && (
                    <div className="rounded-lg bg-[#35C98A]/15 border border-[#35C98A]/35 p-3 text-xs text-[#35C98A] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed and synced with Command Center.</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Unassigned Requests */}
      <section className="space-y-4 pt-2">
        <h2 className="text-lg font-bold text-[#F5F8FC] flex items-center gap-2">
          <Truck className="w-5 h-5 text-[#56C8F5]" />
          Available Community Requests ({availableIncidents.length})
        </h2>

        {availableIncidents.length === 0 ? (
          <div className="frost-card rounded-2xl p-6 text-center text-sm text-[#93A4B8]">
            All open winter incidents currently have an assigned volunteer.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableIncidents.map((inc) => (
              <div key={inc.id} className="frost-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#56C8F5]">{inc.id}</span>
                    <PriorityBadge level={inc.priorityLevel} compact />
                  </div>
                  <h3 className="text-sm font-bold text-[#F5F8FC]">{inc.title}</h3>
                  <p className="text-xs text-[#93A4B8] line-clamp-2">{inc.description}</p>
                  <div className="text-[11px] text-[#93A4B8] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#56C8F5]" />
                    {inc.location.neighborhood} • {inc.affectedPeople} affected
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    acceptAssignment(inc.id, currentVolunteer.id);
                    notify(`Self-accepted ${inc.id} as ${currentVolunteer.name}.`);
                  }}
                  className="w-full py-2 rounded-xl bg-[#101D30] hover:bg-[#56C8F5] text-[#56C8F5] hover:text-[#07111F] border border-[#56C8F5]/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Accept Request as {currentVolunteer.name.split(" ")[0]}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
