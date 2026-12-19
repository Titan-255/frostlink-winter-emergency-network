import { Incident, Shelter, Volunteer } from "./types";
import { evaluateDeterministicTriage } from "./triage";

// Deterministic anchor timestamp so SSR and client hydration match cleanly
const DEMO_ANCHOR_MS = Date.parse("2026-12-19T08:45:00.000Z");

function minutesAgo(mins: number): string {
  return new Date(DEMO_ANCHOR_MS - mins * 60_000).toISOString();
}

export const DEMO_LOCATIONS = [
  {
    label: "North Loop Senior Residences, 412 N 3rd St",
    neighborhood: "North Loop (Simulated)",
    lat: 44.9854,
    lng: -93.2748,
  },
  {
    label: "Cedar-Riverside I-94 Frontage Rd",
    neighborhood: "Cedar-Riverside (Simulated)",
    lat: 44.9685,
    lng: -93.2471,
  },
  {
    label: "Powderhorn Park Apts, 3210 15th Ave S",
    neighborhood: "Powderhorn (Simulated)",
    lat: 44.9438,
    lng: -93.2535,
  },
  {
    label: "Hennepin Ave Bridge East Approach",
    neighborhood: "Downtown East (Simulated)",
    lat: 44.9879,
    lng: -93.2612,
  },
  {
    label: "Central Ave NE Community Block, 1840 Central Ave",
    neighborhood: "Northeast (Simulated)",
    lat: 45.0068,
    lng: -93.2474,
  },
  {
    label: "Uptown Transit Hub, Lagoon Ave",
    neighborhood: "Uptown (Simulated)",
    lat: 44.9491,
    lng: -93.2981,
  },
  {
    label: "Whittier Neighborhood Center, 2600 Nicollet Ave",
    neighborhood: "Whittier (Simulated)",
    lat: 44.9554,
    lng: -93.2779,
  },
];

export function createSeedIncidents(): Incident[] {
  const specs: Array<{
    id: string;
    category: Incident["category"];
    title: string;
    description: string;
    location: Incident["location"];
    affectedPeople: number;
    reportedAt: string;
    heatingAvailable: boolean;
    electricityAvailable: boolean;
    immediateDanger: boolean;
    vulnerabilityFlags: Incident["vulnerabilityFlags"];
    status: Incident["status"];
    assignedVolunteerId: string | null;
    shelterId: string | null;
    contactInfo?: string;
    updates: Incident["updates"];
  }> = [
    {
      id: "FL-2026-001",
      category: "no_heating",
      title: "Elderly Resident Without Heat in Sub-Zero Storm",
      description:
        "Simulated welfare alert: 79-year-old resident living alone reports furnace stopped working over 2 hours ago. Indoor temperature dropping rapidly during -18°C windchill. Limited mobility prevents walking to a warming shelter independently.",
      location: DEMO_LOCATIONS[0],
      affectedPeople: 1,
      reportedAt: minutesAgo(142),
      heatingAvailable: false,
      electricityAvailable: false,
      immediateDanger: true,
      vulnerabilityFlags: [
        "elderly_alone",
        "mobility_limitation",
        "no_heating_extreme_cold",
        "power_outage_cold",
      ],
      status: "reported",
      assignedVolunteerId: null,
      shelterId: null,
      contactInfo: "Demo Contact: Unit 3B Intercom (Simulated)",
      updates: [
        {
          id: "upd-001-a",
          timestamp: minutesAgo(142),
          actorRole: "citizen",
          actorName: "Neighbor Proxy (Simulated)",
          message: "Initial SOS submitted via FROSTLINK Citizen Portal.",
          statusAfter: "reported",
        },
        {
          id: "upd-001-b",
          timestamp: minutesAgo(141),
          actorRole: "system",
          actorName: "Forgotten People Protocol",
          message:
            "Flagged for immediate human review: elderly resident alone + heating/power loss + mobility limitation + extended wait.",
        },
      ],
    },
    {
      id: "FL-2026-002",
      category: "stranded",
      title: "Stranded Vehicle in Whiteout Drift",
      description:
        "Simulated report: Sedan stuck in deep snowbank along I-94 frontage road near Cedar-Riverside. Two adults inside; visibility near zero and fuel tank below one-quarter.",
      location: DEMO_LOCATIONS[1],
      affectedPeople: 2,
      reportedAt: minutesAgo(54),
      heatingAvailable: false,
      electricityAvailable: true,
      immediateDanger: false,
      vulnerabilityFlags: ["no_heating_extreme_cold"],
      status: "assigned",
      assignedVolunteerId: "VOL-102",
      shelterId: null,
      contactInfo: "Demo Radio Channel 4 (Simulated)",
      updates: [
        {
          id: "upd-002-a",
          timestamp: minutesAgo(54),
          actorRole: "citizen",
          actorName: "Demo Motorist",
          message: "Reported stranded vehicle with low fuel and poor visibility.",
          statusAfter: "reported",
        },
        {
          id: "upd-002-b",
          timestamp: minutesAgo(38),
          actorRole: "coordinator",
          actorName: "Ops Coordinator (Demo)",
          message: "Acknowledged report and assigned 4x4 winter-equipped volunteer Maya Lin.",
          statusAfter: "assigned",
        },
      ],
    },
    {
      id: "FL-2026-003",
      category: "shelter_needed",
      title: "Family of Four Seeking Emergency Warm Shelter",
      description:
        "Simulated report: Burst water pipe forced power shutoff in third-floor apartment. Family of 4 including a 9-month-old infant needs warm overnight shelter and dry blankets.",
      location: DEMO_LOCATIONS[2],
      affectedPeople: 4,
      reportedAt: minutesAgo(76),
      heatingAvailable: false,
      electricityAvailable: false,
      immediateDanger: false,
      vulnerabilityFlags: ["infant_household", "no_heating_extreme_cold"],
      status: "acknowledged",
      assignedVolunteerId: null,
      shelterId: "SHL-01",
      contactInfo: "Demo SMS Alert #409 (Simulated)",
      updates: [
        {
          id: "upd-003-a",
          timestamp: minutesAgo(76),
          actorRole: "citizen",
          actorName: "Demo Household",
          message: "Submitted emergency shelter request for 4 people including infant.",
          statusAfter: "reported",
        },
        {
          id: "upd-003-b",
          timestamp: minutesAgo(62),
          actorRole: "coordinator",
          actorName: "Ops Coordinator (Demo)",
          message: "Verified bed availability at Northstar Warming Hub; awaiting volunteer transport.",
          statusAfter: "acknowledged",
        },
      ],
    },
    {
      id: "FL-2026-004",
      category: "icy_road",
      title: "Severe Black Ice & Downed Branch on Bridge Approach",
      description:
        "Simulated report: Multiple vehicles sliding on eastbound bridge approach due to freezing rain glaze and partially fallen tree limb blocking right lane. No injuries reported.",
      location: DEMO_LOCATIONS[3],
      affectedPeople: 1,
      reportedAt: minutesAgo(28),
      heatingAvailable: true,
      electricityAvailable: true,
      immediateDanger: false,
      vulnerabilityFlags: [],
      status: "reported",
      assignedVolunteerId: null,
      shelterId: null,
      updates: [
        {
          id: "upd-004-a",
          timestamp: minutesAgo(28),
          actorRole: "citizen",
          actorName: "Demo Commuter",
          message: "Reported black ice hazard for coordinator verification.",
          statusAfter: "reported",
        },
      ],
    },
    {
      id: "FL-2026-005",
      category: "supplies",
      title: "Thermal Blankets & Essential Food Parcel Request",
      description:
        "Simulated report: Household snowed in for 36 hours. Heating and power remain operational, but requesting essential groceries, infant formula, and extra wool blankets when volunteer route passes Northeast.",
      location: DEMO_LOCATIONS[4],
      affectedPeople: 2,
      reportedAt: minutesAgo(19),
      heatingAvailable: true,
      electricityAvailable: true,
      immediateDanger: false,
      vulnerabilityFlags: [],
      status: "en_route",
      assignedVolunteerId: "VOL-103",
      shelterId: null,
      updates: [
        {
          id: "upd-005-a",
          timestamp: minutesAgo(19),
          actorRole: "citizen",
          actorName: "Demo Resident",
          message: "Requested non-urgent essential winter supply delivery.",
          statusAfter: "reported",
        },
        {
          id: "upd-005-b",
          timestamp: minutesAgo(11),
          actorRole: "volunteer",
          actorName: "David Okafor",
          message: "Accepted supply run and departed Northeast distribution point.",
          statusAfter: "en_route",
        },
      ],
    },
  ];

  return specs.map((spec) => {
    const triage = evaluateDeterministicTriage({
      category: spec.category,
      description: spec.description,
      affectedPeople: spec.affectedPeople,
      heatingAvailable: spec.heatingAvailable,
      electricityAvailable: spec.electricityAvailable,
      immediateDanger: spec.immediateDanger,
      vulnerabilityFlags: spec.vulnerabilityFlags,
      reportedAt: spec.reportedAt,
    });

    return {
      ...spec,
      priorityScore: triage.priorityScore,
      priorityLevel: triage.priorityLevel,
      triageMode: triage.triageMode,
      triageFactors: triage.triageFactors,
      explanation: triage.explanation,
      missingInfo: triage.missingInfo,
      recommendedResources: triage.recommendedResources,
      forgottenProtocol: triage.forgottenProtocol,
      isDemo: true,
    };
  });
}

export function createSeedVolunteers(): Volunteer[] {
  return [
    {
      id: "VOL-101",
      name: "Elena Rostova (Demo)",
      skills: ["Welfare Checks", "First Aid / CPR", "Senior Assistance"],
      availability: "available",
      operatingArea: "North Loop & Downtown",
      capabilities: ["AWD Vehicle", "Thermal Blankets", "Portable Battery Pack"],
      assignedIncidentIds: [],
      demoLocation: {
        label: "North Loop Staging Point",
        neighborhood: "North Loop (Simulated)",
        lat: 44.9821,
        lng: -93.2712,
      },
      isDemo: true,
    },
    {
      id: "VOL-102",
      name: "Maya Lin (Demo)",
      skills: ["Winter Recovery", "4x4 Transport", "Navigation"],
      availability: "on_assignment",
      operatingArea: "Cedar-Riverside & South",
      capabilities: ["4x4 Truck", "Tow Straps", "Emergency Flares", "Warming Kit"],
      assignedIncidentIds: ["FL-2026-002"],
      demoLocation: {
        label: "Riverside Staging Lot",
        neighborhood: "Cedar-Riverside (Simulated)",
        lat: 44.9712,
        lng: -93.2498,
      },
      isDemo: true,
    },
    {
      id: "VOL-103",
      name: "David Okafor (Demo)",
      skills: ["Supply Logistics", "Shelter Transport", "Multilingual Support"],
      availability: "on_assignment",
      operatingArea: "Northeast & Central",
      capabilities: ["Cargo Van", "Food Parcels", "Infant Supplies"],
      assignedIncidentIds: ["FL-2026-005"],
      demoLocation: {
        label: "Central Ave Depot",
        neighborhood: "Northeast (Simulated)",
        lat: 45.0021,
        lng: -93.2462,
      },
      isDemo: true,
    },
    {
      id: "VOL-104",
      name: "Samir Patel (Demo)",
      skills: ["Medical Triage Support", "Wheelchair Transport", "Backup Power"],
      availability: "available",
      operatingArea: "Powderhorn & Uptown",
      capabilities: ["Accessible Van", "First Aid Kit", "Portable Heater Check"],
      assignedIncidentIds: [],
      demoLocation: {
        label: "Whittier Community Hub",
        neighborhood: "Whittier (Simulated)",
        lat: 44.9562,
        lng: -93.2764,
      },
      isDemo: true,
    },
  ];
}

export function createSeedShelters(): Shelter[] {
  return [
    {
      id: "SHL-01",
      name: "Northstar Community Warming Hub (Simulated)",
      location: {
        label: "705 N Washington Ave",
        neighborhood: "North Loop (Simulated)",
        lat: 44.9868,
        lng: -93.2765,
      },
      totalCapacity: 80,
      availableCapacity: 34,
      heatingAvailable: true,
      foodAvailable: true,
      medicalSupport: true,
      wheelchairAccessible: true,
      resources: {
        blankets: 110,
        meals: 185,
        portableHeaters: 12,
        firstAidKits: 18,
      },
      lastUpdated: minutesAgo(12),
      isDemo: true,
    },
    {
      id: "SHL-02",
      name: "Powderhorn Winter Relief Center (Simulated)",
      location: {
        label: "3400 15th Ave S",
        neighborhood: "Powderhorn (Simulated)",
        lat: 44.9412,
        lng: -93.2528,
      },
      totalCapacity: 60,
      availableCapacity: 22,
      heatingAvailable: true,
      foodAvailable: true,
      medicalSupport: false,
      wheelchairAccessible: true,
      resources: {
        blankets: 74,
        meals: 120,
        portableHeaters: 6,
        firstAidKits: 9,
      },
      lastUpdated: minutesAgo(24),
      isDemo: true,
    },
    {
      id: "SHL-03",
      name: "Riverside Civic Gymnasium Shelter (Simulated)",
      location: {
        label: "1600 S 6th St",
        neighborhood: "Cedar-Riverside (Simulated)",
        lat: 44.9674,
        lng: -93.2491,
      },
      totalCapacity: 100,
      availableCapacity: 58,
      heatingAvailable: true,
      foodAvailable: true,
      medicalSupport: true,
      wheelchairAccessible: false,
      resources: {
        blankets: 140,
        meals: 240,
        portableHeaters: 8,
        firstAidKits: 14,
      },
      lastUpdated: minutesAgo(18),
      isDemo: true,
    },
    {
      id: "SHL-04",
      name: "Northeast Library Warming Station (Simulated)",
      location: {
        label: "2200 Central Ave NE",
        neighborhood: "Northeast (Simulated)",
        lat: 45.0102,
        lng: -93.2471,
      },
      totalCapacity: 40,
      availableCapacity: 15,
      heatingAvailable: true,
      foodAvailable: false,
      medicalSupport: false,
      wheelchairAccessible: true,
      resources: {
        blankets: 45,
        meals: 30,
        portableHeaters: 4,
        firstAidKits: 6,
      },
      lastUpdated: minutesAgo(35),
      isDemo: true,
    },
  ];
}
