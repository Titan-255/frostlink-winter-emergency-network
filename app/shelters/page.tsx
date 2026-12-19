"use client";

import React, { useMemo, useState } from "react";
import {
  Accessibility,
  Building2,
  Clock,
  Flame,
  HeartPulse,
  MapPin,
  Minus,
  Plus,
  Search,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import { recommendSheltersForIncident } from "@/lib/triage";
import { formatTimeAgo } from "@/lib/utils";

export default function SheltersPage() {
  const { shelters, incidents, updateShelter, addShelter, assignShelterToIncident } =
    useFrostlink();

  const [search, setSearch] = useState("");
  const [filterMedical, setFilterMedical] = useState(false);
  const [filterAccessible, setFilterAccessible] = useState(false);
  const [matchIncidentId, setMatchIncidentId] = useState(
    incidents.find((i) => i.status !== "resolved")?.id || incidents[0]?.id || ""
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newNeighborhood, setNewNeighborhood] = useState("Downtown (Simulated)");
  const [newCapacity, setNewCapacity] = useState(50);
  const [newMedical, setNewMedical] = useState(true);
  const [newAccessible, setNewAccessible] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredShelters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shelters.filter((s) => {
      if (filterMedical && !s.medicalSupport) return false;
      if (filterAccessible && !s.wheelchairAccessible) return false;
      if (q) {
        const hay = `${s.id} ${s.name} ${s.location.label} ${s.location.neighborhood}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shelters, search, filterMedical, filterAccessible]);

  const targetIncident = incidents.find((i) => i.id === matchIncidentId) || null;
  const recommendations = useMemo(
    () => (targetIncident ? recommendSheltersForIncident(targetIncident, shelters) : []),
    [targetIncident, shelters]
  );

  const handleAdjustBeds = (shelterId: string, current: number, max: number, delta: number) => {
    const next = Math.max(0, Math.min(max, current + delta));
    updateShelter(shelterId, { availableCapacity: next });
  };

  const handleAddShelter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newAddress.trim()) return;
    addShelter({
      name: `${newName.trim()} (Simulated)`,
      location: {
        label: newAddress.trim(),
        neighborhood: newNeighborhood.trim(),
        lat: 44.972 + (Math.random() - 0.5) * 0.03,
        lng: -93.265 + (Math.random() - 0.5) * 0.03,
      },
      totalCapacity: Math.max(5, newCapacity),
      availableCapacity: Math.max(5, newCapacity),
      heatingAvailable: true,
      foodAvailable: true,
      medicalSupport: newMedical,
      wheelchairAccessible: newAccessible,
      resources: {
        blankets: 60,
        meals: 100,
        portableHeaters: 5,
        firstAidKits: 8,
      },
    });
    setNewName("");
    setNewAddress("");
    setShowAddForm(false);
    setFeedback("Simulated shelter added to directory.");
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#35C98A]">
            <Building2 className="w-4 h-4" />
            Shelter & Resource Directory (Simulated)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
            Warming Centers & Winter Resources
          </h1>
          <p className="text-sm text-[#93A4B8]">
            Manage simulated shelter capacity, heating/medical capabilities, and match open beds to
            active winter emergencies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-4 py-2.5 rounded-xl bg-[#35C98A] hover:bg-[#49d99b] text-[#07111F] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Simulated Shelter
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl bg-[#35C98A]/15 border border-[#35C98A]/40 px-4 py-2.5 text-xs text-[#35C98A]">
          {feedback}
        </div>
      )}

      {/* Add Shelter Form */}
      {showAddForm && (
        <form onSubmit={handleAddShelter} className="frost-card-elevated rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#F5F8FC]">Add New Simulated Warming Shelter</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Shelter Name"
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
            />
            <input
              type="text"
              required
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Street Address"
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
            />
            <input
              type="text"
              value={newNeighborhood}
              onChange={(e) => setNewNeighborhood(e.target.value)}
              placeholder="Neighborhood"
              className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-[#93A4B8]">Total Beds:</span>
              <input
                type="number"
                min={5}
                max={500}
                value={newCapacity}
                onChange={(e) => setNewCapacity(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded bg-[#07111F] border border-[#56C8F5]/25 text-[#F5F8FC]"
              />
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={newMedical}
                onChange={(e) => setNewMedical(e.target.checked)}
              />
              <span>Medical Support</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={newAccessible}
                onChange={(e) => setNewAccessible(e.target.checked)}
              />
              <span>Wheelchair Accessible</span>
            </label>
            <button
              type="submit"
              className="ml-auto px-4 py-2 rounded-lg bg-[#56C8F5] text-[#07111F] font-semibold cursor-pointer"
            >
              Save Shelter
            </button>
          </div>
        </form>
      )}

      {/* Intelligent Incident-to-Shelter Matcher */}
      <section className="frost-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold text-[#F5F8FC] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#56C8F5]" />
              Resource Recommendation Engine (Requires Coordinator Confirmation)
            </h2>
            <p className="text-xs text-[#93A4B8]">
              Ranks simulated shelters by open capacity, distance, heating, accessibility, and
              medical support.
            </p>
          </div>
          <select
            value={matchIncidentId}
            onChange={(e) => setMatchIncidentId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#07111F] border border-[#56C8F5]/25 text-xs text-[#F5F8FC]"
            aria-label="Select Incident for Shelter Matching"
          >
            {incidents.map((inc) => (
              <option key={inc.id} value={inc.id}>
                {inc.id} — {inc.title.slice(0, 40)} ({inc.affectedPeople} people)
              </option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {recommendations.slice(0, 3).map((rec) => (
            <div
              key={rec.shelter.id}
              className="rounded-xl bg-[#07111F]/80 border border-[#56C8F5]/20 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#35C98A] font-bold">
                    Match {rec.matchScore}%
                  </span>
                  <span className="text-[11px] text-[#93A4B8]">{rec.distanceKm} km</span>
                </div>
                <div className="text-xs font-bold text-[#F5F8FC]">{rec.shelter.name}</div>
                <div className="text-[11px] text-[#93A4B8]">{rec.matchReasons.join(" • ")}</div>
              </div>
              {targetIncident && (
                <button
                  type="button"
                  onClick={() => {
                    assignShelterToIncident(targetIncident.id, rec.shelter.id);
                    setFeedback(
                      `Matched ${rec.shelter.name} to ${targetIncident.id} (requires arrival confirmation).`
                    );
                    setTimeout(() => setFeedback(null), 3500);
                  }}
                  className="w-full py-1.5 rounded-lg bg-[#35C98A]/15 hover:bg-[#35C98A]/25 border border-[#35C98A]/35 text-[#35C98A] text-xs font-semibold cursor-pointer"
                >
                  Confirm Match for {targetIncident.id}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#93A4B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shelters by name or neighborhood..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#101D30] border border-[#56C8F5]/20 text-xs text-[#F5F8FC]"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterMedical((v) => !v)}
          className={`px-3 py-2 rounded-xl text-xs border cursor-pointer ${
            filterMedical
              ? "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/40"
              : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
          }`}
        >
          Medical Support
        </button>
        <button
          type="button"
          onClick={() => setFilterAccessible((v) => !v)}
          className={`px-3 py-2 rounded-xl text-xs border cursor-pointer ${
            filterAccessible
              ? "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/40"
              : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
          }`}
        >
          Wheelchair Accessible
        </button>
      </div>

      {/* Shelter Cards Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filteredShelters.map((shelter) => {
          const pct = Math.round((shelter.availableCapacity / shelter.totalCapacity) * 100);
          return (
            <div key={shelter.id} className="frost-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono text-xs text-[#35C98A] font-bold">{shelter.id}</span>
                  <h3 className="text-base font-bold text-[#F5F8FC]">{shelter.name}</h3>
                  <p className="text-xs text-[#93A4B8] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
                    {shelter.location.label} • {shelter.location.neighborhood}
                  </p>
                </div>
                <span className="text-[11px] text-[#93A4B8] flex items-center gap-1 shrink-0" suppressHydrationWarning>
                  <Clock className="w-3 h-3" />
                  Updated {formatTimeAgo(shelter.lastUpdated)}
                </span>
              </div>

              {/* Capacity Bar & Live Coordinator Controls */}
              <div className="rounded-xl bg-[#07111F] border border-[#56C8F5]/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#93A4B8]">Available Capacity (Simulated)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAdjustBeds(
                          shelter.id,
                          shelter.availableCapacity,
                          shelter.totalCapacity,
                          -1
                        )
                      }
                      className="w-6 h-6 rounded bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/25 flex items-center justify-center text-[#F5F8FC] cursor-pointer"
                      aria-label={`Decrease available beds at ${shelter.name}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono font-bold text-[#35C98A] min-w-[68px] text-center">
                      {shelter.availableCapacity} / {shelter.totalCapacity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleAdjustBeds(
                          shelter.id,
                          shelter.availableCapacity,
                          shelter.totalCapacity,
                          1
                        )
                      }
                      className="w-6 h-6 rounded bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/25 flex items-center justify-center text-[#F5F8FC] cursor-pointer"
                      aria-label={`Increase available beds at ${shelter.name}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-[#101D30] overflow-hidden">
                  <div
                    className="h-full bg-[#35C98A] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Capabilities */}
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span
                  className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                    shelter.heatingAvailable
                      ? "bg-[#35C98A]/10 text-[#35C98A] border-[#35C98A]/30"
                      : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  {shelter.heatingAvailable ? "Heated" : "No Heat"}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                    shelter.foodAvailable
                      ? "bg-[#56C8F5]/10 text-[#56C8F5] border-[#56C8F5]/30"
                      : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
                  }`}
                >
                  <Utensils className="w-3 h-3" />
                  {shelter.foodAvailable ? "Hot Food" : "No Food"}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                    shelter.medicalSupport
                      ? "bg-[#FF4D5A]/10 text-[#FF8A93] border-[#FF4D5A]/30"
                      : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
                  }`}
                >
                  <HeartPulse className="w-3 h-3" />
                  {shelter.medicalSupport ? "Medical Support" : "Basic Care"}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                    shelter.wheelchairAccessible
                      ? "bg-[#56C8F5]/10 text-[#56C8F5] border-[#56C8F5]/30"
                      : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/15"
                  }`}
                >
                  <Accessibility className="w-3 h-3" />
                  {shelter.wheelchairAccessible ? "Accessible" : "Stairs Only"}
                </span>
              </div>

              {/* Resource Stock */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs pt-2 border-t border-[#56C8F5]/15">
                <div className="rounded-lg bg-[#07111F]/70 p-2">
                  <div className="font-mono font-bold text-[#F5F8FC]">
                    {shelter.resources.blankets}
                  </div>
                  <div className="text-[10px] text-[#93A4B8]">Blankets</div>
                </div>
                <div className="rounded-lg bg-[#07111F]/70 p-2">
                  <div className="font-mono font-bold text-[#F5F8FC]">
                    {shelter.resources.meals}
                  </div>
                  <div className="text-[10px] text-[#93A4B8]">Meals</div>
                </div>
                <div className="rounded-lg bg-[#07111F]/70 p-2">
                  <div className="font-mono font-bold text-[#F5F8FC]">
                    {shelter.resources.portableHeaters}
                  </div>
                  <div className="text-[10px] text-[#93A4B8]">Heaters</div>
                </div>
                <div className="rounded-lg bg-[#07111F]/70 p-2">
                  <div className="font-mono font-bold text-[#F5F8FC]">
                    {shelter.resources.firstAidKits}
                  </div>
                  <div className="text-[10px] text-[#93A4B8]">First Aid</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
