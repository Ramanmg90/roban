// Builds a single self-contained HTML preview from the same components.
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const js = (await build({
  entryPoints: ["preview/entry.jsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_API_URL": '""', "process.env.NEXT_PUBLIC_BASE_PATH": '""' },
})).outputFiles[0].text;

// Tailwind compile with the project configuration (app/globals.css + automatic source detection)
if (!existsSync("preview/.tmp")) mkdirSync("preview/.tmp");
const cssOut = "preview/.tmp/roban-preview.css";
const cli = spawnSync(
  process.execPath,
  ["node_modules/@tailwindcss/cli/dist/index.mjs", "-i", "app/globals.css", "-o", cssOut, "--minify"],
  { encoding: "utf8" }
);
if (cli.status !== 0) {
  console.error(cli.stdout, cli.stderr);
  process.exit(1);
}
const tailwindCss = readFileSync(cssOut, "utf8");
try { unlinkSync(cssOut); } catch {}

const RANGES = { arabic: "U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC", latin: "U+0000-00FF,U+2000-206F" };
const fontFace = (family, file, weight, range, format = "woff2") => {
  const data = readFileSync(file).toString("base64");
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("${format}");font-weight:${weight};font-display:swap;${range ? `unicode-range:${range}` : ""}}`;
};
const fonts = [
  ...Object.entries(RANGES).map(([sub, range]) =>
    fontFace("Vazirmatn Variable", `node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-${sub}-wght-normal.woff2`, "100 900", range, "woff2-variations")
  ),
  fontFace("JetBrains Mono Variable", "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "100 800", RANGES.latin, "woff2-variations"),
  fontFace("Material Symbols Outlined", "node_modules/material-symbols/material-symbols-outlined.woff2", "100 700", ""),
  '.material-symbols-outlined{font-family:"Material Symbols Outlined";font-weight:normal;font-style:normal;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"liga";font-variation-settings:"FILL" 0,"wght" 400,"GRAD" 0,"opsz" 24;flex:none;user-select:none}',
].join("");
const css = fonts + tailwindCss;

writeFileSync("preview/roban-preview.html", `<!DOCTYPE html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>روبان | نبض هوشمند ناوگان سازمانی</title><meta name="claude:search" content="صفحه‌ی لندینگ روبان، سامانه‌ی مدیریت ناوگان و رانندگان سازمان. Persian RTL landing page for a fleet management product with a hero banner and an interactive 3D phone preview, module tabs, license plans and a demo request form."><style>${css}</style></head>
<body><div id="root"></div><script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`);
console.log("preview built:", (css.length + js.length) / 1024 | 0, "KB");
