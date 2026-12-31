"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import MIcon from "./MIcon";
import { ROLE_META, nameFromLogin, roleFromLogin, saveSession } from "./panel/roles";

// قرارداد جنگو: POST {NEXT_PUBLIC_API_URL}/api/auth/login/  با { username, password }
// بازیابی رمز:        POST {NEXT_PUBLIC_API_URL}/api/auth/password-reset/  با { email }
const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
// پیشوند مسیر در دیپلوی استاتیک (مثلاً /roban روی GitHub Pages)؛ در حالت محلی خالی است.
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const LOGIN_PATH = "/api/auth/login/";
const RESET_PATH = "/api/auth/password-reset/";
const AFTER_LOGIN = "/panel";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// لینک‌های پیش‌نمایش سه پنل (فقط وقتی سرور وصل نیست)
const DEMO_PANELS = [
  { href: "/admin", label: "پنل مدیر کل", icon: "admin_panel_settings", note: "سازمان‌ها و اشتراک‌ها", tone: "bg-primary-container text-primary" },
  { href: "/manager", label: "پنل مدیر ناوگان", icon: "directions_car", note: "خودرو، راننده، مأموریت", tone: "bg-success-container text-success" },
  { href: "/driver", label: "پنل راننده", icon: "local_shipping", note: "مأموریت‌ها و درخواست‌ها", tone: "bg-warning-container text-warning" },
];

const LOGIN_ERRORS = {
  400: "نام کاربری یا رمز عبور درست نیست.",
  401: "نام کاربری یا رمز عبور درست نیست.",
  403: "این حساب کاربری اجازه‌ی ورود به پنل را ندارد.",
  423: "حساب کاربری موقتاً قفل شده است؛ کمی بعد دوباره تلاش کنید.",
  429: "تلاش‌های ناموفق زیاد بوده است؛ کمی بعد دوباره امتحان کنید.",
};
const SERVER_ERROR = "سرور موقتاً در دسترس نیست؛ کمی بعد دوباره تلاش کنید.";
const OFFLINE_LOGIN = "این نسخه هنوز به سرور وصل نیست؛ برای ورود، نشانی سرویس را در NEXT_PUBLIC_API_URL تنظیم کنید.";
const OFFLINE_RESET = "این نسخه هنوز به سرور وصل نیست؛ برای بازیابی رمز، نشانی سرویس را در NEXT_PUBLIC_API_URL تنظیم کنید.";

const FEED = [
  ["bg-success", "مأموریت ۱۴۲ تأیید شد", "سواری ۱۰۴ · ۱۰:۳۸"],
  ["bg-warning", "سررسید سرویس وانت ۳۲۰", "تا ۳ روز آینده"],
  ["bg-error", "خارج از محدوده‌ی مأموریت", "سواری ۱۱۷ · ۱۰:۲۱"],
];

const inputBox =
  "w-full rounded-md border border-outline-variant bg-surface-container-low py-2.5 pl-4 pr-10 font-mono text-mono-sm text-on-surface transition-colors duration-state-change placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary";

const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-on-primary-container disabled:cursor-not-allowed disabled:opacity-60";

function safeNext() {
  try {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) return next;
  } catch {}
  return AFTER_LOGIN;
}

function Brand({ href }) {
  return (
    <a href={href} className="flex items-center gap-2.5" aria-label="روبان">
      <span className="grid h-9 w-9 place-items-center rounded-md border border-outline-variant bg-primary-container text-primary">
        <MIcon name="monitoring" size={24} />
      </span>
      <span className="font-headline text-headline-md text-on-surface">روبان</span>
    </a>
  );
}

export default function Login() {
  const [mode, setMode] = useState("login");
  const [showPw, setShowPw] = useState(false);
  const [caps, setCaps] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [resetEmail, setResetEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  const idRef = useRef(null);
  const pwRef = useRef(null);
  const emailRef = useRef(null);
  const prevMode = useRef(mode);

  // فقط هنگام جابه‌جایی بین ورود و بازیابی رمز، فوکوس را به فیلد اصلی همان حالت ببر
  useEffect(() => {
    if (prevMode.current === mode) return;
    prevMode.current = mode;
    if (mode === "reset") emailRef.current?.focus();
    else idRef.current?.focus();
  }, [mode]);

  const goReset = () => {
    if (identifier.includes("@")) setResetEmail(identifier.trim());
    setErrors({});
    setStatus(null);
    setCaps(false);
    setMode("reset");
  };

  const goLogin = () => {
    setErrors({});
    setStatus(null);
    setMode("login");
  };

  const onPwKey = (e) => {
    if (typeof e.getModifierState === "function") setCaps(e.getModifierState("CapsLock"));
  };

  const clearField = (key, setter) => (e) => {
    setter(e.target.value);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (status?.tone === "error") setStatus(null);
  };

  async function onLogin(e) {
    e.preventDefault();
    if (busy || status?.tone === "success") return;

    const errs = {};
    const user = identifier.trim();
    if (!user) errs.identifier = "نام کاربری یا ایمیل سازمانی را وارد کنید.";
    else if (user.includes("@") && !EMAIL_RE.test(user)) errs.identifier = "قالب ایمیل درست نیست؛ مثل a.ahmadi@org.ir";
    if (!password) errs.password = "رمز عبور را وارد کنید.";

    setErrors(errs);
    setStatus(null);
    if (Object.keys(errs).length) {
      (errs.identifier ? idRef : pwRef).current?.focus();
      return;
    }
    if (!API) {
      setStatus({ tone: "info", text: OFFLINE_LOGIN });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`${API}${LOGIN_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username: user, password }),
      });
      let data = {};
      try { data = await res.json(); } catch {}

      if (!res.ok) {
        setStatus({ tone: "error", text: LOGIN_ERRORS[res.status] || SERVER_ERROR });
        if (res.status === 400 || res.status === 401) pwRef.current?.focus();
        return;
      }

      const token = data.access || data.token || data.key || "";
      const refresh = data.refresh || "";
      const role = roleFromLogin(data, user, token);
      const name = nameFromLogin(data);
      saveSession({ token, refresh, role, name, remember });
      setStatus({
        tone: "success",
        text: `ورود موفق بود؛ در حال انتقال به ${ROLE_META[role]?.title || "پنل"}…`,
      });
      const target = safeNext();
      const dest = BASE && target.startsWith("/") && target !== BASE && !target.startsWith(`${BASE}/`) ? `${BASE}${target}` : target;
      window.setTimeout(() => window.location.assign(dest), 650);
    } catch {
      setStatus({ tone: "error", text: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید." });
    } finally {
      setBusy(false);
    }
  }

  async function onReset(e) {
    e.preventDefault();
    if (busy || status?.tone === "success") return;

    const email = resetEmail.trim();
    const errs = {};
    if (!email) errs.email = "ایمیل سازمانی را وارد کنید.";
    else if (!EMAIL_RE.test(email)) errs.email = "قالب ایمیل درست نیست؛ مثل a.ahmadi@org.ir";

    setErrors(errs);
    setStatus(null);
    if (Object.keys(errs).length) {
      emailRef.current?.focus();
      return;
    }
    if (!API) {
      setStatus({ tone: "info", text: OFFLINE_RESET });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`${API}${RESET_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 429) {
        setStatus({ tone: "error", text: "درخواست‌های زیاد بوده است؛ کمی بعد دوباره امتحان کنید." });
        return;
      }
      if (res.status >= 500) {
        setStatus({ tone: "error", text: SERVER_ERROR });
        return;
      }
      setResetEmail("");
      setStatus({ tone: "success", text: "اگر این ایمیل در سامانه ثبت شده باشد، لینک بازیابی تا چند دقیقه‌ی آینده ارسال می‌شود." });
    } catch {
      setStatus({ tone: "error", text: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید." });
    } finally {
      setBusy(false);
    }
  }

  const statusTone = status?.tone === "error"
    ? "border-error/30 bg-error-container text-on-error-container"
    : status?.tone === "success"
      ? "border-success/30 bg-success-container text-on-success-container"
      : "border-outline-variant bg-surface-container-high text-on-surface-variant";

  const statusBox = status && (
    <div className={`flex items-start gap-2 rounded-md border px-3.5 py-2.5 font-body text-body-sm ${statusTone}`} role={status.tone === "error" ? "alert" : "status"}>
      <MIcon name={status.tone === "error" ? "error" : status.tone === "success" ? "check_circle" : "info"} size={16} className="mt-0.5" />
      <span>{status.text}</span>
    </div>
  );

  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface lg:grid-cols-12">
      {/* Right column (in RTL): Login Card */}
      <main className="flex flex-col justify-between gap-6 border-b border-outline-variant bg-surface-container-low p-6 lg:col-span-6 lg:border-b-0 lg:border-l lg:p-10">
        <header className="flex items-center justify-between">
          <Brand href={`${BASE}/`} />
          <a href={`${BASE}/`} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface">
            بازگشت به سایت
            <MIcon name="arrow_back" size={16} />
          </a>
        </header>

        <div className="mx-auto my-4 flex w-full max-w-md flex-col gap-6 rounded-xl border border-outline-variant bg-surface-container p-7">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant">
              <span className={`h-1.5 w-1.5 rounded-full ${mode === "login" ? "bg-success" : "bg-primary"}`} aria-hidden="true" />
              {mode === "login" ? "ورود اعضای سازمان" : "بازیابی دسترسی"}
            </span>
            {mode === "login" ? (
              <>
                <h1 className="mt-1 font-headline text-headline-lg text-on-surface">به پنل روبان خوش آمدید</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  با حساب سازمانی خود وارد شوید؛ بر اساس نقشتان، پنل مدیر کل، مدیر ناوگان یا راننده به‌طور خودکار برای شما باز می‌شود.
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-1 font-headline text-headline-lg text-on-surface">رمز عبور را بازیابی کنید</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  ایمیل سازمانی خود را وارد کنید؛ لینک تعیین رمز جدید به همان نشانی ارسال می‌شود.
                </p>
              </>
            )}
          </div>

          {mode === "login" ? (
            <form className="flex flex-col gap-4" onSubmit={onLogin} noValidate aria-busy={busy}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">نام کاربری یا ایمیل سازمانی</span>
                <div className="relative flex items-center">
                  <MIcon name="person" size={18} className="pointer-events-none absolute right-3.5 text-on-surface-variant" />
                  <input
                    ref={idRef}
                    id="login-id"
                    name="username"
                    type="text"
                    dir="ltr"
                    inputMode="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder="a.ahmadi@org.ir"
                    value={identifier}
                    aria-invalid={errors.identifier ? "true" : undefined}
                    aria-describedby={errors.identifier ? "login-id-err" : undefined}
                    onChange={clearField("identifier", setIdentifier)}
                    className={`${inputBox} text-left`}
                  />
                </div>
                {errors.identifier && (
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-error" id="login-id-err">
                    <MIcon name="error" size={14} /> {errors.identifier}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="flex items-center justify-between font-label text-label-md text-on-surface">
                  رمز عبور
                  {caps && <small className="font-body text-body-sm text-warning">کلید Caps Lock روشن است</small>}
                </span>
                <div className="relative flex items-center">
                  <MIcon name="lock" size={18} className="pointer-events-none absolute right-3.5 text-on-surface-variant" />
                  <input
                    ref={pwRef}
                    id="login-password"
                    name="password"
                    type={showPw ? "text" : "password"}
                    dir="ltr"
                    autoComplete="current-password"
                    placeholder="••••••••••"
                    value={password}
                    onKeyDown={onPwKey}
                    onKeyUp={onPwKey}
                    aria-invalid={errors.password ? "true" : undefined}
                    aria-describedby={errors.password ? "login-password-err" : undefined}
                    onChange={clearField("password", setPassword)}
                    className={`${inputBox} pl-10 text-left`}
                  />
                  <button
                    type="button"
                    className="absolute left-3.5 grid h-7 w-7 place-items-center rounded-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
                    aria-label={showPw ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                    aria-pressed={showPw}
                    aria-controls="login-password"
                    onClick={() => setShowPw((v) => !v)}
                  >
                    <MIcon name={showPw ? "visibility_off" : "visibility"} size={18} />
                  </button>
                </div>
                {errors.password && (
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-error" id="login-password-err">
                    <MIcon name="error" size={14} /> {errors.password}
                  </span>
                )}
              </label>

              <div className="flex items-center justify-between gap-2 text-body-sm">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded-sm border-outline-variant bg-surface-container-low accent-[#e8b948]" />
                  <span className="font-body text-body-sm text-on-surface-variant">مرا به خاطر بسپار</span>
                </label>
                <button type="button" onClick={goReset} className="font-label text-label-md text-primary transition-colors duration-state-change hover:text-on-primary-container">
                  رمز عبور را فراموش کرده‌اید؟
                </button>
              </div>

              <button className={primaryBtn} type="submit" disabled={busy || status?.tone === "success"}>
                {busy ? (
                  <><span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" aria-hidden="true" /> در حال بررسی…</>
                ) : status?.tone === "success" ? (
                  <><MIcon name="check" size={18} /> ورود موفق</>
                ) : (
                  <>ورود به پنل <MIcon name="arrow_back" size={18} /></>
                )}
              </button>

              {statusBox}

              {!API && (
                <div className="flex flex-col gap-3 rounded-lg border border-dashed border-outline bg-surface-container-low p-4">
                  <div className="flex items-center justify-center gap-2 text-on-surface-variant">
                    <MIcon name="layers" size={16} />
                    <span className="font-label text-label-md">پیش‌نمایش سه پنل بدون ورود</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {DEMO_PANELS.map((p) => (
                      <Link
                        key={p.href}
                        href={p.href}
                        className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface-container px-4 py-3 transition-colors duration-state-change hover:border-primary"
                      >
                        <span className="flex items-center gap-3">
                          <span className={`grid h-8 w-8 place-items-center rounded-md ${p.tone}`}>
                            <MIcon name={p.icon} size={18} />
                          </span>
                          <span className="flex flex-col">
                            <span className="font-label text-label-lg text-on-surface">{p.label}</span>
                            <span className="font-body text-body-sm text-on-surface-variant">{p.note}</span>
                          </span>
                        </span>
                        <MIcon name="arrow_back" size={16} className="text-on-surface-variant" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </form>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={onReset} noValidate aria-busy={busy}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">ایمیل سازمانی</span>
                <div className="relative flex items-center">
                  <MIcon name="mail" size={18} className="pointer-events-none absolute right-3.5 text-on-surface-variant" />
                  <input
                    ref={emailRef}
                    id="reset-email"
                    name="email"
                    type="email"
                    dir="ltr"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder="a.ahmadi@org.ir"
                    value={resetEmail}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "reset-email-err" : undefined}
                    onChange={clearField("email", setResetEmail)}
                    className={`${inputBox} text-left`}
                  />
                </div>
                {errors.email && (
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-error" id="reset-email-err">
                    <MIcon name="error" size={14} /> {errors.email}
                  </span>
                )}
              </label>

              <button className={primaryBtn} type="submit" disabled={busy || status?.tone === "success"}>
                {busy ? (
                  <><span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/30 border-t-on-primary" aria-hidden="true" /> در حال ارسال…</>
                ) : status?.tone === "success" ? (
                  <><MIcon name="check" size={18} /> لینک ارسال شد</>
                ) : (
                  <>ارسال لینک بازیابی <MIcon name="arrow_back" size={18} /></>
                )}
              </button>

              {statusBox}

              <button type="button" onClick={goLogin} className="inline-flex items-center justify-center gap-1.5 font-label text-label-md text-primary transition-colors duration-state-change hover:text-on-primary-container">
                بازگشت به صفحه‌ی ورود
              </button>
            </form>
          )}

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            حساب سازمانی ندارید؟{" "}
            <a href={`${BASE}/#demo-form`} className="font-label text-label-md text-primary transition-colors duration-state-change hover:text-on-primary-container">
              درخواست دمو ←
            </a>
          </p>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4 text-on-surface-variant">
          <span className="font-body text-body-sm tabular-nums">© ۱۴۰۵ روبان · سامانه‌ی مدیریت ناوگان سازمانی</span>
          <span className="inline-flex items-center gap-1.5 font-body text-body-sm">
            <MIcon name="lock" size={14} className="text-success" />
            اتصال امن
          </span>
        </footer>
      </main>

      {/* Left column (in RTL): Showcase */}
      <aside className="hidden flex-col items-center justify-center bg-surface p-12 lg:col-span-6 lg:flex">
        <div className="flex w-full max-w-lg flex-col gap-8">
          <div className="flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-outline-variant bg-surface-container px-3.5 py-1 font-label text-label-sm text-on-surface-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              سه پنل، یک ناوگان یکپارچه
            </span>
            <h2 className="font-display text-display-md text-on-surface text-balance">
              هر نقش، پنل خودش را دارد؛ <span className="text-primary">ناوگان از یک نگاه.</span>
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              مدیر کل همه‌چیز را می‌بیند، مدیر ناوگان خودروها و رانندگان را می‌چرخاند و راننده مأموریت‌ها و درخواست‌هایش را همان‌جا دارد.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-container p-6">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <span className="font-label text-label-md text-on-surface-variant">روبان · پنل فرماندهی ناوگان</span>
              <span className="font-label text-label-sm text-on-surface-variant tabular-nums">سه‌شنبه ۸ دی · ۱۰:۴۲</span>
            </div>
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              {[
                ["آماده", "۳۱", "text-success"],
                ["در مأموریت", "۱۲", "text-primary"],
                ["هشدار", "۲", "text-error"],
              ].map(([label, value, tone]) => (
                <div key={label} className="rounded-md border border-outline-variant bg-surface-container-low p-3">
                  <span className="block font-body text-body-sm text-on-surface-variant">{label}</span>
                  <span className={`font-headline text-headline-md ${tone}`}>{value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-container-low p-3">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant">رویدادهای اخیر ناوگان</span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" /> زنده
                </span>
              </div>
              <div className="flex flex-col divide-y divide-outline-variant/70">
                {FEED.map(([dot, title, sub]) => (
                  <div key={title} className="flex items-start gap-2.5 py-2 first:pt-1 last:pb-0">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-body text-body-sm text-on-surface">{title}</div>
                      <div className="font-body text-body-sm text-on-surface-variant tabular-nums">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
