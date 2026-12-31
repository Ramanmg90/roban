// Builds a single self-contained HTML preview from the same components.
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

const js = (await build({
  entryPoints: ["preview/entry.jsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_API_URL": '""', "process.env.NEXT_PUBLIC_BASE_PATH": '""' },
})).outputFiles[0].text;
const RANGES = { arabic: "U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC", latin: "U+0000-00FF,U+2000-206F" };
const fonts = Object.entries(RANGES).map(([sub, range]) => {
  const data = readFileSync(`node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-${sub}-wght-normal.woff2`).toString("base64");
  return `@font-face{font-family:"Vazirmatn Variable";src:url(data:font/woff2;base64,${data}) format("woff2-variations");font-weight:100 900;font-display:swap;unicode-range:${range}}`;
}).join("");
const css = fonts + readFileSync("app/globals.css", "utf8");

writeFileSync("preview/roban-preview.html", `<!DOCTYPE html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>روبان | نبض هوشمند ناوگان سازمانی</title><meta name="claude:search" content="صفحه‌ی لندینگ روبان، سامانه‌ی مدیریت ناوگان و رانندگان سازمان. Persian RTL landing page for a fleet management product with a hero banner and an interactive 3D phone preview, module tabs, license plans and a demo request form."><style>${css}</style></head>
<body><div id="root"></div><script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`);
