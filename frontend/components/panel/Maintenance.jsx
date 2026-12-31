"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { REQUEST_STATUS, REQUEST_URGENCY, VEHICLES, categoryIcon, fa } from "./data";

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "urgent", label: "فوری", tone: "red" },
  { id: "soon", label: "نزدیک", tone: "orange" },
  { id: "normal", label: "عادی", tone: "green" },
  { id: "done", label: "انجام‌شده", tone: "muted" },
];

const fuelTone = (fuel) => (fuel >= 50 ? "green" : fuel >= 30 ? "yellow" : "red");

export default function Maintenance() {
  const { maintenance, toggleMaintenance, addMaintenance, requests, setRequestStatus } = usePanel();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const counts = useMemo(() => {
    const openItems = maintenance.filter((m) => !m.done);
    return {
      all: maintenance.length,
      urgent: openItems.filter((m) => m.urgency === "urgent").length,
      soon: openItems.filter((m) => m.urgency === "soon").length,
      normal: openItems.filter((m) => m.urgency === "normal").length,
      done: maintenance.filter((m) => m.done).length,
    };
  }, [maintenance]);

  const visible = useMemo(() => {
    let list;
    if (filter === "all") list = [...maintenance].sort((a, b) => Number(a.done) - Number(b.done));
    else if (filter === "done") list = maintenance.filter((m) => m.done);
    else list = maintenance.filter((m) => !m.done && m.urgency === filter);
    return list;
  }, [maintenance, filter]);

  const avgFuel = Math.round(VEHICLES.reduce((sum, v) => sum + v.fuel, 0) / VEHICLES.length);
  const lowFuel = useMemo(() => [...VEHICLES].sort((a, b) => a.fuel - b.fuel).slice(0, 5), []);
  const lowFuelCount = VEHICLES.filter((v) => v.fuel < 30).length;
  const insuranceSoon = useMemo(
    () => VEHICLES.filter((v) => v.insuranceDays <= 30).sort((a, b) => a.insuranceDays - b.insuranceDays).slice(0, 4),
    []
  );

  const toggle = (item) => {
    toggleMaintenance(item.id);
    setNotice(
      item.done
        ? `${item.title} (${item.vehicle}) به حالت باز برگشت.`
        : `${item.title} (${item.vehicle}) انجام شد و در سوابق ثبت گردید.`
    );
  };

  const onCreated = (title, vehicle) => {
    setOpen(false);
    setFilter("all");
    setNotice(`سررسید «${title}» برای ${vehicle} ثبت شد.`);
  };

  const openRequests = requests.filter((r) => r.status !== "done").length;

  const reviewRequest = (r, next) => {
    setRequestStatus(r.id, next);
    const label = REQUEST_STATUS[next]?.label || "";
    setNotice(`درخواست «${r.title}» (${r.driver}) به وضعیت «${label}» تغییر کرد.`);
  };

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> نگهداری پیشگیرانه</span>
          <h1>سوخت و نگهداری</h1>
          <p>سررسید سرویس، بیمه و سوخت خودروها را پیش از تبدیل‌شدن به توقف ناوگان مدیریت کنید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small primary" onClick={() => setOpen(true)}>
            <Icon name="plus" size={17} /> ثبت مورد جدید
          </button>
        </div>
      </div>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت سررسیدها">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`pn-chip${f.tone ? ` tone-${f.tone}` : ""}${filter === f.id ? " on" : ""}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.id !== "all" && <i aria-hidden="true" />}
              {f.label}
              <b>{fa(counts[f.id])}</b>
            </button>
          ))}
        </div>
        <span className="pn-toolbar-note">
          <Icon name="info" size={15} /> {fa(counts.urgent)} مورد فوری نیازمند اقدام است
        </span>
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

      <div className="pn-mt-grid">
        <section className="pn-card" aria-labelledby="pn-mt-title">
          <div className="pn-card-head">
            <div>
              <h2 id="pn-mt-title">سررسیدهای سرویس و بیمه</h2>
              <p>{fa(counts.all)} مورد ثبت‌شده · {fa(counts.done)} انجام‌شده</p>
            </div>
            <span className="pn-chip-static">{fa(counts.urgent + counts.soon)} نیازمند پیگیری</span>
          </div>

          {visible.length === 0 ? (
            <div className="pn-empty pn-empty-slim">
              <span className="pn-empty-ic" aria-hidden="true"><Icon name="check" size={24} /></span>
              <b>موردی در این دسته نیست</b>
              <p>فیلتر دیگری را انتخاب کنید یا مورد جدیدی ثبت کنید.</p>
            </div>
          ) : (
            <div className="pn-mt-list">
              {visible.map((m) => (
                <div className={`pn-mt-row tone-${m.tone}${m.done ? " done" : ""}`} key={m.id}>
                  <span className="pn-mt-ic" aria-hidden="true"><Icon name="wrench" size={17} /></span>
                  <div className="pn-mt-txt">
                    <b>{m.title}</b>
                    <small>{m.vehicle}</small>
                  </div>
                  <div className="pn-mt-meta">
                    <span className="pn-mt-due">{m.due}</span>
                    <span className="pn-pill"><i aria-hidden="true" />{m.done ? "انجام‌شده" : m.urgencyLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="pn-check"
                    aria-pressed={m.done}
                    aria-label={m.done ? `بازگرداندن ${m.title} به حالت باز` : `علامت‌زدن ${m.title} به‌عنوان انجام‌شده`}
                    title={m.done ? "بازگشت به حالت باز" : "انجام شد"}
                    onClick={() => toggle(m)}
                  >
                    <Icon name="check" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="pn-stack">
          <section className="pn-card" aria-labelledby="pn-fuel-title">
            <div className="pn-card-head">
              <div>
                <h2 id="pn-fuel-title">سوخت ناوگان</h2>
                <p>میانگین موجودی باک خودروها</p>
              </div>
              <span className="pn-chip-static">{fa(avgFuel)}٪</span>
            </div>
            <div className="pn-gauge" role="img" aria-label={`میانگین سوخت ناوگان ${fa(avgFuel)} درصد`}>
              <span className="pn-gauge-bar" aria-hidden="true"><i style={{ "--w": `${avgFuel}%` }} /></span>
              <div className="pn-gauge-meta">
                <span>کمتر از ۳۰٪</span>
                <b>{fa(lowFuelCount)} خودرو</b>
              </div>
            </div>
            <div className="pn-fuel-list">
              {lowFuel.map((v) => (
                <div className="pn-fuel-row" key={v.id}>
                  <span className="pn-fuel-name"><Icon name="car" size={15} />{v.name}</span>
                  <span className={`pn-fuel tone-${fuelTone(v.fuel)}`}>
                    <span className="pn-fuel-bar" aria-hidden="true"><i style={{ "--w": `${v.fuel}%` }} /></span>
                    <b>{fa(v.fuel)}٪</b>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="pn-card" aria-labelledby="pn-ins-title">
            <div className="pn-card-head">
              <div>
                <h2 id="pn-ins-title">بیمه‌های نزدیک به انقضا</h2>
                <p>کمتر از ۳۰ روز تا سررسید</p>
              </div>
              <span className="pn-chip-static">{fa(insuranceSoon.length)} خودرو</span>
            </div>
            {insuranceSoon.length === 0 ? (
              <p className="pn-empty-inline">بیمه‌ی هیچ خودرویی در ۳۰ روز آینده منقضی نمی‌شود.</p>
            ) : (
              <div className="pn-ins-list">
                {insuranceSoon.map((v) => (
                  <div className="pn-ins-row" key={v.id}>
                    <span className={`pn-mini-ic tone-${v.insuranceDays <= 14 ? "red" : "yellow"}`} aria-hidden="true">
                      <Icon name="shield" size={16} />
                    </span>
                    <div>
                      <b>{v.name}</b>
                      <small>{v.plate} · راننده {v.driver}</small>
                    </div>
                    <span className={`pn-pill tone-${v.insuranceDays <= 14 ? "red" : "yellow"}`}>
                      <i aria-hidden="true" />{fa(v.insuranceDays)} روز
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="pn-card pn-req-card" aria-labelledby="pn-req-title">
        <div className="pn-card-head">
          <div>
            <h2 id="pn-req-title">درخواست‌های رانندگان</h2>
            <p>{fa(requests.length)} درخواست ثبت‌شده · {fa(openRequests)} مورد در جریان</p>
          </div>
          <span className="pn-chip-static">{openRequests > 0 ? `${fa(openRequests)} نیازمند بررسی` : "همه بررسی شد"}</span>
        </div>

        {requests.length === 0 ? (
          <p className="pn-empty-inline">هنوز درخواستی از رانندگان ثبت نشده است.</p>
        ) : (
          <div className="pn-mt-list">
            {requests.map((r) => {
              const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
              const ug = REQUEST_URGENCY[r.urgency] || REQUEST_URGENCY.normal;
              return (
                <div className={`pn-mt-row pn-req-row tone-${st.tone}${r.status === "done" ? " done" : ""}`} key={r.id}>
                  <span className="pn-mt-ic" aria-hidden="true"><Icon name={categoryIcon(r.category)} size={17} /></span>
                  <div className="pn-mt-txt">
                    <b>{r.title}</b>
                    <small>{r.driver} · {r.vehicle} · {r.category} · {r.createdAt}</small>
                    {r.note && <p className="pn-req-note">{r.note}</p>}
                  </div>
                  <div className="pn-mt-meta">
                    <span className={`pn-pill tone-${ug.tone}`}><i aria-hidden="true" />{ug.label}</span>
                    <span className="pn-pill"><i aria-hidden="true" />{st.label}</span>
                  </div>
                  <div className="pn-rowacts pn-req-acts">
                    {r.status === "pending" && (
                      <button type="button" className="pn-act go" onClick={() => reviewRequest(r, "reviewing")}>
                        شروع بررسی
                      </button>
                    )}
                    {r.status === "reviewing" && (
                      <button type="button" className="pn-act go" onClick={() => reviewRequest(r, "done")}>
                        <Icon name="check" size={14} /> انجام شد
                      </button>
                    )}
                    {r.status === "done" && <span className="pn-nodash">—</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="ثبت سررسید جدید"
        subtitle="مورد جدید در فهرست پیگیری قرار می‌گیرد و به‌عنوان باز ثبت می‌شود."
        labelledBy="pn-new-mt-title"
      >
        <NewMaintenanceForm onDone={onCreated} onCancel={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function NewMaintenanceForm({ onDone, onCancel }) {
  const { addMaintenance } = usePanel();
  const [title, setTitle] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [due, setDue] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (title.trim().length < 2) next.title = "عنوان مورد را وارد کنید (مثلاً تعویض روغن).";
    if (!vehicle) next.vehicle = "خودرو را انتخاب کنید.";
    if (due.trim().length < 2) next.due = "سررسید را وارد کنید (مثلاً ۳۰۰ کیلومتر یا ۱۵ روز).";
    setErrors(next);
    if (Object.keys(next).length) return;
    addMaintenance({ title: title.trim(), vehicle, due: due.trim(), urgency });
    onDone(title.trim(), vehicle);
  };

  return (
    <form className="pn-form" onSubmit={submit} noValidate>
      <div className="pn-form-grid">
        <div className={`pn-field full${errors.title ? " err" : ""}`}>
          <label htmlFor="mt-title">عنوان مورد</label>
          <input
            id="mt-title"
            className="pn-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً تعویض روغن"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "mt-title-err" : undefined}
          />
          {errors.title && <span className="pn-err" id="mt-title-err">{errors.title}</span>}
        </div>

        <div className={`pn-field full${errors.vehicle ? " err" : ""}`}>
          <label htmlFor="mt-vehicle">خودرو</label>
          <select
            id="mt-vehicle"
            className="pn-input"
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value)}
            aria-invalid={errors.vehicle ? "true" : undefined}
            aria-describedby={errors.vehicle ? "mt-vehicle-err" : undefined}
          >
            <option value="">انتخاب خودرو</option>
            {VEHICLES.map((v) => (
              <option key={v.id} value={v.name}>{v.name} — {v.driver}</option>
            ))}
          </select>
          {errors.vehicle && <span className="pn-err" id="mt-vehicle-err">{errors.vehicle}</span>}
        </div>

        <div className={`pn-field${errors.due ? " err" : ""}`}>
          <label htmlFor="mt-due">سررسید</label>
          <input
            id="mt-due"
            className="pn-input"
            type="text"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            placeholder="مثلاً ۳۰۰ کیلومتر"
            aria-invalid={errors.due ? "true" : undefined}
            aria-describedby={errors.due ? "mt-due-err" : undefined}
          />
          {errors.due && <span className="pn-err" id="mt-due-err">{errors.due}</span>}
        </div>

        <div className="pn-field">
          <label htmlFor="mt-urgency">اولویت</label>
          <select id="mt-urgency" className="pn-input" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
            <option value="urgent">فوری</option>
            <option value="soon">نزدیک</option>
            <option value="normal">عادی</option>
          </select>
        </div>
      </div>

      <div className="pn-modal-foot">
        <button type="button" className="btn small line" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn small primary"><Icon name="plus" size={16} /> ثبت سررسید</button>
      </div>
    </form>
  );
}
