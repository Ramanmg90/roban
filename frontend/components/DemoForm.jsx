"use client";

import { useState } from "react";
import MIcon from "./MIcon";

const API = process.env.NEXT_PUBLIC_API_URL;

const inputCls =
  "w-full rounded-md border border-outline-variant bg-surface-container-low px-4 py-2.5 font-body text-body-md text-on-surface transition-colors duration-state-change placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary";

export default function DemoForm() {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!API) return setStatus({ ok: false, text: "این نسخه هنوز به سرور وصل نیست و درخواست ارسال نشد." });
    setBusy(true);
    try {
      const res = await fetch(`${API}/api/demo-requests/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus({ ok: true, text: "درخواست شما ثبت شد. برای هماهنگی دمو تماس می‌گیریم." });
    } catch {
      setStatus({ ok: false, text: "درخواست ارسال نشد. اتصال اینترنت را بررسی کنید و دوباره بفرستید." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={send}>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">نام و نام خانوادگی</span>
        <input name="name" required autoComplete="name" placeholder="مثلاً سارا محمدی" className={inputCls} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">نام سازمان</span>
        <input name="organization" required autoComplete="organization" placeholder="نام شرکت یا دستگاه" className={inputCls} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">شماره‌ی تماس</span>
        <input
          name="phone"
          required
          type="tel"
          dir="ltr"
          pattern="[0-9۰-۹+ \-]{8,15}"
          autoComplete="tel"
          placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰"
          className={`${inputCls} text-left tabular-nums`}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">تعداد خودرو</span>
        <select name="fleet_size" defaultValue="۲۰ تا ۱۰۰" className={`${inputCls} appearance-none`}>
          <option>کمتر از ۲۰</option>
          <option>۲۰ تا ۱۰۰</option>
          <option>۱۰۰ تا ۵۰۰</option>
          <option>بیش از ۵۰۰</option>
        </select>
      </label>
      <div className="pt-2 sm:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-on-primary-container disabled:opacity-60"
        >
          {busy ? "در حال ارسال…" : "درخواست دمو"}
          {!busy && <MIcon name="arrow_back" size={18} />}
        </button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`font-body text-body-sm sm:col-span-2 ${
          status ? (status.ok ? "text-success" : "text-error") : "text-on-surface-variant"
        }`}
      >
        {status?.text || "اطلاعات شما فقط برای هماهنگی جلسه‌ی دمو استفاده می‌شود."}
      </p>
    </form>
  );
}
