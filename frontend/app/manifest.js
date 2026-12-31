const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

export const dynamic = "force-static";

export default function manifest() {
  const icon = (src, sizes, purpose) => ({
    src: `${BASE}${src}`,
    sizes,
    type: "image/png",
    ...(purpose ? { purpose } : {}),
  });

  return {
    name: "روبان | پنل مدیر ناوگان",
    short_name: "روبان",
    description: "اپلیکیشن مدیریت ناوگان روبان؛ خودروها، رانندگان، مأموریت‌ها و سوخت و نگهداری در یک اپ نصب‌شدنی.",
    lang: "fa",
    dir: "rtl",
    id: `${BASE}/manager/`,
    start_url: `${BASE}/manager/vehicles/`,
    scope: `${BASE}/`,
    display: "standalone",
    orientation: "any",
    background_color: "#0b0b0d",
    theme_color: "#0b0b0d",
    categories: ["business", "productivity"],
    icons: [
      icon("/icons/icon-192.png", "192x192", "any"),
      icon("/icons/icon-512.png", "512x512", "any"),
      icon("/icons/maskable-512.png", "512x512", "maskable"),
    ],
    shortcuts: [
      {
        name: "خودروها",
        short_name: "خودروها",
        description: "مدیریت خودروهای ناوگان",
        url: `${BASE}/manager/vehicles/`,
        icons: [icon("/icons/icon-192.png", "192x192")],
      },
      {
        name: "رانندگان",
        short_name: "رانندگان",
        description: "مدیریت رانندگان ناوگان",
        url: `${BASE}/manager/drivers/`,
        icons: [icon("/icons/icon-192.png", "192x192")],
      },
    ],
  };
}
