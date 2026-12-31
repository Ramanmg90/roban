"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Logo from "../Logo";
import { ADMIN_PATHS, API, MANAGER_PATHS, currentRole, readToken } from "./roles";

function demoDestination(slug) {
  if (!slug) return "/manager";
  if (ADMIN_PATHS.includes(slug)) return `/admin/${slug}`;
  return MANAGER_PATHS.includes(slug) ? `/manager/${slug}` : "/manager";
}

export function destinationFor(role, slug) {
  const safeSlug = String(slug || "").replace(/^\/+|\/+$/g, "");
  if (role === "admin") return safeSlug && ADMIN_PATHS.includes(safeSlug) ? `/admin/${safeSlug}` : "/admin";
  if (role === "manager") return safeSlug && MANAGER_PATHS.includes(safeSlug) ? `/manager/${safeSlug}` : "/manager";
  if (role === "driver") {
    if (safeSlug === "missions" || safeSlug === "vehicle" || safeSlug === "requests") return `/driver/${safeSlug}`;
    return "/driver";
  }
  return "/manager";
}

// مسیرهای قدیمی /panel/* را بر اساس نقش کاربر به پنل درست هدایت می‌کند.
export default function PanelRedirect({ slug = "" }) {
  const router = useRouter();
  const pathname = usePathname() || "/panel";

  useEffect(() => {
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (!API) {
      router.replace(demoDestination(slug) + hash);
      return;
    }
    if (!readToken()) {
      router.replace(`/login?next=${encodeURIComponent(pathname + search)}`);
      return;
    }
    router.replace(destinationFor(currentRole(), slug) + hash);
  }, [pathname, router, slug]);

  return (
    <div className="grid min-h-screen place-items-center bg-surface p-6">
      <div className="flex flex-col items-center gap-4 rounded-xl border border-outline-variant bg-surface-container px-10 py-8 text-on-surface-variant">
        <Logo href="/" />
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-outline-variant border-t-primary" aria-hidden="true" />
        <p className="font-body text-body-sm">در حال انتقال به پنل شما…</p>
      </div>
    </div>
  );
}
