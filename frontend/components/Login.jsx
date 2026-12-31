"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import Icon from "./Icon";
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
  { href: "/admin", label: "پنل مدیر کل", icon: "shield", note: "سازمان‌ها و اشتراک‌ها" },
  { href: "/manager", label: "پنل مدیر ناوگان", icon: "building", note: "خودرو، راننده، مأموریت" },
  { href: "/driver", label: "پنل راننده", icon: "car", note: "مأموریت‌ها و درخواست‌ها" },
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

const KPIS = [
  ["green", "۳۱", "آماده", "از ۴۸ خودرو"],
  ["yellow", "۱۲", "در مأموریت", "در حال انجام"],
  ["orange", "۳", "سرویس", "نیاز به بررسی"],
  ["red", "۲", "هشدار", "نیازمند اقدام"],
];

// ترکیب وضعیت ناوگان؛ جمع چهار بخش = ۴۸ خودرو (همان داده‌های پیش‌نمایش گوشی)
const FLOW = [
  ["green", "آماده", "۳۱", 31],
  ["yellow", "در مأموریت", "۱۲", 12],
  ["orange", "سرویس", "۳", 3],
  ["red", "هشدار", "۲", 2],
];

const FEED = [
  ["green", "مأموریت ۱۴۲ تأیید شد", "سواری ۱۰۴ · ۱۰:۳۸"],
  ["orange", "سررسید سرویس وانت ۳۲۰", "تا ۳ روز آینده"],
  ["red", "خارج از محدوده‌ی مأموریت", "سواری ۱۱۷ · ۱۰:۲۱"],
  ["yellow", "مأموریت جدید ثبت شد", "مینی‌بوس ۴۰۲ · ۱۰:۱۵"],
];

function safeNext() {
  try {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) return next;
  } catch {}
  return AFTER_LOGIN;
}

/* پیش‌نمایش تزئینی پنل فرماندهی کنار فرم */
function FleetWindow() {
  return (
    <div className="aw-wrap" aria-hidden="true">
      <div className="as-chip chip-a">
        <span className="as-chip-ic"><Icon name="shield" size={17} /></span>
        <span>
          <b>دسترسی نقش‌محور</b>
          <small>هر نقش، دقیقاً همان اختیار لازم</small>
        </span>
      </div>

      <div className="auth-window">
        <div className="aw-bar">
          <span className="aw-dots"><i /><i /><i /></span>
          <span className="aw-title">روبان · پنل فرماندهی ناوگان</span>
          <span className="aw-live"><i /> زنده</span>
        </div>

        <div className="aw-body">
          <aside className="aw-side">
            <span className="on"><Icon name="home" size={17} /></span>
            <span><Icon name="car" size={17} /></span>
            <span><Icon name="route" size={17} /></span>
            <span><Icon name="wrench" size={17} /></span>
            <span><Icon name="log" size={17} /></span>
          </aside>

          <div className="aw-main">
            <div className="aw-head">
              <div>
                <small>سه‌شنبه ۸ دی · ۱۰:۴۲</small>
                <b>نمای کلی ناوگان</b>
              </div>
              <div className="aw-head-tools">
                <span className="aw-user"><Icon name="user" size={15} /></span>
                <span className="aw-bell"><Icon name="bell" size={15} /><i /></span>
              </div>
            </div>

            <div className="aw-kpis">
              {KPIS.map(([tone, value, label, sub], i) => (
                <div key={label} className="aw-kpi" style={{ "--c": `var(--${tone})`, "--d": `${260 + i * 80}ms` }}>
                  <span className="aw-kpi-top"><i />{label}</span>
                  <b>{value}</b>
                  <small>{sub}</small>
                </div>
              ))}
            </div>

            <div className="aw-flow">
              <div className="aw-flow-head">
                <b>ترکیب وضعیت ناوگان</b>
                <span>۴۸ خودرو · امروز</span>
              </div>
              <div className="aw-track">
                {FLOW.map(([tone, , , n], i) => (
                  <i
                    key={tone}
                    className="aw-seg"
                    style={{ "--c": `var(--${tone})`, flexGrow: n, "--d": `${430 + i * 130}ms` }}
                  />
                ))}
              </div>
              <div className="aw-flow-legend">
                {FLOW.map(([tone, label, value]) => (
                  <span key={tone} style={{ "--c": `var(--${tone})` }}><i />{label} <b>{value}</b></span>
                ))}
              </div>
            </div>

            <div className="aw-feed">
              <div className="aw-feed-head">رویدادهای اخیر <span>امروز</span></div>
              {FEED.map(([tone, title, sub], i) => (
                <div key={title} className="aw-feed-row" style={{ "--c": `var(--${tone})`, "--d": `${560 + i * 90}ms` }}>
                  <i className="aw-feed-dot" />
                  <div>
                    <b>{title}</b>
                    <small>{sub}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="as-chip chip-b">
        <span className="as-chip-ic"><Icon name="activity" size={17} /></span>
        <span>
          <b>دید زنده از ناوگان</b>
          <small>وضعیت خودروها، بدون رفرش دستی</small>
        </span>
      </div>
    </div>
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

  // نورافکن ملایم کارت که دنبال اشاره‌گر می‌آید (فقط دسکتاپ)
  const cardFrame = useRef(0);
  const cardPos = useRef(null);
  useEffect(() => () => cancelAnimationFrame(cardFrame.current), []);
  const onCardMove = (e) => {
    if (e.pointerType === "touch") return;
    cardPos.current = { el: e.currentTarget, x: e.clientX, y: e.clientY };
    if (cardFrame.current) return;
    cardFrame.current = requestAnimationFrame(() => {
      cardFrame.current = 0;
      const pos = cardPos.current;
      if (!pos) return;
      const r = pos.el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pos.el.style.setProperty("--mx", `${((pos.x - r.left) / r.width) * 100}%`);
      pos.el.style.setProperty("--my", `${((pos.y - r.top) / r.height) * 100}%`);
    });
  };
  const onCardLeave = (e) => {
    cardPos.current = null;
    e.currentTarget.style.removeProperty("--mx");
    e.currentTarget.style.removeProperty("--my");
  };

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
      // توکن، نقش و نام نمایشی در همان انبار انتخاب‌شده (remember) ذخیره می‌شوند.
      saveSession({ token, refresh, role, name, remember });
      setStatus({
        tone: "success",
        text: `ورود موفق بود؛ در حال انتقال به ${ROLE_META[role]?.title || "پنل"}…`,
      });
      // اگر next یکی از مسیرهای پنل باشد همان باز می‌شود؛ در غیر این صورت /panel بر اساس نقش هدایت می‌کند.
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

  const statusBox = status && (
    <div className={`auth-status ${status.tone}`} role={status.tone === "error" ? "alert" : "status"}>
      <Icon name={status.tone === "error" ? "alert" : status.tone === "success" ? "check" : "info"} size={16} />
      <span>{status.text}</span>
    </div>
  );

  return (
    <main className="auth">
      <div className="auth-bg" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <div className="auth-shell">
        <section className="auth-panel" aria-label="ورود به پنل روبان">
          <div className="auth-aura" aria-hidden="true"><i className="b1" /><i className="b2" /><i className="b3" /></div>

          <header className="auth-top">
            <Logo href="/" />
            <Link className="auth-back" href="/">
              بازگشت به سایت
              <Icon name="arrow" size={15} />
            </Link>
          </header>

          <div className="auth-card" onPointerMove={onCardMove} onPointerLeave={onCardLeave}>
            <div key={mode} className="auth-step">
              <div className="auth-head">
                {mode === "login" ? (
                  <>
                    <span className="auth-kicker"><i /> ورود اعضای سازمان</span>
                    <h1>به <span className="hl">پنل روبان</span> خوش آمدید</h1>
                    <p>با حساب سازمانی خود وارد شوید؛ بر اساس نقش‌تان، پنل مدیر کل، مدیر ناوگان یا راننده به‌طور خودکار برای شما باز می‌شود.</p>
                  </>
                ) : (
                  <>
                    <span className="auth-kicker warm"><i /> بازیابی دسترسی</span>
                    <h1>رمز عبور را <span className="hl">بازیابی کنید</span></h1>
                    <p>ایمیل سازمانی خود را وارد کنید؛ لینک تعیین رمز جدید به همان نشانی ارسال می‌شود.</p>
                  </>
                )}
              </div>

              {mode === "login" ? (
                <form className="auth-form" onSubmit={onLogin} noValidate aria-busy={busy}>
                  <div className={`field ${errors.identifier ? "error" : ""}`}>
                    <div className="field-label"><label htmlFor="login-id">نام کاربری یا ایمیل سازمانی</label></div>
                    <div className="field-box">
                      <span className="field-ic"><Icon name="user" size={18} /></span>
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
                      />
                    </div>
                    {errors.identifier && (
                      <span className="field-err" id="login-id-err"><Icon name="alert" size={13} /> {errors.identifier}</span>
                    )}
                  </div>

                  <div className={`field ${errors.password ? "error" : ""}`}>
                    <div className="field-label">
                      <label htmlFor="login-password">رمز عبور</label>
                      {caps && <small>کلید Caps Lock روشن است</small>}
                    </div>
                    <div className="field-box">
                      <span className="field-ic"><Icon name="lock" size={18} /></span>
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
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        aria-label={showPw ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                        aria-pressed={showPw}
                        aria-controls="login-password"
                        onClick={() => setShowPw((v) => !v)}
                      >
                        <Icon name={showPw ? "eyeOff" : "eye"} size={19} />
                      </button>
                    </div>
                    {errors.password && (
                      <span className="field-err" id="login-password-err"><Icon name="alert" size={13} /> {errors.password}</span>
                    )}
                  </div>

                  <div className="auth-row">
                    <label className="remember">
                      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                      <span className="remember-box"><Icon name="check" size={13} /></span>
                      <span>مرا به خاطر بسپار</span>
                    </label>
                    <button type="button" className="link-btn" onClick={goReset}>رمز عبور را فراموش کرده‌اید؟</button>
                  </div>

                  <button className="btn primary auth-submit" type="submit" disabled={busy || status?.tone === "success"}>
                    {busy ? (
                      <><span className="spin" aria-hidden="true" /> در حال بررسی…</>
                    ) : status?.tone === "success" ? (
                      <><Icon name="check" size={18} /> ورود موفق</>
                    ) : (
                      <>ورود به پنل <Icon name="arrow" size={18} /></>
                    )}
                  </button>

                  {statusBox}

                  {!API && (
                    <div className="auth-demo">
                      <b><Icon name="layers" size={15} /> پیش‌نمایش سه پنل بدون ورود</b>
                      <div className="auth-demo-list">
                        {DEMO_PANELS.map((p) => (
                          <Link key={p.href} href={p.href} className="auth-demo-link">
                            <span className="auth-demo-ic" aria-hidden="true"><Icon name={p.icon} size={16} /></span>
                            <span>
                              <b>{p.label}</b>
                              <small>{p.note}</small>
                            </span>
                            <Icon name="arrow" size={14} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              ) : (
                <form className="auth-form" onSubmit={onReset} noValidate aria-busy={busy}>
                  <div className={`field ${errors.email ? "error" : ""}`}>
                    <div className="field-label"><label htmlFor="reset-email">ایمیل سازمانی</label></div>
                    <div className="field-box">
                      <span className="field-ic"><Icon name="mail" size={18} /></span>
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
                      />
                    </div>
                    {errors.email && (
                      <span className="field-err" id="reset-email-err"><Icon name="alert" size={13} /> {errors.email}</span>
                    )}
                  </div>

                  <button className="btn primary auth-submit" type="submit" disabled={busy || status?.tone === "success"}>
                    {busy ? (
                      <><span className="spin" aria-hidden="true" /> در حال ارسال…</>
                    ) : status?.tone === "success" ? (
                      <><Icon name="check" size={18} /> لینک ارسال شد</>
                    ) : (
                      <>ارسال لینک بازیابی <Icon name="arrow" size={18} /></>
                    )}
                  </button>

                  {statusBox}

                  <div className="auth-back-row">
                    <button type="button" className="link-btn back-link" onClick={goLogin}>
                      <Icon name="arrow" size={15} /> بازگشت به صفحه‌ی ورود
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="auth-alt">
              حساب سازمانی ندارید؟
              <Link href="/#demo">درخواست دمو <Icon name="arrow" size={14} /></Link>
            </div>
          </div>

          <footer className="auth-foot">
            <span>© ۱۴۰۵ روبان · سامانه‌ی مدیریت ناوگان سازمانی</span>
            <span className="auth-secure"><Icon name="lock" size={13} /> اتصال امن</span>
          </footer>
        </section>

        <section className="auth-show" aria-label="معرفی پنل فرماندهی ناوگان">
          <div className="as-aura" aria-hidden="true"><i className="a1" /><i className="a2" /><i className="a3" /></div>
          <div className="as-rings" aria-hidden="true" />

          <div className="as-copy">
            <span className="auth-kicker"><i /> سه پنل، یک ناوگان یکپارچه</span>
            <h2>هر نقش، پنل خودش را دارد؛ <span className="hl">ناوگان از یک نگاه.</span></h2>
            <p>مدیر کل همه‌چیز را می‌بیند، مدیر ناوگان خودروها و رانندگان را می‌چرخاند و راننده مأموریت‌ها و درخواست‌هایش را همان‌جا دارد.</p>
          </div>

          <FleetWindow />
        </section>
      </div>
    </main>
  );
}
