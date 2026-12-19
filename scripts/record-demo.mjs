import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.FROSTLINK_URL || "http://127.0.0.1:3000";
const DELIVERABLES_DIR = path.resolve("deliverables");
const RAW_VIDEO_DIR = path.join(DELIVERABLES_DIR, "raw-video");
fs.mkdirSync(RAW_VIDEO_DIR, { recursive: true });

// Helper to show a clean bottom-center demo caption banner inside the browser viewport
async function showCaption(page, title, subtitle) {
  await page.evaluate(
    ({ title, subtitle }) => {
      let el = document.getElementById("frostlink-demo-caption");
      if (!el) {
        el = document.createElement("div");
        el.id = "frostlink-demo-caption";
        Object.assign(el.style, {
          position: "fixed",
          bottom: "24px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: "99999",
          maxWidth: "920px",
          width: "calc(100% - 64px)",
          background: "rgba(7, 17, 31, 0.92)",
          border: "1px solid rgba(86, 200, 245, 0.55)",
          borderRadius: "14px",
          padding: "14px 22px",
          color: "#F5F8FC",
          fontFamily: "Inter, system-ui, sans-serif",
          boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
          backdropFilter: "blur(8px)",
          pointerEvents: "none",
        });
        document.body.appendChild(el);
      }
      el.innerHTML = `
        <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#56C8F5;margin-bottom:4px;">${title}</div>
        <div style="font-size:16px;font-weight:500;line-height:1.4;color:#F5F8FC;">${subtitle}</div>
      `;
    },
    { title, subtitle }
  );
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log("Starting FROSTLINK 3-5 minute demo recording...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: RAW_VIDEO_DIR,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();
  const startTime = Date.now();

  try {
    // =========================================================================
    // SCENE 1 — INTRODUCTION (0:00 – 0:28) ~28s
    // =========================================================================
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "SCENE 1 / 7 • FROSTLINK — THE WINTER EMERGENCY RESPONSE NETWORK",
      "When winter strikes, no one gets left behind. Built for Hackstead: Winterfest."
    );
    await wait(9000);

    await page.evaluate(() => window.scrollBy({ top: 520, behavior: "smooth" }));
    await showCaption(
      page,
      "THE WINTER EMERGENCY PROBLEM",
      "Weather apps warn about blizzards, but isolated residents, coordinators, volunteers, and shelters remain disconnected."
    );
    await wait(9000);

    await page.evaluate(() => window.scrollBy({ top: 820, behavior: "smooth" }));
    await showCaption(
      page,
      "END-TO-END COORDINATION + THE FORGOTTEN PEOPLE PROTOCOL",
      "FROSTLINK unifies SOS intake, explainable triage, volunteer dispatch, and shelter matching in one live network."
    );
    await wait(10000);

    // =========================================================================
    // SCENE 2 — EMERGENCY COMMAND CENTER (0:28 – 1:03) ~35s
    // =========================================================================
    await page.goto(`${BASE_URL}/command`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "SCENE 2 / 7 • EMERGENCY COMMAND CENTER",
      "Real-time operational KPIs, Forgotten People Protocol alerts, interactive map, and incident queue — all driven by live state."
    );
    await wait(11000);

    await page.evaluate(() => window.scrollBy({ top: 540, behavior: "smooth" }));
    await showCaption(
      page,
      "INTERACTIVE WINTER OPERATIONS MAP",
      "Simulated Minneapolis response zone displaying priority-coded incidents, heated shelters, and community volunteers."
    );
    await wait(12000);

    await page.evaluate(() => window.scrollBy({ top: 580, behavior: "smooth" }));
    await showCaption(
      page,
      "FILTERABLE INCIDENT QUEUE & ANALYTICS",
      "Coordinators filter by category, priority, or status and sort by highest score or longest wait time."
    );
    await wait(12000);

    // =========================================================================
    // SCENE 3 — CITIZEN SOS REPORTING (1:03 – 1:43) ~40s
    // =========================================================================
    await page.goto(`${BASE_URL}/citizen/report`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "SCENE 3 / 7 • CITIZEN SOS PORTAL",
      "A mobile-ready emergency form captures winter hazards, heating & power status, and voluntary vulnerability indicators."
    );
    await wait(7000);

    await page.locator("#sos-category").selectOption("no_heating");
    await wait(2500);
    await page.locator("#sos-location-preset").selectOption("5");
    await wait(2500);
    await page.locator("#sos-people").fill("2");
    await wait(2000);
    await page.locator("#sos-description").click();
    await page.keyboard.type(
      "Furnace shut down in Uptown apartment during sub-zero blizzard. Two residents need thermal blankets and warm shelter transport.",
      { delay: 28 }
    );
    await wait(3000);
    await page.getByText(/Mobility limitation/i).click();
    await wait(2500);
    await showCaption(
      page,
      "EXPLAINABLE TRIAGE & PERSISTENT INCIDENT ID",
      "Submitting validates every field, runs deterministic triage rules, evaluates Forgotten People Protocol, and saves to local storage."
    );
    await page.getByRole("button", { name: /Submit Winter SOS Report/i }).click();
    await page.getByText(/Simulated SOS Recorded/i).waitFor({ timeout: 10000 });
    await wait(8000);

    // Show it appearing in Command Center
    await page.goto(`${BASE_URL}/command`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "SYNCHRONIZED COMMAND DASHBOARD",
      "The newly submitted citizen SOS immediately updates KPI counters, the map, and the priority queue."
    );
    await wait(7000);

    // =========================================================================
    // SCENE 4 — THE FORGOTTEN PEOPLE PROTOCOL (1:43 – 2:20) ~37s
    // =========================================================================
    await showCaption(
      page,
      "SCENE 4 / 7 • SIGNATURE INNOVATION: THE FORGOTTEN PEOPLE PROTOCOL",
      "FL-2026-001: Elderly resident living alone without heating or electricity for over 2 hours is elevated automatically."
    );
    await wait(9000);

    await page.getByRole("button", { name: /Review & Assign/i }).first().click();
    await page.getByText(/Explainable Triage Score/i).waitFor({ timeout: 5000 });
    await showCaption(
      page,
      "TRANSPARENT EXPLAINABLE SCORING & HUMAN OVERSIGHT",
      "Coordinators see every contributing rule weight, review Forgotten People flags, and retain full override authority."
    );
    await wait(10000);

    const ackBtn = page.getByRole("button", { name: /Acknowledge Flag Now/i });
    if (await ackBtn.isVisible()) {
      await ackBtn.click();
      await wait(4000);
    }

    await page.getByPlaceholder(/Record compassionate assistance plan/i).fill(
      "Welfare check + thermal blankets + warm transport to Northstar Hub"
    );
    await page.getByRole("button", { name: /Mark Addressed/i }).click();
    await showCaption(
      page,
      "COMPASSIONATE HUMAN REVIEW RECORDED",
      "Every coordinator acknowledgement and assistance plan is permanently logged in the incident timeline."
    );
    await wait(7000);

    // =========================================================================
    // SCENE 5 — VOLUNTEER COORDINATION (2:20 – 3:00) ~40s
    // =========================================================================
    await page.getByLabel(/Select Volunteer to Assign/i).selectOption("VOL-101");
    await wait(2000);
    await page.getByRole("button", { name: /^Assign Volunteer$/i }).click();
    await showCaption(
      page,
      "SCENE 5 / 7 • VOLUNTEER ASSIGNMENT & EXPLICIT ACCEPTANCE",
      "Assigning Elena Rostova sets status to Assigned — FROSTLINK never claims dispatch until the volunteer explicitly accepts."
    );
    await wait(7000);

    await page.getByLabel(/Close Incident Drawer/i).click();
    await page.goto(`${BASE_URL}/volunteer`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "VOLUNTEER FIELD PORTAL — ACCEPT -> EN ROUTE -> DELIVERED",
      "Switching to Elena Rostova's volunteer view to accept the assignment and progress through each verified field stage."
    );
    await wait(8000);

    await page.getByRole("button", { name: /Accept Assignment/i }).first().click();
    await wait(5500);
    await page.getByRole("button", { name: /Update Status: En Route/i }).first().click();
    await wait(5500);
    await page.getByRole("button", { name: /Update Status: Assistance Delivered/i }).first().click();
    await wait(5500);

    await page
      .getByPlaceholder(/Record completion note/i)
      .first()
      .fill("Delivered thermal blankets, verified heater backup, resident confirmed warm and safe.");
    await wait(2500);
    await page.getByRole("button", { name: /Mark Task Complete & Resolve/i }).first().click();
    await showCaption(
      page,
      "ASSISTANCE COMPLETED & SYNCED",
      "Completion immediately resolves the incident and updates both the Command Center and Citizen Tracker."
    );
    await wait(6000);

    // =========================================================================
    // SCENE 6 — SHELTERS & CITIZEN TRACKING (3:00 – 3:28) ~28s
    // =========================================================================
    await page.goto(`${BASE_URL}/shelters`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "SCENE 6 / 7 • SHELTER & RESOURCE DIRECTORY",
      "Coordinators adjust live open bed counts, inspect medical/accessibility capabilities, and match shelters to incidents."
    );
    await wait(9000);

    await page.getByLabel(/Decrease available beds/i).first().click();
    await wait(2500);
    await page.getByRole("button", { name: /Confirm Match for/i }).first().click();
    await wait(5500);

    await page.goto(`${BASE_URL}/citizen`, { waitUntil: "networkidle" });
    await showCaption(
      page,
      "CITIZEN STATUS TRACKING",
      "Residents track every milestone from Reported to Resolved while private vulnerability flags stay coordinator-only."
    );
    await wait(11000);

    // =========================================================================
    // SCENE 7 — CONCLUSION (3:28 – 3:48) ~20s
    // =========================================================================
    await page.goto(`${BASE_URL}/command`, { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo({ top: 1150, behavior: "smooth" }));
    await showCaption(
      page,
      "SCENE 7 / 7 • FROSTLINK — BEYOND REPORTING EMERGENCIES. CONNECTING PEOPLE TO HELP.",
      "Updated live analytics, resolved incidents, and transparent winter emergency coordination. Thank you for watching!"
    );
    await wait(12000);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await wait(8000);
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();

    const elapsedSec = Math.round((Date.now() - startTime) / 1000);
    console.log(`Recording finished in ${elapsedSec}s.`);

    if (video) {
      const webmPath = await video.path();
      const backupWebm = path.join(DELIVERABLES_DIR, "FROSTLINK_Demo_3-5min.webm");
      const mp4Path = path.join(DELIVERABLES_DIR, "FROSTLINK_Demo_3-5min.mp4");
      fs.copyFileSync(webmPath, backupWebm);
      console.log(`Saved WebM backup: ${backupWebm}`);

      try {
        console.log("Converting WebM to H.264 MP4 via FFmpeg...");
        execFileSync(
          "ffmpeg",
          [
            "-y",
            "-i",
            backupWebm,
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "23",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            mp4Path,
          ],
          { stdio: "inherit" }
        );
        const durRaw = execFileSync(
          "ffprobe",
          [
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            mp4Path,
          ],
          { encoding: "utf8" }
        ).trim();
        console.log(`MP4 generated: ${mp4Path} (duration: ${Number(durRaw).toFixed(1)}s)`);
      } catch (err) {
        console.error("FFmpeg conversion failed; WebM backup preserved:", err.message);
      }
    }
  }
}

run().catch((err) => {
  console.error("Demo recording failed:", err);
  process.exit(1);
});
