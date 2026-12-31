"use client";

import Link from "next/link";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_PLAN_IDS, ORG_STATUS, TIME_LABEL, TODAY_LABEL, dueLabel, fa, orgNeedsAttention } from "./data";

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
    { key: "suspended", tone: "red", label: "معلق", value: counts.suspended, icon: "alert", sub: "دسترسی بسته" },
    { key: "renew", tone: "orange", label: "نیازمند تمدید", value: renewSoon, icon: "calendar", sub: "کمتر از ۱۵ روز" },
  ];

  const flow = STATUS_ORDER.map((id) => ({ id, ...ORG_STATUS[id], value: counts[id] }));

  const attention = orgs
    .filter(orgNeedsAttention)
    .sort((a, b) => a.daysLeft - b.daysLeft);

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
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> پلتفرم روبان</span>
          <h1>سازمان‌های مشترک در یک نگاه</h1>
          <p>{TODAY_LABEL} · {TIME_LABEL} — {fa(total)} سازمان از روبان استفاده می‌کنند؛ طرح، اشتراک و دسترسی‌شان را از این‌جا کنترل کنید.</p>
        </div>
        <div className="pn-actions">
          <Link href={`${base}/orgs`} className="btn small line">
            مدیریت سازمان‌ها <Icon name="building" size={17} />
          </Link>
          <Link href={`${base}/orgs#new`} className="btn small primary">
            افزودن سازمان <Icon name="plus" size={17} />
          </Link>
        </div>
      </div>

      <section className="pn-kpis" aria-label="خلاصه‌ی وضعیت سازمان‌ها">
        {kpis.map((k) => (
          <article className={`pn-kpi tone-${k.tone}`} key={k.key}>
            <div className="pn-kpi-top">
              <span><i aria-hidden="true" />{k.label}</span>
              <span className="pn-kpi-ic" aria-hidden="true"><Icon name={k.icon} size={17} /></span>
            </div>
            <div className="pn-kpi-val">
              <b>{fa(k.value)}</b>
              <em>سازمان</em>
            </div>
            <small>{k.sub}</small>
            <span className="pn-kpi-bar" aria-hidden="true">
              <i style={{ "--w": `${total ? Math.round((k.value / total) * 100) : 0}%` }} />
            </span>
          </article>
        ))}
      </section>

      <div className="pn-row pn-row-2">
        <section className="pn-card" aria-labelledby="pn-org-flow-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-org-flow-title">ترکیب وضعیت سازمان‌ها</h2>
              <p>{fa(total)} سازمان · امروز</p>
            </div>
            <span className="pn-chip-static">{fa(total ? Math.round((counts.active / total) * 100) : 0)}٪ فعال</span>
          </div>
          <div className="pn-flow-track" aria-hidden="true">
            {flow.map((f) => (
              <i key={f.id} className={`tone-${f.tone}`} style={{ flexGrow: Math.max(f.value, 0.001) }} />
            ))}
          </div>
          <div className="pn-flow-legend">
            {flow.map((f) => (
              <span key={f.id} className={`tone-${f.tone}`}>
                <i aria-hidden="true" />{f.label} <b>{fa(f.value)}</b>
              </span>
            ))}
          </div>
          <p className="pn-flow-note">
            <Icon name="info" size={15} />
            {fa(counts.trial)} سازمان در دوره‌ی آزمایشی است و {fa(counts.suspended)} سازمان به‌دلیل بدهی یا درخواست خودشان معلق شده‌اند؛ تعلیق، دسترسی سازمان و مدیرانش را می‌بندد.
          </p>
        </section>

        <section className="pn-card" aria-labelledby="pn-plan-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-plan-title">توزیع طرح‌ها</h2>
              <p>{fa(totalVehicles)} خودرو در مجموع سازمان‌ها</p>
            </div>
            <span className="pn-chip-static">{fa(total)} سازمان</span>
          </div>
          <div className="pn-plan-list">
            {plans.map((p) => (
              <div className={`pn-plan-row tone-${p.tone}`} key={p.id}>
                <b>{p.label}</b>
                <small>{fa(p.count)} سازمان · {fa(p.vehicles)} خودرو</small>
                <span className="pn-gauge-bar" aria-hidden="true">
                  <i style={{ "--w": `${total ? Math.round((p.count / total) * 100) : 0}%` }} />
                </span>
              </div>
            ))}
          </div>
          <p className="pn-flow-note">
            <Icon name="info" size={15} />
            ظرفیت هر طرح: پایه تا ۱۵ خودرو، حرفه‌ای تا ۶۰ خودرو و سازمانی تا ۳۰۰ خودرو.
          </p>
        </section>
      </div>

      <div className="pn-row pn-row-3">
        <section className="pn-card" aria-labelledby="pn-org-attention-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-org-attention-title">سازمان‌های نیازمند توجه</h2>
              <p>{attention.length ? `${fa(attention.length)} مورد معلق یا نزدیک به پایان اشتراک` : "همه‌ی سازمان‌ها وضعیت مناسبی دارند"}</p>
            </div>
            <Link href={`${base}/orgs`} className="pn-more">همه‌ی سازمان‌ها <Icon name="arrow" size={14} /></Link>
          </div>
          <div className="pn-alert-list">
            {attention.length === 0 && (
              <p className="pn-empty-inline">در حال حاضر سازمانی نیازمند اقدام نیست.</p>
            )}
            {attention.map((o) => {
              const st = ORG_STATUS[o.status] || ORG_STATUS.active;
              const suspended = o.status === "suspended";
              return (
                <div className={`pn-alert-row tone-${suspended ? "red" : "orange"}`} key={o.id}>
                  <span className="pn-alert-ic" aria-hidden="true">
                    <Icon name={suspended ? "alert" : "calendar"} size={16} />
                  </span>
                  <div>
                    <b>{o.name}</b>
                    <small>طرح {ORG_PLANS[o.plan]?.label || "—"} · تمدید: {dueLabel(o.daysLeft)}</small>
                  </div>
                  <span className={`pn-pill tone-${suspended ? "red" : "orange"}`}>
                    <i aria-hidden="true" />{suspended ? st.label : "تمدید نزدیک"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="pn-stack">
          <section className="pn-card" aria-labelledby="pn-platform-feed-title">
            <div className="pn-card-head">
              <div>
                <h2 id="pn-platform-feed-title">آخرین رویدادهای پلتفرم</h2>
                <p>اقدام‌های اخیر مدیر کل</p>
              </div>
              <Link href={`${base}/audit`} className="pn-more">گزارش کامل <Icon name="arrow" size={14} /></Link>
            </div>
            <div className="pn-feed-list">
              {audit.slice(0, 4).map((a) => (
                <div className={`pn-feed-row tone-${a.tone || "muted"}`} key={a.id}>
                  <i aria-hidden="true" />
                  <div>
                    <b>{a.action}</b>
                    <small>{a.target} · {a.time}</small>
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
