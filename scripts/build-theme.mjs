import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcCssPath = path.join(rootDir, "src", "theme-base.css");
const fontPath = path.join(rootDir, "assets", "fonts", "space-grotesk-latin.woff2");
const outCssPath = path.join(rootDir, "theme.css");

const FONT_PLACEHOLDER = "/* @klob-font-face */";

function buildTheme() {
  if (!fs.existsSync(srcCssPath)) {
    throw new Error(`Missing source stylesheet: ${srcCssPath}`);
  }
  if (!fs.existsSync(fontPath)) {
    throw new Error(`Missing font asset: ${fontPath}`);
  }

  const baseCss = fs.readFileSync(srcCssPath, "utf8");
  if (!baseCss.includes(FONT_PLACEHOLDER)) {
    throw new Error(`Missing ${FONT_PLACEHOLDER} marker in ${srcCssPath}`);
  }

  const fontBytes = fs.readFileSync(fontPath);
  if (fontBytes.length === 0) {
    throw new Error(`Font asset is empty: ${fontPath}`);
  }

  const base64Font = fontBytes.toString("base64");
  const fontFaceBlock = [
    "@font-face {",
    '  font-family: "Space Grotesk";',
    `  src: url("data:font/woff2;base64,${base64Font}") format("woff2");`,
    "  font-style: normal;",
    "  font-weight: 300 700;",
    "  font-display: swap;",
    "}",
  ].join("\n");

  const headerBanner =
    "/* klob standard // Obsidian theme by xklob (https://design.klob.io). Built from src/theme-base.css. */\n";

  const builtCss = headerBanner + baseCss.replace(FONT_PLACEHOLDER, fontFaceBlock);
  fs.writeFileSync(outCssPath, builtCss, "utf8");

  console.log(
    `Built theme.css (${builtCss.length} bytes, embedded woff2 ${fontBytes.length} bytes -> ${base64Font.length} base64 chars)`,
  );
}

buildTheme();
