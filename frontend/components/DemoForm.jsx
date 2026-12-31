"use client";
import { useState } from "react";
import Icon from "./Icon";

const API = process.env.NEXT_PUBLIC_API_URL;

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
    <form className="form" onSubmit={send}>
      <div className="form-head">
        <span><Icon name="shield" size={15} /> اطلاعات تماس شما</span>
        <small><i /> محرمانه، فقط برای هماهنگی دمو</small>
      </div>
      <label>
        <span>نام و نام خانوادگی</span>
        <input name="name" required autoComplete="name" placeholder="مثلاً سارا محمدی" />
      </label>
      <label>
        <span>نام سازمان</span>
        <input name="organization" required autoComplete="organization" placeholder="نام شرکت یا دستگاه" />
      </label>
      <label>
        <span>شماره‌ی تماس</span>
        <input name="phone" required type="tel" dir="ltr" pattern="[0-9۰-۹+ \-]{8,15}" autoComplete="tel" placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰" />
      </label>
      <label>
        <span>تعداد خودرو</span>
        <select name="fleet_size" defaultValue="۲۰ تا ۱۰۰">
          <option>کمتر از ۲۰</option><option>۲۰ تا ۱۰۰</option><option>۱۰۰ تا ۵۰۰</option><option>بیش از ۵۰۰</option>
        </select>
      </label>
      <button className="btn primary form-btn" disabled={busy}>
        {busy ? "در حال ارسال…" : "درخواست دمو"} {!busy && <Icon name="arrow" size={18} />}
      </button>
      <p role="status" aria-live="polite" className={status ? (status.ok ? "ok" : "bad") : ""}>
        {status?.text || "اطلاعات شما فقط برای هماهنگی جلسه‌ی دمو استفاده می‌شود."}
      </p>
    </form>
  );
}
