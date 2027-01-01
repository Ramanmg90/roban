import "@fontsource-variable/vazirmatn/wght.css";
import "./globals.css";
import "./boot.css";
import "./public-pages.css";
import "./support.css";
import BootScreen from "../components/BootScreen";
import PwaProvider from "../components/PwaProvider";
import SupportChat from "../components/SupportChat";

const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const SPLASH_SCREENS = [
  { file: "iphone-16-pro-max.png", width: 440, height: 956, dpr: 3 },
  { file: "iphone-16-pro.png", width: 402, height: 874, dpr: 3 },
  { file: "iphone-15-plus.png", width: 430, height: 932, dpr: 3 },
  { file: "iphone-15.png", width: 393, height: 852, dpr: 3 },
  { file: "iphone-13.png", width: 390, height: 844, dpr: 3 },
  { file: "iphone-11.png", width: 414, height: 896, dpr: 2 },
  { file: "iphone-x.png", width: 375, height: 812, dpr: 3 },
  { file: "iphone-se.png", width: 375, height: 667, dpr: 2 },
  { file: "ipad-pro-12.png", width: 1024, height: 1366, dpr: 2 },
  { file: "ipad-10.png", width: 810, height: 1080, dpr: 2 },
  { file: "ipad-mini.png", width: 744, height: 1133, dpr: 2 },
];

export const metadata = {
  title: "روبان | نبض هوشمند ناوگان سازمانی",
  description: "سامانه‌ی هوشمند مدیریت رانندگان و خودروهای سازمان، با لایسنس سالانه.",
  applicationName: "روبان",
  appleWebApp: {
    capable: true,
    title: "روبان",
    statusBarStyle: "black",
    startupImage: SPLASH_SCREENS.map(({ file, width, height, dpr }) => ({
      url: `${BASE}/splash/${file}`,
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: portrait)`,
    })),
  },
};
export const viewport = {
  themeColor: "#0b0b0d",
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" className="boot-active">
      <body>
        <BootScreen />
        <PwaProvider>{children}<SupportChat /></PwaProvider>
      </body>
    </html>
  );
}
