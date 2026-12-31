"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "../Icon";

const TABS = [
  { href: "/manager", label: "خانه", icon: "home", exact: true },
  { href: "/manager/vehicles", label: "خودروها", icon: "car" },
  { href: "/manager/drivers", label: "رانندگان", icon: "user" },
  { href: "/manager/missions", label: "مأموریت‌ها", icon: "route" },
  { href: "/manager/maintenance", label: "نگهداری", icon: "wrench" },
];

export default function PwaTabBar() {
  const pathname = usePathname() || "";
  return (
    <nav className="pwa-tabbar" aria-label="ناوبری سریع اپلیکیشن">
      {TABS.map((tab) => {
        const on = tab.exact
          ? pathname === tab.href || pathname === `${tab.href}/`
          : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`pwa-tab${on ? " on" : ""}`}
            aria-current={on ? "page" : undefined}
          >
            <span className="pwa-tab-ic" aria-hidden="true"><Icon name={tab.icon} size={20} /></span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
