import "../panel/panel.css";
import "../panel/panel-pages.css";
import "../panel/panel-responsive.css";
import PanelShell from "../../components/panel/Shell";

export const metadata = {
  title: "پنل مدیر کل | روبان",
  description: "پنل مدیر کل روبان؛ مدیریت سازمان‌های مشترک، طرح‌ها و اشتراک‌ها، مدیران سازمان‌ها و گزارش فعالیت پلتفرم.",
};

export default function AdminLayout({ children }) {
  return <PanelShell role="admin">{children}</PanelShell>;
}
