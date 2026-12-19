import {
  CATEGORY_LABELS,
  EmergencyCategory,
  ForgottenPeopleFlag,
  Incident,
  PriorityLevel,
  Shelter,
  TriageFactor,
  VULNERABILITY_LABELS,
  VulnerabilityIndicator,
} from "./types";

export interface TriageInput {
  category: EmergencyCategory;
  description: string;
  affectedPeople: number;
  heatingAvailable: boolean;
  electricityAvailable: boolean;
  immediateDanger: boolean;
  vulnerabilityFlags: VulnerabilityIndicator[];
  reportedAt?: string;
}

export interface TriageResult {
  priorityScore: number;
  priorityLevel: PriorityLevel;
  triageFactors: TriageFactor[];
  explanation: string;
  missingInfo: string[];
  recommendedResources: string[];
  forgottenProtocol: ForgottenPeopleFlag;
  triageMode: "rule-based" | "gemini-assisted";
  aiSummary?: string;
}

const CATEGORY_BASE_SCORES: Record<EmergencyCategory, { points: number; reason: string }> = {
  medical: { points: 18, reason: "Medical emergency reported during severe winter conditions" },
  stranded: { points: 12, reason: "Stranded individual or vehicle exposed to winter weather" },
  no_heating: { points: 12, reason: "Active heating loss reported" },
  shelter_needed: { points: 10, reason: "Immediate warm shelter required" },
  power_failure: { points: 8, reason: "Residential power failure during freezing weather" },
  icy_road: { points: 6, reason: "Hazardous ice/road condition requiring verification" },
  supplies: { points: 4, reason: "Essential winter supplies requested" },
  other: { points: 5, reason: "General winter emergency report" },
};

export function getWaitingMinutes(reportedAt?: string): number {
  if (!reportedAt) return 0;
  const diff = Date.now() - new Date(reportedAt).getTime();
  return Math.max(0, Math.floor(diff / 60000));
}

export function evaluateDeterministicTriage(input: TriageInput): TriageResult {
  const factors: TriageFactor[] = [];

  // 1. Immediate danger
  if (input.immediateDanger) {
    factors.push({
      label: "Immediate life-threatening danger",
      points: 40,
      reason: "Reporter indicated immediate danger requiring urgent review",
    });
  }

  // 2. Category base urgency
  const catBase = CATEGORY_BASE_SCORES[input.category];
  factors.push({
    label: `Category: ${CATEGORY_LABELS[input.category]}`,
    points: catBase.points,
    reason: catBase.reason,
  });

  // 3. Severe cold exposure / heating & electricity loss
  if (!input.heatingAvailable) {
    factors.push({
      label: "No heating available",
      points: 18,
      reason: "Absence of indoor heating creates hypothermia risk in winter storms",
    });
  }
  if (!input.electricityAvailable) {
    factors.push({
      label: "Power outage reported",
      points: 10,
      reason: "Loss of electricity impairs heating controls, lighting, and communications",
    });
  }

  // 4. Voluntarily reported vulnerability indicators
  const uniqueFlags = Array.from(new Set(input.vulnerabilityFlags));
  if (uniqueFlags.length > 0) {
    factors.push({
      label: "Voluntarily reported vulnerability",
      points: 15,
      reason: `Reported indicator(s): ${uniqueFlags.map((f) => VULNERABILITY_LABELS[f]).join(", ")}`,
    });
    if (uniqueFlags.length >= 2) {
      factors.push({
        label: "Compounded vulnerability indicators",
        points: 10,
        reason: `${uniqueFlags.length} concurrent risk factors increase likelihood of being overlooked`,
      });
    }
  }

  // 5. Multiple people affected
  if (input.affectedPeople >= 4) {
    factors.push({
      label: `Household / group size (${input.affectedPeople} people)`,
      points: 10,
      reason: "Multiple individuals affected simultaneously",
    });
  } else if (input.affectedPeople >= 2) {
    factors.push({
      label: `Multiple people affected (${input.affectedPeople})`,
      points: 5,
      reason: "More than one person requires coordinated assistance",
    });
  }

  // 6. Extended waiting time
  const waitMins = getWaitingMinutes(input.reportedAt);
  if (waitMins >= 60) {
    factors.push({
      label: `Extended waiting time (${waitMins} min)`,
      points: 15,
      reason: "Request has remained unresolved for over 60 minutes",
    });
  } else if (waitMins >= 30) {
    factors.push({
      label: `Elevated waiting time (${waitMins} min)`,
      points: 8,
      reason: "Request has been waiting over 30 minutes",
    });
  }

  // Normalize score to 0 - 100
  const rawTotal = factors.reduce((sum, f) => sum + f.points, 0);
  const priorityScore = Math.min(100, Math.max(0, rawTotal));

  let priorityLevel: PriorityLevel = "P4";
  if (priorityScore >= 70) {
    priorityLevel = "P1";
  } else if (priorityScore >= 45) {
    priorityLevel = "P2";
  } else if (priorityScore >= 20) {
    priorityLevel = "P3";
  }

  // Forgotten People Protocol evaluation
  const forgottenReasons: string[] = [];
  if (uniqueFlags.includes("elderly_alone")) {
    forgottenReasons.push("Elderly resident living alone (voluntarily reported)");
  }
  if (!input.heatingAvailable) {
    forgottenReasons.push("No indoor heating during freezing winter storm");
  }
  if (!input.electricityAvailable && !input.heatingAvailable) {
    forgottenReasons.push("Simultaneous power and heating failure");
  }
  if (uniqueFlags.includes("mobility_limitation")) {
    forgottenReasons.push("Mobility limitation affecting self-evacuation");
  }
  if (uniqueFlags.includes("infant_household")) {
    forgottenReasons.push("Infant or young child in household");
  }
  if (uniqueFlags.includes("medical_dependency")) {
    forgottenReasons.push("Power-dependent medical equipment reported");
  }
  if (waitMins >= 45) {
    forgottenReasons.push(`Extended wait duration (${waitMins} minutes without resolution)`);
  }

  const isForgottenFlagged =
    uniqueFlags.includes("elderly_alone") ||
    uniqueFlags.includes("mobility_limitation") ||
    uniqueFlags.includes("infant_household") ||
    uniqueFlags.includes("medical_dependency") ||
    (!input.heatingAvailable && (!input.electricityAvailable || waitMins >= 45)) ||
    uniqueFlags.length >= 2;

  const severity: ForgottenPeopleFlag["severity"] = isForgottenFlagged
    ? forgottenReasons.length >= 2 || uniqueFlags.includes("elderly_alone") || !input.heatingAvailable
      ? "critical"
      : "elevated"
    : "none";

  const recommendedAction = isForgottenFlagged
    ? uniqueFlags.includes("elderly_alone") || uniqueFlags.includes("mobility_limitation")
      ? "Immediate coordinator welfare callback + assign wellness-check volunteer with thermal blankets and portable heat."
      : "Prioritize human coordinator review and verify warm shelter transport availability."
    : "Standard coordinator queue review.";

  // Missing info checks for coordinator follow-up
  const missingInfo: string[] = [];
  if (input.description.trim().length < 25) {
    missingInfo.push("Request more detailed situational context from reporter");
  }
  if (input.category === "medical") {
    missingInfo.push("Confirm whether local emergency medical services (911) have been contacted");
  }
  if (!input.heatingAvailable) {
    missingInfo.push("Verify current indoor temperature and backup warm clothing");
  }
  if (input.category === "stranded") {
    missingInfo.push("Confirm vehicle fuel level and exact nearest cross-street");
  }

  // Recommended resources
  const recommendedResources: string[] = [];
  if (!input.heatingAvailable || input.category === "no_heating") {
    recommendedResources.push("Thermal blankets & portable safe heater check");
    recommendedResources.push("Warming center transport option");
  }
  if (input.category === "shelter_needed" || (!input.heatingAvailable && input.affectedPeople >= 2)) {
    recommendedResources.push("Temporary warm shelter bed allocation");
  }
  if (input.category === "stranded") {
    recommendedResources.push("Winter road assistance & warm recovery kit");
  }
  if (input.category === "medical" || uniqueFlags.includes("medical_dependency")) {
    recommendedResources.push("First-aid trained volunteer & backup battery pack");
  }
  if (input.category === "supplies") {
    recommendedResources.push("Emergency food parcel, potable water & blankets");
  }
  if (input.category === "icy_road") {
    recommendedResources.push("Municipal road hazard notice & area advisory");
  }
  if (recommendedResources.length === 0) {
    recommendedResources.push("Coordinator verification & community volunteer check-in");
  }

  const topReasons = factors
    .slice(0, 3)
    .map((f) => `${f.label} (+${f.points})`)
    .join(", ");

  const explanation = `Rule-based score ${priorityScore}/100 (${priorityLevel}). Key drivers: ${topReasons}. All classifications are advisory and subject to human coordinator review.`;

  return {
    priorityScore,
    priorityLevel,
    triageFactors: factors,
    explanation,
    missingInfo,
    recommendedResources,
    triageMode: "rule-based",
    forgottenProtocol: {
      isFlagged: isForgottenFlagged,
      reasons: forgottenReasons,
      severity,
      acknowledged: false,
      recommendedAction,
      addressed: false,
    },
  };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export interface ShelterRecommendation {
  shelter: Shelter;
  distanceKm: number;
  matchScore: number;
  matchReasons: string[];
}

export function recommendSheltersForIncident(
  incident: Incident,
  shelters: Shelter[]
): ShelterRecommendation[] {
  return shelters
    .filter((s) => s.availableCapacity >= Math.max(1, incident.affectedPeople))
    .map((shelter) => {
      const distanceKm = haversineKm(
        incident.location.lat,
        incident.location.lng,
        shelter.location.lat,
        shelter.location.lng
      );
      let score = 100 - Math.min(40, distanceKm * 6);
      const reasons: string[] = [`${distanceKm} km away`, `${shelter.availableCapacity} beds open`];

      if (shelter.heatingAvailable && !incident.heatingAvailable) {
        score += 15;
        reasons.push("Heated facility");
      }
      if (
        shelter.wheelchairAccessible &&
        incident.vulnerabilityFlags.includes("mobility_limitation")
      ) {
        score += 15;
        reasons.push("Wheelchair accessible");
      }
      if (
        shelter.medicalSupport &&
        (incident.category === "medical" ||
          incident.vulnerabilityFlags.includes("medical_dependency") ||
          incident.vulnerabilityFlags.includes("elderly_alone"))
      ) {
        score += 12;
        reasons.push("On-site medical support");
      }
      if (shelter.foodAvailable) {
        score += 6;
        reasons.push("Hot meals available");
      }

      return {
        shelter,
        distanceKm,
        matchScore: Math.min(100, Math.round(score)),
        matchReasons: reasons,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
