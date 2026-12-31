"use client";

import Link from "next/link";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import {
  FLEET_COUNTS, FLEET_TOTAL, MISSION_STATUS, TIME_LABEL, TODAY_LABEL, WEEK_CHART, fa,
} from "./data";

const KPI_DEFS = [
  { tone: "green", label: "آماده", sub: "از ۴۸ خودرو", icon: "check" },
  { tone: "yellow", label: "در مأموریت", sub: "در حال انجام", icon: "route" },
  { tone: "orange", label: "سرویس", sub: "نیاز به بررسی", icon: "wrench" },
  { tone: "red", label: "هشدار", sub: "نیازمند اقدام", icon: "alert" },
];

const FLOW = [
  { tone: "green", label: "آماده", value: FLEET_COUNTS.green },
  { tone: "yellow", label: "در مأموریت", value: FLEET_COUNTS.yellow },
  { tone: "orange", label: "سرویس", value: FLEET_COUNTS.orange },
  { tone: "red", label: "هشدار", value: FLEET_COUNTS.red },
];

const URGENCY_RANK = { urgent: 0, soon: 1, normal: 2 };

export default function Overview() {
  const { missions, feed, maintenance, base } = usePanel();
  const active = missions
    .filter((m) => m.date === "امروز" && ["pending", "inprogress", "approved"].includes(m.status))
    .slice(0, 5);
  const alerts = [...maintenance]
    .filter((m) => !m.done)
    .sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency])
    .slice(0, 3);
  const weekTotal = WEEK_CHART.reduce((sum, d) => sum + d.value, 0);
  const readyPct = Math.round((FLEET_COUNTS.green / FLEET_TOTAL) * 100);

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> نمای کلی</span>
          <h1>وضعیت ناوگان در یک نگاه</h1>
          <p>{TODAY_LABEL} · {TIME_LABEL} — وضعیت زنده‌ی خودروها، مأموریت‌ها و سررسیدهای پیش رو.</p>
        </div>
        <div className="pn-actions">
          <Link href={`${base}/vehicles`} className="btn small line">
            مشاهده‌ی خودروها <Icon name="car" size={17} />
          </Link>
          <Link href={`${base}/missions#new`} className="btn small primary">
            ثبت مأموریت <Icon name="plus" size={17} />
          </Link>
        </div>
      </div>

      <section className="pn-kpis" aria-label="خلاصه‌ی وضعیت ناوگان">
        {KPI_DEFS.map((k) => {
          const value = FLEET_COUNTS[k.tone];
          return (
            <article className={`pn-kpi tone-${k.tone}`} key={k.tone}>
              <div className="pn-kpi-top">
                <span><i aria-hidden="true" />{k.label}</span>
                <span className="pn-kpi-ic" aria-hidden="true"><Icon name={k.icon} size={17} /></span>
              </div>
              <div className="pn-kpi-val">
                <b>{fa(value)}</b>
                <em>خودرو</em>
              </div>
              <small>{k.sub}</small>
              <span className="pn-kpi-bar" aria-hidden="true"><i style={{ "--w": `${Math.round((value / FLEET_TOTAL) * 100)}%` }} /></span>
            </article>
          );
        })}
      </section>

      <div className="pn-row pn-row-2">
        <section className="pn-card" aria-labelledby="pn-flow-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-flow-title">ترکیب وضعیت ناوگان</h2>
              <p>{fa(FLEET_TOTAL)} خودرو · امروز</p>
            </div>
            <span className="pn-chip-static">{fa(readyPct)}٪ آمادگی</span>
          </div>
          <div className="pn-flow-track" aria-hidden="true">
            {FLOW.map((f) => (
              <i key={f.tone} className={`tone-${f.tone}`} style={{ flexGrow: f.value }} />
            ))}
          </div>
          <div className="pn-flow-legend">
            {FLOW.map((f) => (
              <span key={f.tone} className={`tone-${f.tone}`}>
                <i aria-hidden="true" />{f.label} <b>{fa(f.value)}</b>
              </span>
            ))}
          </div>
          <p className="pn-flow-note">
            <Icon name="info" size={15} />
            {fa(FLEET_COUNTS.green)} خودرو آماده‌ی تخصیص به مأموریت‌های جدید هستند؛ {fa(FLEET_COUNTS.orange + FLEET_COUNTS.red)} مورد نیازمند بررسی فنی است.
          </p>
        </section>

        <section className="pn-card" aria-labelledby="pn-week-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-week-title">مأموریت‌های هفته</h2>
              <p>شنبه تا پنج‌شنبه</p>
            </div>
            <span className="pn-chip-static">{fa(weekTotal)} مأموریت</span>
          </div>
          <div className="pn-chart" role="img" aria-label={`نمودار مأموریت‌های هفته؛ مجموع ${fa(weekTotal)} مأموریت`}>
            {WEEK_CHART.map((d) => (
              <div className="pn-chart-col" key={d.day}>
                <em>{fa(d.value)}</em>
                <span className={`pn-chart-track tone-${d.tone}`}>
                  <i style={{ "--h": `${Math.round((d.value / 7) * 100)}%` }} />
                </span>
                <small>{d.day}</small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="pn-row pn-row-3">
        <section className="pn-card" aria-labelledby="pn-today-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-today-title">مأموریت‌های امروز</h2>
              <p>{fa(active.length)} مأموریت فعال در جریان است</p>
            </div>
            <Link href={`${base}/missions`} className="pn-more">همه‌ی مأموریت‌ها <Icon name="arrow" size={14} /></Link>
          </div>
          <div className="pn-mlist">
            {active.length === 0 && (
              <p className="pn-empty-inline">مأموریت فعالی برای امروز ثبت نشده است.</p>
            )}
            {active.map((m) => {
              const st = MISSION_STATUS[m.status];
              return (
                <div className={`pn-mrow tone-${st.tone}`} key={m.id}>
                  <span className="pn-mrow-ic" aria-hidden="true"><Icon name="route" size={17} /></span>
                  <div className="pn-mrow-txt">
                    <b>{m.title} <span className="pn-id">#{fa(m.id)}</span></b>
                    <small>{m.time} · {m.vehicle} · {m.requester}</small>
                  </div>
                  <span className="pn-pill"><i aria-hidden="true" />{st.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="pn-stack">
          <section className="pn-card" aria-labelledby="pn-alerts-title">
            <div className="pn-card-head">
              <div>
                <h2 id="pn-alerts-title">هشدارها و سررسیدها</h2>
                <p>موارد نیازمند اقدام</p>
              </div>
              <Link href={`${base}/maintenance`} className="pn-more">مدیریت <Icon name="arrow" size={14} /></Link>
            </div>
            <div className="pn-alert-list">
              {alerts.map((a) => (
                <div className={`pn-alert-row tone-${a.tone}`} key={a.id}>
                  <span className="pn-alert-ic" aria-hidden="true"><Icon name="wrench" size={16} /></span>
                  <div>
                    <b>{a.title}</b>
                    <small>{a.vehicle} · {a.due}</small>
                  </div>
                  <span className="pn-pill"><i aria-hidden="true" />{a.urgencyLabel}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="pn-card" aria-labelledby="pn-feed-title">
            <div className="pn-card-head">
              <div>
                <h2 id="pn-feed-title">رویدادهای اخیر</h2>
                <p>آخرین تغییرات ناوگان</p>
              </div>
              <span className="pn-chip-static">امروز</span>
            </div>
            <div className="pn-feed-list">
              {feed.slice(0, 4).map((f) => (
                <div className={`pn-feed-row tone-${f.tone}`} key={f.id}>
                  <i aria-hidden="true" />
                  <div>
                    <b>{f.title}</b>
                    <small>{f.sub}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
