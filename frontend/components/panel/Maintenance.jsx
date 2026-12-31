"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import { REQUEST_STATUS, REQUEST_URGENCY, VEHICLES, categoryIcon, fa } from "./data";
import {
  BTN_PRIMARY_SM, BTN_SECONDARY_SM, Card, CardHead, Field, FilterChip, FORM_GRID, INPUT, INPUT_ERR,
  MODAL_FOOT, Notice, PageHeader, Pill, TD, TH, catIcon, toneOf,
} from "./ui";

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
      <PageHeader
        kicker="نگهداری پیشگیرانه"
        accent="orange"
        title="سوخت و نگهداری"
        desc="سررسید سرویس، بیمه و سوخت خودروها را پیش از تبدیل‌شدن به توقف ناوگان مدیریت کنید."
        actions={
          <button type="button" className={BTN_PRIMARY_SM} onClick={() => setOpen(true)}>
            <MIcon name="add" size={17} /> ثبت مورد جدید
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت سررسیدها">
          {FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              active={filter === f.id}
              tone={f.id === "all" ? undefined : f.tone}
              count={fa(counts[f.id])}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </FilterChip>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant tabular-nums">
          <MIcon name="info" size={15} className="text-primary" /> {fa(counts.urgent)} مورد فوری نیازمند اقدام است
        </span>
      </div>

      <Notice text={notice} onClose={() => setNotice("")} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card aria-labelledby="pn-mt-title" className="xl:col-span-2">
          <CardHead
            id="pn-mt-title"
            title="سررسیدهای سرویس و بیمه"
            desc={`${fa(counts.all)} مورد ثبت‌شده · ${fa(counts.done)} انجام‌شده`}
            aside={<span className="rounded-full border border-primary/30 bg-primary-container px-3 py-1 font-label text-label-sm text-on-primary-container tabular-nums">{fa(counts.urgent + counts.soon)} نیازمند پیگیری</span>}
          />

          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full border border-outline-variant bg-surface-container-low text-success" aria-hidden="true">
                <MIcon name="check" size={24} />
              </span>
              <b className="font-headline text-headline-sm text-on-surface">موردی در این دسته نیست</b>
              <p className="font-body text-body-sm text-on-surface-variant">فیلتر دیگری را انتخاب کنید یا مورد جدیدی ثبت کنید.</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/70">
              {visible.map((m) => {
                const t = toneOf(m.tone);
                return (
                  <div key={m.id} className={`flex items-center gap-3 px-5 py-3 transition-colors duration-state-change hover:bg-surface-container-high/30 ${m.done ? "opacity-60" : ""}`}>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                      <MIcon name="build" size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className={`block truncate font-label text-label-lg text-on-surface ${m.done ? "line-through" : ""}`}>{m.title}</b>
                      <small className="block truncate font-body text-body-sm text-on-surface-variant">{m.vehicle}</small>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                      <span className="whitespace-nowrap font-mono text-mono-sm text-on-surface-variant tabular-nums">{m.due}</span>
                      <Pill tone={m.done ? "muted" : m.tone} dot>{m.done ? "انجام‌شده" : m.urgencyLabel}</Pill>
                    </div>
                    <button
                      type="button"
                      aria-pressed={m.done}
                      aria-label={m.done ? `بازگرداندن ${m.title} به حالت باز` : `علامت‌زدن ${m.title} به‌عنوان انجام‌شده`}
                      title={m.done ? "بازگشت به حالت باز" : "انجام شد"}
                      onClick={() => toggle(m)}
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border transition-colors duration-state-change ${
                        m.done
                          ? "border-success/40 bg-success-container text-success"
                          : "border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-success/50 hover:text-success"
                      }`}
                    >
                      <MIcon name="check" size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-5">
          <Card aria-labelledby="pn-fuel-title">
            <CardHead
              id="pn-fuel-title"
              title="سوخت ناوگان"
              desc="میانگین موجودی باک خودروها"
              aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-mono text-mono-sm text-on-surface tabular-nums">{fa(avgFuel)}٪</span>}
            />
            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-2" role="img" aria-label={`میانگین سوخت ناوگان ${fa(avgFuel)} درصد`}>
                <span className="block h-2.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                  <i className={`block h-full rounded-full ${toneOf(avgFuel >= 50 ? "green" : avgFuel >= 30 ? "yellow" : "red").bar}`} style={{ width: `${avgFuel}%` }} />
                </span>
                <div className="flex items-center justify-between font-body text-body-sm text-on-surface-variant">
                  <span>کمتر از ۳۰٪</span>
                  <b className="font-label text-label-md text-error tabular-nums">{fa(lowFuelCount)} خودرو</b>
                </div>
              </div>
              <div className="flex flex-col divide-y divide-outline-variant/70 rounded-md border border-outline-variant bg-surface-container-low px-3.5">
                {lowFuel.map((v) => {
                  const t = toneOf(fuelTone(v.fuel));
                  return (
                    <div className="flex items-center justify-between gap-3 py-2.5" key={v.id}>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-body text-body-sm text-on-surface">
                        <MIcon name="directions_car" size={15} className="text-on-surface-variant" />
                        {v.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
                          <i className={`block h-full rounded-full ${t.bar}`} style={{ width: `${v.fuel}%` }} />
                        </span>
                        <b className={`w-9 text-left font-mono text-mono-sm tabular-nums ${t.text}`}>{fa(v.fuel)}٪</b>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card aria-labelledby="pn-ins-title">
            <CardHead
              id="pn-ins-title"
              title="بیمه‌های نزدیک به انقضا"
              desc="کمتر از ۳۰ روز تا سررسید"
              aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{fa(insuranceSoon.length)} خودرو</span>}
            />
            {insuranceSoon.length === 0 ? (
              <p className="px-5 py-6 text-center font-body text-body-sm text-on-surface-variant">بیمه‌ی هیچ خودرویی در ۳۰ روز آینده منقضی نمی‌شود.</p>
            ) : (
              <div className="divide-y divide-outline-variant/70">
                {insuranceSoon.map((v) => {
                  const soon = v.insuranceDays <= 14;
                  const tone = soon ? "red" : "yellow";
                  const t = toneOf(tone);
                  return (
                    <div className="flex items-center gap-3 px-5 py-3" key={v.id}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                        <MIcon name="shield" size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <b className="block truncate font-label text-label-md text-on-surface">{v.name}</b>
                        <small className="block truncate font-body text-body-sm text-on-surface-variant">{v.plate} · راننده {v.driver}</small>
                      </div>
                      <Pill tone={tone} dot className="tabular-nums">{fa(v.insuranceDays)} روز</Pill>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card aria-labelledby="pn-req-title">
        <CardHead
          id="pn-req-title"
          title="درخواست‌های رانندگان"
          desc={`${fa(requests.length)} درخواست ثبت‌شده · ${fa(openRequests)} مورد در جریان`}
          aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{openRequests > 0 ? `${fa(openRequests)} نیازمند بررسی` : "همه بررسی شد"}</span>}
        />

        {requests.length === 0 ? (
          <p className="px-5 py-6 text-center font-body text-body-sm text-on-surface-variant">هنوز درخواستی از رانندگان ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-outline-variant/70">
            {requests.map((r) => {
              const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
              const ug = REQUEST_URGENCY[r.urgency] || REQUEST_URGENCY.normal;
              const t = toneOf(st.tone);
              return (
                <div className={`flex flex-wrap items-start gap-3 px-5 py-4 transition-colors duration-state-change hover:bg-surface-container-high/30 ${r.status === "done" ? "opacity-70" : ""}`} key={r.id}>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                    <MIcon name={catIcon(categoryIcon(r.category))} size={17} />
                  </span>
                  <div className="min-w-0 flex-1 basis-64">
                    <b className="block font-label text-label-lg text-on-surface">{r.title}</b>
                    <small className="mt-0.5 block font-body text-body-sm text-on-surface-variant tabular-nums">{r.driver} · {r.vehicle} · {r.category} · {r.createdAt}</small>
                    {r.note && <p className="mt-1.5 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-sm text-on-surface-variant">{r.note}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <Pill tone={ug.tone} dot>{ug.label}</Pill>
                    <Pill tone={st.tone} dot>{st.label}</Pill>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {r.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => reviewRequest(r, "reviewing")}
                        className="inline-flex items-center gap-1 rounded-md border border-primary/35 bg-primary-container px-2.5 py-1.5 font-label text-label-md text-on-primary-container transition-colors duration-state-change hover:border-primary/60"
                      >
                        شروع بررسی
                      </button>
                    )}
                    {r.status === "reviewing" && (
                      <button
                        type="button"
                        onClick={() => reviewRequest(r, "done")}
                        className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-2.5 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60"
                      >
                        <MIcon name="check" size={14} /> انجام شد
                      </button>
                    )}
                    {r.status === "done" && <span className="text-on-surface-variant">—</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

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
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className={FORM_GRID}>
        <Field label="عنوان مورد" htmlFor="mt-title" full error={errors.title} errorId="mt-title-err">
          <input
            id="mt-title"
            className={errors.title ? INPUT_ERR : INPUT}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً تعویض روغن"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "mt-title-err" : undefined}
          />
        </Field>

        <Field label="خودرو" htmlFor="mt-vehicle" full error={errors.vehicle} errorId="mt-vehicle-err">
          <select
            id="mt-vehicle"
            className={errors.vehicle ? INPUT_ERR : INPUT}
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
        </Field>

        <Field label="سررسید" htmlFor="mt-due" error={errors.due} errorId="mt-due-err">
          <input
            id="mt-due"
            className={errors.due ? INPUT_ERR : INPUT}
            type="text"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            placeholder="مثلاً ۳۰۰ کیلومتر"
            aria-invalid={errors.due ? "true" : undefined}
            aria-describedby={errors.due ? "mt-due-err" : undefined}
          />
        </Field>

        <Field label="اولویت" htmlFor="mt-urgency">
          <select id="mt-urgency" className={INPUT} value={urgency} onChange={(e) => setUrgency(e.target.value)}>
            <option value="urgent">فوری</option>
            <option value="soon">نزدیک</option>
            <option value="normal">عادی</option>
          </select>
        </Field>
      </div>

      <div className={MODAL_FOOT}>
        <button type="button" className={BTN_SECONDARY_SM} onClick={onCancel}>انصراف</button>
        <button type="submit" className={BTN_PRIMARY_SM}><MIcon name="add" size={16} /> ثبت سررسید</button>
      </div>
    </form>
  );
}
