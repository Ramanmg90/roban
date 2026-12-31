import RedirectTo from "../../../components/panel/RedirectTo";

export const metadata = { title: "انتقال به نمای کلی | پنل مدیر کل" };

// جزئیات سوخت و نگهداری در پنل مدیر ناوگان است؛ مدیر کل فقط سازمان‌ها را مدیریت می‌کند.
export default function Page() {
  return <RedirectTo to="/admin" />;
}
