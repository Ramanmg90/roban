"use client";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import Phone from "./Phone";
import Icon from "./Icon";
import Modules from "./Modules";
import DemoForm from "./DemoForm";

// پیشوند مسیر در دیپلوی استاتیک (مثلاً /roban روی GitHub Pages)؛ در حالت محلی خالی است.
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const LOGIN_HREF = `${BASE}/login`;

const NAV = [["امکانات", "features"], ["داخل پنل", "panel"], ["نحوه‌ی تهیه", "buy"], ["لایسنس", "pricing"], ["پرسش‌ها", "faq"]];

// جای‌نما: فقط سازمان‌هایی را اینجا بنویسید که واقعاً از روبان استفاده می‌کنند و اجازه‌ی درج نام داده‌اند.
const CLIENTS = ["سازمان نمونه ۱", "سازمان نمونه ۲", "سازمان نمونه ۳", "سازمان نمونه ۴", "سازمان نمونه ۵", "سازمان نمونه ۶"];
const CLIENT_ICONS = ["server", "shield", "log"];

const FEATURES = [
  { tone: "orange", icon: "car", title: "مدیریت خودروها", desc: "شناسنامه، مدارک، تحویل‌گیرنده و هزینه‌ی هر خودرو در یک پرونده‌ی یکپارچه.", tag: "شناسنامه‌ی دیجیتال" },
  { tone: "green", icon: "user", title: "مدیریت رانندگان", desc: "گواهینامه، شیفت و سابقه‌ی هر راننده، همراه با هشدار پیش از انقضا.", tag: "هشدار هوشمند" },
  { tone: "yellow", icon: "route", title: "درخواست مأموریت", desc: "ثبت درخواست، تأیید مدیر و تخصیص خودرو بدون یک برگ کاغذ.", tag: "گردش کار آنلاین" },
  { tone: "red", icon: "wrench", title: "سرویس و نگهداری", desc: "یادآور بیمه، معاینه‌ی فنی و سرویس‌های دوره‌ای، پیش از رسیدن سررسید.", tag: "پیشگیری از توقف" },
  { tone: "orange", icon: "log", title: "گزارش‌های مدیریتی", desc: "گزارش سوخت، کارکرد و هزینه برای هر واحد و هر خودرو، آماده‌ی تصمیم‌گیری.", tag: "خروجی مدیریتی" },
  { tone: "green", icon: "shield", title: "دسترسی نقش‌محور", desc: "هر کاربر متناسب با مسئولیتش می‌بیند و همه‌ی تغییرات ثبت می‌شود.", tag: "امنیت و ردگیری" },
];

const STEPS = [
  { tone: "orange", icon: "mail", title: "ثبت درخواست دمو", desc: "فرم پایین صفحه را پر کنید تا در کمتر از یک روز کاری با شما تماس بگیریم." },
  { tone: "yellow", icon: "target", title: "نیازسنجی و دمو", desc: "سامانه را می‌بینید و نیاز ناوگان شما در یک جلسه‌ی اختصاصی بررسی می‌شود." },
  { tone: "green", icon: "key", title: "قرارداد و لایسنس", desc: "پلن متناسب انتخاب و لایسنس سالانه‌ی سازمان صادر می‌شود." },
  { tone: "red", icon: "server", title: "نصب و آموزش", desc: "اطلاعات خودروها وارد و کاربران در جلسات کوتاه آموزش داده می‌شوند." },
  { tone: "orange", icon: "shield", title: "پشتیبانی", desc: "در طول سال لایسنس کنار شما هستیم؛ تمدید و به‌روزرسانی هم ساده است." },
];

const STATS = [
  { value: 6, label: "ماژول یکپارچه", note: "از خودرو تا پشتیبانی", tone: "orange", icon: "layers" },
  { value: 5, label: "گام تا راه‌اندازی", note: "از دمو تا آموزش", tone: "yellow", icon: "route" },
  { value: 48, label: "خودرو در نمای نمونه", note: "داده‌ی نمایشی پنل", tone: "green", icon: "car" },
  { value: 24, suffix: "ساعت", label: "زمان پاسخ‌دهی", note: "در روزهای کاری", tone: "red", icon: "clock" },
];

const TONES = ["yellow", "orange", "green", "red"];
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${((i * 37 + 9) % 94) + 2}%`,
  top: `${((i * 53 + 11) % 86) + 4}%`,
  size: 2 + (i % 4),
  dur: 5.5 + (i % 5) * 1.4,
  delay: -(i * 0.85),
  drift: (i % 2 ? 1 : -1) * (8 + (i % 3) * 7),
  tone: TONES[i % 4],
}));

const PLANS = [
  {
    tone: "orange", icon: "car", level: 1, name: "پایه", size: "تا ۳۰ خودرو",
    desc: "برای ناوگان‌های کوچک که می‌خواهند کار را از کاغذ جدا کنند.",
    items: ["پرونده‌ی خودرو و راننده", "درخواست و تأیید مأموریت", "یادآور مدارک و سرویس", "گزارش‌های استاندارد"],
  },
  {
    tone: "yellow", icon: "layers", level: 2, name: "سازمانی", size: "تا ۲۰۰ خودرو", main: true, badge: "پیشنهاد روبان",
    desc: "برای سازمان‌هایی با چند واحد و گردش تأیید جدی.",
    items: ["همه‌ی امکانات پایه", "مدیریت سوخت و هزینه", "هشدارهای سررسید", "گردش تأیید دلخواه"],
  },
  {
    tone: "green", icon: "server", level: 3, name: "گسترده", size: "بیش از ۲۰۰ خودرو",
    desc: "برای ناوگان‌های بزرگ و الزامات استقرار داخلی.",
    items: ["همه‌ی امکانات سازمانی", "چند شعبه و چند ساختمان", "اتصال به سامانه‌های داخلی", "نصب روی سرور سازمان"],
  },
];

const FAQ = [
  ["لایسنس روبان چگونه است؟", "لایسنس سالانه است و بر اساس اندازه‌ی ناوگان سازمان انتخاب می‌شود. در پایان هر سال قابل تمدید است."],
  ["آیا می‌توان روبان را روی سرور خود سازمان نصب کرد؟", "بله. نصب داخلی برای سازمان‌هایی که داده نباید از شبکه‌شان خارج شود، در پلن گسترده در نظر گرفته شده است."],
  ["برای استفاده، تجهیزات خاصی لازم است؟", "خیر. روبان با مرورگر روی رایانه و گوشی استفاده می‌شود و هیچ سخت‌افزاری روی خودروها نصب نمی‌شود."],
  ["اطلاعات قبلی خودروها را می‌توان وارد کرد؟", "بله. فهرست خودروها و رانندگان از فایل اکسل وارد می‌شود و پرونده‌های قبلی قابل انتقال است."],
  ["پشتیبانی و آموزش چگونه انجام می‌شود؟", "پس از نصب، کاربران آموزش داده می‌شوند و در طول دوره‌ی لایسنس از طریق تلفن و ایمیل پشتیبانی می‌کنید."],
];

const pad = (n) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2 });

function Particles({ count = 18 }) {
  return (
    <span className="particles" aria-hidden="true">
      {PARTICLES.slice(0, count).map((p, i) => (
        <i
          key={i}
          style={{
            "--x": p.left, "--y": p.top, "--s": `${p.size}px`,
            "--dur": `${p.dur}s`, "--dl": `${p.delay}s`, "--drift": `${p.drift}px`, "--c": `var(--${p.tone})`,
          }}
        />
      ))}
    </span>
  );
}

function FleetWidget() {
  const rows = [
    ["سواری ۱۰۴", "آماده", "green", 92],
    ["ون ۲۱۱", "در مأموریت", "yellow", 74],
    ["وانت ۳۲۰", "نیاز به سرویس", "orange", 46],
  ];
  return (
    <div className="fw fw-fleet" aria-hidden="true">
      {rows.map(([name, status, tone, w]) => (
        <div className="fw-row" key={name} style={{ "--c": `var(--${tone})` }}>
          <span className="fw-dot" />
          <b>{name}</b>
          <small>{status}</small>
          <span className="fw-bar"><i style={{ "--w": `${w}%` }} /></span>
        </div>
      ))}
    </div>
  );
}

function DriverWidget() {
  return (
    <div className="fw fw-ring" aria-hidden="true">
      <span className="ring-meter" style={{ "--p": 88 }}>
        <b>۸۸٪</b>
        <small>گواهینامه‌ی معتبر</small>
      </span>
      <div className="ring-legend">
        <span><i className="tone-green" /> معتبر <b>۴۲</b></span>
        <span><i className="tone-yellow" /> نزدیک تمدید <b>۵</b></span>
        <span><i className="tone-red" /> نیازمند بررسی <b>۱</b></span>
      </div>
    </div>
  );
}

function Stat({ value, suffix, label, note, tone, icon, delay }) {
  const ref = useRef(null);
  const numRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const num = numRef.current;
    if (!el || !num) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      num.textContent = value.toLocaleString("fa-IR");
      return;
    }
    let raf = 0;
    let start = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const tick = (t) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / 1500);
        num.textContent = Math.round(value * (1 - Math.pow(1 - p, 3))).toLocaleString("fa-IR");
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return (
    <article ref={ref} className={`stat tone-${tone} spot`} data-in style={{ "--c": `var(--${tone})`, "--d": `${delay}ms` }}>
      <div className="stat-top">
        <span className="stat-ic"><Icon name={icon} size={21} /></span>
        <span className="stat-spark" aria-hidden="true"><i /><i /><i /><i /></span>
      </div>
      <strong><span ref={numRef}>۰</span>{suffix && <em>{suffix}</em>}</strong>
      <b>{label}</b>
      <small>{note}</small>
    </article>
  );
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-in]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

export default function Landing() {
  useReveal();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [past, setPast] = useState(false);
  const [active, setActive] = useState("");
  const progressRef = useRef(null);
  const toTopRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    let lastTp = -1;
    const flags = { solid: null, past: null };
    const apply = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      const past = y > 700;
      if (past !== flags.past) {
        flags.past = past;
        setPast(past);
        if (!past) lastTp = -1;
      }
      if (past && toTopRef.current) {
        const deg = Math.round(p * 360);
        if (deg !== lastTp) {
          lastTp = deg;
          toTopRef.current.style.setProperty("--tp", `${deg}deg`);
        }
      }
      const solid = y > 24;
      if (solid !== flags.solid) {
        flags.solid = solid;
        setScrolled(solid);
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(apply); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  useEffect(() => {
    const secs = NAV.map(([, id]) => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window) || !secs.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let pending = null;
    const apply = () => {
      raf = 0;
      const e = pending;
      pending = null;
      if (!e) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const hero = target.closest(".hero");
      if (hero) {
        const spot = hero.querySelector(".hero-spot");
        if (spot) {
          const r = hero.getBoundingClientRect();
          spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
          spot.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
      }
      const el = target.closest(".spot");
      if (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };
    const move = (e) => {
      pending = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const go = (id) => (e) => {
    e.preventDefault();
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div id="top" className="page">
      <div className="scroll-progress" aria-hidden="true"><i ref={progressRef} /></div>
      <div className="grain" aria-hidden="true" />

      <header className={`nav ${scrolled || menu ? "solid" : ""}`}>
        <div className="wrap nav-in">
          <Logo />
          <nav id="menu" className={`nav-links ${menu ? "open" : ""}`} aria-label="منوی اصلی">
            {NAV.map(([t, id]) => (
              <a key={id} href={`#${id}`} onClick={go(id)} className={active === id ? "active" : ""} aria-current={active === id ? "location" : undefined}>{t}</a>
            ))}
            <a className="btn line small nav-menu-login" href={LOGIN_HREF}>ورود به پنل <Icon name="key" size={15} /></a>
            <a className="btn primary small nav-menu-cta" href="#demo" onClick={go("demo")}>درخواست دمو <Icon name="arrow" size={16} /></a>
          </nav>
          <div className="nav-cta-group">
            <a className="btn line small nav-login" href={LOGIN_HREF}>ورود <Icon name="key" size={15} /></a>
            <a className="btn primary small nav-cta" href="#demo" onClick={go("demo")}>درخواست دمو <Icon name="arrow" size={16} /></a>
          </div>
          <button
            type="button"
            className={`burger ${menu ? "open" : ""}`}
            aria-expanded={menu}
            aria-controls="menu"
            aria-label={menu ? "بستن منو" : "باز کردن منو"}
            onClick={() => setMenu(!menu)}
          >
            <i /><i /><i />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-bg" aria-hidden="true">
            <div className="hero-aurora"><i className="a1" /><i className="a2" /><i className="a3" /></div>
            <Particles count={12} />
            <svg className="hero-lines" viewBox="0 0 1440 820" preserveAspectRatio="none">
              <defs>
                <linearGradient id="hero-line-a" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#e8873a" stopOpacity="0" />
                  <stop offset=".35" stopColor="#e8873a" stopOpacity=".8" />
                  <stop offset=".7" stopColor="#e6b84c" stopOpacity=".7" />
                  <stop offset="1" stopColor="#57b27f" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="hero-line-b" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#57b27f" stopOpacity="0" />
                  <stop offset=".5" stopColor="#e45a50" stopOpacity=".55" />
                  <stop offset="1" stopColor="#e6b84c" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="hero-line hl-1" pathLength="1" d="M-60 610C190 470 340 700 620 560S1040 330 1500 470" stroke="url(#hero-line-a)" strokeWidth="1.5" fill="none" />
              <path className="hero-line hl-2" pathLength="1" d="M-60 655C210 525 370 745 650 605S1080 392 1500 525" stroke="url(#hero-line-b)" strokeWidth="1" fill="none" />
              <path className="hero-line hl-3" pathLength="1" d="M-60 700C230 580 400 790 680 650S1120 455 1500 580" stroke="url(#hero-line-a)" strokeOpacity=".35" strokeWidth="1" fill="none" />
              <path className="hero-flow hf-1" pathLength="1" d="M-60 610C190 470 340 700 620 560S1040 330 1500 470" fill="none" stroke="#f0c66a" strokeWidth="2.2" strokeLinecap="round" />
              <path className="hero-flow hf-2" pathLength="1" d="M-60 655C210 525 370 745 650 605S1080 392 1500 525" fill="none" stroke="#7bd3a4" strokeWidth="1.8" strokeLinecap="round" />
              <path className="hero-flow hf-3" pathLength="1" d="M-60 700C230 580 400 790 680 650S1120 455 1500 580" fill="none" stroke="#ee8f56" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="hero-spot" />
          </div>

          <div className="wrap hero-in">
            <div className="hero-text">
              <span className="eyebrow"><i /> سامانه‌ی مدیریت ناوگان سازمانی</span>
              <h1>نبض هوشمند<br /><span className="hl">ناوگان سازمانی</span></h1>
              <p>خودروها، رانندگان و مأموریت‌ها را در یک پنل یکپارچه ببینید؛ درخواست‌ها را بی‌درنگ تأیید کنید و پیش از رسیدن سررسید، اقدام کنید.</p>
              <div className="actions">
                <a className="btn primary" href="#demo" onClick={go("demo")}>درخواست دمو <Icon name="arrow" size={18} /></a>
                <a className="btn line" href="#panel" onClick={go("panel")}>مشاهده‌ی پنل</a>
              </div>
              <ul className="ticks">
                <li><Icon name="check" size={15} /> لایسنس سالانه</li>
                <li><Icon name="check" size={15} /> نصب روی سرور سازمان</li>
                <li><Icon name="check" size={15} /> آموزش و پشتیبانی</li>
              </ul>
            </div>
            <Phone />
          </div>
          <a className="scroll-cue" href="#clients" onClick={go("clients")} aria-label="رفتن به بخش بعدی">
            <span className="scroll-mouse"><i /></span>
            <span>کاوش در روبان</span>
          </a>
        </section>

        <section id="clients" className="clients">
          <div className="wrap">
            <h2>سازمان‌هایی که ناوگان خود را با روبان مدیریت می‌کنند</h2>
          </div>
          <div className="marquee">
            <div>
              {[0, 1].map((k) => (
                <ul key={k} aria-hidden={k === 1}>
                  {CLIENTS.map((c, i) => (
                    <li key={c}>
                      <span className="client-mark"><Icon name={CLIENT_ICONS[i % CLIENT_ICONS.length]} size={18} /></span>
                      {c}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section className="stats-band" aria-label="روبان در یک نگاه">
          <div className="wrap">
            <div className="stats-grid">
              {STATS.map((s, i) => <Stat key={s.label} {...s} delay={i * 90} />)}
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="wrap">
            <header className="head center">
              <span className="kicker" data-in>امکانات روبان</span>
              <h2 data-in style={{ "--d": "80ms" }}>هر چیزی که واحد نقلیه لازم دارد، در یک جا</h2>
              <p data-in style={{ "--d": "160ms" }}>ابزارهای روزمره‌ی مدیریت ناوگان، ساده و کنار هم؛ بدون اکسل‌های پراکنده و فرم‌های کاغذی.</p>
            </header>
            <div className="features">
              {FEATURES.map(({ tone, icon, title, desc, tag }, i) => (
                <article className="feature spot" key={title} data-in style={{ "--c": `var(--${tone})`, "--d": `${120 + i * 70}ms` }}>
                  <span className="feature-wm" aria-hidden="true"><Icon name={icon} size={150} /></span>
                  <div className="feature-top">
                    <span className="feature-ic"><Icon name={icon} size={24} /></span>
                    <span className="feature-no">{pad(i + 1)}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  {i === 0 && <FleetWidget />}
                  {i === 1 && <DriverWidget />}
                  <span className="feature-tag">{tag} <Icon name="arrow" size={14} /></span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="panel" className="section alt">
          <div className="wrap">
            <header className="head center">
              <span className="kicker" data-in>نگاهی به داخل پنل</span>
              <h2 data-in style={{ "--d": "80ms" }}>یک پنل، همه‌ی بخش‌های ناوگان</h2>
              <p data-in style={{ "--d": "160ms" }}>ماژول‌ها را جابه‌جا کنید و ببینید هر بخش چطور کار روزانه‌ی شما را ساده‌تر می‌کند.</p>
            </header>
            <Modules />
          </div>
        </section>

        <section id="buy" className="section">
          <div className="wrap">
            <header className="head center">
              <span className="kicker" data-in>نحوه‌ی تهیه</span>
              <h2 data-in style={{ "--d": "80ms" }}>از درخواست تا راه‌اندازی، در پنج قدم</h2>
              <p data-in style={{ "--d": "160ms" }}>مسیر استقرار روبان شفاف و کوتاه است؛ شما روی ناوگان تمرکز کنید، بقیه با ما.</p>
            </header>
            <ol className="flow">
              {STEPS.map((s, i) => (
                <li key={s.title} className="spot" data-in style={{ "--c": `var(--${s.tone})`, "--d": `${i * 90}ms` }}>
                  <span className="flow-wm" aria-hidden="true"><Icon name={s.icon} size={92} /></span>
                  <em>{pad(i + 1)}</em>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="pricing" className="section alt">
          <div className="wrap">
            <header className="head center">
              <span className="kicker" data-in>لایسنس سالانه</span>
              <h2 data-in style={{ "--d": "80ms" }}>پلنی متناسب با اندازه‌ی ناوگان شما</h2>
              <p data-in style={{ "--d": "160ms" }}>قیمت بر اساس تعداد خودرو و شیوه‌ی نصب اعلام می‌شود؛ بدون هزینه‌ی پنهان.</p>
            </header>
            <div className="plans">
              {PLANS.map((p, i) => (
                <article key={p.name} className={`${p.main ? "plan main" : "plan"} spot`} data-in style={{ "--c": `var(--${p.tone})`, "--d": `${i * 100}ms` }}>
                  {p.badge && <span className="plan-badge">{p.badge}</span>}
                  <h3><span className="plan-mark"><Icon name={p.icon} size={15} /></span>{p.name}</h3>
                  <span className="plan-meter" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} className={k < p.level ? "on" : ""} />)}</span>
                  <strong className="plan-size">{p.size}</strong>
                  <p className="plan-desc">{p.desc}</p>
                  <ul>{p.items.map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul>
                  <a className={p.main ? "btn primary" : "btn line"} href="#demo" onClick={go("demo")}>استعلام قیمت <Icon name="arrow" size={17} /></a>
                </article>
              ))}
            </div>
            <p className="plans-note" data-in><Icon name="spark" size={15} /> برای سازمان‌های چند‌شعبه‌ای یا نیازهای خاص، پلن اختصاصی هم داریم؛ در جلسه‌ی دمو درباره‌اش صحبت می‌کنیم.</p>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="wrap split">
            <header className="head">
              <span className="kicker" data-in>پرسش‌های پرتکرار</span>
              <h2 data-in style={{ "--d": "80ms" }}>هر چیزی که پیش از شروع خوب است بدانید</h2>
              <p data-in style={{ "--d": "160ms" }}>پاسخ سؤال‌تان را پیدا نکردید؟ در جلسه‌ی دمو مستقیم از تیم روبان بپرسید.</p>
              <a className="text-link" data-in style={{ "--d": "220ms" }} href="#demo" onClick={go("demo")}>گفت‌وگو با کارشناس روبان <Icon name="arrow" size={16} /></a>
              <div className="faq-aside" data-in style={{ "--d": "300ms" }}>
                <span className="faq-aside-ic"><Icon name="clock" size={20} /></span>
                <div><b>کمتر از یک روز کاری</b><small><i /> تیم روبان پاسخ می‌دهد</small></div>
              </div>
            </header>
            <div className="faq">
              {FAQ.map(([q, a], i) => (
                <details key={q} data-in style={{ "--d": `${i * 70}ms` }}>
                  <summary><span className="faq-no">{pad(i + 1)}</span><span className="faq-q">{q}</span></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="section cta">
          <div className="wrap">
            <div className="cta-panel spot" data-in style={{ "--c": "var(--yellow)", "--d": "80ms" }}>
              <div className="cta-decor" aria-hidden="true">
                <i className="c1" /><i className="c2" />
                <Particles count={6} />
              </div>
              <div className="cta-copy">
                <span className="kicker">شروع همکاری</span>
                <h2>روبان را روی ناوگان خودتان ببینید</h2>
                <p>فرم را پر کنید تا برای یک جلسه‌ی دموی اختصاصی هماهنگ کنیم. دمو بدون هزینه است و اطلاعات شما محفوظ می‌ماند.</p>
                <ul className="cta-points">
                  <li><span className="tone-green"><Icon name="check" size={15} /></span> دموی اختصاصی با داده‌های نمونه</li>
                  <li><span className="tone-yellow"><Icon name="check" size={15} /></span> بررسی نیاز ناوگان در همان جلسه</li>
                  <li><span className="tone-orange"><Icon name="check" size={15} /></span> پاسخ در کمتر از یک روز کاری</li>
                </ul>
              </div>
              <DemoForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <Logo />
            <p>روبان؛ نبض هوشمند ناوگان سازمانی. خودرو، راننده و مأموریت را در یک پنل یکپارچه کنار هم داشته باشید.</p>
            <div className="foot-chips"><span className="tone-green"><i /> لایسنس سالانه</span><span className="tone-yellow"><i /> پشتیبانی آموزش</span></div>
          </div>
          <div>
            <h3>دسترسی سریع</h3>
            <nav className="foot-links" aria-label="دسترسی سریع">
              {NAV.map(([t, id]) => <a key={id} href={`#${id}`} onClick={go(id)}>{t}</a>)}
              <a href="#demo" onClick={go("demo")}>درخواست دمو</a>
              <a href={LOGIN_HREF}>ورود به پنل</a>
            </nav>
          </div>
          <div>
            <h3>تماس با ما</h3>
            <ul className="contact-list">
              <li><span className="tone-orange"><Icon name="phone" size={17} /></span><span>[شماره‌ی تماس]</span></li>
              <li><span className="tone-yellow"><Icon name="mail" size={17} /></span><span>[نشانی ایمیل]</span></li>
              <li><span className="tone-green"><Icon name="pin" size={17} /></span><span>[آدرس شرکت]</span></li>
            </ul>
          </div>
        </div>
        <div className="wrap copy">
          <span>© ۱۴۰۵ روبان. همه‌ی حقوق محفوظ است.</span>
          <span>سامانه‌ی مدیریت ناوگان سازمانی</span>
        </div>
        <div className="foot-mark" aria-hidden="true">روبان</div>
      </footer>

      <button ref={toTopRef} type="button" className={`to-top ${past ? "show" : ""}`} aria-label="بازگشت به بالای صفحه" onClick={toTop}>
        <span><Icon name="up" size={18} /></span>
      </button>
    </div>
  );
}
