"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "../Logo";
import Icon from "../Icon";
import { PanelProvider, usePanel } from "./PanelStore";
import {
  DRIVER_ME, DRIVER_NOTIFICATIONS, NOTIFICATIONS, ORG_PLANS, TIME_LABEL, TODAY_LABEL, dueLabel, fa, orgNeedsAttention,
} from "./data";
import { API, ROLE_META, clearSession, currentRole, readSession } from "./roles";

const OPS_ITEMS = [
  { slug: "", label: "نمای کلی", icon: "home", exact: true },
  { slug: "vehicles", label: "خودروها", icon: "car" },
  { slug: "missions", label: "مأموریت‌ها", icon: "route" },
  { slug: "drivers", label: "رانندگان", icon: "user" },
  { slug: "maintenance", label: "سوخت و نگهداری", icon: "wrench" },
];

// مدیر کل فقط در سطح پلتفرم کار می‌کند: سازمان‌های مشترک، طرح و اشتراک و حساب مدیرانشان.
const ADMIN_ITEMS = [
  { slug: "", label: "نمای کلی", icon: "home", exact: true },
  { slug: "orgs", label: "سازمان‌ها", icon: "building" },
];

const ADMIN_EXTRA = [
  { slug: "users", label: "مدیران سازمان‌ها", icon: "key" },
  { slug: "audit", label: "گزارش فعالیت", icon: "log" },
];

const DRIVER_ITEMS = [
  { slug: "", label: "میز کار من", icon: "home", exact: true },
  { slug: "missions", label: "مأموریت‌های من", icon: "route" },
  { slug: "vehicle", label: "خودروی من", icon: "car" },
  { slug: "requests", label: "درخواست‌های من", icon: "log" },
];

const SECTIONS = {
  admin: [
    { label: "پلتفرم", items: ADMIN_ITEMS },
    { label: "مدیریت سامانه", items: ADMIN_EXTRA },
  ],
  manager: [{ label: "فضای کاری", items: OPS_ITEMS }],
  driver: [{ label: "فضای من", items: DRIVER_ITEMS }],
};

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
    href: "/#demo",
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
  { role: "admin", href: "/admin", label: "پنل مدیر کل", icon: "shield" },
  { role: "manager", href: "/manager", label: "پنل مدیر ناوگان", icon: "building" },
  { role: "driver", href: "/driver", label: "پنل راننده", icon: "car" },
];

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
      <div className="pn-gate">
        <div className="pn-gate-box">
          <Logo href="/login" />
          <span className="spin" aria-hidden="true" />
          <p>در حال بررسی دسترسی…</p>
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
    <div className="pn">
      <div className="pn-shell">
        <aside id="pn-side" className={`pn-side${menuOpen ? " open" : ""}`} aria-label="منوی پنل">
          <div className="pn-brand">
            <Logo href={base} />
            <button type="button" className="pn-close" onClick={() => setMenuOpen(false)} aria-label="بستن منو">
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="pn-org">
            <span className="pn-org-ic" aria-hidden="true"><Icon name={meta.icon} size={19} /></span>
            <span className="pn-org-txt">
              <b>{orgTitle}</b>
              <small>{orgSub}</small>
            </span>
          </div>

          <nav className="pn-nav" aria-label="بخش‌های پنل">
            {sections.map((section) => (
              <Fragment key={section.label}>
                <span className="pn-nav-label">{section.label}</span>
                {section.items.map((item) => {
                  const href = hrefOf(item);
                  const on = item.exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                  const badge = badges[href];
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`pn-link${on ? " on" : ""}`}
                      aria-current={on ? "page" : undefined}
                    >
                      <span className="pn-link-ic" aria-hidden="true"><Icon name={item.icon} size={18} /></span>
                      <span>{item.label}</span>
                      {badge > 0 && <span className={`pn-link-badge${href.endsWith("/maintenance") ? " hot" : ""}`}>{fa(badge)}</span>}
                    </Link>
                  );
                })}
              </Fragment>
            ))}
          </nav>

          <div className="pn-side-foot">
            {!API && (
              <div className="pn-demo">
                <b><Icon name="layers" size={14} /> پیش‌نمایش سه پنل</b>
                <p>حالت نمایشی؛ برای دیدن هر پنل روی آن بزنید.</p>
                <div className="pn-demo-list">
                  {DEMO_PANELS.map((p) => (
                    <Link
                      key={p.role}
                      href={p.href}
                      className={`pn-demo-link${p.role === role ? " on" : ""}`}
                      aria-current={p.role === role ? "page" : undefined}
                    >
                      <Icon name={p.icon} size={15} />
                      <span>{p.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="pn-help">
              <b>{help.title}</b>
              <p>{help.text}</p>
              <Link href={help.href}>{help.cta} <Icon name="arrow" size={13} /></Link>
            </div>

            <div className="pn-user">
              <span className="pn-avatar" aria-hidden="true"><Icon name="user" size={18} /></span>
              <span className="pn-user-txt">
                <b>{userName || meta.user}</b>
                <small>{meta.sub}</small>
              </span>
              <button type="button" className="pn-logout" onClick={logout} aria-label="خروج از حساب" title="خروج از حساب">
                <Icon name="logout" size={17} />
              </button>
            </div>
          </div>
        </aside>

        {menuOpen && <div className="pn-overlay" aria-hidden="true" onClick={() => setMenuOpen(false)} />}

        <div className="pn-main">
          <header className="pn-top">
            <button
              type="button"
              className="pn-burger"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="pn-side"
            >
              <Icon name="menu" size={20} />
            </button>
            <div className="pn-crumb">
              <span>{meta.title}</span>
              <span aria-hidden="true">/</span>
              <b>{title}</b>
            </div>
            <span className="pn-top-spacer" />
            <span className="pn-live"><i aria-hidden="true" /> داده‌ی نمایشی</span>
            <span className="pn-date"><Icon name="calendar" size={15} /> {TODAY_LABEL} · {TIME_LABEL}</span>

            <div className="pn-bell-wrap" ref={notifRef}>
              <button
                type="button"
                className="pn-ibtn"
                aria-label={`اعلان‌ها (${fa(notifCount)} مورد)`}
                aria-expanded={notifOpen}
                aria-haspopup="dialog"
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Icon name="bell" size={18} />
                <i className="dot" aria-hidden="true">{fa(notifCount)}</i>
              </button>
              {notifOpen && (
                <div className="pn-notif" role="dialog" aria-label="اعلان‌ها">
                  <div className="pn-notif-head">
                    <b>اعلان‌ها</b>
                    <small>{fa(notifCount)} مورد نیازمند توجه</small>
                  </div>
                  <div className="pn-notif-list">
                    {notifList.map((n) => (
                      <div className={`pn-notif-row tone-${n.tone}`} key={n.id}>
                        <span className="pn-notif-ic" aria-hidden="true"><Icon name={n.icon} size={16} /></span>
                        <span>
                          <b>{n.title}</b>
                          <small>{n.sub}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                  <Link href={notifFoot.href} className="pn-notif-foot" onClick={() => setNotifOpen(false)}>
                    {notifFoot.label} <Icon name="arrow" size={14} />
                  </Link>
                </div>
              )}
            </div>
          </header>

          <main className="pn-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
