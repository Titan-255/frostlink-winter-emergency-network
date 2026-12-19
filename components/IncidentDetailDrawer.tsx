"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  Building2,
  CheckCircle2,
  Cpu,
  Flame,
  MapPin,
  MessageSquarePlus,
  ShieldAlert,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  Incident,
  PriorityLevel,
  VULNERABILITY_LABELS,
} from "@/lib/types";
import { useFrostlink } from "@/lib/store";
import { recommendSheltersForIncident } from "@/lib/triage";
import { PriorityBadge, StatusBadge } from "./PriorityBadge";
import { formatTimestamp, formatWaitDuration } from "@/lib/utils";

interface IncidentDetailDrawerProps {
  incident: Incident | null;
  onClose: () => void;
}

export function IncidentDetailDrawer({ incident, onClose }: IncidentDetailDrawerProps) {
  const {
    volunteers,
    shelters,
    assignVolunteer,
    updateIncidentStatus,
    addIncidentNote,
    overridePriority,
    acknowledgeForgottenFlag,
    addressForgottenFlag,
    assignShelterToIncident,
  } = useFrostlink();

  const [selectedVolunteer, setSelectedVolunteer] = useState("");
  const [noteText, setNoteText] = useState("");
  const [overrideLevel, setOverrideLevel] = useState<PriorityLevel>("P1");
  const [overrideReason, setOverrideReason] = useState("");
  const [assistancePlan, setAssistancePlan] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!incident) return null;

  const recommendedShelters = recommendSheltersForIncident(incident, shelters).slice(0, 2);
  const assignedVol = volunteers.find((v) => v.id === incident.assignedVolunteerId);
  const matchedShelter = shelters.find((s) => s.id === incident.shelterId);

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleAssignVolunteer = () => {
    if (!selectedVolunteer) return;
    assignVolunteer(incident.id, selectedVolunteer);
    flash("Volunteer assigned (awaiting volunteer acceptance).");
    setSelectedVolunteer("");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addIncidentNote(incident.id, noteText);
    setNoteText("");
    flash("Coordinator note recorded in timeline.");
  };

  const handleOverride = (e: React.FormEvent) => {
    e.preventDefault();
    overridePriority(incident.id, overrideLevel, overrideReason);
    setOverrideReason("");
    flash(`Priority overridden to ${overrideLevel} (original rule score preserved).`);
  };

  const handleAddressForgotten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistancePlan.trim()) return;
    addressForgottenFlag(incident.id, assistancePlan);
    setAssistancePlan("");
    flash("Assistance plan recorded and Forgotten People flag marked addressed.");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-incident-title"
    >
      <div className="w-full max-w-2xl bg-[#0B1729] border-l border-[#56C8F5]/25 h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#56C8F5]/15 pb-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-[#56C8F5]">{incident.id}</span>
              <PriorityBadge level={incident.priorityLevel} score={incident.priorityScore} />
              <StatusBadge status={incident.status} />
            </div>
            <h2 id="drawer-incident-title" className="text-lg font-bold text-[#F5F8FC]">
              {incident.title}
            </h2>
            <p className="text-xs text-[#93A4B8] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
              {incident.location.label} • Waiting {formatWaitDuration(incident.reportedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#101D30] text-[#93A4B8] hover:text-[#F5F8FC] border border-[#56C8F5]/20 cursor-pointer"
            aria-label="Close Incident Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {feedback && (
          <div className="rounded-xl bg-[#35C98A]/15 border border-[#35C98A]/40 px-4 py-2.5 text-xs text-[#35C98A] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Incident Summary & Conditions */}
        <div className="frost-card rounded-xl p-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Reported Details ({CATEGORY_LABELS[incident.category]})
          </div>
          <p className="text-sm text-[#F5F8FC] leading-relaxed">{incident.description}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
            <div className="rounded-lg bg-[#07111F] p-2.5 border border-[#56C8F5]/15">
              <div className="text-[#93A4B8] text-[10px]">People Affected</div>
              <div className="font-semibold text-[#F5F8FC] flex items-center gap-1 mt-0.5">
                <Users className="w-3.5 h-3.5 text-[#56C8F5]" />
                {incident.affectedPeople}
              </div>
            </div>
            <div className="rounded-lg bg-[#07111F] p-2.5 border border-[#56C8F5]/15">
              <div className="text-[#93A4B8] text-[10px]">Heating</div>
              <div
                className={`font-semibold flex items-center gap-1 mt-0.5 ${
                  incident.heatingAvailable ? "text-[#35C98A]" : "text-[#FF4D5A]"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {incident.heatingAvailable ? "Available" : "No Heating"}
              </div>
            </div>
            <div className="rounded-lg bg-[#07111F] p-2.5 border border-[#56C8F5]/15">
              <div className="text-[#93A4B8] text-[10px]">Electricity</div>
              <div
                className={`font-semibold flex items-center gap-1 mt-0.5 ${
                  incident.electricityAvailable ? "text-[#35C98A]" : "text-[#FFB547]"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {incident.electricityAvailable ? "Available" : "Outage"}
              </div>
            </div>
            <div className="rounded-lg bg-[#07111F] p-2.5 border border-[#56C8F5]/15">
              <div className="text-[#93A4B8] text-[10px]">Immediate Danger</div>
              <div
                className={`font-semibold flex items-center gap-1 mt-0.5 ${
                  incident.immediateDanger ? "text-[#FF4D5A]" : "text-[#93A4B8]"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {incident.immediateDanger ? "Yes — Urgent" : "Not Indicated"}
              </div>
            </div>
          </div>

          {incident.vulnerabilityFlags.length > 0 && (
            <div className="pt-2">
              <div className="text-[10px] uppercase tracking-wider text-[#93A4B8] mb-1.5">
                Voluntarily Reported Vulnerability Indicators (Coordinator-Only View)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {incident.vulnerabilityFlags.map((flag) => (
                  <span
                    key={flag}
                    className="px-2.5 py-1 rounded-md text-[11px] bg-[#FF4D5A]/15 text-[#FF8A93] border border-[#FF4D5A]/30"
                  >
                    {VULNERABILITY_LABELS[flag]}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Forgotten People Protocol Section */}
        {incident.forgottenProtocol.isFlagged && (
          <div className="rounded-xl border border-[#FF4D5A]/40 bg-[#FF4D5A]/10 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#FF8A93]">
                <AlertOctagon className="w-4 h-4 text-[#FF4D5A]" />
                Forgotten People Protocol Flag
              </div>
              <span className="text-xs font-semibold text-[#F5F8FC]">
                {incident.forgottenProtocol.addressed
                  ? "Addressed"
                  : incident.forgottenProtocol.acknowledged
                  ? "Acknowledged"
                  : "Needs Review"}
              </span>
            </div>
            <ul className="space-y-1 text-xs text-[#F5F8FC]/90">
              {incident.forgottenProtocol.reasons.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
            <p className="text-xs text-[#93A4B8]">
              <strong className="text-[#56C8F5]">Recommended action: </strong>
              {incident.forgottenProtocol.recommendedAction}
            </p>
            {!incident.forgottenProtocol.acknowledged && (
              <button
                type="button"
                onClick={() => {
                  acknowledgeForgottenFlag(incident.id);
                  flash("Forgotten People flag acknowledged.");
                }}
                className="px-3.5 py-2 rounded-lg bg-[#FFB547] hover:bg-[#ffc368] text-[#07111F] text-xs font-semibold cursor-pointer"
              >
                Acknowledge Flag Now
              </button>
            )}
            {!incident.forgottenProtocol.addressed && (
              <form onSubmit={handleAddressForgotten} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={assistancePlan}
                  onChange={(e) => setAssistancePlan(e.target.value)}
                  placeholder="Record compassionate assistance plan..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-[#35C98A] text-[#07111F] text-xs font-semibold cursor-pointer"
                >
                  Mark Addressed
                </button>
              </form>
            )}
          </div>
        )}

        {/* Explainable AI Triage Breakdown */}
        <div className="frost-card rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#56C8F5]">
              <Cpu className="w-4 h-4" />
              Explainable Triage Score: {incident.priorityScore}/100
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#101D30] border border-[#56C8F5]/30 text-[#93A4B8]">
              {incident.triageMode === "gemini-assisted"
                ? "Gemini-Assisted + Deterministic Rules"
                : "Rule-based demo mode"}
            </span>
          </div>

          <p className="text-xs text-[#93A4B8] leading-relaxed">{incident.explanation}</p>
          {incident.aiSummary && (
            <div className="rounded-lg bg-[#56C8F5]/10 border border-[#56C8F5]/25 p-2.5 text-xs text-[#F5F8FC]">
              <strong>AI Summary: </strong>
              {incident.aiSummary}
            </div>
          )}

          <div className="space-y-1.5">
            {incident.triageFactors.map((f) => (
              <div
                key={f.label}
                className="flex items-start justify-between gap-3 text-xs p-2 rounded-lg bg-[#07111F]/70 border border-[#56C8F5]/10"
              >
                <div>
                  <div className="font-medium text-[#F5F8FC]">{f.label}</div>
                  <div className="text-[11px] text-[#93A4B8]">{f.reason}</div>
                </div>
                <span className="font-mono font-bold text-[#56C8F5] shrink-0">+{f.points}</span>
              </div>
            ))}
          </div>

          {incident.humanOverride && (
            <div className="rounded-lg bg-[#FFB547]/15 border border-[#FFB547]/35 p-2.5 text-xs text-[#FFB547]">
              <strong>Human Override Active:</strong> {incident.humanOverride.previousLevel} →{" "}
              {incident.humanOverride.newLevel} by {incident.humanOverride.overriddenBy} (“
              {incident.humanOverride.reason}”). Original rule score ({incident.priorityScore})
              preserved.
            </div>
          )}

          {/* Human Priority Override Form */}
          <form onSubmit={handleOverride} className="pt-2 border-t border-[#56C8F5]/15 space-y-2">
            <div className="text-[11px] font-semibold text-[#93A4B8]">
              Human Coordinator Priority Override
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={overrideLevel}
                onChange={(e) => setOverrideLevel(e.target.value as PriorityLevel)}
                className="px-2.5 py-1.5 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
                aria-label="Override Priority Level"
              >
                <option value="P1">P1 — CRITICAL</option>
                <option value="P2">P2 — HIGH</option>
                <option value="P3">P3 — MEDIUM</option>
                <option value="P4">P4 — LOW</option>
              </select>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason for human override..."
                className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-xs font-semibold text-[#56C8F5] cursor-pointer"
              >
                Apply Override
              </button>
            </div>
          </form>
        </div>

        {/* Volunteer Assignment & Coordinator Status Actions */}
        <div className="frost-card rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#56C8F5]" />
              Volunteer Coordination
            </div>
            {assignedVol && (
              <span className="text-xs text-[#56C8F5] font-medium">
                Assigned: {assignedVol.name}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={selectedVolunteer}
              onChange={(e) => setSelectedVolunteer(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
              aria-label="Select Volunteer to Assign"
            >
              <option value="">Select a community volunteer...</option>
              {volunteers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.operatingArea} ({v.availability.replace("_", " ")})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAssignVolunteer}
              disabled={!selectedVolunteer}
              className="px-4 py-2 rounded-lg bg-[#56C8F5] hover:bg-[#73d4f8] disabled:opacity-40 text-[#07111F] text-xs font-semibold cursor-pointer"
            >
              Assign Volunteer
            </button>
          </div>

          {/* Quick Status Buttons */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#56C8F5]/15">
            {incident.status === "reported" && (
              <button
                type="button"
                onClick={() => {
                  updateIncidentStatus(incident.id, "acknowledged");
                  flash("Incident acknowledged.");
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FFB547]/15 border border-[#FFB547]/35 text-[#FFB547] text-xs font-semibold cursor-pointer"
              >
                Acknowledge Incident
              </button>
            )}
            {incident.status !== "resolved" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    updateIncidentStatus(
                      incident.id,
                      "assistance_delivered",
                      "Coordinator verified assistance delivered."
                    );
                    flash("Marked assistance delivered.");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-teal-500/15 border border-teal-400/35 text-teal-300 text-xs font-semibold cursor-pointer"
                >
                  Mark Assistance Delivered
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateIncidentStatus(
                      incident.id,
                      "resolved",
                      "Coordinator verified resident safe and resolved incident."
                    );
                    flash("Incident resolved.");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#35C98A] hover:bg-[#49d99b] text-[#07111F] text-xs font-semibold cursor-pointer"
                >
                  Resolve Incident
                </button>
              </>
            )}
          </div>
        </div>

        {/* Recommended Shelters */}
        <div className="frost-card rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#35C98A]" />
              Suggested Shelter Matches (Requires Confirmation)
            </div>
            {matchedShelter && (
              <span className="text-xs text-[#35C98A] font-medium">
                Matched: {matchedShelter.name.split(" (")[0]}
              </span>
            )}
          </div>
          {recommendedShelters.length === 0 ? (
            <p className="text-xs text-[#93A4B8]">
              No simulated shelters currently have enough open beds for {incident.affectedPeople}{" "}
              people.
            </p>
          ) : (
            <div className="space-y-2">
              {recommendedShelters.map((rec) => (
                <div
                  key={rec.shelter.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#07111F]/80 border border-[#56C8F5]/15"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#F5F8FC]">{rec.shelter.name}</div>
                    <div className="text-[11px] text-[#93A4B8]">
                      {rec.matchReasons.join(" • ")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      assignShelterToIncident(incident.id, rec.shelter.id);
                      flash(`Matched ${rec.shelter.name} to incident.`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#35C98A]/15 hover:bg-[#35C98A]/25 border border-[#35C98A]/35 text-[#35C98A] text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Match Shelter
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Coordinator Note */}
        <form onSubmit={handleAddNote} className="frost-card rounded-xl p-4 space-y-2">
          <label
            htmlFor="coordinator-note-input"
            className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#56C8F5]" />
            Add Coordinator Note
          </label>
          <div className="flex gap-2">
            <input
              id="coordinator-note-input"
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Log welfare callback, verification, or dispatch note..."
              className="flex-1 px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-xs font-semibold text-[#56C8F5] cursor-pointer"
            >
              Add Note
            </button>
          </div>
        </form>

        {/* Timeline */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Incident Timeline ({incident.updates.length} events)
          </div>
          <div className="space-y-2.5 border-l-2 border-[#56C8F5]/25 pl-4">
            {[...incident.updates].reverse().map((upd) => (
              <div key={upd.id} className="space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#56C8F5]">{upd.actorName}</span>
                  <span className="text-[#93A4B8] font-mono">
                    {formatTimestamp(upd.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-[#F5F8FC]/90">{upd.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
