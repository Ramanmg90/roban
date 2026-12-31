"use client";

import Link from "next/link";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_PLAN_IDS, ORG_STATUS, TIME_LABEL, TODAY_LABEL, dueLabel, fa, orgNeedsAttention } from "./data";
import { BTN_GHOST, BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, CardHead, PageHeader, Pill, toneOf } from "./ui";

const STATUS_ORDER = ["active", "trial", "suspended"];

// نمای کلی مدیر کل: فقط سطح پلتفرم (سازمان‌ها، طرح‌ها و اشتراک‌ها) — بدون جزئیات عملیاتی ناوگان.
export default function AdminHome() {
  const { orgs, audit, base } = usePanel();
  const total = orgs.length;
  const counts = {
    active: orgs.filter((o) => o.status === "active").length,
    trial: orgs.filter((o) => o.status === "trial").length,
    suspended: orgs.filter((o) => o.status === "suspended").length,
  };
  const renewSoon = orgs.filter((o) => o.status !== "suspended" && o.daysLeft <= 14).length;

  const kpis = [
    { key: "active", tone: "green", label: "سازمان‌های فعال", value: counts.active, icon: "check", sub: "اشتراک جاری" },
    { key: "trial", tone: "yellow", label: "دوره آزمایشی", value: counts.trial, icon: "layers", sub: "در حال ارزیابی" },
    { key: "suspended", tone: "red", label: "معلق", value: counts.suspended, icon: "warning", sub: "دسترسی بسته" },
    { key: "renew", tone: "orange", label: "نیازمند تمدید", value: renewSoon, icon: "calendar_today", sub: "کمتر از ۱۵ روز" },
  ];

  const flow = STATUS_ORDER.map((id) => ({ id, ...ORG_STATUS[id], value: counts[id] }));
  const attention = orgs.filter(orgNeedsAttention).sort((a, b) => a.daysLeft - b.daysLeft);
  const totalVehicles = orgs.reduce((sum, o) => sum + o.vehicles, 0);
  const plans = ORG_PLAN_IDS.map((id) => {
    const meta = ORG_PLANS[id];
    const list = orgs.filter((o) => o.plan === id);
    return {
      id,
      ...meta,
      count: list.length,
      vehicles: list.reduce((sum, o) => sum + o.vehicles, 0),
    };
  });

  return (
    <>
      <PageHeader
        kicker="پلتفرم روبان"
        accent="yellow"
        title="سازمان‌های مشترک در یک نگاه"
        desc={`${TODAY_LABEL} · ${TIME_LABEL} — ${fa(total)} سازمان از روبان استفاده می‌کنند؛ طرح، اشتراک و دسترسی‌شان را از این‌جا کنترل کنید.`}
        actions={
          <>
            <Link href={`${base}/orgs`} className={BTN_SECONDARY_SM}>
              مدیریت سازمان‌ها <MIcon name="business" size={16} />
            </Link>
            <Link href={`${base}/orgs#new`} className={BTN_PRIMARY_SM}>
              افزودن سازمان <MIcon name="add" size={17} />
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی وضعیت سازمان‌ها">
        {kpis.map((k) => {
          const t = toneOf(k.tone);
          const pct = total ? Math.round((k.value / total) * 100) : 0;
          return (
            <article key={k.key} className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container p-5">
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
                <b className={`font-display text-display-md tabular-nums ${t.text}`}>{fa(k.value)}</b>
                <em className="font-body text-body-sm not-italic text-on-surface-variant">سازمان</em>
              </div>
              <small className="font-body text-body-sm text-on-surface-variant">{k.sub}</small>
              <span className="block h-1.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                <i className={`block h-full rounded-full ${t.bar}`} style={{ width: `${pct}%` }} />
              </span>
            </article>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card aria-labelledby="pn-org-flow-title">
          <CardHead
            id="pn-org-flow-title"
            title="ترکیب وضعیت سازمان‌ها"
            desc={`${fa(total)} سازمان · امروز`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(total ? Math.round((counts.active / total) * 100) : 0)}٪ فعال</span>}
          />
          <div className="flex flex-col gap-5 p-5">
            <div className="flex h-3 gap-1 overflow-hidden rounded-full" aria-hidden="true">
              {flow.map((f) => (
                <i key={f.id} className={`h-full rounded-full ${toneOf(f.tone).bar}`} style={{ flexGrow: Math.max(f.value, 0.001) }} />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {flow.map((f) => {
                const t = toneOf(f.tone);
                return (
                  <span key={f.id} className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
                    <i className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" />
                    {f.label}
                    <b className="font-label text-label-md text-on-surface tabular-nums">{fa(f.value)}</b>
                  </span>
                );
              })}
            </div>
            <p className="flex items-start gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-on-surface-variant">
              <MIcon name="info" size={15} className="mt-0.5 text-primary" />
              {fa(counts.trial)} سازمان در دوره‌ی آزمایشی است و {fa(counts.suspended)} سازمان به‌دلیل بدهی یا درخواست خودشان معلق شده‌اند؛ تعلیق، دسترسی سازمان و مدیرانش را می‌بندد.
            </p>
          </div>
        </Card>

        <Card aria-labelledby="pn-plan-title">
          <CardHead
            id="pn-plan-title"
            title="توزیع طرح‌ها"
            desc={`${fa(totalVehicles)} خودرو در مجموع سازمان‌ها`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(total)} سازمان</span>}
          />
          <div className="flex flex-col gap-5 p-5">
            <div className="flex flex-col gap-3">
              {plans.map((p) => {
                const t = toneOf(p.tone);
                const pct = total ? Math.round((p.count / total) * 100) : 0;
                return (
                  <div key={p.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <b className={`font-label text-label-lg ${t.text}`}>{p.label}</b>
                      <small className="font-body text-body-sm text-on-surface-variant tabular-nums">{fa(p.count)} سازمان · {fa(p.vehicles)} خودرو</small>
                    </div>
                    <span className="block h-2 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                      <i className={`block h-full rounded-full ${t.bar}`} style={{ width: `${pct}%` }} />
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="flex items-start gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-on-surface-variant">
              <MIcon name="info" size={15} className="mt-0.5 text-primary" />
              ظرفیت هر طرح: پایه تا ۱۵ خودرو، حرفه‌ای تا ۶۰ خودرو و سازمانی تا ۳۰۰ خودرو.
            </p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card aria-labelledby="pn-org-attention-title">
          <CardHead
            id="pn-org-attention-title"
            title="سازمان‌های نیازمند توجه"
            desc={attention.length ? `${fa(attention.length)} مورد معلق یا نزدیک به پایان اشتراک` : "همه‌ی سازمان‌ها وضعیت مناسبی دارند"}
            aside={
              <Link href={`${base}/orgs`} className={BTN_GHOST}>
                همه‌ی سازمان‌ها <MIcon name="arrow_back" size={15} />
              </Link>
            }
          />
          <div className="divide-y divide-outline-variant/70">
            {attention.length === 0 && (
              <p className="px-5 py-6 text-center font-body text-body-sm text-on-surface-variant">در حال حاضر سازمانی نیازمند اقدام نیست.</p>
            )}
            {attention.map((o) => {
              const suspended = o.status === "suspended";
              const tone = suspended ? "red" : "orange";
              const t = toneOf(tone);
              return (
                <div key={o.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                    <MIcon name={suspended ? "warning" : "calendar_today"} size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate font-label text-label-lg text-on-surface">{o.name}</b>
                    <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">طرح {ORG_PLANS[o.plan]?.label || "—"} · تمدید: {dueLabel(o.daysLeft)}</small>
                  </div>
                  <Pill tone={tone} dot>{suspended ? ORG_STATUS[o.status]?.label : "تمدید نزدیک"}</Pill>
                </div>
              );
            })}
          </div>
        </Card>

        <Card aria-labelledby="pn-platform-feed-title">
          <CardHead
            id="pn-platform-feed-title"
            title="آخرین رویدادهای پلتفرم"
            desc="اقدام‌های اخیر مدیر کل"
            aside={
              <Link href={`${base}/audit`} className={BTN_GHOST}>
                گزارش کامل <MIcon name="arrow_back" size={15} />
              </Link>
            }
          />
          <div className="divide-y divide-outline-variant/70">
            {audit.slice(0, 4).map((a) => {
              const t = toneOf(a.tone || "muted");
              return (
                <div key={a.id} className="flex items-start gap-3 px-5 py-3">
                  <i className={`mt-2 h-2 w-2 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <b className="block font-label text-label-md text-on-surface">{a.action}</b>
                    <small className="block truncate font-body text-body-sm text-on-surface-variant tabular-nums">{a.target} · {a.time}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
