"use client";

import { useEffect, useMemo, useState } from "react";
import MIcon from "../MIcon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_PLAN_IDS, ORG_STATUS, dueLabel, fa } from "./data";
import { downloadCSV } from "./csv";
import {
  BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, EmptyState, Field, FilterChip, FORM_GRID, INPUT, INPUT_ERR,
  MODAL_FOOT, MiniStat, Notice, PageHeader, Pill, SearchInput, TD, TH, toneOf,
} from "./ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATUS_FILTERS = ["all", "active", "trial", "suspended"];

// مدیریت سازمان‌های مشترک: طرح، اشتراک و وضعیت دسترسی — بدون نمایش جزئیات عملیاتی ناوگان.
export default function Orgs() {
  const { orgs, users, addOrg, setOrgStatus, renewOrg, setOrgPlan } = usePanel();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === "#new") setOpen(true);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const closeModal = () => {
    setOpen(false);
    if (typeof window !== "undefined" && window.location.hash === "#new") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const counts = useMemo(() => {
    const base = { all: orgs.length };
    for (const s of ["active", "trial", "suspended"]) base[s] = orgs.filter((o) => o.status === s).length;
    return base;
  }, [orgs]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => orgs.filter((o) => {
    if (filter !== "all" && o.status !== filter) return false;
    if (!q) return true;
    return [
      o.name, o.code, o.manager, o.managerEmail, o.city, o.industry,
      ORG_PLANS[o.plan]?.label || "", ORG_STATUS[o.status]?.label || "",
    ].join(" ").toLowerCase().includes(q);
  }), [orgs, filter, q]);

  const resetFilters = () => {
    setFilter("all");
    setQuery("");
  };

  const exportCSV = () => {
    downloadCSV(
      "roban-organizations.csv",
      ["نام سازمان", "کد", "حوزه فعالیت", "شهر", "مدیر سازمان", "ایمیل مدیر", "طرح", "وضعیت", "خودرو", "کاربر", "تمدید"],
      filtered.map((o) => [
        o.name, o.code, o.industry, o.city, o.manager, o.managerEmail,
        ORG_PLANS[o.plan]?.label || o.plan, ORG_STATUS[o.status]?.label || o.status,
        o.vehicles, o.users, dueLabel(o.daysLeft),
      ])
    );
  };

  const changePlan = (org, plan) => {
    if (!ORG_PLANS[plan] || plan === org.plan) return;
    setOrgPlan(org.id, plan);
    setNotice(`طرح «${org.name}» به «${ORG_PLANS[plan].label}» تغییر کرد.`);
  };

  const renew = (org) => {
    renewOrg(org.id);
    const left = Math.max(0, org.daysLeft) + 30;
    setNotice(`اشتراک «${org.name}» ۳۰ روز تمدید شد؛ ${fa(left)} روز باقی‌مانده.`);
  };

  const toggleStatus = (org) => {
    const suspend = org.status !== "suspended";
    setOrgStatus(org.id, suspend ? "suspended" : "active");
    setNotice(suspend
      ? `سازمان «${org.name}» معلق شد و دسترسی مدیرانش بسته شد.`
      : `سازمان «${org.name}» فعال شد و دسترسی مدیرانش باز شد.`);
  };

  const onCreated = (name, plan) => {
    closeModal();
    resetFilters();
    setNotice(`سازمان «${name}» با طرح «${ORG_PLANS[plan]?.label || plan}» ساخته شد و حساب مدیر آن ثبت شد.`);
  };

  return (
    <>
      <PageHeader
        kicker="مدیریت پلتفرم"
        title="سازمان‌ها"
        desc="سازمان‌هایی که از روبان استفاده می‌کنند را ببینید، طرح و اشتراکشان را مدیریت کنید و در صورت نیاز دسترسی‌شان را معلق کنید."
        actions={
          <>
            <button type="button" className={BTN_SECONDARY_SM} onClick={exportCSV} disabled={filtered.length === 0}>
              <MIcon name="download" size={16} /> خروجی CSV
            </button>
            <button type="button" className={BTN_PRIMARY_SM} onClick={() => setOpen(true)}>
              <MIcon name="add" size={17} /> افزودن سازمان
            </button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="خلاصه‌ی سازمان‌ها">
        <MiniStat tone="yellow" icon="business" label="کل سازمان‌ها" value={fa(counts.all)} />
        <MiniStat tone="green" icon="check_circle" label="فعال" value={fa(counts.active)} />
        <MiniStat tone="yellow" icon="layers" label="دوره آزمایشی" value={fa(counts.trial)} />
        <MiniStat tone="red" icon="warning" label="معلق" value={fa(counts.suspended)} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت سازمان‌ها">
          {STATUS_FILTERS.map((id) => (
            <FilterChip
              key={id}
              active={filter === id}
              tone={id === "all" ? undefined : ORG_STATUS[id].tone}
              count={fa(counts[id])}
              onClick={() => setFilter(id)}
            >
              {id === "all" ? "همه" : ORG_STATUS[id].label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden items-center gap-1.5 font-body text-body-sm text-on-surface-variant tabular-nums lg:inline-flex">
            <MIcon name="info" size={15} /> {fa(filtered.length)} سازمان نمایش داده می‌شود
          </span>
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی نام، کد، مدیر یا شهر"
            ariaLabel="جست‌وجوی سازمان"
          />
        </div>
      </div>

      <Notice text={notice} onClose={() => setNotice("")} />

      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="سازمانی با این مشخصات پیدا نشد"
          desc="فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={resetFilters}>پاک کردن فیلترها</button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead className="border-b border-outline-variant bg-surface-container-low">
                <tr>
                  <th className={TH}>سازمان</th>
                  <th className={TH}>مدیر سازمان</th>
                  <th className={TH}>طرح</th>
                  <th className={TH}>وضعیت</th>
                  <th className={TH}>تمدید اشتراک</th>
                  <th className={TH}>اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {filtered.map((o) => {
                  const st = ORG_STATUS[o.status] || ORG_STATUS.active;
                  const suspended = o.status === "suspended";
                  const t = toneOf(st.tone);
                  return (
                    <tr key={o.id} className="align-top transition-colors duration-state-change hover:bg-surface-container-high/40">
                      <td className={`${TD} min-w-[260px]`}>
                        <div className="flex items-start gap-3">
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                            <MIcon name="business" size={19} />
                          </span>
                          <div className="min-w-0">
                            <b className="block font-headline text-headline-sm text-on-surface">{o.name}</b>
                            <small className="mt-0.5 block font-body text-body-sm text-on-surface-variant">{o.code} · {o.industry} · {o.city}</small>
                            <small className="mt-0.5 block font-body text-body-sm text-on-surface-variant tabular-nums">
                              {fa(o.vehicles)} خودرو · {fa(o.users)} کاربر · ظرفیت {fa(o.seats)}
                            </small>
                            {o.note && <small className="mt-1 block rounded-sm border border-outline-variant bg-surface-container-low px-2 py-0.5 font-body text-body-sm text-on-surface-variant">{o.note}</small>}
                          </div>
                        </div>
                      </td>
                      <td className={TD}>
                        <b className="block whitespace-nowrap font-label text-label-lg text-on-surface">{o.manager}</b>
                        <small className="block font-mono text-mono-sm text-on-surface-variant" dir="ltr">{o.managerEmail}</small>
                      </td>
                      <td className={TD}>
                        <div className="relative inline-flex items-center">
                          <MIcon name="layers" size={14} className="pointer-events-none absolute right-2.5 text-on-surface-variant" />
                          <select
                            value={o.plan}
                            aria-label={`طرح ${o.name}`}
                            onChange={(e) => changePlan(o, e.target.value)}
                            className="appearance-none rounded-md border border-outline-variant bg-surface-container-low py-1.5 pl-3 pr-8 font-label text-label-md text-on-surface transition-colors duration-state-change focus:border-primary focus:ring-1 focus:ring-primary"
                          >
                            {ORG_PLAN_IDS.map((id) => (
                              <option key={id} value={id}>{ORG_PLANS[id].label}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className={TD}>
                        <Pill tone={st.tone} dot>{st.label}</Pill>
                      </td>
                      <td className={TD}>
                        <b className={`block whitespace-nowrap font-label text-label-lg tabular-nums ${o.daysLeft < 0 ? "text-error" : o.daysLeft <= 7 ? "text-warning" : "text-on-surface"}`}>{dueLabel(o.daysLeft)}</b>
                        <small className="block whitespace-nowrap font-body text-body-sm text-on-surface-variant">{o.daysLeft < 0 ? "از موعد گذشته" : "تا پایان اشتراک"}</small>
                      </td>
                      <td className={TD}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => renew(o)}
                            className="inline-flex items-center gap-1 rounded-md border border-primary/35 bg-primary-container px-2.5 py-1.5 font-label text-label-md text-on-primary-container transition-colors duration-state-change hover:border-primary/60"
                          >
                            <MIcon name="autorenew" size={14} /> تمدید ۳۰ روز
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStatus(o)}
                            className={
                              suspended
                                ? "inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-2.5 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60"
                                : "inline-flex items-center gap-1 rounded-md border border-error/35 bg-error-container px-2.5 py-1.5 font-label text-label-md text-on-error-container transition-colors duration-state-change hover:border-error/60"
                            }
                          >
                            <MIcon name={suspended ? "play_arrow" : "block"} size={14} /> {suspended ? "فعال‌سازی" : "تعلیق"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={open}
        onClose={closeModal}
        title="افزودن سازمان جدید"
        subtitle="سازمان جدید با دوره‌ی آزمایشی ۳۰ روزه ساخته می‌شود و یک حساب مدیر سازمان برایش ثبت می‌شود."
        labelledBy="pn-new-org-title"
      >
        <NewOrgForm users={users} onDone={onCreated} onCancel={closeModal} />
      </Modal>
    </>
  );
}

function NewOrgForm({ users, onDone, onCancel }) {
  const { addOrg } = usePanel();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const [manager, setManager] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("starter");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});

  // با ویرایش هر فیلد، خطای همان فیلد پاک می‌شود تا پیام قدیمی زیر مقدار جدید نماند.
  const clearError = (key) => setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const cleanName = name.trim();
    const cleanIndustry = industry.trim();
    const cleanCity = city.trim();
    const cleanManager = manager.trim();
    const cleanEmail = email.trim();
    const cleanNote = note.trim();
    if (cleanName.length < 3) next.name = "نام سازمان را کامل وارد کنید (حداقل ۳ نویسه).";
    if (cleanIndustry.length < 2) next.industry = "حوزه فعالیت سازمان را وارد کنید.";
    if (cleanManager.length < 3) next.manager = "نام و نام خانوادگی مدیر سازمان را کامل وارد کنید.";
    if (!cleanEmail) next.email = "ایمیل سازمانی مدیر را وارد کنید.";
    else if (!EMAIL_RE.test(cleanEmail)) next.email = "ایمیل سازمانی را درست وارد کنید؛ مثل m.rezaei@org.ir";
    else if (users.some((u) => u.username.toLowerCase() === cleanEmail.toLowerCase())) {
      next.email = "این ایمیل قبلاً به‌عنوان مدیر سازمان ثبت شده است.";
    }
    if (!ORG_PLANS[plan]) next.plan = "طرح سازمان را انتخاب کنید.";
    setErrors(next);
    if (Object.keys(next).length) return;
    addOrg({
      name: cleanName,
      industry: cleanIndustry,
      city: cleanCity,
      manager: cleanManager,
      managerEmail: cleanEmail,
      plan,
      note: cleanNote,
    });
    onDone(cleanName, plan);
  };

  const planMeta = ORG_PLANS[plan];

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className={FORM_GRID}>
        <Field label="نام سازمان" htmlFor="no-name" full error={errors.name} errorId="no-name-err">
          <input
            id="no-name"
            className={errors.name ? INPUT_ERR : INPUT}
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); clearError("name"); }}
            placeholder="مثلاً شرکت پخش البرز"
            data-autofocus
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "no-name-err" : undefined}
          />
        </Field>

        <Field label="حوزه فعالیت" htmlFor="no-industry" error={errors.industry} errorId="no-industry-err">
          <input
            id="no-industry"
            className={errors.industry ? INPUT_ERR : INPUT}
            type="text"
            value={industry}
            onChange={(e) => { setIndustry(e.target.value); clearError("industry"); }}
            placeholder="مثلاً پخش و لجستیک"
            aria-invalid={errors.industry ? "true" : undefined}
            aria-describedby={errors.industry ? "no-industry-err" : undefined}
          />
        </Field>

        <Field label="شهر" htmlFor="no-city">
          <input
            id="no-city"
            className={INPUT}
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="مثلاً تهران"
          />
        </Field>

        <Field label="نام مدیر سازمان" htmlFor="no-manager" error={errors.manager} errorId="no-manager-err">
          <input
            id="no-manager"
            className={errors.manager ? INPUT_ERR : INPUT}
            type="text"
            value={manager}
            onChange={(e) => { setManager(e.target.value); clearError("manager"); }}
            placeholder="مثلاً م. رضایی"
            aria-invalid={errors.manager ? "true" : undefined}
            aria-describedby={errors.manager ? "no-manager-err" : undefined}
          />
        </Field>

        <Field label="ایمیل سازمانی مدیر" htmlFor="no-email" error={errors.email} errorId="no-email-err">
          <input
            id="no-email"
            className={`${errors.email ? INPUT_ERR : INPUT} text-left font-mono text-mono-sm`}
            type="text"
            dir="ltr"
            autoCapitalize="none"
            spellCheck="false"
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
            placeholder="m.rezaei@org.ir"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "no-email-err" : undefined}
          />
        </Field>

        <Field
          label="طرح سازمان"
          htmlFor="no-plan"
          full
          error={errors.plan}
          errorId="no-plan-err"
          hint={`سازمان جدید در وضعیت «دوره آزمایشی ۳۰ روزه» ساخته می‌شود و حساب مدیر آن بلافاصله فعال است.${planMeta ? ` ظرفیت طرح ${planMeta.label}: تا ${fa(planMeta.vehicles)} خودرو و ${fa(planMeta.users)} کاربر.` : ""}`}
        >
          <select
            id="no-plan"
            className={errors.plan ? INPUT_ERR : INPUT}
            value={plan}
            onChange={(e) => { setPlan(e.target.value); clearError("plan"); }}
          >
            {ORG_PLAN_IDS.map((id) => (
              <option key={id} value={id}>{ORG_PLANS[id].label} — تا {fa(ORG_PLANS[id].vehicles)} خودرو و {fa(ORG_PLANS[id].users)} کاربر</option>
            ))}
          </select>
        </Field>

        <Field label="یادداشت (اختیاری)" htmlFor="no-note" full>
          <input
            id="no-note"
            className={INPUT}
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثلاً دوره آزمایشی با درخواست واحد فروش"
          />
        </Field>
      </div>

      <div className={MODAL_FOOT}>
        <button type="button" className={BTN_SECONDARY_SM} onClick={onCancel}>انصراف</button>
        <button type="submit" className={BTN_PRIMARY_SM}><MIcon name="add" size={16} /> افزودن سازمان</button>
      </div>
    </form>
  );
}
