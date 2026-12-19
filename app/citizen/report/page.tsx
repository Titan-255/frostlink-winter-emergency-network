"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { useFrostlink } from "@/lib/store";
import { DEMO_LOCATIONS } from "@/lib/seed-data";
import {
  CATEGORY_LABELS,
  EmergencyCategory,
  Incident,
  VULNERABILITY_LABELS,
  VulnerabilityIndicator,
} from "@/lib/types";
import { PriorityBadge } from "@/components/PriorityBadge";

export default function CitizenReportPage() {
  const { addIncident } = useFrostlink();

  const [category, setCategory] = useState<EmergencyCategory>("no_heating");
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [customAddress, setCustomAddress] = useState("");
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [affectedPeople, setAffectedPeople] = useState<number>(1);
  const [description, setDescription] = useState("");
  const [heatingAvailable, setHeatingAvailable] = useState(false);
  const [electricityAvailable, setElectricityAvailable] = useState(true);
  const [immediateDanger, setImmediateDanger] = useState(false);
  const [vulnerabilityFlags, setVulnerabilityFlags] = useState<VulnerabilityIndicator[]>([]);
  const [contactInfo, setContactInfo] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedIncident, setSubmittedIncident] = useState<Incident | null>(null);

  const toggleFlag = (flag: VulnerabilityIndicator) => {
    setVulnerabilityFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const handleUseGeolocation = () => {
    if (!("geolocation" in navigator)) {
      setGeoStatus("Browser geolocation is unavailable; please select or enter a location manually.");
      return;
    }
    setGeoStatus("Requesting browser location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoCoords({
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
        });
        setGeoStatus(
          `Location pinned (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}).`
        );
      },
      () => {
        setGeoStatus(
          "Location permission denied or unavailable. No problem — manual neighborhood selection is active."
        );
      },
      { timeout: 6000 }
    );
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!description.trim() || description.trim().length < 10) {
      nextErrors.description =
        "Please describe the winter emergency in at least 10 characters so coordinators can assist.";
    }
    if (!Number.isFinite(affectedPeople) || affectedPeople < 1 || affectedPeople > 500) {
      nextErrors.affectedPeople = "Enter a valid number of people affected (1 to 500).";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const preset = DEMO_LOCATIONS[selectedPresetIdx] || DEMO_LOCATIONS[0];
      const location = {
        label: customAddress.trim() || preset.label,
        neighborhood: customAddress.trim() ? "Custom Simulated Location" : preset.neighborhood,
        lat: geoCoords?.lat ?? preset.lat + (Math.random() - 0.5) * 0.008,
        lng: geoCoords?.lng ?? preset.lng + (Math.random() - 0.5) * 0.008,
      };

      const created = await addIncident({
        category,
        description,
        location,
        affectedPeople,
        heatingAvailable,
        electricityAvailable,
        immediateDanger,
        vulnerabilityFlags,
        contactInfo,
      });

      if (created && created.id) {
        setSubmittedIncident(created);
      } else {
        setErrors({ form: "Incident could not be saved. Please try again." });
      }
    } catch {
      setErrors({ form: "Failed to submit emergency report. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedIncident) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="frost-card-elevated rounded-2xl p-6 sm:p-8 space-y-5 border-[#35C98A]/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#35C98A]/15 border border-[#35C98A]/40 flex items-center justify-center text-[#35C98A]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#35C98A]">
                Simulated SOS Recorded
              </div>
              <h1 className="text-xl font-bold text-[#F5F8FC]">
                Incident ID: <span className="font-mono text-[#56C8F5]">{submittedIncident.id}</span>
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#93A4B8]">
            Your winter emergency report has been persisted to the FROSTLINK operations store,
            evaluated by the explainable triage engine, and surfaced in the Command Center.
          </p>

          <div className="rounded-xl bg-[#07111F] border border-[#56C8F5]/20 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[#93A4B8]">Assigned Priority</span>
              <PriorityBadge
                level={submittedIncident.priorityLevel}
                score={submittedIncident.priorityScore}
              />
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[#93A4B8]">Location</span>
              <span className="text-[#F5F8FC]">{submittedIncident.location.label}</span>
            </div>
            <div className="pt-2 border-t border-[#56C8F5]/15 text-[#93A4B8]">
              {submittedIncident.explanation}
            </div>
          </div>

          {submittedIncident.forgottenProtocol.isFlagged && (
            <div className="rounded-xl bg-[#FF4D5A]/15 border border-[#FF4D5A]/40 p-4 space-y-1.5">
              <div className="text-xs font-bold text-[#FF8A93] flex items-center gap-1.5">
                <AlertOctagon className="w-4 h-4 text-[#FF4D5A]" />
                Forgotten People Protocol Activated
              </div>
              <p className="text-xs text-[#F5F8FC]/90">
                This report has been elevated in the coordinator&apos;s “People Who May Be
                Overlooked” review panel so it does not wait unnoticed.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/command"
              className="px-5 py-2.5 rounded-xl bg-[#56C8F5] hover:bg-[#73d4f8] text-[#07111F] text-xs font-semibold flex items-center gap-1.5"
            >
              View in Command Center
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/citizen"
              className="px-5 py-2.5 rounded-xl bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-[#56C8F5] text-xs font-semibold"
            >
              Track Incident Status
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedIncident(null);
                setDescription("");
                setVulnerabilityFlags([]);
              }}
              className="px-4 py-2.5 rounded-xl bg-transparent text-[#93A4B8] hover:text-[#F5F8FC] text-xs cursor-pointer"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/citizen"
          className="text-xs text-[#93A4B8] hover:text-[#56C8F5] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Citizen Portal
        </Link>
        <span className="text-[11px] font-mono text-[#FFB547]">SIMULATED SOS FORM</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC] flex items-center gap-2.5">
          <ShieldAlert className="w-7 h-7 text-[#FF4D5A]" />
          Report a Winter Emergency
        </h1>
        <p className="text-sm text-[#93A4B8]">
          Complete the fields below to log a simulated winter assistance request. Every submission
          generates a real tracked incident ID.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="frost-card rounded-2xl p-6 space-y-6">
        {errors.form && (
          <div className="rounded-xl bg-[#FF4D5A]/15 border border-[#FF4D5A]/40 p-3 text-xs text-[#FF8A93]">
            {errors.form}
          </div>
        )}

        {/* Emergency Category */}
        <div className="space-y-2">
          <label htmlFor="sos-category" className="block text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Emergency Category *
          </label>
          <select
            id="sos-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EmergencyCategory)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/25 text-sm text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
          >
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Location Selection */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="sos-location-preset" className="text-xs font-semibold uppercase tracking-wider text-[#93A4B8] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#56C8F5]" />
              Location (Manual or Optional GPS) *
            </label>
            <button
              type="button"
              onClick={handleUseGeolocation}
              className="px-3 py-1 rounded-lg bg-[#101D30] hover:bg-[#15253D] border border-[#56C8F5]/30 text-[11px] font-medium text-[#56C8F5] flex items-center gap-1.5 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              Use Browser Location (Optional)
            </button>
          </div>

          <select
            id="sos-location-preset"
            value={selectedPresetIdx}
            onChange={(e) => setSelectedPresetIdx(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/25 text-sm text-[#F5F8FC]"
          >
            {DEMO_LOCATIONS.map((loc, idx) => (
              <option key={loc.label} value={idx}>
                {loc.label} — {loc.neighborhood}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={customAddress}
            onChange={(e) => setCustomAddress(e.target.value)}
            placeholder="Or enter a specific address / cross-street (optional)..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/20 text-xs text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
          />

          {geoStatus && <p className="text-xs text-[#56C8F5]">{geoStatus}</p>}
        </div>

        {/* People Affected + Environmental Conditions */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="sos-people" className="block text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
              Number of People Affected *
            </label>
            <input
              id="sos-people"
              type="number"
              min={1}
              max={500}
              value={affectedPeople}
              onChange={(e) => setAffectedPeople(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/25 text-sm text-[#F5F8FC]"
            />
            {errors.affectedPeople && (
              <p className="text-xs text-[#FF4D5A]">{errors.affectedPeople}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="sos-contact" className="block text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
              Demo Contact Note (Optional)
            </label>
            <input
              id="sos-contact"
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="e.g. Apt 4B intercom (no real personal data)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/20 text-sm text-[#F5F8FC]"
            />
          </div>
        </div>

        {/* Utility & Immediate Danger Toggles */}
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/20 cursor-pointer">
            <span className="text-xs font-medium text-[#F5F8FC]">Heating Available?</span>
            <input
              type="checkbox"
              checked={heatingAvailable}
              onChange={(e) => setHeatingAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#56C8F5]"
            />
          </label>
          <label className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/20 cursor-pointer">
            <span className="text-xs font-medium text-[#F5F8FC]">Electricity Available?</span>
            <input
              type="checkbox"
              checked={electricityAvailable}
              onChange={(e) => setElectricityAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#56C8F5]"
            />
          </label>
          <label className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#FF4D5A]/10 border border-[#FF4D5A]/35 cursor-pointer">
            <span className="text-xs font-semibold text-[#FF8A93]">Immediate Danger?</span>
            <input
              type="checkbox"
              checked={immediateDanger}
              onChange={(e) => setImmediateDanger(e.target.checked)}
              className="w-4 h-4 accent-[#FF4D5A]"
            />
          </label>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label htmlFor="sos-description" className="block text-xs font-semibold uppercase tracking-wider text-[#93A4B8]">
            Situation Description *
          </label>
          <textarea
            id="sos-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, indoor temperature/conditions, and what assistance is needed..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#07111F] border border-[#56C8F5]/25 text-sm text-[#F5F8FC] focus:outline-none focus:border-[#56C8F5]"
          />
          {errors.description && <p className="text-xs text-[#FF4D5A]">{errors.description}</p>}
        </div>

        {/* Optional Vulnerability Indicators */}
        <div className="space-y-2.5 rounded-xl bg-[#0A1627] border border-[#56C8F5]/20 p-4">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#56C8F5]">
              Optional Vulnerability Indicators (Forgotten People Protocol)
            </div>
            <p className="text-[11px] text-[#93A4B8]">
              Voluntary only. Shared strictly with coordinators to prioritize compassionate welfare
              review — never displayed publicly.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-2 pt-1">
            {(Object.entries(VULNERABILITY_LABELS) as [VulnerabilityIndicator, string][]).map(
              ([key, label]) => {
                const checked = vulnerabilityFlags.includes(key);
                return (
                  <label
                    key={key}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? "bg-[#FF4D5A]/15 border-[#FF4D5A]/40 text-[#F5F8FC]"
                        : "bg-[#07111F]/70 border-[#56C8F5]/15 text-[#93A4B8]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFlag(key)}
                      className="w-3.5 h-3.5 accent-[#FF4D5A]"
                    />
                    <span>{label}</span>
                  </label>
                );
              }
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-[11px] text-[#93A4B8]">
            <AlertTriangle className="w-4 h-4 text-[#FFB547] shrink-0" />
            <span>Demo prototype — call local emergency services for real danger.</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-[#FF4D5A] hover:bg-[#ff626d] disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Evaluating & Saving...
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                Submit Winter SOS Report
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
