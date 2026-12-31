import "../panel/panel.css";
import "../panel/panel-pages.css";
import "../panel/panel-responsive.css";
import "../panel/panel-driver.css";
import PanelShell from "../../components/panel/Shell";

export const metadata = {
  title: "پنل راننده | روبان",
  description: "پنل راننده روبان؛ مأموریت‌های من، خودروی من و ثبت درخواست‌ها و گزارش‌ها.",
};

export default function DriverLayout({ children }) {
  return <PanelShell role="driver">{children}</PanelShell>;
}
