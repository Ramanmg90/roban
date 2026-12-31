import "@fontsource-variable/vazirmatn/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "material-symbols/outlined.css";
import "./globals.css";

export const metadata = {
  title: "روبان | نبض هوشمند ناوگان سازمانی",
  description: "سامانه‌ی هوشمند مدیریت رانندگان و خودروهای سازمان، با لایسنس سالانه.",
};
export const viewport = { themeColor: "#0d0f14" };

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
