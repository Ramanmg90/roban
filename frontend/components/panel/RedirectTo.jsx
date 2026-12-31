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
    <div className="grid min-h-screen place-items-center bg-surface p-6">
      <div className="flex flex-col items-center gap-4 rounded-xl border border-outline-variant bg-surface-container px-10 py-8 text-on-surface-variant">
        <Logo href="/" />
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-outline-variant border-t-primary" aria-hidden="true" />
        <p className="font-body text-body-sm">در حال انتقال…</p>
      </div>
    </div>
  );
}
