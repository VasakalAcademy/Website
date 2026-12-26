import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isNewYearSeason,
  getNewYearNumber,
  getMsUntilNextNewYearMidnight,
  MAX_NEWYEAR_ROCKETS,
  MAX_NEWYEAR_PARTICLES
} from "../src/data/newYearSchedule.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentPath = path.resolve(__dirname, "../src/components/NewYearCelebration.jsx");
const source = fs.readFileSync(componentPath, "utf8");

const originalWindow = globalThis.window;
const originalLocalStorage = globalThis.localStorage;

const mockBrowser = (search = "", storage = {}) => {
  globalThis.window = { location: { search } };
  globalThis.localStorage = {
    getItem: (key) => (key in storage ? storage[key] : null)
  };
};

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;

  if (originalLocalStorage === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = originalLocalStorage;
});

describe("New Year 12:00 AM schedule", () => {
  it("activates strictly on January 1st starting at 12:00 AM IST", () => {
    assert.equal(isNewYearSeason(new Date("2026-12-31T23:59:59+05:30")), false);
    assert.equal(isNewYearSeason(new Date("2027-01-01T00:00:00+05:30")), true);
    assert.equal(isNewYearSeason(new Date("2027-01-01T12:30:00+05:30")), true);
    assert.equal(isNewYearSeason(new Date("2027-01-01T23:59:59+05:30")), true);
    assert.equal(isNewYearSeason(new Date("2027-01-02T00:00:00+05:30")), false);
  });

  it("computes the display year dynamically without hardcoding", () => {
    assert.equal(getNewYearNumber(new Date("2026-12-26T12:00:00+05:30")), 2027);
    assert.equal(getNewYearNumber(new Date("2027-01-01T00:00:00+05:30")), 2027);
    assert.equal(getNewYearNumber(new Date("2027-12-31T23:59:00+05:30")), 2028);
    assert.equal(getNewYearNumber(new Date("2028-01-01T00:00:00+05:30")), 2028);
  });

  it("calculates exact milliseconds remaining until next New Year 12:00 AM IST", () => {
    const oneMinuteBefore = new Date("2026-12-31T23:59:00+05:30");
    assert.equal(getMsUntilNextNewYearMidnight(oneMinuteBefore), 60_000);

    const oneSecondBefore = new Date("2027-12-31T23:59:59+05:30");
    assert.equal(getMsUntilNextNewYearMidnight(oneSecondBefore), 1_000);
  });

  it("supports ?newyear=true preview and ?newyear=false disable overrides safely", () => {
    mockBrowser("?newyear=true");
    assert.equal(isNewYearSeason(new Date("2026-06-15T12:00:00+05:30")), true);

    mockBrowser("?newyear=false");
    assert.equal(isNewYearSeason(new Date("2027-01-01T00:00:00+05:30")), false);

    // Blocked localStorage and invalid Date should never crash
    globalThis.window = { location: { search: "" } };
    globalThis.localStorage = {
      getItem: () => {
        throw new Error("SecurityError");
      }
    };
    assert.equal(isNewYearSeason(new Date("2027-01-01T00:00:00+05:30")), true);
    assert.equal(typeof isNewYearSeason(new Date("invalid")), "boolean");
  });
});

describe("NewYearCelebration design, rockets & safety", () => {
  it("defines distinct midnight-champagne art-deco gala styling and rocket cracker bursts", () => {
    assert.match(source, /#170d2e/);
    assert.match(source, /#2a1d06/);
    assert.match(source, /doubleRing/);
    assert.match(source, /willow/);
    assert.match(source, /chrysanthemum/);
    assert.ok(MAX_NEWYEAR_ROCKETS >= 6);
    assert.ok(MAX_NEWYEAR_PARTICLES >= 200);
  });

  it("schedules live midnight activation, uses deltaFactor, caps rockets/particles, and cleans up", () => {
    assert.match(source, /getMsUntilNextNewYearMidnight/);
    assert.match(source, /MAX_NEWYEAR_ROCKETS/);
    assert.match(source, /MAX_NEWYEAR_PARTICLES/);
    assert.match(source, /if\s*\(!ctx\)\s*return;/);
    assert.match(source, /document\.hidden/);
    assert.match(source, /audioRef\.current\?\.dispose\(\)/);
    assert.match(source, /confetti\.reset\(\)/);
    assert.match(source, /<MotionConfig\s+reducedMotion="user">/);
    assert.match(source, /role="dialog"/);
    assert.match(source, /aria-modal="true"/);
  });

  it("prevents overlap on mobile & desktop and clips ambient glows cleanly", () => {
    assert.match(source, /aria-hidden="true"\s+className="absolute inset-0 overflow-hidden rounded-\[inherit\] pointer-events-none"/);
    assert.match(source, /bottom-20\s+md:bottom-7/);
    assert.match(source, /md:left-auto\s+md:right-28/);
    assert.match(source, /env\(safe-area-inset-top\)/);
    assert.match(source, /max-h-\[calc\(100dvh-1\.5rem\)\]/);
  });

  it("renders rocket canvas above the modal backdrop and launches rockets immediately via imperative ref", () => {
    assert.match(source, /className="fixed inset-0 z-\[60\] pointer-events-none w-full h-full"/);
    assert.match(source, /useImperativeHandle\(ref/);
    assert.match(source, /rocketCanvasRef\.current\?\.launchSalvo\(true\)/);
    assert.match(source, /!audioRef\.current\.isMuted/);
  });

  it("synthesizes rocket launch whoosh/whistle and blast boom/crackle sounds and unlocks on click", () => {
    assert.match(source, /getNoiseBuffer\(\)/);
    assert.match(source, /async playLaunch\(\)/);
    assert.match(source, /async playBurst\(\)/);
    assert.match(source, /userMutedRef/);
    assert.match(source, /boom\.frequency\.exponentialRampToValueAtTime\(36/);
  });
});
