import React from "react";
import { IncidentStatus, PRIORITY_META, PriorityLevel, STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PriorityBadge({
  level,
  score,
  compact = false,
}: {
  level: PriorityLevel;
  score?: number;
  compact?: boolean;
}) {
  const meta = PRIORITY_META[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        meta.badgeClass
      )}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      <span>{compact ? level : meta.label}</span>
      {typeof score === "number" && (
        <span className="opacity-80 font-mono text-[10px]">({score})</span>
      )}
    </span>
  );
}

const STATUS_CLASSES: Record<IncidentStatus, string> = {
  reported: "bg-[#FF4D5A]/15 text-[#FF8A93] border-[#FF4D5A]/30",
  acknowledged: "bg-[#FFB547]/15 text-[#FFB547] border-[#FFB547]/30",
  assigned: "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/30",
  accepted: "bg-[#56C8F5]/25 text-[#88DBFA] border-[#56C8F5]/45",
  en_route: "bg-indigo-500/20 text-indigo-300 border-indigo-400/40",
  assistance_delivered: "bg-teal-500/20 text-teal-300 border-teal-400/40",
  resolved: "bg-[#35C98A]/15 text-[#35C98A] border-[#35C98A]/35",
};

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap",
        STATUS_CLASSES[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
