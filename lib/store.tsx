"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  DemoRole,
  Incident,
  IncidentStatus,
  NewIncidentInput,
  PriorityLevel,
  Shelter,
  Volunteer,
} from "./types";
import { createSeedIncidents, createSeedShelters, createSeedVolunteers } from "./seed-data";
import { evaluateDeterministicTriage } from "./triage";

const STORAGE_KEY = "frostlink_demo_state_v1";

interface PersistedState {
  incidents: Incident[];
  volunteers: Volunteer[];
  shelters: Shelter[];
  activeRole: DemoRole;
  activeVolunteerId: string;
  lastSubmittedIncidentId: string | null;
}

interface FrostlinkContextValue extends PersistedState {
  hydrated: boolean;
  storageWarning: string | null;
  setActiveRole: (role: DemoRole) => void;
  setActiveVolunteerId: (id: string) => void;
  addIncident: (input: NewIncidentInput) => Promise<Incident>;
  updateIncidentStatus: (
    incidentId: string,
    status: IncidentStatus,
    note?: string,
    actorRole?: DemoRole,
    actorName?: string
  ) => void;
  addIncidentNote: (
    incidentId: string,
    message: string,
    actorRole?: DemoRole,
    actorName?: string
  ) => void;
  overridePriority: (
    incidentId: string,
    newLevel: PriorityLevel,
    reason: string,
    coordinatorName?: string
  ) => void;
  acknowledgeForgottenFlag: (incidentId: string, note?: string) => void;
  addressForgottenFlag: (incidentId: string, assistancePlan: string) => void;
  assignVolunteer: (incidentId: string, volunteerId: string) => void;
  acceptAssignment: (incidentId: string, volunteerId: string) => void;
  updateVolunteerProgress: (
    incidentId: string,
    volunteerId: string,
    status: "en_route" | "assistance_delivered",
    note?: string
  ) => void;
  completeAssignment: (incidentId: string, volunteerId: string, completionNote: string) => void;
  assignShelterToIncident: (incidentId: string, shelterId: string) => void;
  updateShelter: (shelterId: string, updates: Partial<Omit<Shelter, "id">>) => void;
  addShelter: (shelter: Omit<Shelter, "id" | "lastUpdated" | "isDemo">) => Shelter;
  resetDemoData: () => void;
  exportDemoData: () => string;
}

const FrostlinkContext = createContext<FrostlinkContextValue | null>(null);

function createInitialState(): PersistedState {
  return {
    incidents: createSeedIncidents(),
    volunteers: createSeedVolunteers(),
    shelters: createSeedShelters(),
    activeRole: "coordinator",
    activeVolunteerId: "VOL-101",
    lastSubmittedIncidentId: null,
  };
}

function makeUpdateId() {
  return `upd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function FrostlinkProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Hydrate from localStorage on mount with malformed-data recovery
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (
            parsed &&
            Array.isArray(parsed.incidents) &&
            Array.isArray(parsed.volunteers) &&
            Array.isArray(parsed.shelters) &&
            parsed.incidents.length > 0
          ) {
            setState({
              incidents: parsed.incidents,
              volunteers: parsed.volunteers,
              shelters: parsed.shelters,
              activeRole: parsed.activeRole || "coordinator",
              activeVolunteerId: parsed.activeVolunteerId || "VOL-101",
              lastSubmittedIncidentId: parsed.lastSubmittedIncidentId || null,
            });
          }
        }
      } catch {
        setStorageWarning("Recovered from malformed browser storage using default demo dataset.");
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage restrictions
        }
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      queueMicrotask(() => {
        setStorageWarning("Browser storage quota reached; changes kept in active session memory.");
      });
    }
  }, [state, hydrated]);

  const setActiveRole = useCallback((role: DemoRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const setActiveVolunteerId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeVolunteerId: id }));
  }, []);

  const addIncident = useCallback(async (input: NewIncidentInput): Promise<Incident> => {
    const reportedAt = new Date().toISOString();

    let triage = evaluateDeterministicTriage({
      category: input.category,
      description: input.description,
      affectedPeople: input.affectedPeople,
      heatingAvailable: input.heatingAvailable,
      electricityAvailable: input.electricityAvailable,
      immediateDanger: input.immediateDanger,
      vulnerabilityFlags: input.vulnerabilityFlags,
      reportedAt,
    });

    // Attempt server-side triage route (uses Gemini if configured, else deterministic)
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: input.category,
          description: input.description,
          affectedPeople: input.affectedPeople,
          heatingAvailable: input.heatingAvailable,
          electricityAvailable: input.electricityAvailable,
          immediateDanger: input.immediateDanger,
          vulnerabilityFlags: input.vulnerabilityFlags,
          reportedAt,
        }),
      });
      if (res.ok) {
        const remote = await res.json();
        if (remote && typeof remote.priorityScore === "number" && remote.priorityLevel) {
          triage = remote;
        }
      }
    } catch {
      // Offline / network fallback already computed deterministically
    }

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const id = `FL-2026-${randomSuffix}`;
    const title =
      input.title?.trim() ||
      `${CATEGORY_LABELS[input.category]} — ${input.location.neighborhood || input.location.label}`;

    const initialUpdates: Incident["updates"] = [
      {
        id: makeUpdateId(),
        timestamp: reportedAt,
        actorRole: "citizen",
        actorName: "Citizen Reporter (Demo)",
        message: `Emergency report submitted (${CATEGORY_LABELS[input.category]}, ${input.affectedPeople} affected).`,
        statusAfter: "reported",
      },
    ];

    if (triage.forgottenProtocol.isFlagged) {
      initialUpdates.push({
        id: makeUpdateId(),
        timestamp: reportedAt,
        actorRole: "system",
        actorName: "Forgotten People Protocol",
        message: `Automatically flagged for prioritized human review: ${triage.forgottenProtocol.reasons.join("; ")}.`,
      });
    }

    const newIncident: Incident = {
      id,
      category: input.category,
      title,
      description: input.description.trim(),
      location: input.location,
      affectedPeople: Math.max(1, Math.floor(input.affectedPeople)),
      reportedAt,
      heatingAvailable: input.heatingAvailable,
      electricityAvailable: input.electricityAvailable,
      immediateDanger: input.immediateDanger,
      contactInfo: input.contactInfo?.trim() || undefined,
      priorityScore: triage.priorityScore,
      priorityLevel: triage.priorityLevel,
      triageMode: triage.triageMode,
      triageFactors: triage.triageFactors,
      explanation: triage.explanation,
      aiSummary: triage.aiSummary,
      missingInfo: triage.missingInfo,
      recommendedResources: triage.recommendedResources,
      vulnerabilityFlags: input.vulnerabilityFlags,
      forgottenProtocol: triage.forgottenProtocol,
      status: "reported",
      assignedVolunteerId: null,
      shelterId: null,
      updates: initialUpdates,
      isDemo: true,
    };

    setState((prev) => ({
      ...prev,
      incidents: [newIncident, ...prev.incidents],
      lastSubmittedIncidentId: id,
    }));

    return newIncident;
  }, []);

  const updateIncidentStatus = useCallback(
    (
      incidentId: string,
      status: IncidentStatus,
      note?: string,
      actorRole: DemoRole = "coordinator",
      actorName = "Ops Coordinator (Demo)"
    ) => {
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          return {
            ...inc,
            status,
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: new Date().toISOString(),
                actorRole,
                actorName,
                message: note?.trim() || `Status updated to ${status.replaceAll("_", " ")}.`,
                statusAfter: status,
              },
            ],
          };
        }),
      }));
    },
    []
  );

  const addIncidentNote = useCallback(
    (
      incidentId: string,
      message: string,
      actorRole: DemoRole = "coordinator",
      actorName = "Ops Coordinator (Demo)"
    ) => {
      if (!message.trim()) return;
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          return {
            ...inc,
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: new Date().toISOString(),
                actorRole,
                actorName,
                message: message.trim(),
              },
            ],
          };
        }),
      }));
    },
    []
  );

  const overridePriority = useCallback(
    (
      incidentId: string,
      newLevel: PriorityLevel,
      reason: string,
      coordinatorName = "Ops Coordinator (Demo)"
    ) => {
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          const now = new Date().toISOString();
          return {
            ...inc,
            priorityLevel: newLevel,
            humanOverride: {
              previousLevel: inc.priorityLevel,
              newLevel,
              reason: reason.trim() || "Coordinator clinical/operational reassessment",
              overriddenBy: coordinatorName,
              overriddenAt: now,
            },
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: now,
                actorRole: "coordinator",
                actorName: coordinatorName,
                message: `Human priority override: ${inc.priorityLevel} → ${newLevel}. Reason: ${reason.trim() || "Operational reassessment"}.`,
              },
            ],
          };
        }),
      }));
    },
    []
  );

  const acknowledgeForgottenFlag = useCallback((incidentId: string, note?: string) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const now = new Date().toISOString();
        const nextStatus: IncidentStatus = inc.status === "reported" ? "acknowledged" : inc.status;
        return {
          ...inc,
          status: nextStatus,
          forgottenProtocol: {
            ...inc.forgottenProtocol,
            acknowledged: true,
            acknowledgedAt: now,
            acknowledgedBy: "Ops Coordinator (Demo)",
          },
          updates: [
            ...inc.updates,
            {
              id: makeUpdateId(),
              timestamp: now,
              actorRole: "coordinator",
              actorName: "Ops Coordinator (Demo)",
              message:
                note?.trim() ||
                "Forgotten People Protocol flag acknowledged for prioritized human welfare review.",
              statusAfter: nextStatus,
            },
          ],
        };
      }),
    }));
  }, []);

  const addressForgottenFlag = useCallback((incidentId: string, assistancePlan: string) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const now = new Date().toISOString();
        return {
          ...inc,
          forgottenProtocol: {
            ...inc.forgottenProtocol,
            acknowledged: true,
            acknowledgedAt: inc.forgottenProtocol.acknowledgedAt || now,
            acknowledgedBy: inc.forgottenProtocol.acknowledgedBy || "Ops Coordinator (Demo)",
            assistancePlan: assistancePlan.trim(),
            addressed: true,
          },
          updates: [
            ...inc.updates,
            {
              id: makeUpdateId(),
              timestamp: now,
              actorRole: "coordinator",
              actorName: "Ops Coordinator (Demo)",
              message: `Forgotten People Protocol addressed. Assistance plan: ${assistancePlan.trim()}`,
            },
          ],
        };
      }),
    }));
  }, []);

  const assignVolunteer = useCallback((incidentId: string, volunteerId: string) => {
    setState((prev) => {
      const volunteer = prev.volunteers.find((v) => v.id === volunteerId);
      if (!volunteer) return prev;
      const now = new Date().toISOString();

      return {
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          return {
            ...inc,
            assignedVolunteerId: volunteerId,
            status: "assigned",
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: now,
                actorRole: "coordinator",
                actorName: "Ops Coordinator (Demo)",
                message: `Assigned volunteer ${volunteer.name} (${volunteer.id}). Awaiting volunteer acceptance.`,
                statusAfter: "assigned",
              },
            ],
          };
        }),
        volunteers: prev.volunteers.map((v) => {
          if (v.id === volunteerId) {
            const nextIds = v.assignedIncidentIds.includes(incidentId)
              ? v.assignedIncidentIds
              : [...v.assignedIncidentIds, incidentId];
            return { ...v, assignedIncidentIds: nextIds, availability: "on_assignment" };
          }
          // Remove from previous volunteer if reassigned
          if (v.assignedIncidentIds.includes(incidentId)) {
            const filtered = v.assignedIncidentIds.filter((id) => id !== incidentId);
            return {
              ...v,
              assignedIncidentIds: filtered,
              availability: filtered.length === 0 ? "available" : v.availability,
            };
          }
          return v;
        }),
      };
    });
  }, []);

  const acceptAssignment = useCallback((incidentId: string, volunteerId: string) => {
    setState((prev) => {
      const volunteer = prev.volunteers.find((v) => v.id === volunteerId);
      const now = new Date().toISOString();
      return {
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          return {
            ...inc,
            assignedVolunteerId: volunteerId,
            status: "accepted",
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: now,
                actorRole: "volunteer",
                actorName: volunteer?.name || volunteerId,
                message: `${volunteer?.name || volunteerId} accepted the assignment and is preparing winter kit.`,
                statusAfter: "accepted",
              },
            ],
          };
        }),
        volunteers: prev.volunteers.map((v) =>
          v.id === volunteerId
            ? {
                ...v,
                availability: "on_assignment",
                assignedIncidentIds: v.assignedIncidentIds.includes(incidentId)
                  ? v.assignedIncidentIds
                  : [...v.assignedIncidentIds, incidentId],
              }
            : v
        ),
      };
    });
  }, []);

  const updateVolunteerProgress = useCallback(
    (
      incidentId: string,
      volunteerId: string,
      status: "en_route" | "assistance_delivered",
      note?: string
    ) => {
      setState((prev) => {
        const volunteer = prev.volunteers.find((v) => v.id === volunteerId);
        const now = new Date().toISOString();
        const defaultMsg =
          status === "en_route"
            ? `${volunteer?.name || volunteerId} is en route to the incident location.`
            : `${volunteer?.name || volunteerId} arrived and delivered on-site winter assistance.`;

        return {
          ...prev,
          incidents: prev.incidents.map((inc) => {
            if (inc.id !== incidentId) return inc;
            return {
              ...inc,
              status,
              updates: [
                ...inc.updates,
                {
                  id: makeUpdateId(),
                  timestamp: now,
                  actorRole: "volunteer",
                  actorName: volunteer?.name || volunteerId,
                  message: note?.trim() || defaultMsg,
                  statusAfter: status,
                },
              ],
            };
          }),
        };
      });
    },
    []
  );

  const completeAssignment = useCallback(
    (incidentId: string, volunteerId: string, completionNote: string) => {
      setState((prev) => {
        const volunteer = prev.volunteers.find((v) => v.id === volunteerId);
        const now = new Date().toISOString();

        return {
          ...prev,
          incidents: prev.incidents.map((inc) => {
            if (inc.id !== incidentId) return inc;
            return {
              ...inc,
              status: "resolved",
              forgottenProtocol: inc.forgottenProtocol.isFlagged
                ? {
                    ...inc.forgottenProtocol,
                    acknowledged: true,
                    addressed: true,
                    assistancePlan:
                      inc.forgottenProtocol.assistancePlan || completionNote.trim(),
                  }
                : inc.forgottenProtocol,
              updates: [
                ...inc.updates,
                {
                  id: makeUpdateId(),
                  timestamp: now,
                  actorRole: "volunteer",
                  actorName: volunteer?.name || volunteerId,
                  message: `Assignment completed: ${completionNote.trim() || "Resident confirmed safe and warm."}`,
                  statusAfter: "resolved",
                },
              ],
            };
          }),
          volunteers: prev.volunteers.map((v) => {
            if (v.id !== volunteerId) return v;
            const remaining = v.assignedIncidentIds.filter((id) => id !== incidentId);
            return {
              ...v,
              assignedIncidentIds: remaining,
              availability: remaining.length === 0 ? "available" : "on_assignment",
            };
          }),
        };
      });
    },
    []
  );

  const assignShelterToIncident = useCallback((incidentId: string, shelterId: string) => {
    setState((prev) => {
      const shelter = prev.shelters.find((s) => s.id === shelterId);
      if (!shelter) return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        incidents: prev.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          return {
            ...inc,
            shelterId,
            updates: [
              ...inc.updates,
              {
                id: makeUpdateId(),
                timestamp: now,
                actorRole: "coordinator",
                actorName: "Ops Coordinator (Demo)",
                message: `Matched with ${shelter.name} (${shelter.availableCapacity} beds open — requires confirmation upon arrival).`,
              },
            ],
          };
        }),
      };
    });
  }, []);

  const updateShelter = useCallback(
    (shelterId: string, updates: Partial<Omit<Shelter, "id">>) => {
      setState((prev) => ({
        ...prev,
        shelters: prev.shelters.map((s) =>
          s.id === shelterId
            ? {
                ...s,
                ...updates,
                lastUpdated: new Date().toISOString(),
              }
            : s
        ),
      }));
    },
    []
  );

  const addShelter = useCallback(
    (shelterInput: Omit<Shelter, "id" | "lastUpdated" | "isDemo">): Shelter => {
      const newShelter: Shelter = {
        ...shelterInput,
        id: `SHL-${Math.floor(10 + Math.random() * 89)}`,
        lastUpdated: new Date().toISOString(),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        shelters: [newShelter, ...prev.shelters],
      }));
      return newShelter;
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const exportDemoData = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        disclaimer: "FROSTLINK simulated demonstration dataset — not real emergency records.",
        ...state,
      },
      null,
      2
    );
  }, [state]);

  return (
    <FrostlinkContext.Provider
      value={{
        ...state,
        hydrated,
        storageWarning,
        setActiveRole,
        setActiveVolunteerId,
        addIncident,
        updateIncidentStatus,
        addIncidentNote,
        overridePriority,
        acknowledgeForgottenFlag,
        addressForgottenFlag,
        assignVolunteer,
        acceptAssignment,
        updateVolunteerProgress,
        completeAssignment,
        assignShelterToIncident,
        updateShelter,
        addShelter,
        resetDemoData,
        exportDemoData,
      }}
    >
      {children}
    </FrostlinkContext.Provider>
  );
}

export function useFrostlink() {
  const ctx = useContext(FrostlinkContext);
  if (!ctx) {
    throw new Error("useFrostlink must be used inside FrostlinkProvider");
  }
  return ctx;
}
