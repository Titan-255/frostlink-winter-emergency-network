"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  Filter,
  Plus,
  Radio,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import {
  CATEGORY_LABELS,
  EmergencyCategory,
  IncidentStatus,
  PriorityLevel,
  STATUS_LABELS,
} from "@/lib/types";
import { PriorityBadge, StatusBadge } from "@/components/PriorityBadge";
import { EmergencyMap } from "@/components/EmergencyMap";
import { ForgottenPeoplePanel } from "@/components/ForgottenPeoplePanel";
import { CommandAnalytics } from "@/components/CommandAnalytics";
import { IncidentDetailDrawer } from "@/components/IncidentDetailDrawer";
import { formatTimeAgo } from "@/lib/utils";

export default function CommandCenterPage() {
  const { incidents, volunteers, shelters, acknowledgeForgottenFlag } = useFrostlink();

  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<EmergencyCategory | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | "all">("all");
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "all">("all");
  const [sortBy, setSortBy] = useState<"priority" | "waiting">("priority");

  const stats = useMemo(() => {
    const total = incidents.length;
    const critical = incidents.filter(
      (i) => i.priorityLevel === "P1" && i.status !== "resolved"
    ).length;
    const unassigned = incidents.filter(
      (i) => !i.assignedVolunteerId && i.status !== "resolved"
    ).length;
    const activeVolunteers = volunteers.filter((v) => v.availability !== "standby").length;
    const openBeds = shelters.reduce((sum, s) => sum + s.availableCapacity, 0);
    const resolved = incidents.filter((i) => i.status === "resolved").length;
    return { total, critical, unassigned, activeVolunteers, openBeds, resolved };
  }, [incidents, volunteers, shelters]);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents
      .filter((inc) => {
        if (categoryFilter !== "all" && inc.category !== categoryFilter) return false;
        if (priorityFilter !== "all" && inc.priorityLevel !== priorityFilter) return false;
        if (statusFilter !== "all" && inc.status !== statusFilter) return false;
        if (q) {
          const hay = `${inc.id} ${inc.title} ${inc.description} ${inc.location.label} ${inc.location.neighborhood}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
          return new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
        }
        return new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
      });
  }, [incidents, searchQuery, categoryFilter, priorityFilter, statusFilter, sortBy]);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedIncidentId) || null,
    [incidents, selectedIncidentId]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#56C8F5]">
            <Radio className="w-4 h-4" />
            Emergency Operations Center (Simulated)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            FROSTLINK Command Center
          </h1>
          <p className="text-sm text-[#93A4B8]">
            Unified triage, Forgotten People Protocol monitoring, volunteer dispatch, and shelter
            coordination.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/citizen/report"
            className="px-4 py-2.5 rounded-xl bg-[#FF4D5A] hover:bg-[#ff626d] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New SOS Report
          </Link>
          <Link
            href="/shelters"
            className="px-4 py-2.5 rounded-xl bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/25 text-xs font-semibold text-[#56C8F5] flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4" />
            Manage Shelters
          </Link>
        </div>
      </div>

      {/* KPI Strip — Derived from Live State */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Incidents", value: stats.total, icon: ShieldAlert, color: "text-[#F5F8FC]" },
          { label: "Critical (P1)", value: stats.critical, icon: AlertOctagon, color: "text-[#FF4D5A]" },
          { label: "Unassigned", value: stats.unassigned, icon: Filter, color: "text-[#FFB547]" },
          { label: "Active Volunteers", value: stats.activeVolunteers, icon: Users, color: "text-[#56C8F5]" },
          { label: "Open Shelter Beds", value: stats.openBeds, icon: Building2, color: "text-[#35C98A]" },
          { label: "Resolved", value: stats.resolved, icon: CheckCircle2, color: "text-[#35C98A]" },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="frost-card rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[#93A4B8]">
                <span className="text-[11px] font-medium">{kpi.label}</span>
                <Icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div className={`text-2xl font-bold font-mono ${kpi.color}`}>{kpi.value}</div>
            </div>
          );
        })}
      </div>

      {/* SIGNATURE INNOVATION PANEL: FORGOTTEN PEOPLE PROTOCOL */}
      <ForgottenPeoplePanel
        incidents={incidents}
        onInspect={(id) => setSelectedIncidentId(id)}
        onAcknowledge={(id) => acknowledgeForgottenFlag(id)}
      />

      {/* Interactive Emergency Map */}
      <EmergencyMap
        incidents={incidents}
        shelters={shelters}
        volunteers={volunteers}
        selectedIncidentId={selectedIncidentId}
        onSelectIncident={(id) => setSelectedIncidentId(id)}
      />

      {/* Incident Management Table */}
      <section className="frost-card rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#56C8F5]/15 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#F5F8FC]">Incident Management Queue</h2>
              <p className="text-xs text-[#93A4B8]">
                Showing {filteredIncidents.length} of {incidents.length} simulated winter reports.
                Click any row to inspect scoring, assign volunteers, or override priority.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSortBy((prev) => (prev === "priority" ? "waiting" : "priority"))}
              className="px-3 py-1.5 rounded-lg bg-[#101D30] border border-[#56C8F5]/25 text-xs text-[#56C8F5] flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort: {sortBy === "priority" ? "Highest Priority" : "Longest Waiting"}
            </button>
          </div>

          {/* Filters */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#93A4B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, location, details..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/20 text-xs text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as EmergencyCategory | "all")}
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/20 text-xs text-[#F5F8FC]"
              aria-label="Filter by Category"
            >
              <option value="all">All Categories</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | "all")}
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/20 text-xs text-[#F5F8FC]"
              aria-label="Filter by Priority"
            >
              <option value="all">All Priorities</option>
              <option value="P1">P1 — CRITICAL</option>
              <option value="P2">P2 — HIGH</option>
              <option value="P3">P3 — MEDIUM</option>
              <option value="P4">P4 — LOW</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | "all")}
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/20 text-xs text-[#F5F8FC]"
              aria-label="Filter by Status"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#56C8F5]/15 bg-[#0A1627] text-[11px] uppercase tracking-wider text-[#93A4B8]">
                <th className="py-3 px-4">Incident</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Reported</th>
                <th className="py-3 px-4">Flags</th>
                <th className="py-3 px-4">Volunteer</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#56C8F5]/10 text-xs">
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#93A4B8]">
                    No incidents match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((inc) => {
                  const vol = volunteers.find((v) => v.id === inc.assignedVolunteerId);
                  return (
                    <tr
                      key={inc.id}
                      onClick={() => setSelectedIncidentId(inc.id)}
                      className="hover:bg-[#15253D]/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-[#56C8F5]">{inc.id}</div>
                        <div className="text-[#F5F8FC] font-medium max-w-[200px] truncate">
                          {inc.title}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#93A4B8] whitespace-nowrap">
                        {CATEGORY_LABELS[inc.category]}
                      </td>
                      <td className="py-3.5 px-4 text-[#93A4B8] max-w-[180px] truncate">
                        {inc.location.neighborhood}
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityBadge level={inc.priorityLevel} score={inc.priorityScore} compact />
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#93A4B8] whitespace-nowrap" suppressHydrationWarning>
                        {formatTimeAgo(inc.reportedAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        {inc.forgottenProtocol.isFlagged ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FF4D5A]/20 text-[#FF8A93] border border-[#FF4D5A]/35 whitespace-nowrap">
                            <AlertOctagon className="w-3 h-3" />
                            Forgotten Flag
                          </span>
                        ) : (
                          <span className="text-[#93A4B8]/60">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#F5F8FC] whitespace-nowrap">
                        {vol ? (
                          vol.name.replace(" (Demo)", "")
                        ) : (
                          <span className="text-[#FFB547]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIncidentId(inc.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#101D30] hover:bg-[#56C8F5] text-[#56C8F5] hover:text-[#07111F] border border-[#56C8F5]/30 font-semibold transition-colors cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Analytics Charts */}
      <CommandAnalytics incidents={incidents} shelters={shelters} />

      {/* Incident Detail Drawer */}
      <IncidentDetailDrawer
        incident={selectedIncident}
        onClose={() => setSelectedIncidentId(null)}
      />
    </div>
  );
}
