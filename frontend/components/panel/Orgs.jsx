"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../Icon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { ORG_PLANS, ORG_PLAN_IDS, ORG_STATUS, dueLabel, fa } from "./data";
import { downloadCSV } from "./csv";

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
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> مدیریت پلتفرم</span>
          <h1>سازمان‌ها</h1>
          <p>سازمان‌هایی که از روبان استفاده می‌کنند را ببینید، طرح و اشتراکشان را مدیریت کنید و در صورت نیاز دسترسی‌شان را معلق کنید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small line" onClick={exportCSV} disabled={filtered.length === 0}>
            <Icon name="download" size={16} /> خروجی CSV
          </button>
          <button type="button" className="btn small primary" onClick={() => setOpen(true)}>
            <Icon name="plus" size={17} /> افزودن سازمان
          </button>
        </div>
      </div>

      <section className="pn-mini-stats" aria-label="خلاصه‌ی سازمان‌ها">
        <div className="pn-mini tone-yellow">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="building" size={18} /></span>
          <span><small>کل سازمان‌ها</small><b>{fa(counts.all)}</b></span>
        </div>
        <div className="pn-mini tone-green">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="check" size={18} /></span>
          <span><small>فعال</small><b>{fa(counts.active)}</b></span>
        </div>
        <div className="pn-mini tone-yellow">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="layers" size={18} /></span>
          <span><small>دوره آزمایشی</small><b>{fa(counts.trial)}</b></span>
        </div>
        <div className="pn-mini tone-red">
          <span className="pn-mini-ic" aria-hidden="true"><Icon name="alert" size={18} /></span>
          <span><small>معلق</small><b>{fa(counts.suspended)}</b></span>
        </div>
      </section>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت سازمان‌ها">
          {STATUS_FILTERS.map((id) => (
            <button
              key={id}
              type="button"
              className={`pn-chip${filter === id ? " on" : ""}${id !== "all" ? ` tone-${ORG_STATUS[id].tone}` : ""}`}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {id !== "all" && <i aria-hidden="true" />}
              {id === "all" ? "همه" : ORG_STATUS[id].label}
              <b>{fa(counts[id])}</b>
            </button>
          ))}
        </div>
        <div className="pn-tools">
          <span className="pn-toolbar-note">
            <Icon name="info" size={15} /> {fa(filtered.length)} سازمان نمایش داده می‌شود
          </span>
          <div className="pn-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی نام، کد، مدیر یا شهر"
              aria-label="جست‌وجوی سازمان"
            />
          </div>
        </div>
      </div>

      {notice && (
        <div className="pn-notice" role="status">
          <Icon name="check" size={16} />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="بستن پیام">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <div className="pn-table-wrap">
        {filtered.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="search" size={24} /></span>
            <b>سازمانی با این مشخصات پیدا نشد</b>
            <p>فیلتر وضعیت یا عبارت جست‌وجو را تغییر دهید.</p>
            <button type="button" className="btn small line" onClick={resetFilters}>پاک کردن فیلترها</button>
          </div>
        ) : (
          <div className="pn-table-scroll">
            <table className="pn-table pn-table-orgs">
              <thead>
                <tr>
                  <th>سازمان</th>
                  <th>مدیر سازمان</th>
                  <th>طرح</th>
                  <th>وضعیت</th>
                  <th>تمدید اشتراک</th>
                  <th>اقدام</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const st = ORG_STATUS[o.status] || ORG_STATUS.active;
                  const suspended = o.status === "suspended";
                  return (
                    <tr key={o.id}>
                      <td data-label="سازمان" data-primary>
                        <div className={`pn-org-cell tone-${st.tone}`}>
                          <span className="pn-org-av" aria-hidden="true"><Icon name="building" size={18} /></span>
                          <div>
                            <b>{o.name}</b>
                            <small>{o.code} · {o.industry} · {o.city}</small>
                            <small className="pn-org-cap">
                              {fa(o.vehicles)} خودرو · {fa(o.users)} کاربر · ظرفیت {fa(o.seats)}
                            </small>
                            {o.note && <small className="pn-org-note">{o.note}</small>}
                          </div>
                        </div>
                      </td>
                      <td data-label="مدیر سازمان">
                        <span className="pn-org-due">
                          <b>{o.manager}</b>
                          <small dir="ltr">{o.managerEmail}</small>
                        </span>
                      </td>
                      <td data-label="طرح">
                        <span className="pn-select-wrap pn-org-plan">
                          <Icon name="layers" size={14} />
                          <select
                            className="pn-select pn-role-select"
                            value={o.plan}
                            aria-label={`طرح ${o.name}`}
                            onChange={(e) => changePlan(o, e.target.value)}
                          >
                            {ORG_PLAN_IDS.map((id) => (
                              <option key={id} value={id}>{ORG_PLANS[id].label}</option>
                            ))}
                          </select>
                        </span>
                      </td>
                      <td data-label="وضعیت">
                        <span className={`pn-pill tone-${st.tone}`}>
                          <i aria-hidden="true" />{st.label}
                        </span>
                      </td>
                      <td data-label="تمدید اشتراک">
                        <span className="pn-org-due">
                          <b>{dueLabel(o.daysLeft)}</b>
                          <small>{o.daysLeft < 0 ? "از موعد گذشته" : "تا پایان اشتراک"}</small>
                        </span>
                      </td>
                      <td data-label="اقدام" data-primary>
                        <div className="pn-rowacts">
                          <button type="button" className="pn-act renew" onClick={() => renew(o)}>
                            تمدید ۳۰ روز
                          </button>
                          <button
                            type="button"
                            className={`pn-act ${suspended ? "go" : "danger"}`}
                            onClick={() => toggleStatus(o)}
                          >
                            {suspended ? "فعال‌سازی" : "تعلیق"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
    <form className="pn-form" onSubmit={submit} noValidate>
      <div className="pn-form-grid">
        <div className={`pn-field full${errors.name ? " err" : ""}`}>
          <label htmlFor="no-name">نام سازمان</label>
          <input
            id="no-name"
            className="pn-input"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); clearError("name"); }}
            placeholder="مثلاً شرکت پخش البرز"
            data-autofocus
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "no-name-err" : undefined}
          />
          {errors.name && <span className="pn-err" id="no-name-err">{errors.name}</span>}
        </div>

        <div className={`pn-field${errors.industry ? " err" : ""}`}>
          <label htmlFor="no-industry">حوزه فعالیت</label>
          <input
            id="no-industry"
            className="pn-input"
            type="text"
            value={industry}
            onChange={(e) => { setIndustry(e.target.value); clearError("industry"); }}
            placeholder="مثلاً پخش و لجستیک"
            aria-invalid={errors.industry ? "true" : undefined}
            aria-describedby={errors.industry ? "no-industry-err" : undefined}
          />
          {errors.industry && <span className="pn-err" id="no-industry-err">{errors.industry}</span>}
        </div>

        <div className="pn-field">
          <label htmlFor="no-city">شهر</label>
          <input
            id="no-city"
            className="pn-input"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="مثلاً تهران"
          />
        </div>

        <div className={`pn-field${errors.manager ? " err" : ""}`}>
          <label htmlFor="no-manager">نام مدیر سازمان</label>
          <input
            id="no-manager"
            className="pn-input"
            type="text"
            value={manager}
            onChange={(e) => { setManager(e.target.value); clearError("manager"); }}
            placeholder="مثلاً م. رضایی"
            aria-invalid={errors.manager ? "true" : undefined}
            aria-describedby={errors.manager ? "no-manager-err" : undefined}
          />
          {errors.manager && <span className="pn-err" id="no-manager-err">{errors.manager}</span>}
        </div>

        <div className={`pn-field${errors.email ? " err" : ""}`}>
          <label htmlFor="no-email">ایمیل سازمانی مدیر</label>
          <input
            id="no-email"
            className="pn-input"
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
          {errors.email && <span className="pn-err" id="no-email-err">{errors.email}</span>}
        </div>

        <div className={`pn-field full${errors.plan ? " err" : ""}`}>
          <label htmlFor="no-plan">طرح سازمان</label>
          <select id="no-plan" className="pn-input" value={plan} onChange={(e) => { setPlan(e.target.value); clearError("plan"); }}>
            {ORG_PLAN_IDS.map((id) => (
              <option key={id} value={id}>{ORG_PLANS[id].label} — تا {fa(ORG_PLANS[id].vehicles)} خودرو و {fa(ORG_PLANS[id].users)} کاربر</option>
            ))}
          </select>
          <small className="pn-hint">
            سازمان جدید در وضعیت «دوره آزمایشی ۳۰ روزه» ساخته می‌شود و حساب مدیر آن بلافاصله فعال است.
            {planMeta ? ` ظرفیت طرح ${planMeta.label}: تا ${fa(planMeta.vehicles)} خودرو و ${fa(planMeta.users)} کاربر.` : ""}
          </small>
          {errors.plan && <span className="pn-err" id="no-plan-err">{errors.plan}</span>}
        </div>

        <div className="pn-field full">
          <label htmlFor="no-note">یادداشت (اختیاری)</label>
          <input
            id="no-note"
            className="pn-input"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثلاً دوره آزمایشی با درخواست واحد فروش"
          />
        </div>
      </div>

      <div className="pn-modal-foot">
        <button type="button" className="btn small line" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn small primary"><Icon name="plus" size={16} /> افزودن سازمان</button>
      </div>
    </form>
  );
}
