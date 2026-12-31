"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, MISSION_STATUS, fa, normalizeTime, toFaTime,
} from "./data";
import {
  BTN_PRIMARY_SM, BTN_SECONDARY_SM, EmptyState, Field, FilterChip, FORM_GRID, INPUT, INPUT_ERR,
  MODAL_FOOT, Notice, PageHeader, Pill, toneOf,
} from "./ui";

const STATUS_ORDER = ["pending", "approved", "inprogress", "done", "canceled"];

export default function DriverMissions() {
  const { missions, startMission, finishMission, cancelMission } = usePanel();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const mine = useMemo(() => missions.filter((m) => m.driver === DRIVER_ME.name), [missions]);

  const counts = useMemo(() => {
    const base = { all: mine.length };
    for (const key of STATUS_ORDER) base[key] = mine.filter((m) => m.status === key).length;
    return base;
  }, [mine]);

  const visible = useMemo(
    () => (filter === "all" ? mine : mine.filter((m) => m.status === filter)),
    [mine, filter]
  );

  const act = (id, fn, text) => {
    fn(id);
    setNotice(text);
  };

  const onCreated = (id) => {
    setOpen(false);
    setFilter("all");
    setNotice(`درخواست مأموریت ${fa(id)} ثبت شد و در انتظار تأیید مدیر ناوگان است.`);
  };

  return (
    <>
      <PageHeader
        kicker="پنل راننده"
        title="مأموریت‌های من"
        desc="مأموریت‌های واگذارشده را ببینید، وضعیت را به‌روز کنید و در صورت نیاز درخواست مأموریت جدید ثبت کنید."
        actions={
          <button type="button" className={BTN_PRIMARY_SM} onClick={() => setOpen(true)}>
            <MIcon name="add" size={17} /> درخواست مأموریت جدید
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر وضعیت مأموریت‌های من">
          <FilterChip active={filter === "all"} count={fa(counts.all)} onClick={() => setFilter("all")}>همه</FilterChip>
          {STATUS_ORDER.map((key) => {
            const meta = MISSION_STATUS[key];
            return (
              <FilterChip
                key={key}
                active={filter === key}
                tone={meta.tone === "muted" ? undefined : meta.tone}
                count={fa(counts[key])}
                onClick={() => setFilter(key)}
              >
                {meta.label}
              </FilterChip>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container px-3 py-2 font-body text-body-sm text-on-surface-variant">
          <MIcon name="info" size={15} className="text-primary" /> برای شروع یا پایان مأموریت از دکمه‌های همان کارت استفاده کنید
        </span>
      </div>

      <Notice text={notice} onClose={() => setNotice("")} />

      {visible.length === 0 ? (
        <EmptyState
          icon="route"
          title="مأموریتی در این وضعیت نیست"
          desc="فیلتر دیگری را انتخاب کنید یا درخواست مأموریت جدید ثبت کنید."
          action={<button type="button" className={BTN_SECONDARY_SM} onClick={() => setFilter("all")}>نمایش همه‌ی مأموریت‌ها</button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          {visible.map((m) => {
            const meta = MISSION_STATUS[m.status] || MISSION_STATUS.pending;
            const t = toneOf(meta.tone);
            return (
              <article key={m.id} className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-5 transition-colors duration-state-change hover:border-outline">
                <div className="flex flex-wrap items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                    <MIcon name="route" size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block font-headline text-headline-sm text-on-surface">{m.title}</b>
                    <small className="block font-body text-body-sm text-on-surface-variant tabular-nums">مأموریت #{fa(m.id)} · {m.date} · {m.time}</small>
                  </div>
                  <Pill tone={meta.tone} dot>{meta.label}</Pill>
                </div>

                <div className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-container-low px-4 py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <small className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                      <span className="h-2 w-2 rounded-full border-2 border-success bg-success-container" aria-hidden="true" />
                      مبدأ
                    </small>
                    <b className="truncate font-label text-label-md text-on-surface">{m.origin}</b>
                  </div>
                  <MIcon name="arrow_back" size={16} className="text-outline" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <small className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                      مقصد
                    </small>
                    <b className="truncate font-label text-label-md text-primary">{m.dest}</b>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <MIcon name="directions_car" size={15} />
                    <span className="truncate">
                      {m.vehicle && m.vehicle !== "تعیین‌نشده" ? `${m.vehicle} · ${m.driver}` : "بدون خودرو"}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {m.requester}
                    </span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {m.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => act(m.id, cancelMission, `درخواست مأموریت ${fa(m.id)} لغو شد.`)}
                        className="inline-flex items-center gap-1 rounded-md border border-error/35 bg-error-container px-3 py-1.5 font-label text-label-md text-on-error-container transition-colors duration-state-change hover:border-error/60"
                      >
                        لغو درخواست
                      </button>
                    )}
                    {m.status === "approved" && (
                      <button
                        type="button"
                        onClick={() => act(m.id, startMission, `مأموریت ${fa(m.id)} آغاز شد.`)}
                        className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-3 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60"
                      >
                        <MIcon name="route" size={15} /> شروع مأموریت
                      </button>
                    )}
                    {m.status === "inprogress" && (
                      <button
                        type="button"
                        onClick={() => act(m.id, finishMission, `مأموریت ${fa(m.id)} پایان یافت.`)}
                        className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success-container px-3 py-1.5 font-label text-label-md text-on-success-container transition-colors duration-state-change hover:border-success/60"
                      >
                        <MIcon name="check" size={15} /> پایان مأموریت
                      </button>
                    )}
                    {(m.status === "done" || m.status === "canceled") && (
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {m.status === "done" ? "این مأموریت به پایان رسیده است." : "این درخواست لغو شده است."}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="درخواست مأموریت جدید"
        subtitle="درخواست شما برای مدیر ناوگان ارسال می‌شود و پس از تأیید، در فهرست مأموریت‌های شما فعال می‌شود."
        labelledBy="drv-new-mission-title"
      >
        <NewDriverMissionForm onDone={onCreated} onCancel={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function NewDriverMissionForm({ onDone, onCancel }) {
  const { addMission } = usePanel();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [origin, setOrigin] = useState("ساختمان مرکزی");
  const [dest, setDest] = useState("");
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (title.trim().length < 3) next.title = "عنوان مأموریت را کامل‌تر بنویسید (حداقل ۳ نویسه).";
    const normalized = normalizeTime(time);
    if (!normalized) next.time = "ساعت را به شکل ۱۰:۳۰ وارد کنید.";
    if (origin.trim().length < 2) next.origin = "مبدأ را وارد کنید.";
    if (dest.trim().length < 2) next.dest = "مقصد مأموریت را وارد کنید.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = addMission({
      title: title.trim(),
      time: toFaTime(normalized),
      origin: origin.trim(),
      dest: dest.trim(),
      vehicle: DRIVER_ME.vehicle,
      driver: DRIVER_ME.name,
      requester: "درخواست راننده",
      source: "driver",
    });
    onDone(id);
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className={FORM_GRID}>
        <Field label="عنوان مأموریت" htmlFor="dm-title" full error={errors.title} errorId="dm-title-err">
          <input
            id="dm-title"
            className={errors.title ? INPUT_ERR : INPUT}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً جابه‌جایی تجهیزات به شعبه"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "dm-title-err" : undefined}
          />
        </Field>

        <Field label="ساعت حرکت" htmlFor="dm-time" error={errors.time} errorId="dm-time-err">
          <input
            id="dm-time"
            className={`${errors.time ? INPUT_ERR : INPUT} text-left font-mono text-mono-sm tabular-nums`}
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="۱۰:۳۰"
            aria-invalid={errors.time ? "true" : undefined}
            aria-describedby={errors.time ? "dm-time-err" : undefined}
          />
        </Field>

        <Field label="مبدأ" htmlFor="dm-origin" error={errors.origin} errorId="dm-origin-err">
          <input
            id="dm-origin"
            className={errors.origin ? INPUT_ERR : INPUT}
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            aria-invalid={errors.origin ? "true" : undefined}
            aria-describedby={errors.origin ? "dm-origin-err" : undefined}
          />
        </Field>

        <Field label="مقصد" htmlFor="dm-dest" full error={errors.dest} errorId="dm-dest-err">
          <input
            id="dm-dest"
            className={errors.dest ? INPUT_ERR : INPUT}
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="مثلاً شعبه‌ی مرکزی"
            aria-invalid={errors.dest ? "true" : undefined}
            aria-describedby={errors.dest ? "dm-dest-err" : undefined}
          />
        </Field>
      </div>

      <p className="flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-on-surface-variant">
        <MIcon name="directions_car" size={15} className="text-primary" /> خودروی ثبت‌شده برای شما: <b className="text-on-surface">{DRIVER_ME.vehicle}</b>
      </p>

      <div className={MODAL_FOOT}>
        <button type="button" className={BTN_SECONDARY_SM} onClick={onCancel}>انصراف</button>
        <button type="submit" className={BTN_PRIMARY_SM}><MIcon name="add" size={16} /> ثبت درخواست</button>
      </div>
    </form>
  );
}
