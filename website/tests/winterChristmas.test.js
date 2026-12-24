import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getSnowflakeCount,
  getFlakeBurstCount,
  MAX_BURST_FLAKES
} from "../src/data/christmasSchedule.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentPath = path.resolve(__dirname, "../src/components/WinterChristmas.jsx");
const source = fs.readFileSync(componentPath, "utf8");

describe("WinterChristmas responsive snowfall scaling", () => {
  it("scales snowflake count cleanly across all screen sizes from 320px phones to 4K monitors", () => {
    assert.equal(getSnowflakeCount(320), 28);   // compact phone
    assert.equal(getSnowflakeCount(375), 28);   // small phone
    assert.equal(getSnowflakeCount(430), 42);   // large phone
    assert.equal(getSnowflakeCount(768), 64);   // portrait tablet
    assert.equal(getSnowflakeCount(1024), 84);  // landscape tablet / small laptop
    assert.equal(getSnowflakeCount(1440), 84);  // desktop
    assert.equal(getSnowflakeCount(1920), 110); // full HD / wide
    assert.equal(getSnowflakeCount(2560), 136); // ultrawide / 4K
  });

  it("handles invalid/zero widths safely without NaN or zero flakes", () => {
    assert.equal(getSnowflakeCount(0), 84);
    assert.equal(getSnowflakeCount(NaN), 84);
    assert.equal(getFlakeBurstCount(-100), 34);
    assert.equal(getFlakeBurstCount(undefined), 34);
  });

  it("caps snowflake count when prefers-reduced-motion is enabled", () => {
    assert.equal(getSnowflakeCount(360, true), 12);
    assert.equal(getSnowflakeCount(1440, true), 18);
  });

  it("scales flurry burst count proportionally and defines a hard burst cap", () => {
    assert.equal(getFlakeBurstCount(360), 18);
    assert.equal(getFlakeBurstCount(768), 26);
    assert.equal(getFlakeBurstCount(1440), 34);
    assert.ok(MAX_BURST_FLAKES >= getFlakeBurstCount(1440));
    assert.match(source, /MAX_BURST_FLAKES/, "SnowfallCanvas should enforce MAX_BURST_FLAKES cap");
  });
});

describe("WinterChristmas bug & runtime-safety regressions", () => {
  it("guards canvas 2D context against null and uses frame-rate independent deltaFactor", () => {
    assert.match(source, /if\s*\(!ctx\)\s*return;/);
    assert.match(source, /deltaFactor/);
    assert.match(source, /visibilitychange/);
    assert.match(source, /document\.hidden/);
  });

  it("awaits AudioContext resume before playing chime and disposes AudioContext on unmount", () => {
    assert.match(source, /async\s+init\(\)/);
    assert.match(source, /await\s+this\.ctx\.resume\(\)/);
    assert.match(source, /async\s+playChime\(\)/);
    assert.match(source, /dispose\(\)/);
    assert.match(source, /chimeRef\.current\?\.dispose\(\)/);
    assert.match(source, /confetti\.reset\(\)/);
  });

  it("keeps toggleSound side-effect free inside React state updater (StrictMode safe)", () => {
    const updaterBlock = source.match(/const toggleSound = \(\) => \{[\s\S]*?\n  \};/);
    assert.ok(updaterBlock, "toggleSound handler should exist");
    assert.doesNotMatch(
      updaterBlock[0],
      /setSoundEnabled\s*\(\s*\(prev\)/,
      "toggleSound must not run audio side effects inside a functional state updater"
    );
  });

  it("respects prefers-reduced-motion for Framer Motion, CSS spin/ping, and confetti", () => {
    assert.match(source, /<MotionConfig\s+reducedMotion="user">/);
    assert.match(source, /motion-reduce:animate-none/);
    assert.match(source, /if\s*\(prefersReducedMotionNow\(\)\)\s*return;\s*confetti/);
  });
});

describe("WinterChristmas responsive layout & design integrity", () => {
  it("clips ambient glow blobs in an outer overflow-hidden shell with inner scrollable content", () => {
    assert.match(source, /aria-hidden="true"\s+className="absolute inset-0 overflow-hidden rounded-\[inherit\] pointer-events-none"/);
    assert.match(source, /max-h-\[calc\(100dvh-1\.5rem\)\]/);
    assert.match(source, /overflow-y-auto\s+overscroll-contain/);
    assert.match(source, /\[@media\(max-height:540px\)\]/);
  });

  it("supports notched device safe-area insets and gives the logo star vertical clearance", () => {
    assert.match(source, /env\(safe-area-inset-top\)/);
    assert.match(source, /env\(safe-area-inset-bottom\)/);
    assert.match(source, /env\(safe-area-inset-left\)/);
    assert.match(source, /env\(safe-area-inset-right\)/);
    assert.match(source, /pt-2\.5\s+sm:pt-3/, "Icon trio needs top clearance for the floating Star icon");
  });

  it("prevents overlap with MobileBottomCTA, AIBot, PopupNotifications, and Navbar", () => {
    assert.match(source, /className="fixed inset-0 z-20 pointer-events-none w-full h-full"/, "Snow canvas should sit at z-20 below all UI controls");
    assert.match(source, /pt-12\s+sm:p-7\s+sm:pt-8/);
    assert.match(source, /bottom-20\s+md:bottom-7/, "Floating pill clears MobileBottomCTA up to md breakpoint");
    assert.match(source, /md:left-auto\s+md:right-28/, "Desktop floating pill clears PopupNotifications toast on bottom-left and AIBot on right-7");
    assert.match(source, /max-w-\[calc\(100vw-6\.25rem\)\]/, "Mobile floating pill clears AIBot on narrow screens");
    assert.match(source, /hidden\s+min-\[380px\]:block/, "Pill subtitle collapses cleanly on ultra-narrow phones");
  });

  it("handles orientation change, visualViewport resize, Escape key, and body scroll lock with cleanup", () => {
    assert.match(source, /addEventListener\("orientationchange",\s*resize\)/);
    assert.match(source, /removeEventListener\("orientationchange",\s*resize\)/);
    assert.match(source, /visualViewport\?\.addEventListener\("resize",\s*resize\)/);
    assert.match(source, /visualViewport\?\.removeEventListener\("resize",\s*resize\)/);
    assert.match(source, /e\.key === "Escape"/);
    assert.match(source, /document\.body\.style\.overflow = "hidden"/);
    assert.match(source, /role="dialog"/);
    assert.match(source, /aria-modal="true"/);
  });

  it("uses festive crimson-gold-pine celebration background and Jingle Bells music", () => {
    assert.match(source, /#6b0f1a/);
    assert.match(source, /#9b1b30/);
    assert.match(source, /#0b3b2e/);
    assert.match(source, /JINGLE_BELLS_MELODY/);
    assert.match(source, /playSleighShake/);
    assert.match(source, /Jingle Bells On/);
    assert.match(source, /Jingle Bells Off \(Tap to play\)/);
  });
});
