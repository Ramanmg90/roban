import "@fontsource-variable/vazirmatn/wght.css";
import "./globals.css";

export const metadata = {
  title: "روبان | نبض هوشمند ناوگان سازمانی",
  description: "سامانه‌ی هوشمند مدیریت رانندگان و خودروهای سازمان، با لایسنس سالانه.",
};
export const viewport = { themeColor: "#0b0b0d" };

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
