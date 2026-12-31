/** @type {import('next').NextConfig} */
// برای دیپلوی استاتیک روی GitHub Pages (پروژه‌ی /roban) این دو متغیر تنظیم می‌شوند:
//   NEXT_OUTPUT=export  و  NEXT_PUBLIC_BASE_PATH=/roban
// در حالت معمول (npm run dev / npm run build && npm start) خروجی مثل قبل است.
const isExport = process.env.NEXT_OUTPUT === "export";
const basePath = isExport ? (process.env.NEXT_PUBLIC_BASE_PATH || "") : "";

const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(isExport ? { output: "export", basePath, trailingSlash: true } : {}),
};

export default nextConfig;
