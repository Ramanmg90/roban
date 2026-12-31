"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "../Logo";
import MIcon from "../MIcon";
import { PanelProvider, usePanel } from "./PanelStore";
import {
  DRIVER_ME, DRIVER_NOTIFICATIONS, NOTIFICATIONS, ORG_PLANS, TIME_LABEL, TODAY_LABEL, dueLabel, fa, orgNeedsAttention,
} from "./data";
import { API, ROLE_META, clearSession, currentRole, readSession } from "./roles";

const OPS_ITEMS = [
  { slug: "", label: "نمای کلی", icon: "dashboard", exact: true },
  { slug: "vehicles", label: "خودروها", icon: "directions_car" },
  { slug: "missions", label: "مأموریت‌ها", icon: "route" },
  { slug: "drivers", label: "رانندگان", icon: "group" },
  { slug: "maintenance", label: "سوخت و نگهداری", icon: "build" },
];

// مدیر کل فقط در سطح پلتفرم کار می‌کند: سازمان‌های مشترک، طرح و اشتراک و حساب مدیرانشان.
const ADMIN_ITEMS = [
  { slug: "", label: "نمای کلی", icon: "dashboard", exact: true },
  { slug: "orgs", label: "سازمان‌ها", icon: "business" },
];

const ADMIN_EXTRA = [
  { slug: "users", label: "مدیران سازمان‌ها", icon: "manage_accounts" },
  { slug: "audit", label: "گزارش فعالیت", icon: "history" },
];

const DRIVER_ITEMS = [
  { slug: "", label: "میز کار من", icon: "dashboard", exact: true },
  { slug: "missions", label: "مأموریت‌های من", icon: "assignment" },
  { slug: "vehicle", label: "خودروی من", icon: "directions_car" },
  { slug: "requests", label: "درخواست‌های من", icon: "description" },
];

const SECTIONS = {
  admin: [
    { label: "پلتفرم", items: ADMIN_ITEMS },
    { label: "مدیریت سامانه", items: ADMIN_EXTRA },
  ],
  manager: [{ label: "فضای کاری", items: OPS_ITEMS }],
  driver: [{ label: "فضای من", items: DRIVER_ITEMS }],
};

const ORG_ICON = { admin: "admin_panel_settings", manager: "domain", driver: "directions_car" };

const HELP = {
  admin: {
    title: "سازمان جدیدی دارید؟",
    text: "سازمان‌ها را اضافه کنید، طرحشان را تغییر دهید یا اشتراکشان را تمدید کنید.",
    href: "/admin/orgs#new",
    cta: "افزودن سازمان",
  },
  manager: {
    title: "گزارش یا مشکلی دارید؟",
    text: "تیم پشتیبانی روبان در کنار شماست تا ناوگان‌تان بی‌وقفه بچرخد.",
    href: "/#demo-form",
    cta: "درخواست پشتیبانی",
  },
  driver: {
    title: "مشکلی با خودرو دارید؟",
    text: "گزارش را ثبت کنید تا مدیر ناوگان آن را بررسی کند.",
    href: "/driver/requests",
    cta: "ثبت درخواست",
  },
};

const DEMO_PANELS = [
  { role: "admin", href: "/admin", label: "پنل مدیر کل", icon: "admin_panel_settings" },
  { role: "manager", href: "/manager", label: "پنل مدیر ناوگان", icon: "domain" },
  { role: "driver", href: "/driver", label: "پنل راننده", icon: "directions_car" },
];

const NOTIF_ICON = { alert: "warning", shield: "verified_user", wrench: "build", calendar: "event", key: "key", route: "route" };

const NOTIF_TONE = {
  red: "border-error/30 bg-error-container text-on-error-container",
  orange: "border-warning/30 bg-warning-container text-on-warning-container",
  yellow: "border-primary/30 bg-primary-container text-on-primary-container",
  green: "border-success/30 bg-success-container text-on-success-container",
};

export default function PanelShell({ role = "manager", children }) {
  const meta = ROLE_META[role] || ROLE_META.manager;
  return (
    <PanelProvider role={meta.id} base={meta.home}>
      <ShellInner role={meta.id}>{children}</ShellInner>
    </PanelProvider>
  );
}

function ShellInner({ role, children }) {
  const meta = ROLE_META[role];
  const base = meta.home;
  const pathname = usePathname() || base;
  const router = useRouter();
  const { missions, maintenance, requests, orgs, users } = usePanel();

  // اگر NEXT_PUBLIC_API_URL تنظیم شده باشد، بدون توکن به صفحه‌ی ورود و با نقش ناهم‌خوان
  // به پنل خودِ کاربر هدایت می‌شویم. در حالت نمایشی (بدون API) هر سه پنل آزادانه قابل مشاهده‌اند.
  const [ready, setReady] = useState(!API);
  const [userName, setUserName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const sections = SECTIONS[role] || SECTIONS.manager;
  const items = sections.flatMap((s) => s.items);
  const hrefOf = (item) => base + (item.slug ? `/${item.slug}` : "");
  const activeItem = [...items]
    .sort((a, b) => hrefOf(b).length - hrefOf(a).length)
    .find((item) => (item.exact ? pathname === hrefOf(item) : pathname === hrefOf(item) || pathname.startsWith(`${hrefOf(item)}/`)));
  const title = activeItem?.label || meta.title;

  useEffect(() => {
    if (!API) {
      setReady(true);
      return;
    }
    const session = readSession();
    if (!session.token) {
      const next = encodeURIComponent(pathname + (typeof window !== "undefined" ? window.location.search : ""));
      router.replace(`/login?next=${next}`);
      return;
    }
    const userRole = currentRole();
    if (userRole !== role) {
      router.replace(ROLE_META[userRole]?.home || "/login");
      return;
    }
    setUserName(session.name || "");
    setReady(true);
  }, [pathname, role, router]);

  useEffect(() => {
    setMenuOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    const onDown = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setNotifOpen(false); };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [notifOpen]);

  const logout = () => {
    clearSession();
    router.push("/login");
  };

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface p-6">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-outline-variant bg-surface-container px-10 py-8 text-on-surface-variant">
          <Logo href="/login" />
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-outline-variant border-t-primary" aria-hidden="true" />
          <p className="font-body text-body-sm">در حال بررسی دسترسی…</p>
        </div>
      </div>
    );
  }

  const pending = missions.filter((m) => m.status === "pending").length;
  const urgent = maintenance.filter((m) => !m.done && m.urgency === "urgent").length;
  const myMissions = role === "driver" ? missions.filter((m) => m.driver === DRIVER_ME.name) : [];
  const myActiveMissions = myMissions.filter((m) => ["pending", "approved", "inprogress"].includes(m.status)).length;
  const myOpenRequests = role === "driver"
    ? requests.filter((r) => r.driver === DRIVER_ME.name && r.status !== "done").length
    : 0;

  const orgsWithoutManager = role === "admin"
    ? orgs.filter((o) => !users.some((u) => u.orgId === o.id && u.active))
    : [];

  const badges = {};
  if (role === "driver") {
    badges[`${base}/missions`] = myActiveMissions;
    badges[`${base}/requests`] = myOpenRequests;
  } else if (role === "admin") {
    badges[`${base}/orgs`] = orgs.filter(orgNeedsAttention).length;
    badges[`${base}/users`] = orgsWithoutManager.length;
  } else {
    badges[`${base}/missions`] = pending;
    badges[`${base}/maintenance`] = urgent;
  }

  let notifList = NOTIFICATIONS;
  if (role === "driver") {
    notifList = DRIVER_NOTIFICATIONS;
  } else if (role === "admin") {
    // اعلان‌های مدیر کل هم فقط در سطح سازمان‌هاست: سازمان معلق، تمدید نزدیک و سازمان بدون مدیر فعال.
    const suspended = orgs.filter((o) => o.status === "suspended").sort((a, b) => a.daysLeft - b.daysLeft)[0];
    const expiring = orgs
      .filter((o) => o.status !== "suspended" && o.daysLeft <= 14)
      .sort((a, b) => a.daysLeft - b.daysLeft)[0];
    notifList = [];
    if (suspended) {
      notifList.push({
        id: `na-${suspended.id}`,
        tone: "red",
        icon: "alert",
        title: `سازمان «${suspended.name}» معلق است`,
        sub: `طرح ${ORG_PLANS[suspended.plan]?.label || "—"} · تمدید: ${dueLabel(suspended.daysLeft)}`,
      });
    }
    if (expiring) {
      notifList.push({
        id: `ne-${expiring.id}`,
        tone: expiring.daysLeft <= 7 ? "orange" : "yellow",
        icon: "calendar",
        title: `تمدید «${expiring.name}» نزدیک است`,
        sub: `${dueLabel(expiring.daysLeft)} تا پایان اشتراک`,
      });
    }
    if (orgsWithoutManager.length > 0) {
      notifList.push({
        id: "na-mgr",
        tone: "yellow",
        icon: "key",
        title: `${fa(orgsWithoutManager.length)} سازمان مدیر فعال ندارد`,
        sub: orgsWithoutManager.map((o) => o.name).join(" · "),
      });
    }
  }
  const notifCount = notifList.length;
  let notifFoot = { href: `${base}/maintenance`, label: "مشاهده‌ی همه‌ی سررسیدها" };
  if (role === "driver") notifFoot = { href: "/driver/vehicle", label: "وضعیت خودروی من" };
  else if (role === "admin") notifFoot = { href: `${base}/orgs`, label: "مدیریت سازمان‌ها" };
  const help = HELP[role] || HELP.manager;

  const orgTitle = role === "admin" ? "پلتفرم روبان" : "سازمان نمونه";
  const orgSub = role === "admin" ? `${fa(orgs.length)} سازمان · کنترل اشتراک‌ها` : meta.org;

  return (
    <div className="flex min-h-screen bg-surface text-on-surface">
      {menuOpen && <div className="fixed inset-0 z-[60] bg-black/60 lg:hidden" aria-hidden="true" onClick={() => setMenuOpen(false)} />}

      <aside
        id="pn-side"
        aria-label="منوی پنل"
        className={`fixed inset-y-0 right-0 z-[70] flex h-screen w-[280px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-outline-variant bg-surface-container-low p-4 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-1 py-1">
          <Logo href={base} />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="بستن منو"
            className="grid h-9 w-9 place-items-center rounded-md border border-outline-variant bg-surface-container text-on-surface-variant lg:hidden"
          >
            <MIcon name="close" size={18} />
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container p-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary-container text-primary" aria-hidden="true">
            <MIcon name={ORG_ICON[role] || "domain"} size={20} />
          </span>
          <span className="min-w-0">
            <b className="block truncate font-label text-label-lg text-on-surface">{orgTitle}</b>
            <small className="block truncate font-body text-body-sm text-on-surface-variant">{orgSub}</small>
          </span>
        </div>

        <nav className="flex flex-col gap-1 px-1" aria-label="بخش‌های پنل">
          {sections.map((section, si) => (
            <Fragment key={section.label}>
              <span className={`px-3 pb-1 font-label text-label-sm text-on-surface-variant ${si > 0 ? "mt-3 border-t border-outline-variant pt-3" : ""}`}>
                {section.label}
              </span>
              {section.items.map((item) => {
                const href = hrefOf(item);
                const on = item.exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                const badge = badges[href];
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={on ? "page" : undefined}
                    className={`relative flex items-center gap-3 rounded-md border px-3 py-2 font-label text-label-lg transition-colors duration-state-change ${
                      on
                        ? "border-primary/20 bg-primary-container/60 text-on-primary-container"
                        : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    }`}
                  >
                    {on && <span className="absolute -right-[17px] top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full bg-primary" aria-hidden="true" />}
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${on ? "bg-primary/15 text-primary" : "text-on-surface-variant"}`}>
                      <MIcon name={item.icon} size={18} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {badge > 0 && (
                      <span className={`grid h-6 min-w-6 shrink-0 place-items-center rounded-full px-1.5 font-label text-label-sm tabular-nums ${href.endsWith("/maintenance") ? "bg-error-container text-on-error-container" : "bg-primary/20 text-primary"}`}>
                        {fa(badge)}
                      </span>
                    )}
                  </Link>
                );
              })}
            </Fragment>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 pt-2">
          {!API && (
            <div className="rounded-lg border border-dashed border-primary/40 bg-primary-container/20 p-3.5">
              <b className="flex items-center gap-2 font-label text-label-md text-primary">
                <MIcon name="layers" size={16} /> پیش‌نمایش سه پنل
              </b>
              <p className="mb-2.5 mt-1 font-body text-body-sm text-on-surface-variant">حالت نمایشی؛ برای دیدن هر پنل روی آن بزنید.</p>
              <div className="flex flex-col gap-2">
                {DEMO_PANELS.map((p) => (
                  <Link
                    key={p.role}
                    href={p.href}
                    aria-current={p.role === role ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 font-label text-label-md transition-colors duration-state-change ${
                      p.role === role
                        ? "border-primary/50 bg-primary/20 text-on-primary-container"
                        : "border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary/40 hover:text-on-surface"
                    }`}
                  >
                    <MIcon name={p.icon} size={16} className={p.role === role ? "text-primary" : ""} />
                    <span>{p.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-outline-variant bg-surface-container p-4">
            <b className="block font-headline text-headline-sm text-on-surface">{help.title}</b>
            <p className="mb-2 mt-1 font-body text-body-sm text-on-surface-variant">{help.text}</p>
            <Link href={help.href} className="inline-flex items-center gap-1.5 font-label text-label-md text-primary transition-colors duration-state-change hover:text-on-primary-container">
              {help.cta} <MIcon name="arrow_back" size={15} />
            </Link>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary-container text-primary" aria-hidden="true">
              <MIcon name="person" size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block truncate font-label text-label-lg text-on-surface">{userName || meta.user}</b>
              <small className="block truncate font-body text-body-sm text-on-surface-variant">{meta.sub}</small>
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="خروج از حساب"
              title="خروج از حساب"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface-variant transition-colors duration-state-change hover:border-error/40 hover:text-error"
            >
              <MIcon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-outline-variant bg-surface-container text-on-surface lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="pn-side"
            >
              <MIcon name="menu" size={19} />
            </button>
            <div className="flex min-w-0 items-center gap-2 whitespace-nowrap font-body text-body-sm text-on-surface-variant">
              <span>{meta.title}</span>
              <span aria-hidden="true" className="text-outline">/</span>
              <b className="truncate font-label text-label-md text-on-surface">{title}</b>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-success/30 bg-success-container px-2.5 py-1 font-label text-label-sm text-on-success-container">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              داده‌ی نمایشی
            </span>
            <span className="hidden items-center gap-1.5 whitespace-nowrap font-body text-body-sm text-on-surface-variant tabular-nums md:inline-flex">
              <MIcon name="calendar_today" size={14} />
              {TODAY_LABEL} · {TIME_LABEL}
            </span>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label={`اعلان‌ها (${fa(notifCount)} مورد)`}
                aria-expanded={notifOpen}
                aria-haspopup="dialog"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative grid h-9 w-9 place-items-center rounded-md border border-outline-variant bg-surface-container text-on-surface-variant transition-colors duration-state-change hover:bg-surface-container-high hover:text-on-surface"
              >
                <MIcon name="notifications" size={18} />
                {notifCount > 0 && (
                  <i className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-error px-1 text-[10px] font-bold not-italic leading-none text-on-error" aria-hidden="true">
                    {fa(notifCount)}
                  </i>
                )}
              </button>

              {notifOpen && (
                <div role="dialog" aria-label="اعلان‌ها" className="absolute left-0 top-[calc(100%+10px)] z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container shadow-2xl">
                  <div className="flex items-center justify-between gap-2 border-b border-outline-variant px-4 py-3">
                    <b className="font-label text-label-lg text-on-surface">اعلان‌ها</b>
                    <small className="font-body text-body-sm text-on-surface-variant">{fa(notifCount)} مورد نیازمند توجه</small>
                  </div>
                  <div className="flex flex-col divide-y divide-outline-variant/70">
                    {notifList.map((n) => (
                      <div key={n.id} className="flex items-start gap-3 px-4 py-3">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${NOTIF_TONE[n.tone] || NOTIF_TONE.yellow}`}>
                          <MIcon name={NOTIF_ICON[n.icon] || "notifications"} size={17} />
                        </span>
                        <span className="min-w-0">
                          <b className="block font-label text-label-md text-on-surface">{n.title}</b>
                          <small className="block font-body text-body-sm text-on-surface-variant">{n.sub}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                  <Link
                    href={notifFoot.href}
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center justify-center gap-1.5 border-t border-outline-variant py-3 font-label text-label-md text-primary transition-colors duration-state-change hover:bg-primary/10"
                  >
                    {notifFoot.label} <MIcon name="arrow_back" size={15} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
