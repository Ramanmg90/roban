"use client";

import { useMemo, useState } from "react";
import MIcon from "../MIcon";
import { usePanel } from "./PanelStore";
import {
  DRIVER_ME, REQUEST_CATEGORIES, REQUEST_STATUS, REQUEST_URGENCY, VEHICLES, categoryIcon, fa,
} from "./data";
import {
  BTN_PRIMARY, Card, CardHead, EmptyState, Field, INPUT, Notice, PageHeader, Pill, catIcon, toneOf,
} from "./ui";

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
      <PageHeader
        kicker="پنل راننده"
        title="درخواست‌ها و گزارش‌ها"
        desc="مشکل خودرو یا درخواست سرویس را برای مدیر ناوگان ثبت کنید و وضعیت بررسی آن را دنبال کنید."
      />

      <Notice text={notice} onClose={() => setNotice("")} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card aria-labelledby="drv-req-form-title" className="xl:col-span-2">
          <CardHead
            id="drv-req-form-title"
            title="ثبت درخواست جدید"
            desc={`برای ${car.name} · پلاک ${car.plate}`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant">درخواست راننده</span>}
          />

          <form className="flex flex-col gap-4 p-5" onSubmit={submit} noValidate>
            <Field label="موضوع درخواست" htmlFor="rq-title" error={errors.title} errorId="rq-title-err">
              <input
                id="rq-title"
                className={INPUT}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً بررسی صدای جلوبندی"
                aria-invalid={errors.title ? "true" : undefined}
                aria-describedby={errors.title ? "rq-title-err" : undefined}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="دسته" htmlFor="rq-category" error={errors.category} errorId="rq-category-err">
                <select
                  id="rq-category"
                  className={INPUT}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {REQUEST_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.id}</option>
                  ))}
                </select>
              </Field>

              <Field label="فوریت" htmlFor="rq-urgency" error={errors.urgency} errorId="rq-urgency-err">
                <select
                  id="rq-urgency"
                  className={INPUT}
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  {URGENCY_KEYS.map((key) => (
                    <option key={key} value={key}>{REQUEST_URGENCY[key].label}</option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="توضیح (اختیاری)" htmlFor="rq-note">
              <textarea
                id="rq-note"
                className={`${INPUT} min-h-24 resize-y`}
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="جزئیات مشکل یا درخواست را بنویسید…"
              />
            </Field>

            <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
              <small className="font-body text-body-sm text-on-surface-variant">
                پس از ثبت، درخواست در فهرست «درخواست‌های من» و پنل مدیر ناوگان نمایش داده می‌شود.
              </small>
              <button type="submit" className={`${BTN_PRIMARY} w-full`}>
                <MIcon name="add" size={17} /> ثبت درخواست
              </button>
            </div>
          </form>
        </Card>

        <Card aria-labelledby="drv-req-list-title" className="xl:col-span-3">
          <CardHead
            id="drv-req-list-title"
            title="درخواست‌های من"
            desc={`${fa(myReqs.length)} درخواست ثبت‌شده`}
            aside={<span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant tabular-nums">{openCount > 0 ? `${fa(openCount)} در جریان` : "همه انجام شد"}</span>}
          />

          {myReqs.length === 0 ? (
            <div className="p-5">
              <EmptyState icon="inbox" title="هنوز درخواستی ثبت نکرده‌اید" desc="از فرم کنار همین صفحه، مشکل خودرو یا درخواست سرویس را ثبت کنید." />
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant/70">
              {myReqs.map((r) => {
                const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
                const ug = REQUEST_URGENCY[r.urgency] || REQUEST_URGENCY.normal;
                const t = toneOf(st.tone);
                return (
                  <article className="flex flex-wrap items-start gap-3 px-5 py-4" key={r.id}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${t.border} ${t.bg} ${t.text}`} aria-hidden="true">
                      <MIcon name={catIcon(categoryIcon(r.category))} size={18} />
                    </span>
                    <div className="min-w-0 flex-1 basis-48">
                      <b className="block font-label text-label-lg text-on-surface">{r.title}</b>
                      <small className="block font-body text-body-sm text-on-surface-variant tabular-nums">{r.category} · {r.createdAt}</small>
                      {r.note && (
                        <p className="mt-2 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-sm text-on-surface-variant">
                          {r.note}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Pill tone={st.tone} dot>{st.label}</Pill>
                      <Pill tone={ug.tone} dot>{ug.label}</Pill>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
