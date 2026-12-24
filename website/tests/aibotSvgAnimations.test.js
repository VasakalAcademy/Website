import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, "..");
const srcDir = path.join(websiteRoot, "src");
const publicDir = path.join(websiteRoot, "public");

const SMIL_TAG_PATTERN = /<(animate|animateTransform|animateMotion|set)\b/i;

const collectFiles = (dir, extensions, results = []) => {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, extensions, results);
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
};

describe("SVG animation migration to CSS", () => {
  it("contains no SMIL SVG animation tags across source and SVG assets", () => {
    const files = [
      ...collectFiles(srcDir, [".js", ".jsx", ".ts", ".tsx", ".svg"]),
      ...collectFiles(publicDir, [".svg"]),
      path.join(websiteRoot, "index.html")
    ].filter((f) => fs.existsSync(f));

    const offenders = [];
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (SMIL_TAG_PATTERN.test(content)) {
        offenders.push(path.relative(websiteRoot, filePath));
      }
    }

    assert.deepEqual(
      offenders,
      [],
      `Found unsupported SMIL SVG animation tags in: ${offenders.join(", ")}`
    );
  });

  it("applies CSS animation classes in AIBot.jsx", () => {
    const aiBotSource = fs.readFileSync(path.join(srcDir, "components", "AIBot.jsx"), "utf8");

    assert.match(aiBotSource, /className="aibot-antenna-orb"/, "Antenna orb should use CSS animation class");
    const eyeMatches = aiBotSource.match(/className="aibot-eye-pupil"/g) || [];
    assert.equal(eyeMatches.length, 2, "Both eye pupils should use aibot-eye-pupil CSS class");
    assert.match(aiBotSource, /className="aibot-sparkle"/, "Sparkle star should use CSS animation class");
  });

  it("defines matching CSS keyframes, fill-box transform origin, and reduced-motion rule in index.css", () => {
    const css = fs.readFileSync(path.join(srcDir, "index.css"), "utf8");

    assert.match(css, /@keyframes\s+aibot-antenna-pulse/);
    assert.match(css, /@keyframes\s+aibot-eye-blink/);
    assert.match(css, /@keyframes\s+aibot-sparkle-twinkle/);
    assert.match(css, /\.aibot-antenna-orb\s*\{[^}]*transform-box:\s*fill-box/s);
    assert.match(css, /\.aibot-eye-pupil\s*\{[^}]*transform-box:\s*fill-box/s);
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.aibot-antenna-orb/);
  });
});
