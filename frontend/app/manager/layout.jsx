import "../panel/panel.css";
import "../panel/panel-pages.css";
import "../panel/panel-responsive.css";
import "../panel/panel-pwa.css";
import PanelShell from "../../components/panel/Shell";

export const metadata = {
  title: "پنل مدیر ناوگان | روبان",
  description: "پنل مدیر ناوگان روبان؛ مدیریت خودروها، رانندگان، مأموریت‌ها و سوخت و نگهداری.",
};

export default function ManagerLayout({ children }) {
  return <PanelShell role="manager">{children}</PanelShell>;
}
