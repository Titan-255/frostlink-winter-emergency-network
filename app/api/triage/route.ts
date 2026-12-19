import { NextRequest, NextResponse } from "next/server";
import { evaluateDeterministicTriage, TriageInput } from "@/lib/triage";
import { EmergencyCategory, VulnerabilityIndicator } from "@/lib/types";

const VALID_CATEGORIES = new Set<EmergencyCategory>([
  "medical",
  "stranded",
  "no_heating",
  "power_failure",
  "shelter_needed",
  "supplies",
  "icy_road",
  "other",
]);

const VALID_VULNERABILITIES = new Set<VulnerabilityIndicator>([
  "elderly_alone",
  "mobility_limitation",
  "infant_household",
  "medical_dependency",
  "no_heating_extreme_cold",
  "power_outage_cold",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const category = body.category as EmergencyCategory;
    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ error: "Invalid emergency category" }, { status: 400 });
    }

    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (description.length < 10 || description.length > 2000) {
      return NextResponse.json(
        { error: "Description must be between 10 and 2000 characters" },
        { status: 400 }
      );
    }

    const affectedPeople = Number(body.affectedPeople);
    if (!Number.isFinite(affectedPeople) || affectedPeople < 1 || affectedPeople > 500) {
      return NextResponse.json(
        { error: "Affected people must be a number between 1 and 500" },
        { status: 400 }
      );
    }

    const rawFlags = Array.isArray(body.vulnerabilityFlags) ? body.vulnerabilityFlags : [];
    const vulnerabilityFlags = rawFlags.filter((f: unknown): f is VulnerabilityIndicator =>
      typeof f === "string" && VALID_VULNERABILITIES.has(f as VulnerabilityIndicator)
    );

    const triageInput: TriageInput = {
      category,
      description,
      affectedPeople: Math.floor(affectedPeople),
      heatingAvailable: Boolean(body.heatingAvailable),
      electricityAvailable: Boolean(body.electricityAvailable),
      immediateDanger: Boolean(body.immediateDanger),
      vulnerabilityFlags,
      reportedAt: typeof body.reportedAt === "string" ? body.reportedAt : new Date().toISOString(),
    };

    // Always compute deterministic rule-based triage first
    const deterministic = evaluateDeterministicTriage(triageInput);

    // Optional server-side Gemini API enhancement if configured
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(deterministic, { status: 200 });
    }

    try {
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);

      // Strip personal contact info before calling external LLM
      const prompt = `You are an assistive winter emergency triage summarizer for human coordinators.
Never dispatch services, never promise rescue, never override human authority.
Analyze this simulated winter report and return ONLY valid JSON with keys:
- "aiSummary": concise 1-2 sentence operational summary
- "missingInfo": array of up to 3 short follow-up questions for the coordinator
- "recommendedResources": array of up to 3 suggested winter resources

Report:
Category: ${triageInput.category}
Affected people: ${triageInput.affectedPeople}
Heating available: ${triageInput.heatingAvailable}
Electricity available: ${triageInput.electricityAvailable}
Immediate danger: ${triageInput.immediateDanger}
Vulnerability flags: ${triageInput.vulnerabilityFlags.join(", ") || "none"}
Description: ${triageInput.description}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string") {
          const parsed = JSON.parse(text);
          return NextResponse.json(
            {
              ...deterministic,
              triageMode: "gemini-assisted",
              aiSummary:
                typeof parsed.aiSummary === "string"
                  ? parsed.aiSummary.slice(0, 400)
                  : undefined,
              missingInfo: Array.isArray(parsed.missingInfo)
                ? parsed.missingInfo.filter((x: unknown) => typeof x === "string").slice(0, 4)
                : deterministic.missingInfo,
              recommendedResources: Array.isArray(parsed.recommendedResources)
                ? parsed.recommendedResources
                    .filter((x: unknown) => typeof x === "string")
                    .slice(0, 4)
                : deterministic.recommendedResources,
            },
            { status: 200 }
          );
        }
      }
    } catch {
      // Graceful fallback to deterministic rule-based triage
    }

    return NextResponse.json(deterministic, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to process triage request" }, { status: 500 });
  }
}
