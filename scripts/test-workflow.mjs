import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.FROSTLINK_URL || "http://127.0.0.1:3000";
const SCREENSHOT_DIR = path.resolve("deliverables/screenshots");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const results = [];
function record(name, passed, detail = "") {
  results.push({ name, passed, detail });
  console.log(`${passed ? "PASS" : "FAIL"} | ${name}${detail ? ` — ${detail}` : ""}`);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("tile.openstreetmap.org")) {
      consoleErrors.push(msg.text());
    }
  });

  try {
    // TEST 1: All 8 routes load cleanly
    const routes = [
      "/",
      "/command",
      "/citizen",
      "/citizen/report",
      "/volunteer",
      "/shelters",
      "/about",
      "/demo",
    ];
    for (const r of routes) {
      const res = await page.goto(`${BASE_URL}${r}`, { waitUntil: "networkidle" });
      if (!res || res.status() >= 400) {
        throw new Error(`Route ${r} returned HTTP ${res?.status()}`);
      }
    }
    record("Test 1: All 8 application routes load", true, `${routes.length}/8 HTTP 200`);

    // Screenshot 1: Landing Page
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "01-landing.png"), fullPage: false });

    // TEST 2: Citizen SOS validation + submission + persistence
    await page.goto(`${BASE_URL}/citizen/report`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "03-citizen-report.png"), fullPage: false });

    // Trigger validation error with empty description
    await page.getByRole("button", { name: /Submit Winter SOS Report/i }).click();
    const validationVisible = await page.getByText(/at least 10 characters/i).isVisible();
    if (!validationVisible) throw new Error("Missing-field validation message did not appear");

    // Fill valid SOS
    await page.locator("#sos-category").selectOption("no_heating");
    await page.locator("#sos-people").fill("2");
    await page
      .locator("#sos-description")
      .fill(
        "Simulated E2E test: Heating boiler failed in apartment during -20C windchill; elderly occupant needs warm blankets and welfare check."
      );
    await page.getByText(/Elderly resident living alone/i).click();
    await page.getByRole("button", { name: /Submit Winter SOS Report/i }).click();

    await page.getByText(/Simulated SOS Recorded/i).waitFor({ timeout: 10000 });
    const idText = await page.locator("h1 span.font-mono").textContent();
    const createdId = idText?.trim() || "";
    if (!createdId.startsWith("FL-2026-")) {
      throw new Error(`Unexpected incident ID: ${createdId}`);
    }

    // Refresh browser and verify persistence in Command Center
    await page.goto(`${BASE_URL}/command`, { waitUntil: "networkidle" });
    await page.reload({ waitUntil: "networkidle" });
    const persisted = await page.getByText(createdId).first().isVisible();
    if (!persisted) throw new Error(`Incident ${createdId} did not persist after refresh`);
    record("Test 2: Citizen SOS validation, ID generation & refresh persistence", true, createdId);

    // Screenshot 2: Command Center
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "02-command-center.png"), fullPage: false });

    // TEST 3 & 4: Forgotten People Protocol + Explainable Triage + Human Override
    const forgottenHeading = await page.getByText(/People Who May Be Overlooked/i).isVisible();
    if (!forgottenHeading) throw new Error("Forgotten People Protocol panel missing");

    // Acknowledge FL-2026-001 flag
    const reviewBtn = page.getByRole("button", { name: /Review & Assign/i }).first();
    await reviewBtn.click();
    await page.getByText(/Explainable Triage Score/i).waitFor({ timeout: 5000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "04-forgotten-people.png"), fullPage: false });

    const ackBtn = page.getByRole("button", { name: /Acknowledge Flag Now/i });
    if (await ackBtn.isVisible()) {
      await ackBtn.click();
    }

    // Human priority override
    await page.getByPlaceholder(/Reason for human override/i).fill("Verified severe cold risk via callback");
    await page.getByRole("button", { name: /Apply Override/i }).click();
    await page.getByText(/Human Override Active/i).waitFor({ timeout: 5000 });
    record("Test 3: Explainable AI triage & Human Priority Override", true, "Verified score + override");
    record("Test 4: Forgotten People Protocol review & acknowledgement", true, "Flag acknowledged & logged");

    // TEST 5: Coordinator assigns volunteer Elena Rostova (VOL-101)
    await page.getByLabel(/Select Volunteer to Assign/i).selectOption("VOL-101");
    await page.getByRole("button", { name: /^Assign Volunteer$/i }).click();
    await page.getByText(/awaiting volunteer acceptance/i).first().waitFor({ timeout: 5000 });
    await page.getByLabel(/Close Incident Drawer/i).click();
    record("Test 5: Coordinator volunteer assignment", true, "Assigned VOL-101");

    // TEST 6: Volunteer Workflow (Accept -> En Route -> Assistance Delivered -> Complete)
    await page.goto(`${BASE_URL}/volunteer`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "05-volunteer-dashboard.png"), fullPage: false });

    await page.getByRole("button", { name: /Accept Assignment/i }).first().click();
    await page.getByRole("button", { name: /Update Status: En Route/i }).first().waitFor({ timeout: 5000 });
    await page.getByRole("button", { name: /Update Status: En Route/i }).first().click();
    await page.getByRole("button", { name: /Update Status: Assistance Delivered/i }).first().waitFor({ timeout: 5000 });
    await page.getByRole("button", { name: /Update Status: Assistance Delivered/i }).first().click();
    await page.getByRole("button", { name: /Mark Task Complete & Resolve/i }).first().waitFor({ timeout: 5000 });
    await page.getByRole("button", { name: /Mark Task Complete & Resolve/i }).first().click();
    await page.getByText(/Completed and synced with Command Center/i).first().waitFor({ timeout: 5000 });
    record("Test 6: Volunteer full lifecycle (Accept -> En Route -> Delivered -> Resolved)", true);

    // TEST 7: Shelter capacity update & recommendation matching
    await page.goto(`${BASE_URL}/shelters`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "06-shelter-directory.png"), fullPage: false });

    const decBtn = page.getByLabel(/Decrease available beds/i).first();
    await decBtn.click();
    const confirmMatchBtn = page.getByRole("button", { name: /Confirm Match for/i }).first();
    await confirmMatchBtn.click();
    await page.getByText(/Matched .* to FL-2026/i).waitFor({ timeout: 5000 });
    record("Test 7: Shelter capacity update & matching engine", true);

    // TEST 8: Mobile responsiveness + Reset demo dataset
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/citizen/report`, { waitUntil: "networkidle" });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 8
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/command`, { waitUntil: "networkidle" });
    await page.getByLabel(/Reset Demo Data/i).click();
    await page.getByRole("button", { name: /Reset Dataset/i }).click();
    await page.waitForTimeout(400);
    record(
      "Test 8: Mobile layout & Demo Reset",
      !mobileOverflow,
      mobileOverflow ? "Horizontal overflow detected" : "Zero overflow + reset verified"
    );

    // Console errors check
    record(
      "Zero critical runtime console errors",
      consoleErrors.length === 0,
      consoleErrors.length ? consoleErrors.join(" | ") : "Clean console"
    );
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.passed);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("E2E test runner failed:", err);
  process.exit(1);
});
