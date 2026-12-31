"use client";
import { useState } from "react";
import MIcon from "./MIcon";

const M = [
  {
    id: "cars", icon: "directions_car", tab: "خودروها", tone: "primary", title: "پرونده‌ی کامل هر خودرو",
    text: "مشخصات، مدارک، تحویل‌گیرنده، تعمیرات و هزینه‌ها در یک پرونده‌ی همیشه‌به‌روز.",
    cols: ["خودرو", "کیلومتر", "تحویل‌گیرنده", "وضعیت"],
    stats: [["success", "۴۲", "آماده به کار"], ["primary", "۵", "در مأموریت"], ["warning", "۱", "در تعمیرگاه"]],
    rows: [
      ["سواری ۱۰۴", "۶۸٬۲۴۰", "ر. احمدی", "success", "آماده"],
      ["ون ۲۱۱", "۱۱۲٬۵۰۰", "م. کریمی", "warning", "در مأموریت"],
      ["وانت ۳۲۰", "۹۴٬۵۸۰", "ح. رضایی", "error", "در تعمیرگاه"],
      ["سواری ۱۳۲", "۴۱٬۰۷۰", "ن. صادقی", "success", "آماده"],
    ],
  },
  {
    id: "drivers", icon: "group", tab: "رانندگان", tone: "success", title: "صلاحیت، شیفت و عملکرد",
    text: "تخصیص مأموریت با توجه به گواهینامه، شیفت و سابقه‌ی رانندگی، پیش از رسیدن سررسید.",
    cols: ["راننده", "گواهینامه تا", "شیفت", "امتیاز"],
    stats: [["success", "۴۲", "گواهینامه‌ی معتبر"], ["primary", "۵", "نزدیک به تمدید"], ["error", "۱", "نیازمند بررسی"]],
    rows: [
      ["ر. احمدی", "۱۴۰۸/۰۳", "صبح", "success", "۹۲"],
      ["م. کریمی", "۱۴۰۷/۱۱", "صبح", "primary", "۷۸"],
      ["س. مرادی", "۱۴۰۵/۱۱", "عصر", "error", "۴۹"],
      ["ع. موسوی", "۱۴۰۶/۰۹", "عصر", "success", "۸۸"],
    ],
  },
  {
    id: "trips", icon: "route", tab: "مأموریت‌ها", tone: "primary", title: "درخواست خودرو بدون کاغذ",
    text: "ثبت، تأیید چندمرحله‌ای، تخصیص خودرو و ثبت پایان مأموریت در یک گردش کار شفاف.",
    cols: ["مأموریت", "زمان", "خودرو", "وضعیت"],
    stats: [["primary", "۳", "در حال انجام"], ["warning", "۱", "منتظر تأیید"], ["success", "۵", "تأییدشده امروز"]],
    rows: [
      ["جلسه در استانداری", "۰۹:۰۰", "سواری ۱۰۴", "primary", "در حال انجام"],
      ["تحویل اسناد", "۱۱:۳۰", "تعیین‌نشده", "warning", "منتظر تأیید"],
      ["بازدید پروژه", "۰۷:۴۵", "مینی‌بوس ۴۰۲", "primary", "در حال انجام"],
      ["خرید تجهیزات", "۰۸:۱۵", "وانت ۳۲۰", "success", "پایان‌یافته"],
    ],
  },
  {
    id: "care", icon: "build", tab: "سوخت و نگهداری", tone: "warning", title: "سررسیدها پیش از دیر شدن",
    text: "سرویس دوره‌ای، بیمه، معاینه‌ی فنی و سوخت زیر نظر است و هشدارها به‌موقع می‌رسند.",
    cols: ["مورد", "خودرو", "سررسید", "اولویت"],
    stats: [["error", "۲", "سررسید فوری"], ["warning", "۳", "نزدیک سررسید"], ["success", "۱۴", "برنامه‌ریزی‌شده"]],
    rows: [
      ["بیمه‌ی شخص ثالث", "ون ۲۱۱", "۹ روز", "error", "فوری"],
      ["تعویض روغن", "وانت ۳۲۰", "۴۲۰ کیلومتر", "warning", "نزدیک"],
      ["معاینه‌ی فنی", "سواری ۱۱۷", "۲۴ روز", "primary", "نزدیک"],
      ["لاستیک", "سواری ۱۰۴", "۸٬۰۰۰ کیلومتر", "success", "عادی"],
    ],
  },
];

const STAT_TEXT = { success: "text-success", primary: "text-primary", warning: "text-warning", error: "text-error" };
const BADGE = {
  success: "border-success/30 bg-success-container text-on-success-container",
  primary: "border-primary/30 bg-primary-container text-on-primary-container",
  warning: "border-warning/30 bg-warning-container text-on-warning-container",
  error: "border-error/30 bg-error-container text-on-error-container",
};

export default function Modules() {
  const [active, setActive] = useState(0);
  const m = M[active];
  const onKey = (e) => {
    const step = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (active + step + M.length) % M.length;
    setActive(n);
    document.getElementById(`tab-${M[n].id}`)?.focus();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container">
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-low px-5 py-3">
        <span className="font-label text-label-md text-on-surface-variant">پنل روبان · {m.tab}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-container px-2.5 py-0.5 font-label text-label-sm text-on-success-container">
          داده‌های نمایشی
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="flex flex-col gap-2 border-b border-outline-variant bg-surface-container-low p-4 lg:col-span-3 lg:border-b-0 lg:border-l"
          role="tablist"
          aria-label="بخش‌های سامانه"
          onKeyDown={onKey}
        >
          {M.map((x, i) => (
            <button
              key={x.id}
              id={`tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="module-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-right font-label text-label-lg transition-colors duration-state-change ${
                i === active
                  ? "border-primary/30 bg-primary-container text-on-primary-container"
                  : "border-transparent font-body text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              }`}
            >
              <MIcon name={x.icon} size={18} />
              <span>{x.tab}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6 p-6 lg:col-span-9" id="module-panel" role="tabpanel" aria-labelledby={`tab-${m.id}`} key={m.id}>
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-headline-md text-on-surface">{m.title}</h3>
            <p className="font-body text-body-sm text-on-surface-variant">{m.text}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 tabular-nums sm:grid-cols-3">
            {m.stats.map(([tone, value, label]) => (
              <div key={label} className="rounded-md border border-outline-variant bg-surface-container-low p-4">
                <span className="block font-body text-body-sm text-on-surface-variant">{label}</span>
                <span className={`font-headline text-headline-lg ${STAT_TEXT[tone]}`}>{value}</span>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-md border border-outline-variant">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  {m.cols.map((c) => (
                    <th key={c} className="whitespace-nowrap px-4 py-3 font-label text-label-md text-on-surface-variant">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant tabular-nums">
                {m.rows.map(([a, b, c, tone, state]) => (
                  <tr key={a} className="transition-colors duration-state-change hover:bg-surface-container-high/50">
                    <td className="whitespace-nowrap px-4 py-3 font-body text-body-md text-on-surface">{a}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-body text-body-md text-on-surface-variant">{b}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-body text-body-md text-on-surface-variant">{c}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-label text-label-sm ${BADGE[tone]}`}>{state}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
