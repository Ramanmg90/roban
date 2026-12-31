"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Logo from "../Logo";

// مسیرهایی که دیگر در یک پنل معنا ندارند (مثلاً صفحات عملیاتی ناوگان در پنل مدیر کل) را به مقصد امن می‌برد.
export default function RedirectTo({ to = "/admin" }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return (
    <div className="pn">
      <div className="pn-gate">
        <div className="pn-gate-box">
          <Logo href="/" />
          <span className="spin" aria-hidden="true" />
          <p>در حال انتقال…</p>
        </div>
      </div>
    </div>
  );
}
