import "@fontsource-variable/vazirmatn/wght.css";
import "./globals.css";
import PwaProvider from "../components/PwaProvider";

export const metadata = {
  title: "روبان | نبض هوشمند ناوگان سازمانی",
  description: "سامانه‌ی هوشمند مدیریت رانندگان و خودروهای سازمان، با لایسنس سالانه.",
  applicationName: "روبان",
  appleWebApp: {
    capable: true,
    title: "روبان",
    statusBarStyle: "black",
  },
};
export const viewport = {
  themeColor: "#0b0b0d",
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
