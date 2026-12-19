export type EmergencyCategory =
  | "medical"
  | "stranded"
  | "no_heating"
  | "power_failure"
  | "shelter_needed"
  | "supplies"
  | "icy_road"
  | "other";

export type PriorityLevel = "P1" | "P2" | "P3" | "P4";

export type IncidentStatus =
  | "reported"
  | "acknowledged"
  | "assigned"
  | "accepted"
  | "en_route"
  | "assistance_delivered"
  | "resolved";

export type VulnerabilityIndicator =
  | "elderly_alone"
  | "mobility_limitation"
  | "infant_household"
  | "medical_dependency"
  | "no_heating_extreme_cold"
  | "power_outage_cold";

export type DemoRole = "coordinator" | "citizen" | "volunteer";

export interface GeoLocation {
  label: string;
  neighborhood: string;
  lat: number;
  lng: number;
}

export interface TriageFactor {
  label: string;
  points: number;
  reason: string;
}

export interface ForgottenPeopleFlag {
  isFlagged: boolean;
  reasons: string[];
  severity: "critical" | "elevated" | "none";
  acknowledged: boolean;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  recommendedAction: string;
  assistancePlan?: string;
  addressed: boolean;
}

export interface IncidentUpdate {
  id: string;
  timestamp: string;
  actorRole: DemoRole | "system";
  actorName: string;
  message: string;
  statusAfter?: IncidentStatus;
}

export interface HumanOverride {
  previousLevel: PriorityLevel;
  newLevel: PriorityLevel;
  reason: string;
  overriddenBy: string;
  overriddenAt: string;
}

export interface Incident {
  id: string;
  category: EmergencyCategory;
  title: string;
  description: string;
  location: GeoLocation;
  affectedPeople: number;
  reportedAt: string;
  heatingAvailable: boolean;
  electricityAvailable: boolean;
  immediateDanger: boolean;
  contactInfo?: string;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  triageMode: "rule-based" | "gemini-assisted";
  triageFactors: TriageFactor[];
  explanation: string;
  aiSummary?: string;
  missingInfo: string[];
  recommendedResources: string[];
  vulnerabilityFlags: VulnerabilityIndicator[];
  forgottenProtocol: ForgottenPeopleFlag;
  status: IncidentStatus;
  assignedVolunteerId: string | null;
  shelterId: string | null;
  updates: IncidentUpdate[];
  isDemo: boolean;
  humanOverride?: HumanOverride;
}

export interface Volunteer {
  id: string;
  name: string;
  skills: string[];
  availability: "available" | "on_assignment" | "standby";
  operatingArea: string;
  capabilities: string[];
  assignedIncidentIds: string[];
  demoLocation: GeoLocation;
  isDemo: boolean;
}

export interface Shelter {
  id: string;
  name: string;
  location: GeoLocation;
  totalCapacity: number;
  availableCapacity: number;
  heatingAvailable: boolean;
  foodAvailable: boolean;
  medicalSupport: boolean;
  wheelchairAccessible: boolean;
  resources: {
    blankets: number;
    meals: number;
    portableHeaters: number;
    firstAidKits: number;
  };
  lastUpdated: string;
  isDemo: boolean;
}

export interface NewIncidentInput {
  category: EmergencyCategory;
  title?: string;
  description: string;
  location: GeoLocation;
  affectedPeople: number;
  heatingAvailable: boolean;
  electricityAvailable: boolean;
  immediateDanger: boolean;
  vulnerabilityFlags: VulnerabilityIndicator[];
  contactInfo?: string;
}

export const CATEGORY_LABELS: Record<EmergencyCategory, string> = {
  medical: "Medical Emergency",
  stranded: "Stranded Person / Vehicle",
  no_heating: "No Heating",
  power_failure: "Power Failure",
  shelter_needed: "Emergency Shelter Needed",
  supplies: "Food & Essential Supplies",
  icy_road: "Dangerous Road / Ice",
  other: "Other Winter Emergency",
};

export const VULNERABILITY_LABELS: Record<VulnerabilityIndicator, string> = {
  elderly_alone: "Elderly resident living alone",
  mobility_limitation: "Mobility limitation",
  infant_household: "Infant / young child in household",
  medical_dependency: "Power-dependent medical device",
  no_heating_extreme_cold: "No heating during extreme cold",
  power_outage_cold: "Power outage during severe cold",
};

export const STATUS_LABELS: Record<IncidentStatus, string> = {
  reported: "Reported",
  acknowledged: "Acknowledged",
  assigned: "Volunteer Assigned",
  accepted: "Volunteer Accepted",
  en_route: "En Route",
  assistance_delivered: "Assistance Delivered",
  resolved: "Resolved",
};

export const PRIORITY_META: Record<
  PriorityLevel,
  { label: string; badgeClass: string; color: string; description: string }
> = {
  P1: {
    label: "P1 — CRITICAL",
    badgeClass: "bg-[#FF4D5A]/20 text-[#FF4D5A] border-[#FF4D5A]/40",
    color: "#FF4D5A",
    description: "Immediate life-threatening danger or urgent vulnerable risk",
  },
  P2: {
    label: "P2 — HIGH",
    badgeClass: "bg-[#FFB547]/20 text-[#FFB547] border-[#FFB547]/40",
    color: "#FFB547",
    description: "Serious winter hazard requiring urgent human coordination",
  },
  P3: {
    label: "P3 — MEDIUM",
    badgeClass: "bg-[#56C8F5]/20 text-[#56C8F5] border-[#56C8F5]/40",
    color: "#56C8F5",
    description: "Assistance needed without immediate life-threatening danger",
  },
  P4: {
    label: "P4 — LOW",
    badgeClass: "bg-[#93A4B8]/20 text-[#93A4B8] border-[#93A4B8]/40",
    color: "#93A4B8",
    description: "Non-urgent request, supplies, or advisory verification",
  },
};
