"use client";

import React, { useEffect, useRef, useState } from "react";
import type LType from "leaflet";
import { Incident, PRIORITY_META, Shelter, Volunteer } from "@/lib/types";
import { Building2, Layers, MapPin, Users } from "lucide-react";

interface EmergencyMapProps {
  incidents: Incident[];
  shelters: Shelter[];
  volunteers: Volunteer[];
  selectedIncidentId?: string | null;
  onSelectIncident?: (incidentId: string) => void;
  heightClass?: string;
}

const MINNEAPOLIS_CENTER: [number, number] = [44.972, -93.265];

export function EmergencyMap({
  incidents,
  shelters,
  volunteers,
  selectedIncidentId,
  onSelectIncident,
  heightClass = "h-[380px]",
}: EmergencyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerGroupRef = useRef<LType.LayerGroup | null>(null);
  const [tileFailed, setTileFailed] = useState(false);
  const [showShelters, setShowShelters] = useState(true);
  const [showVolunteers, setShowVolunteers] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  // Initialize Leaflet map dynamically on client
  useEffect(() => {
    let cancelled = false;
    if (!containerRef.current || mapRef.current) return;

    (async () => {
      try {
        const L = (await import("leaflet")).default;
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, {
          center: MINNEAPOLIS_CENTER,
          zoom: 12,
          zoomControl: true,
          scrollWheelZoom: false,
        });

        const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors | Simulated Demo Zone",
          maxZoom: 18,
        });

        let errorCount = 0;
        tileLayer.on("tileerror", () => {
          errorCount += 1;
          if (errorCount >= 4) {
            setTileFailed(true);
          }
        });

        tileLayer.addTo(map);
        const group = L.layerGroup().addTo(map);

        mapRef.current = map;
        layerGroupRef.current = group;
        setMapReady(true);
      } catch {
        setTileFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Render markers whenever data or selection changes
  useEffect(() => {
    if (!mapReady || !layerGroupRef.current || !mapRef.current) return;

    (async () => {
      const L = (await import("leaflet")).default;
      const group = layerGroupRef.current;
      if (!group) return;
      group.clearLayers();

      // Shelters
      if (showShelters) {
        shelters.forEach((shelter) => {
          const icon = L.divIcon({
            className: "frost-marker-shelter",
            html: `<div style="width:24px;height:24px;border-radius:6px;background:#0F2C27;border:2px solid #35C98A;display:flex;align-items:center;justify-content:center;color:#35C98A;font-weight:700;font-size:11px;box-shadow:0 2px 8px rgba(0,0,0,0.6);">S</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          L.marker([shelter.location.lat, shelter.location.lng], { icon })
            .bindPopup(
              `<div style="min-width:170px">
                <div style="font-weight:700;color:#35C98A;font-size:12px;">${shelter.name}</div>
                <div style="font-size:11px;color:#93A4B8;margin-top:2px;">${shelter.location.label}</div>
                <div style="font-size:11px;margin-top:6px;">Open Beds: <strong>${shelter.availableCapacity} / ${shelter.totalCapacity}</strong></div>
                <div style="font-size:10px;color:#93A4B8;margin-top:2px;">Simulated Shelter Record</div>
              </div>`
            )
            .addTo(group);
        });
      }

      // Volunteers
      if (showVolunteers) {
        volunteers.forEach((vol) => {
          const icon = L.divIcon({
            className: "frost-marker-vol",
            html: `<div style="width:22px;height:22px;border-radius:9999px;background:#102542;border:2px solid #56C8F5;display:flex;align-items:center;justify-content:center;color:#56C8F5;font-weight:700;font-size:10px;box-shadow:0 2px 8px rgba(0,0,0,0.6);">V</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });

          L.marker([vol.demoLocation.lat, vol.demoLocation.lng], { icon })
            .bindPopup(
              `<div style="min-width:160px">
                <div style="font-weight:700;color:#56C8F5;font-size:12px;">${vol.name}</div>
                <div style="font-size:11px;color:#93A4B8;">${vol.operatingArea}</div>
                <div style="font-size:11px;margin-top:4px;">Status: <strong>${vol.availability.replace("_", " ")}</strong></div>
              </div>`
            )
            .addTo(group);
        });
      }

      // Incidents
      incidents.forEach((inc) => {
        const color = PRIORITY_META[inc.priorityLevel].color;
        const isSelected = inc.id === selectedIncidentId;
        const isForgotten = inc.forgottenProtocol.isFlagged && inc.status !== "resolved";
        const size = isSelected ? 30 : 24;

        const icon = L.divIcon({
          className: "frost-marker-incident",
          html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:${isSelected ? "3px solid #FFFFFF" : "2px solid #07111F"};display:flex;align-items:center;justify-content:center;color:#07111F;font-weight:800;font-size:10px;box-shadow:0 0 ${isForgotten ? "16px" : "10px"} ${color};cursor:pointer;">${inc.priorityLevel}</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const marker = L.marker([inc.location.lat, inc.location.lng], { icon })
          .bindPopup(
            `<div style="min-width:190px">
              <div style="font-weight:700;color:${color};font-size:12px;">${inc.id} • ${inc.priorityLevel}</div>
              <div style="font-weight:600;font-size:12px;margin-top:2px;">${inc.title}</div>
              <div style="font-size:11px;color:#93A4B8;margin-top:2px;">${inc.location.label}</div>
              ${isForgotten ? `<div style="margin-top:4px;font-size:10px;color:#FF4D5A;font-weight:600;">⚠ Forgotten People Protocol Flagged</div>` : ""}
              <div style="font-size:10px;color:#93A4B8;margin-top:4px;">Simulated Emergency Scenario</div>
            </div>`
          )
          .addTo(group);

        marker.on("click", () => {
          onSelectIncident?.(inc.id);
        });
      });

      if (selectedIncidentId && mapRef.current) {
        const target = incidents.find((i) => i.id === selectedIncidentId);
        if (target) {
          mapRef.current.panTo([target.location.lat, target.location.lng], { animate: true });
        }
      }
    })();
  }, [incidents, shelters, volunteers, selectedIncidentId, showShelters, showVolunteers, mapReady, onSelectIncident]);

  return (
    <div className="frost-card rounded-2xl overflow-hidden flex flex-col">
      {/* Map Header Controls */}
      <div className="px-4 py-3 border-b border-[#56C8F5]/15 flex flex-wrap items-center justify-between gap-2 bg-[#0D1A2D]">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#56C8F5]" />
          <span className="text-xs font-semibold text-[#F5F8FC]">
            Simulated Winter Operations Map — Minneapolis Zone
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => setShowShelters((v) => !v)}
            className={`px-2 py-1 rounded-md border flex items-center gap-1 cursor-pointer transition-colors ${
              showShelters
                ? "bg-[#35C98A]/15 text-[#35C98A] border-[#35C98A]/35"
                : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
            }`}
          >
            <Building2 className="w-3 h-3" />
            Shelters
          </button>
          <button
            type="button"
            onClick={() => setShowVolunteers((v) => !v)}
            className={`px-2 py-1 rounded-md border flex items-center gap-1 cursor-pointer transition-colors ${
              showVolunteers
                ? "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/35"
                : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
            }`}
          >
            <Users className="w-3 h-3" />
            Volunteers
          </button>
        </div>
      </div>

      {/* Map Body */}
      <div className={`relative w-full ${heightClass}`}>
        {!tileFailed ? (
          <div ref={containerRef} className="w-full h-full z-10" />
        ) : (
          /* Tactical SVG Grid Fallback if OpenStreetMap tiles are unavailable */
          <div className="w-full h-full bg-[#091526] relative p-4 flex flex-col justify-between">
            <div className="text-xs text-[#FFB547] bg-[#FFB547]/10 border border-[#FFB547]/30 px-3 py-1.5 rounded-lg inline-flex items-center gap-2 self-start">
              <Layers className="w-3.5 h-3.5" />
              Offline Tactical Grid View (OpenStreetMap tiles unavailable)
            </div>
            <svg viewBox="0 0 600 280" className="w-full h-full max-h-[260px]">
              <defs>
                <pattern id="frost-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path
                    d="M 30 0 L 0 0 0 30"
                    fill="none"
                    stroke="rgba(86,200,245,0.12)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="600" height="280" fill="url(#frost-grid)" />
              {incidents.map((inc, idx) => {
                const x = 80 + ((inc.location.lng + 93.31) / 0.08) * 440;
                const y = 240 - ((inc.location.lat - 44.93) / 0.09) * 200;
                const cx = Math.max(40, Math.min(560, Number.isFinite(x) ? x : 100 + idx * 80));
                const cy = Math.max(30, Math.min(250, Number.isFinite(y) ? y : 120));
                const color = PRIORITY_META[inc.priorityLevel].color;
                return (
                  <g
                    key={inc.id}
                    onClick={() => onSelectIncident?.(inc.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={inc.id === selectedIncidentId ? 14 : 10}
                      fill={color}
                      stroke="#F5F8FC"
                      strokeWidth={inc.id === selectedIncidentId ? 2.5 : 1}
                    />
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="bold"
                      fill="#07111F"
                    >
                      {inc.priorityLevel}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="text-[11px] text-[#93A4B8]">
              Click any incident marker above to inspect details in the Command Center.
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-[#56C8F5]/15 bg-[#0A1627] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-[#93A4B8]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D5A]" /> P1 Critical
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB547]" /> P2 High
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#56C8F5]" /> P3 Medium
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#93A4B8]" /> P4 Low
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-[#35C98A]" /> Shelter (S)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-[#56C8F5] bg-[#102542]" /> Volunteer (V)
        </span>
      </div>
    </div>
  );
}
