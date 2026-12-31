"use client";
import { useState } from "react";
import Icon from "./Icon";

const M = [
  {
    id: "cars", icon: "car", tab: "خودروها", tone: "orange", title: "پرونده‌ی کامل هر خودرو",
    text: "مشخصات، مدارک، تحویل‌گیرنده، تعمیرات و هزینه‌ها در یک پرونده‌ی همیشه به‌روز.",
    cols: ["خودرو", "کیلومتر", "تحویل‌گیرنده", "وضعیت"],
    stats: [["green", "۴۲", "آماده به کار"], ["yellow", "۵", "در مأموریت"], ["orange", "۱", "در تعمیرگاه"]],
    rows: [
      ["سواری ۱۰۴", "۶۸٬۲۴۰", "ر. احمدی", "green", "آماده"],
      ["ون ۲۱۱", "۱۱۲٬۵۰۰", "م. کریمی", "yellow", "در مأموریت"],
      ["وانت ۳۲۰", "۹۴٬۵۸۰", "ح. رضایی", "orange", "در تعمیرگاه"],
      ["سواری ۱۳۲", "۴۱٬۰۷۰", "ن. صادقی", "green", "آماده"],
    ],
  },
  {
    id: "drivers", icon: "user", tab: "رانندگان", tone: "green", title: "صلاحیت، شیفت و عملکرد",
    text: "تخصیص مأموریت با توجه به گواهینامه، شیفت و سابقه‌ی رانندگی، پیش از رسیدن سررسید.",
    cols: ["راننده", "گواهینامه تا", "شیفت", "امتیاز"],
    stats: [["green", "۴۲", "گواهینامه‌ی معتبر"], ["yellow", "۵", "نزدیک به تمدید"], ["red", "۱", "نیازمند بررسی"]],
    rows: [
      ["ر. احمدی", "۱۴۰۸/۰۳", "صبح", "green", "۹۲"],
      ["م. کریمی", "۱۴۰۷/۱۱", "صبح", "yellow", "۷۸"],
      ["س. مرادی", "۱۴۰۵/۱۱", "عصر", "red", "۴۹"],
      ["ع. موسوی", "۱۴۰۶/۰۹", "عصر", "green", "۸۸"],
    ],
  },
  {
    id: "trips", icon: "route", tab: "مأموریت‌ها", tone: "yellow", title: "درخواست خودرو بدون کاغذ",
    text: "ثبت، تأیید چندمرحله‌ای، تخصیص خودرو و ثبت پایان مأموریت در یک گردش کار شفاف.",
    cols: ["مأموریت", "زمان", "خودرو", "وضعیت"],
    stats: [["yellow", "۳", "در حال انجام"], ["orange", "۱", "منتظر تأیید"], ["green", "۵", "تأییدشده امروز"]],
    rows: [
      ["جلسه در استانداری", "۰۹:۰۰", "سواری ۱۰۴", "yellow", "در حال انجام"],
      ["تحویل اسناد", "۱۱:۳۰", "تعیین‌نشده", "orange", "منتظر تأیید"],
      ["بازدید پروژه", "۰۷:۴۵", "مینی‌بوس ۴۰۲", "yellow", "در حال انجام"],
      ["خرید تجهیزات", "۰۸:۱۵", "وانت ۳۲۰", "green", "پایان‌یافته"],
    ],
  },
  {
    id: "care", icon: "wrench", tab: "سوخت و نگهداری", tone: "red", title: "سررسیدها پیش از دیر شدن",
    text: "سرویس دوره‌ای، بیمه، معاینه‌ی فنی و سوخت زیر نظر است و هشدارها به‌موقع می‌رسند.",
    cols: ["مورد", "خودرو", "سررسید", "اولویت"],
    stats: [["red", "۲", "سررسید فوری"], ["orange", "۳", "نزدیک سررسید"], ["green", "۱۴", "برنامه‌ریزی‌شده"]],
    rows: [
      ["بیمه‌ی شخص ثالث", "ون ۲۱۱", "۹ روز", "red", "فوری"],
      ["تعویض روغن", "وانت ۳۲۰", "۴۲۰ کیلومتر", "orange", "نزدیک"],
      ["معاینه‌ی فنی", "سواری ۱۱۷", "۲۴ روز", "yellow", "نزدیک"],
      ["لاستیک", "سواری ۱۰۴", "۸٬۰۰۰ کیلومتر", "green", "عادی"],
    ],
  },
];

const pad = (n) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2 });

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
    <div className="modules-window" data-in>
      <div className="window-bar" aria-hidden="true">
        <span className="win-dots"><i className="tone-red" /><i className="tone-yellow" /><i className="tone-green" /></span>
        <span className="win-address"><Icon name="shield" size={13} /> پنل روبان <b>/</b> {m.tab}</span>
        <span className="win-live"><i /> داده‌ی نمایشی</span>
      </div>

      <div className="modules">
        <div className="tabs" role="tablist" aria-label="بخش‌های سامانه" onKeyDown={onKey}>
          {M.map((x, i) => (
            <button
              key={x.id}
              id={`tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="module-panel"
              tabIndex={i === active ? 0 : -1}
              style={{ "--c": `var(--${x.tone})` }}
              onClick={() => setActive(i)}
            >
              <span className="tab-ic"><Icon name={x.icon} size={21} /></span>
              <span className="tab-copy"><b>{x.tab}</b><small>{x.title}</small></span>
              <Icon name="arrow" size={16} />
            </button>
          ))}
        </div>

        <div className="panel" id="module-panel" role="tabpanel" aria-labelledby={`tab-${m.id}`} key={m.id} style={{ "--c": `var(--${m.tone})` }}>
          <span className="panel-beam" aria-hidden="true" />
          <div className="panel-head">
            <div>
              <span className="panel-kicker">ماژول {pad(active + 1)} از {pad(M.length)}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </div>
            <span className="panel-ic" aria-hidden="true"><Icon name={m.icon} size={26} /></span>
          </div>

          <div className="panel-stats">
            {m.stats.map(([tone, value, label], i) => (
              <div className="pstat" key={label} style={{ "--c": `var(--${tone})`, "--d": `${i * 90}ms` }}>
                <span className="pstat-top"><i />{label}</span>
                <b>{value}</b>
                <span className="pstat-bar" aria-hidden="true"><i /></span>
              </div>
            ))}
          </div>

          <div className="table-scroll">
            <table>
              <thead><tr>{m.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {m.rows.map(([a, b, c, color, state], i) => (
                  <tr key={a} style={{ "--c": `var(--${color})`, "--d": `${i * 70}ms` }}>
                    <td>{a}</td><td>{b}</td><td>{c}</td><td><span className="tag">{state}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="panel-foot">
            <span><i /> به‌روزرسانی زنده</span>
            <small>{m.rows.length.toLocaleString("fa-IR")} رکورد نمایشی در این نمای نمونه</small>
          </div>
        </div>
      </div>
    </div>
  );
}
