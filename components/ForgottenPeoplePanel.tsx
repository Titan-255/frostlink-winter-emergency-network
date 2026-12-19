"use client";

import React from "react";
import { AlertOctagon, CheckCircle2, Clock, Eye, ShieldCheck } from "lucide-react";
import { Incident } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "./PriorityBadge";
import { formatWaitDuration } from "@/lib/utils";

interface ForgottenPeoplePanelProps {
  incidents: Incident[];
  onInspect: (incidentId: string) => void;
  onAcknowledge: (incidentId: string) => void;
}

export function ForgottenPeoplePanel({
  incidents,
  onInspect,
  onAcknowledge,
}: ForgottenPeoplePanelProps) {
  const flagged = incidents.filter(
    (inc) => inc.forgottenProtocol.isFlagged && inc.status !== "resolved"
  );

  return (
    <section
      aria-labelledby="forgotten-protocol-heading"
      className="rounded-2xl border border-[#FF4D5A]/35 bg-gradient-to-br from-[#1C1223]/95 via-[#101D30] to-[#0B1729] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF4D5A]/15 border border-[#FF4D5A]/40 flex items-center justify-center text-[#FF4D5A]">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="forgotten-protocol-heading" className="text-base sm:text-lg font-bold text-[#F5F8FC]">
                People Who May Be Overlooked
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#FF4D5A] text-white">
                {flagged.length} Flagged
              </span>
            </div>
            <p className="text-xs text-[#93A4B8]">
              Forgotten People Protocol — Compassionate human review for isolated, unheated, or
              long-waiting vulnerable residents.
            </p>
          </div>
        </div>
        <div className="text-[11px] text-[#93A4B8] bg-[#07111F]/70 border border-[#56C8F5]/20 rounded-lg px-3 py-1.5">
          Advisory flags only • Coordinator retains full dispatch authority
        </div>
      </div>

      {flagged.length === 0 ? (
        <div className="rounded-xl bg-[#07111F]/60 border border-[#35C98A]/30 p-5 flex items-center gap-3 text-sm text-[#35C98A]">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>
            All flagged vulnerable cases have been resolved or addressed. Continue monitoring incoming
            winter reports.
          </span>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {flagged.map((inc) => (
            <div
              key={inc.id}
              className="rounded-xl bg-[#07111F]/80 border border-[#FF4D5A]/30 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#56C8F5]">{inc.id}</span>
                    <PriorityBadge level={inc.priorityLevel} score={inc.priorityScore} compact />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#FFB547] font-mono" suppressHydrationWarning>
                    <Clock className="w-3.5 h-3.5" />
                    Waiting {formatWaitDuration(inc.reportedAt)}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-[#F5F8FC]">{inc.title}</h3>
                  <p className="text-xs text-[#93A4B8] mt-0.5">{inc.location.label}</p>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#FF8A93]">
                    Why Flagged
                  </div>
                  <ul className="space-y-1">
                    {inc.forgottenProtocol.reasons.slice(0, 3).map((reason) => (
                      <li key={reason} className="text-xs text-[#F5F8FC]/90 flex items-start gap-1.5">
                        <span className="text-[#FF4D5A] mt-0.5">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-[#101D30] border border-[#56C8F5]/20 p-2.5 text-xs text-[#93A4B8]">
                  <span className="text-[#56C8F5] font-semibold">Recommended action: </span>
                  {inc.forgottenProtocol.recommendedAction}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#56C8F5]/15 flex-wrap">
                <div className="flex items-center gap-2">
                  <StatusBadge status={inc.status} />
                  {inc.forgottenProtocol.acknowledged && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#35C98A] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Flag Acknowledged
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!inc.forgottenProtocol.acknowledged && (
                    <button
                      type="button"
                      onClick={() => onAcknowledge(inc.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#FFB547] hover:bg-[#ffc368] text-[#07111F] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Acknowledge Flag
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onInspect(inc.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#101D30] hover:bg-[#15253D] text-[#56C8F5] border border-[#56C8F5]/30 text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Review & Assign
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
