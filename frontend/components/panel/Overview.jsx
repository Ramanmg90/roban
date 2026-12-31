"use client";

import Link from "next/link";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import {
  FLEET_COUNTS, FLEET_TOTAL, MISSION_STATUS, TIME_LABEL, TODAY_LABEL, WEEK_CHART, fa,
} from "./data";
import { BTN_GHOST, BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, CardHead, PageHeader, Pill, toneOf } from "./ui";

const KPI_DEFS = [
  { tone: "green", label: "آماده", sub: "از ۴۸ خودرو", icon: "check_circle" },
  { tone: "yellow", label: "در مأموریت", sub: "در حال انجام", icon: "route" },
  { tone: "orange", label: "سرویس", sub: "نیاز به بررسی", icon: "build" },
  { tone: "red", label: "هشدار", sub: "نیازمند اقدام", icon: "warning" },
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
      <PageHeader
        kicker="نمای کلی"
        title="وضعیت ناوگان در یک نگاه"
        desc={`${TODAY_LABEL} · ${TIME_LABEL} — وضعیت زنده‌ی خودروها، مأموریت‌ها و سررسیدهای پیش رو.`}
        actions={
          <>
            <Link href={`${base}/vehicles`} className={BTN_SECONDARY_SM}>
              مشاهده‌ی خودروها <MIcon name="directions_car" size={16} />
            </Link>
            <Link href={`${base}/missions#new`} className={BTN_PRIMARY_SM}>
              ثبت مأموریت <MIcon name="add" size={17} />
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی وضعیت ناوگان">
        {KPI_DEFS.map((k) => {
          const value = FLEET_COUNTS[k.tone];
          const t = toneOf(k.tone);
          return (
            <article key={k.tone} className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-label text-label-md text-on-surface-variant">
                  <i className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" />
                  {k.label}
                </span>
                <span className={`grid h-8 w-8 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                  <MIcon name={k.icon} size={16} />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <b className={`font-display text-display-md tabular-nums ${t.text}`}>{fa(value)}</b>
                <em className="font-body text-body-sm not-italic text-on-surface-variant">خودرو</em>
              </div>
              <small className="font-body text-body-sm text-on-surface-variant">{k.sub}</small>
              <span className="block h-1.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                <i className={`block h-full rounded-full ${t.bar}`} style={{ width: `${Math.round((value / FLEET_TOTAL) * 100)}%` }} />
              </span>
            </article>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card aria-labelledby="pn-flow-title">
          <CardHead
            id="pn-flow-title"
            title="ترکیب وضعیت ناوگان"
            desc={`${fa(FLEET_TOTAL)} خودرو · امروز`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(readyPct)}٪ آمادگی</span>}
          />
          <div className="flex flex-col gap-5 p-5">
            <div className="flex h-3 gap-1 overflow-hidden rounded-full" aria-hidden="true">
              {FLOW.map((f) => (
                <i key={f.tone} className={`h-full rounded-full ${toneOf(f.tone).bar}`} style={{ flexGrow: f.value }} />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {FLOW.map((f) => (
                <span key={f.tone} className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
                  <i className={`h-1.5 w-1.5 rounded-full ${toneOf(f.tone).dot}`} aria-hidden="true" />
                  {f.label}
                  <b className="font-label text-label-md text-on-surface tabular-nums">{fa(f.value)}</b>
                </span>
              ))}
            </div>
            <p className="flex items-start gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-on-surface-variant">
              <MIcon name="info" size={15} className="mt-0.5 text-primary" />
              {fa(FLEET_COUNTS.green)} خودرو آماده‌ی تخصیص به مأموریت‌های جدید هستند؛ {fa(FLEET_COUNTS.orange + FLEET_COUNTS.red)} مورد نیازمند بررسی فنی است.
            </p>
          </div>
        </Card>

        <Card aria-labelledby="pn-week-title">
          <CardHead
            id="pn-week-title"
            title="مأموریت‌های هفته"
            desc="شنبه تا پنج‌شنبه"
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(weekTotal)} مأموریت</span>}
          />
          <div className="flex h-[188px] items-end justify-between gap-3 p-5" role="img" aria-label={`نمودار مأموریت‌های هفته؛ مجموع ${fa(weekTotal)} مأموریت`}>
            {WEEK_CHART.map((d) => {
              const t = toneOf(d.tone);
              return (
                <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <em className="font-mono text-mono-sm not-italic text-on-surface-variant tabular-nums">{fa(d.value)}</em>
                  <span className="flex w-full max-w-8 flex-1 items-end overflow-hidden rounded-md bg-surface-container-low" aria-hidden="true">
                    <i className={`block w-full rounded-md ${t.bar}`} style={{ height: `${Math.round((d.value / 7) * 100)}%` }} />
                  </span>
                  <small className="font-label text-label-sm text-on-surface-variant">{d.day}</small>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card aria-labelledby="pn-today-title" className="xl:col-span-2">
          <CardHead
            id="pn-today-title"
            title="مأموریت‌های امروز"
            desc={`${fa(active.length)} مأموریت فعال در جریان است`}
            aside={
              <Link href={`${base}/missions`} className={BTN_GHOST}>
                همه‌ی مأموریت‌ها <MIcon name="arrow_back" size={15} />
              </Link>
            }
          />
          <div className="divide-y divide-outline-variant/70">
            {active.length === 0 && (
              <p className="px-5 py-6 text-center font-body text-body-sm text-on-surface-variant">مأموریت فعالی برای امروز ثبت نشده است.</p>
            )}
            {active.map((m) => {
              const st = MISSION_STATUS[m.status];
              const t = toneOf(st.tone);
              return (
                <div key={m.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                    <MIcon name="route" size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate font-label text-label-lg text-on-surface">
                      {m.title} <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">#{fa(m.id)}</span>
                    </b>
                    <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">{m.time} · {m.vehicle} · {m.requester}</small>
                  </div>
                  <Pill tone={st.tone} dot>{st.label}</Pill>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card aria-labelledby="pn-alerts-title">
            <CardHead
              id="pn-alerts-title"
              title="هشدارها و سررسیدها"
              desc="موارد نیازمند اقدام"
              aside={
                <Link href={`${base}/maintenance`} className={BTN_GHOST}>
                  مدیریت <MIcon name="arrow_back" size={15} />
                </Link>
              }
            />
            <div className="divide-y divide-outline-variant/70">
              {alerts.map((a) => {
                const t = toneOf(a.tone);
                return (
                  <div key={a.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                      <MIcon name="build" size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate font-label text-label-md text-on-surface">{a.title}</b>
                      <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">{a.vehicle} · {a.due}</small>
                    </div>
                    <Pill tone={a.tone} dot>{a.urgencyLabel}</Pill>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card aria-labelledby="pn-feed-title">
            <CardHead
              id="pn-feed-title"
              title="رویدادهای اخیر"
              desc="آخرین تغییرات ناوگان"
              aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant">امروز</span>}
            />
            <div className="divide-y divide-outline-variant/70">
              {feed.slice(0, 4).map((f) => {
                const t = toneOf(f.tone);
                return (
                  <div key={f.id} className="flex items-start gap-3 px-5 py-3">
                    <i className={`mt-2 h-2 w-2 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <b className="block font-label text-label-md text-on-surface">{f.title}</b>
                      <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">{f.sub}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
