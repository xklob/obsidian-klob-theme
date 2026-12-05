import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const themeCssPath = path.join(rootDir, "theme.css");
const manifestPath = path.join(rootDir, "manifest.json");
const oflPath = path.join(rootDir, "OFL.txt");
const licensePath = path.join(rootDir, "LICENSE");
const screenshotPath = path.join(rootDir, "screenshot.png");

function verifyTheme() {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.name, "klob standard");
  assert.equal(manifest.author, "xklob");
  assert.equal(manifest.authorUrl, "https://design.klob.io");
  assert.equal(manifest.minAppVersion, "1.5.0");

  const ofl = fs.readFileSync(oflPath, "utf8");
  assert.match(ofl, /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.match(ofl, /Space Grotesk Project Authors/);

  const license = fs.readFileSync(licensePath, "utf8");
  assert.match(license, /MIT License/);

  assert.ok(fs.existsSync(screenshotPath) && fs.statSync(screenshotPath).size > 1000, "screenshot.png must exist");

  const css = fs.readFileSync(themeCssPath, "utf8");
  assert.ok(css.length > 5000, "theme.css should not be empty");
  assert.ok(!css.includes("/* @klob-font-face */"), "font-face placeholder must be replaced");
  assert.ok(!css.includes(":has("), "theme.css must not use :has() selectors");
  assert.match(
    css,
    /@font-face\s*\{[^}]*font-family:\s*"Space Grotesk"[^}]*url\("data:font\/woff2;base64,[A-Za-z0-9+/=]+"\)[^}]*font-weight:\s*300 700[^}]*font-display:\s*swap/s,
    "Embedded Space Grotesk woff2 @font-face must be present",
  );

  // Parse CSS with esbuild to guarantee zero CSS syntax errors or warnings
  const cssResult = transformSync(css, {
    loader: "css",
    minify: false,
  });
  assert.equal(cssResult.warnings.length, 0, `CSS warnings: ${JSON.stringify(cssResult.warnings)}`);

  // Validate Style Settings YAML block matches obsidian-style-settings regexes
  const settingsRegex = /\/\*!?\s*@settings[\r\n]+?([\s\S]+?)\*\//g;
  const match = settingsRegex.exec(css);
  assert.ok(match, "theme.css must contain an @settings comment block");
  const parsedSettings = yaml.load(match[1]);
  assert.equal(parsedSettings.name, "klob standard");
  assert.ok(parsedSettings.id, "Style Settings id is required");
  assert.ok(Array.isArray(parsedSettings.settings), "Style Settings must have settings array");

  const byId = new Map(parsedSettings.settings.map((entry) => [entry.id, entry]));
  assert.equal(byId.get("klob-psychedelic")?.type, "class-toggle");
  assert.equal(byId.get("klob-capitalize-headings")?.type, "class-toggle");
  assert.equal(byId.get("klob-drafting-grid")?.type, "class-toggle");
  assert.equal(byId.get("klob-double-slash-chrome")?.type, "class-toggle");
  assert.equal(byId.get("klob-double-slash-chrome")?.default, true);

  // Confirm required tokens & selectors
  for (const needle of [
    "#fafaf8",
    "#f4f4ef",
    "#f0f0eb",
    "#202020",
    "#686862",
    "#deded7",
    "#007500",
    "#e6f7e3",
    "#009900",
    "#171717",
    "#121212",
    "#222220",
    "#eeeeea",
    "#a5a5a0",
    "#363634",
    "#00ff00",
    "#0d260d",
    "#00b800",
    "body.theme-dark",
    "body.theme-light",
    "--inline-title-color",
    "--h1-color",
    ":is(html.psychedelic, body.klob-psychedelic)",
    "#23142d",
    "#4a3550",
    "#005e18",
    "#e2f4df",
    "#64866a",
    "klob-rainbow-flow",
    "klob-rainbow-warp",
    "prefers-reduced-motion: reduce",
  ]) {
    assert.ok(css.includes(needle), `Missing expected token/selector in theme.css: ${needle}`);
  }

  console.log("Verified theme.css, manifest.json, OFL.txt, embedded font, CSS syntax, and Style Settings YAML.");
}

verifyTheme();
