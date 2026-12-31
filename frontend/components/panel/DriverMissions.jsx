"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import Modal from "./Modal";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, MISSION_STATUS, fa, normalizeTime, toFaTime,
} from "./data";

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
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> پنل راننده</span>
          <h1>مأموریت‌های من</h1>
          <p>مأموریت‌های واگذارشده را ببینید، وضعیت را به‌روز کنید و در صورت نیاز درخواست مأموریت جدید ثبت کنید.</p>
        </div>
        <div className="pn-actions">
          <button type="button" className="btn small primary" onClick={() => setOpen(true)}>
            <Icon name="plus" size={17} /> درخواست مأموریت جدید
          </button>
        </div>
      </div>

      <div className="pn-toolbar">
        <div className="pn-chips" role="group" aria-label="فیلتر وضعیت مأموریت‌های من">
          <button
            type="button"
            className={`pn-chip${filter === "all" ? " on" : ""}`}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            همه <b>{fa(counts.all)}</b>
          </button>
          {STATUS_ORDER.map((key) => {
            const meta = MISSION_STATUS[key];
            const tone = meta.tone === "muted" ? "" : ` tone-${meta.tone}`;
            return (
              <button
                key={key}
                type="button"
                className={`pn-chip${tone}${filter === key ? " on" : ""}`}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                <i aria-hidden="true" />
                {meta.label} <b>{fa(counts[key])}</b>
              </button>
            );
          })}
        </div>
        <span className="pn-toolbar-note">
          <Icon name="info" size={15} /> برای شروع یا پایان مأموریت از دکمه‌های همان کارت استفاده کنید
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

      {visible.length === 0 ? (
        <div className="pn-card">
          <div className="pn-empty">
            <span className="pn-empty-ic" aria-hidden="true"><Icon name="route" size={24} /></span>
            <b>مأموریتی در این وضعیت نیست</b>
            <p>فیلتر دیگری را انتخاب کنید یا درخواست مأموریت جدید ثبت کنید.</p>
            <button type="button" className="btn small line" onClick={() => setFilter("all")}>نمایش همه‌ی مأموریت‌ها</button>
          </div>
        </div>
      ) : (
        <div className="drv-mlist">
          {visible.map((m) => {
            const meta = MISSION_STATUS[m.status] || MISSION_STATUS.pending;
            return (
              <article className={`drv-mcard tone-${meta.tone}`} key={m.id}>
                <div className="drv-mcard-head">
                  <span className="drv-mission-ic" aria-hidden="true"><Icon name="route" size={20} /></span>
                  <div className="drv-mcard-title">
                    <b>{m.title}</b>
                    <small>مأموریت #{fa(m.id)} · {m.date} · {m.time}</small>
                  </div>
                  <span className="pn-pill"><i aria-hidden="true" />{meta.label}</span>
                </div>

                <div className="drv-route drv-route-sm">
                  <span className="drv-stop">
                    <i aria-hidden="true" />
                    <small>مبدأ</small>
                    <b>{m.origin}</b>
                  </span>
                  <Icon name="arrow" size={16} />
                  <span className="drv-stop">
                    <i aria-hidden="true" />
                    <small>مقصد</small>
                    <b>{m.dest}</b>
                  </span>
                </div>

                <div className="drv-mcard-foot">
                  <span className="drv-mcard-meta">
                    <Icon name="car" size={15} />
                    {m.vehicle && m.vehicle !== "تعیین‌نشده" ? `${m.vehicle} · ${m.driver}` : "بدون خودرو"}
                    <span className="drv-dot" aria-hidden="true">·</span>
                    {m.requester}
                  </span>
                  <div className="pn-rowacts">
                    {m.status === "pending" && (
                      <button
                        type="button"
                        className="pn-act danger"
                        onClick={() => act(m.id, cancelMission, `درخواست مأموریت ${fa(m.id)} لغو شد.`)}
                      >
                        لغو درخواست
                      </button>
                    )}
                    {m.status === "approved" && (
                      <button
                        type="button"
                        className="pn-act go"
                        onClick={() => act(m.id, startMission, `مأموریت ${fa(m.id)} آغاز شد.`)}
                      >
                        <Icon name="route" size={14} /> شروع مأموریت
                      </button>
                    )}
                    {m.status === "inprogress" && (
                      <button
                        type="button"
                        className="pn-act go"
                        onClick={() => act(m.id, finishMission, `مأموریت ${fa(m.id)} پایان یافت.`)}
                      >
                        <Icon name="check" size={14} /> پایان مأموریت
                      </button>
                    )}
                    {(m.status === "done" || m.status === "canceled") && (
                      <span className="drv-mcard-note">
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
    <form className="pn-form" onSubmit={submit} noValidate>
      <div className="pn-form-grid">
        <div className={`pn-field full${errors.title ? " err" : ""}`}>
          <label htmlFor="dm-title">عنوان مأموریت</label>
          <input
            id="dm-title"
            className="pn-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً جابه‌جایی تجهیزات به شعبه"
            data-autofocus
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "dm-title-err" : undefined}
          />
          {errors.title && <span className="pn-err" id="dm-title-err">{errors.title}</span>}
        </div>

        <div className={`pn-field${errors.time ? " err" : ""}`}>
          <label htmlFor="dm-time">ساعت حرکت</label>
          <input
            id="dm-time"
            className="pn-input"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="۱۰:۳۰"
            aria-invalid={errors.time ? "true" : undefined}
            aria-describedby={errors.time ? "dm-time-err" : undefined}
          />
          {errors.time && <span className="pn-err" id="dm-time-err">{errors.time}</span>}
        </div>

        <div className={`pn-field${errors.origin ? " err" : ""}`}>
          <label htmlFor="dm-origin">مبدأ</label>
          <input
            id="dm-origin"
            className="pn-input"
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            aria-invalid={errors.origin ? "true" : undefined}
            aria-describedby={errors.origin ? "dm-origin-err" : undefined}
          />
          {errors.origin && <span className="pn-err" id="dm-origin-err">{errors.origin}</span>}
        </div>

        <div className={`pn-field full${errors.dest ? " err" : ""}`}>
          <label htmlFor="dm-dest">مقصد</label>
          <input
            id="dm-dest"
            className="pn-input"
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="مثلاً شعبه‌ی مرکزی"
            aria-invalid={errors.dest ? "true" : undefined}
            aria-describedby={errors.dest ? "dm-dest-err" : undefined}
          />
          {errors.dest && <span className="pn-err" id="dm-dest-err">{errors.dest}</span>}
        </div>
      </div>

      <p className="pn-hint drv-form-hint">
        <Icon name="car" size={15} /> خودروی ثبت‌شده برای شما: <b>{DRIVER_ME.vehicle}</b>
      </p>

      <div className="pn-modal-foot">
        <button type="button" className="btn small line" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn small primary"><Icon name="plus" size={16} /> ثبت درخواست</button>
      </div>
    </form>
  );
}
