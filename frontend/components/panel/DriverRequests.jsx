"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, REQUEST_CATEGORIES, REQUEST_STATUS, REQUEST_URGENCY, VEHICLES, categoryIcon, fa,
} from "./data";

const URGENCY_KEYS = ["normal", "soon", "urgent"];

export default function DriverRequests() {
  const { requests, addRequest } = usePanel();
  const car = VEHICLES.find((v) => v.name === DRIVER_ME.vehicle) || VEHICLES[0];
  const myReqs = useMemo(() => requests.filter((r) => r.driver === DRIVER_ME.name), [requests]);
  const openCount = myReqs.filter((r) => r.status !== "done").length;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(REQUEST_CATEGORIES[0].id);
  const [urgency, setUrgency] = useState("normal");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (title.trim().length < 3) next.title = "موضوع درخواست را کامل‌تر بنویسید (حداقل ۳ نویسه).";
    if (!REQUEST_CATEGORIES.some((c) => c.id === category)) next.category = "دسته را انتخاب کنید.";
    if (!REQUEST_URGENCY[urgency]) next.urgency = "فوریت را انتخاب کنید.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const cleanTitle = title.trim();
    addRequest({
      title: cleanTitle,
      category,
      urgency,
      note: note.trim(),
    });
    setTitle("");
    setCategory(REQUEST_CATEGORIES[0].id);
    setUrgency("normal");
    setNote("");
    setNotice(`درخواست «${cleanTitle}» ثبت شد و در انتظار بررسی مدیر ناوگان است.`);
  };

  return (
    <>
      <div className="pn-head">
        <div>
          <span className="pn-kicker"><i aria-hidden="true" /> پنل راننده</span>
          <h1>درخواست‌ها و گزارش‌ها</h1>
          <p>مشکل خودرو یا درخواست سرویس را برای مدیر ناوگان ثبت کنید و وضعیت بررسی آن را دنبال کنید.</p>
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

      <div className="drv-req-grid">
        <section className="pn-card" aria-labelledby="drv-req-form-title">
          <div className="pn-card-head">
            <div>
              <h2 id="drv-req-form-title">ثبت درخواست جدید</h2>
              <p>برای {car.name} · پلاک {car.plate}</p>
            </div>
            <span className="pn-chip-static">درخواست راننده</span>
          </div>

          <form className="pn-form drv-req-form" onSubmit={submit} noValidate>
            <div className={`pn-field${errors.title ? " err" : ""}`}>
              <label htmlFor="rq-title">موضوع درخواست</label>
              <input
                id="rq-title"
                className="pn-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً بررسی صدای جلوبندی"
                aria-invalid={errors.title ? "true" : undefined}
                aria-describedby={errors.title ? "rq-title-err" : undefined}
              />
              {errors.title && <span className="pn-err" id="rq-title-err">{errors.title}</span>}
            </div>

            <div className="pn-form-grid">
              <div className={`pn-field${errors.category ? " err" : ""}`}>
                <label htmlFor="rq-category">دسته</label>
                <select
                  id="rq-category"
                  className="pn-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {REQUEST_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.id}</option>
                  ))}
                </select>
                {errors.category && <span className="pn-err" id="rq-category-err">{errors.category}</span>}
              </div>

              <div className={`pn-field${errors.urgency ? " err" : ""}`}>
                <label htmlFor="rq-urgency">فوریت</label>
                <select
                  id="rq-urgency"
                  className="pn-input"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  {URGENCY_KEYS.map((key) => (
                    <option key={key} value={key}>{REQUEST_URGENCY[key].label}</option>
                  ))}
                </select>
                {errors.urgency && <span className="pn-err" id="rq-urgency-err">{errors.urgency}</span>}
              </div>
            </div>

            <div className="pn-field">
              <label htmlFor="rq-note">توضیح (اختیاری)</label>
              <textarea
                id="rq-note"
                className="pn-input pn-textarea"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="جزئیات مشکل یا درخواست را بنویسید…"
              />
            </div>

            <div className="drv-req-form-foot">
              <small className="pn-hint">پس از ثبت، درخواست در فهرست «درخواست‌های من» و پنل مدیر ناوگان نمایش داده می‌شود.</small>
              <button type="submit" className="btn small primary">
                <Icon name="plus" size={16} /> ثبت درخواست
              </button>
            </div>
          </form>
        </section>

        <section className="pn-card" aria-labelledby="drv-req-list-title">
          <div className="pn-card-head">
            <div>
              <h2 id="drv-req-list-title">درخواست‌های من</h2>
              <p>{fa(myReqs.length)} درخواست ثبت‌شده</p>
            </div>
            <span className="pn-chip-static">{openCount > 0 ? `${fa(openCount)} در جریان` : "همه انجام شد"}</span>
          </div>

          {myReqs.length === 0 ? (
            <div className="pn-empty pn-empty-slim">
              <span className="pn-empty-ic" aria-hidden="true"><Icon name="log" size={24} /></span>
              <b>هنوز درخواستی ثبت نکرده‌اید</b>
              <p>از فرم کنار همین صفحه، مشکل خودرو یا درخواست سرویس را ثبت کنید.</p>
            </div>
          ) : (
            <div className="drv-req-list">
              {myReqs.map((r) => {
                const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
                const ug = REQUEST_URGENCY[r.urgency] || REQUEST_URGENCY.normal;
                return (
                  <article className={`drv-req tone-${st.tone}`} key={r.id}>
                    <span className="drv-req-ic" aria-hidden="true"><Icon name={categoryIcon(r.category)} size={17} /></span>
                    <div className="drv-req-txt">
                      <b>{r.title}</b>
                      <small>{r.category} · {r.createdAt}</small>
                      {r.note && <p>{r.note}</p>}
                    </div>
                    <div className="drv-req-side">
                      <span className={`pn-pill tone-${ug.tone}`}><i aria-hidden="true" />{ug.label}</span>
                      <span className="pn-pill"><i aria-hidden="true" />{st.label}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
