"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

const TABS = [
  { id: "home", icon: "home", label: "خانه" },
  { id: "cars", icon: "car", label: "خودروها" },
  { id: "trips", icon: "route", label: "مأموریت‌ها" },
];

const KPIS = [
  ["green", "۳۱", "آماده"],
  ["yellow", "۱۲", "مأموریت"],
  ["orange", "۳", "سرویس"],
  ["red", "۲", "هشدار"],
];

const CHART = [
  ["ش", 57, "orange"],
  ["ی", 86, "yellow"],
  ["د", 71, "green"],
  ["س", 100, "yellow"],
  ["چ", 57, "orange"],
  ["پ", 29, "green"],
];

const FILTERS = [
  ["همه", "۴۸"],
  ["آماده", "۳۱"],
  ["مأموریت", "۱۲"],
  ["سرویس", "۵"],
];

const CARS = [
  ["سواری ۱۰۴", "ر. احمدی · ۰۸:۳۰", "green", "آماده"],
  ["ون ۲۱۱", "م. کریمی · ۰۹:۱۵", "yellow", "در مأموریت"],
  ["وانت ۳۲۰", "ح. رضایی · ۱۱:۰۰", "orange", "نیاز به سرویس"],
  ["سواری ۱۱۷", "س. مرادی · ۱۲:۴۰", "red", "هشدار"],
  ["سواری ۱۳۲", "ن. صادقی · ۱۳:۲۰", "green", "آماده"],
  ["مینی‌بوس ۴۰۲", "ع. موسوی · ۱۴:۰۰", "yellow", "در مأموریت"],
];

const TRIPS = [
  ["جلسه در استانداری", "۰۹:۰۰ · سواری ۱۰۴"],
  ["تحویل اسناد", "۱۱:۳۰ · در انتظار خودرو"],
  ["بازدید پروژه", "۱۳:۰۰ · مینی‌بوس ۴۰۲"],
];

function StatusIcons() {
  return (
    <span className="status-icons" aria-hidden="true">
      <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
        <rect x="0" y="7" width="3" height="4" rx="1" />
        <rect x="4.300" y="5" width="3" height="6" rx="1" />
        <rect x="8.600" y="2.500" width="3" height="8.500" rx="1" />
        <rect x="13" y="0" width="3" height="11" rx="1" />
      </svg>
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round">
        <path d="M.800 3.700a9.700 9.700 0 0113.400 0M3 6a6.400 6.400 0 019 0" />
        <circle cx="7.500" cy="9.200" r="1.300" fill="currentColor" stroke="none" />
      </svg>
      <span className="batt"><i /></span>
    </span>
  );
}

export default function Phone() {
  const [tab, setTab] = useState("home");
  const [approved, setApproved] = useState([]);
  const doneCount = approved.filter((a) => TRIPS.some(([t]) => t === a)).length;
  const stage = useRef(null);

  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    const host = el.closest(".hero");
    if (!host) return;
    let raf = 0;
    let pending = null;
    const apply = () => {
      raf = 0;
      const e = pending;
      pending = null;
      if (!e) return;
      const r = host.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", `${x * 9}deg`);
      el.style.setProperty("--rx", `${-y * 4.5}deg`);
    };
    const move = (e) => {
      pending = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      pending = null;
      cancelAnimationFrame(raf);
      raf = 0;
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="phone-stage" ref={stage}>
      <span className="phone-aura" aria-hidden="true" />
      <span className="phone-ring" aria-hidden="true" />
      <span className="phone-ring phone-ring-2" aria-hidden="true" />
      <span className="stage-dot sd-1" aria-hidden="true" />
      <span className="stage-dot sd-2" aria-hidden="true" />
      <span className="stage-dot sd-3" aria-hidden="true" />
      <span className="stage-shadow" aria-hidden="true" />

      <div className="phone-tilt">
        <div className="phone">
          <span className="phone-btn pb-1" aria-hidden="true" />
          <span className="phone-btn pb-2" aria-hidden="true" />
          <span className="phone-btn pb-3" aria-hidden="true" />
          <span className="phone-btn pb-4" aria-hidden="true" />
          <span className="phone-btn pb-5" aria-hidden="true" />
          <span className="phone-band b1" aria-hidden="true" />
          <span className="phone-band b2" aria-hidden="true" />
          <span className="phone-band b3" aria-hidden="true" />
          <span className="phone-band b4" aria-hidden="true" />

          <div className="phone-face">
            <div className="phone-screen" role="group" aria-label="پیش‌نمایش تعاملی پنل روبان با داده‌ی نمایشی">
              <span className="screen-glare" aria-hidden="true" />

              <div className="status-bar">
                <span className="status-time">۹:۴۱</span>
                <span className="dynamic-island" aria-hidden="true"><i /></span>
                <StatusIcons />
              </div>

              <div className="app-head">
                <div className="app-user">
                  <span className="avatar" aria-hidden="true"><Icon name="user" size={17} /><i className="avatar-dot" /></span>
                  <div>
                    <small>سه‌شنبه ۸ دی</small>
                    <b>ناوگان امروز</b>
                  </div>
                </div>
                <span className="app-bell" aria-hidden="true"><Icon name="bell" size={16} /><i>۳</i></span>
              </div>

              <div className={`app-body app-body-${tab}`} key={tab}>
                {tab === "home" && (
                  <>
                    <div className="app-search" aria-hidden="true">
                      <Icon name="search" size={15} />
                      <span>جست‌وجوی خودرو، راننده یا مأموریت</span>
                      <b><Icon name="sliders" size={13} /></b>
                    </div>

                    <div className="fleet-summary">
                      <div className="fs-head">
                        <small>وضعیت کل ناوگان</small>
                        <span>۷ روز اخیر</span>
                      </div>
                      <div className="fs-main">
                        <div className="fs-copy">
                          <strong>۴۸<em>خودرو</em></strong>
                          <span className="fs-ready"><i />۹۶٪ آمادگی</span>
                        </div>
                        <svg className="fs-spark" viewBox="0 0 120 56" aria-hidden="true">
                          <defs>
                            <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0" stopColor="#e6b84c" stopOpacity=".34" />
                              <stop offset="1" stopColor="#e6b84c" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path className="spark-fill" d="M2 44C14 40 18 30 30 32S46 44 58 34 74 12 88 20 104 30 118 8V56H2Z" fill="url(#spark-fill)" />
                          <path className="spark-line" pathLength="1" d="M2 44C14 40 18 30 30 32S46 44 58 34 74 12 88 20 104 30 118 8" fill="none" stroke="#f0c66a" strokeWidth="2.2" strokeLinecap="round" />
                          <circle className="spark-dot" cx="118" cy="8" r="3.6" fill="#f0c66a" stroke="#17161a" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>

                    <div className="kpis">
                      {KPIS.map(([tone, value, label]) => (
                        <div className="kpi" key={label} style={{ "--c": `var(--${tone})` }}>
                          <b>{value}</b>
                          <small><i />{label}</small>
                        </div>
                      ))}
                    </div>

                    <div className="app-card chart-card">
                      <div className="app-card-head">
                        <div><b>مأموریت‌های هفته</b><small>شنبه تا پنج‌شنبه</small></div>
                        <span className="app-chip">۲۸ مأموریت</span>
                      </div>
                      <div className="chart-plot">
                        <span className="chart-grid" aria-hidden="true"><i /><i /><i /></span>
                        <div className="bars">
                          {CHART.map(([day, value, tone], i) => (
                            <div className="bar-col" key={day}>
                              <span className="bar-track">
                                <i style={{ "--h": `${value}%`, "--c": `var(--${tone})`, animationDelay: `${i * 75}ms` }} />
                              </span>
                              <small>{day}</small>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="app-alert" style={{ "--c": "var(--red)" }}>
                      <span className="app-alert-ic" aria-hidden="true"><Icon name="bell" size={15} /></span>
                      <div><b>بیمه‌ی ون ۲۱۱</b><small>۹ روز تا پایان اعتبار</small></div>
                      <em>مهلت</em>
                    </div>
                  </>
                )}

                {tab === "cars" && (
                  <>
                    <div className="app-list-head"><b>ناوگان من</b><span className="app-chip">۶ از ۴۸</span></div>
                    <div className="filter-row" aria-hidden="true">
                      {FILTERS.map(([label, n], i) => (
                        <span className={i === 0 ? "on" : ""} key={label}>{label}<b>{n}</b></span>
                      ))}
                    </div>
                    <div className="car-list">
                      {CARS.map(([name, driver, tone, status]) => (
                        <div className="car-row" key={name} style={{ "--c": `var(--${tone})` }}>
                          <span className="car-ic" aria-hidden="true"><Icon name="car" size={17} /></span>
                          <div className="car-info"><b>{name}</b><small>{driver}</small></div>
                          <span className="status-pill">{status}</span>
                        </div>
                      ))}
                    </div>
                    <div className="list-foot"><i />به‌روزرسانی لحظه‌ای</div>
                  </>
                )}

                {tab === "trips" && (
                  <>
                    <div className="app-list-head"><b>مأموریت‌های امروز</b><span className="app-chip">۳ درخواست</span></div>
                    <div className="trip-list">
                      {TRIPS.map(([title, meta]) => {
                        const done = approved.includes(title);
                        return (
                          <div className="trip-card" key={title} style={{ "--c": done ? "var(--green)" : "var(--yellow)" }}>
                            <div className="trip-top">
                              <span className="trip-ic" aria-hidden="true"><Icon name={done ? "check" : "route"} size={16} /></span>
                              <div><b>{title}</b><small>{meta}</small></div>
                            </div>
                            {done ? (
                              <span className="trip-done"><Icon name="check" size={14} /> تأیید شد</span>
                            ) : (
                              <button type="button" onClick={() => setApproved((prev) => [...prev, title])}>
                                تأیید درخواست <Icon name="arrow" size={14} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="trip-progress" aria-hidden="true">
                      <div className="tp-copy"><span>پیشرفت تأییدها</span><b>{doneCount.toLocaleString("fa-IR")} از {TRIPS.length.toLocaleString("fa-IR")}</b></div>
                      <span className="tp-bar"><i style={{ "--w": `${(doneCount / TRIPS.length) * 100}%` }} /></span>
                    </div>
                    <div className="trip-add" aria-hidden="true"><Icon name="plus" size={14} /> ثبت مأموریت جدید</div>
                  </>
                )}
              </div>

              <nav className="app-nav" aria-label="منوی پیش‌نمایش">
                {TABS.map(({ id, icon, label }) => (
                  <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                    <span className="nav-ic"><Icon name={icon} size={18} /></span>
                    <small>{label}</small>
                  </button>
                ))}
              </nav>
              <span className="home-ind" aria-hidden="true" />
            </div>
            <span className="phone-glare" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="phone-float float-a">
        <span className="float-ic tone-green" aria-hidden="true"><Icon name="check" size={16} /></span>
        <div className="float-copy"><b>مأموریت تأیید شد</b><small>سواری ۱۰۴ تخصیص یافت</small></div>
        <span className="float-when">الان</span>
      </div>

      <div className="phone-float float-b">
        <span className="float-ic tone-orange" aria-hidden="true"><Icon name="wrench" size={16} /></span>
        <div className="float-copy"><b>یادآور سرویس</b><small>وانت ۳۲۰ · تعویض روغن</small></div>
      </div>

      <div className="phone-float float-c">
        <span className="float-ic tone-yellow" aria-hidden="true"><Icon name="spark" size={16} /></span>
        <div className="float-copy"><b>درخواست جدید ثبت شد</b><small>سواری ۱۱۷ · مقصد: نمایشگاه</small></div>
      </div>
    </div>
  );
}
