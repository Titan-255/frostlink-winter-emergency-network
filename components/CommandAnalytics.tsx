"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_LABELS, Incident, PRIORITY_META, PriorityLevel, Shelter } from "@/lib/types";
import { BarChart3 } from "lucide-react";

interface CommandAnalyticsProps {
  incidents: Incident[];
  shelters: Shelter[];
}

export function CommandAnalytics({ incidents, shelters }: CommandAnalyticsProps) {
  const priorityLevels: PriorityLevel[] = ["P1", "P2", "P3", "P4"];
  const priorityData = priorityLevels.map((lvl) => ({
    name: lvl,
    count: incidents.filter((i) => i.priorityLevel === lvl).length,
    color: PRIORITY_META[lvl].color,
  }));

  const categoryCounts = new Map<string, number>();
  incidents.forEach((inc) => {
    const label = CATEGORY_LABELS[inc.category].split(" ")[0];
    categoryCounts.set(label, (categoryCounts.get(label) || 0) + 1);
  });
  const categoryData = Array.from(categoryCounts.entries()).map(([name, count]) => ({
    name,
    count,
  }));

  const shelterData = shelters.map((s) => ({
    name: s.name.split(" ")[0],
    available: s.availableCapacity,
    occupied: Math.max(0, s.totalCapacity - s.availableCapacity),
  }));

  return (
    <div className="grid lg:grid-cols-3 gap-5">
      {/* Incidents by Priority */}
      <div className="frost-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8] flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-[#56C8F5]" />
            Incidents by Priority
          </h3>
          <span className="text-[11px] font-mono text-[#56C8F5]">{incidents.length} total</span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(86,200,245,0.1)" />
              <XAxis dataKey="name" stroke="#93A4B8" fontSize={11} />
              <YAxis allowDecimals={false} stroke="#93A4B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#101D30",
                  border: "1px solid rgba(86,200,245,0.3)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F5F8FC",
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {priorityData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Incidents by Category */}
      <div className="frost-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Incidents by Category
          </h3>
          <span className="text-[11px] text-[#93A4B8]">Live state</span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(86,200,245,0.1)" />
              <XAxis dataKey="name" stroke="#93A4B8" fontSize={10} />
              <YAxis allowDecimals={false} stroke="#93A4B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#101D30",
                  border: "1px solid rgba(86,200,245,0.3)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F5F8FC",
                }}
              />
              <Bar dataKey="count" fill="#56C8F5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Shelter Capacity */}
      <div className="frost-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Shelter Capacity (Open vs Occupied)
          </h3>
          <span className="text-[11px] text-[#35C98A]">Simulated</span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shelterData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(86,200,245,0.1)" />
              <XAxis dataKey="name" stroke="#93A4B8" fontSize={10} />
              <YAxis allowDecimals={false} stroke="#93A4B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#101D30",
                  border: "1px solid rgba(86,200,245,0.3)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F5F8FC",
                }}
              />
              <Bar dataKey="available" name="Available Beds" stackId="a" fill="#35C98A" radius={[0, 0, 0, 0]} />
              <Bar dataKey="occupied" name="Occupied" stackId="a" fill="#2A3F5F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
