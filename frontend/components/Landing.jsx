"use client";
import DemoForm from "./DemoForm";
import MIcon from "./MIcon";
import Modules from "./Modules";

// پیشوند مسیر در دیپلوی استاتیک (مثلاً /roban روی GitHub Pages)؛ در حالت محلی خالی است.
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const LOGIN_HREF = `${BASE}/login`;

const NAV = [
  ["امکانات", "features"],
  ["داخل پنل", "panel-preview"],
  ["نحوه تهیه", "onboarding"],
  ["لایسنس", "pricing"],
  ["پرسش‌ها", "faq"],
];

// جای‌نما: فقط سازمان‌هایی را اینجا بنویسید که واقعاً از روبان استفاده می‌کنند و اجازه‌ی درج نام داده‌اند.
const CLIENTS = ["سازمان نمونه ۱", "سازمان نمونه ۲", "سازمان نمونه ۳", "سازمان نمونه ۴", "سازمان نمونه ۵", "سازمان نمونه ۶"];

const STATS = [
  { value: "۶", label: "ماژول یکپارچه", note: "از خودرو تا پشتیبانی", tone: "text-primary" },
  { value: "۵", label: "گام تا راه‌اندازی", note: "از دمو تا آموزش", tone: "text-primary" },
  { value: "۴۸", label: "خودرو در نمای نمونه", note: "داده‌های نمایشی پنل", tone: "text-success" },
  { value: "۲۴", suffix: "ساعت", label: "زمان پاسخ‌دهی", note: "در روزهای کاری", tone: "text-error" },
];

const MAJOR_FEATURES = [
  {
    icon: "directions_car",
    iconTone: "bg-primary-container text-primary",
    badge: "شناسنامه‌ی دیجیتال",
    title: "مدیریت خودروها",
    desc: "شناسنامه، مدارک، تحویل‌گیرنده و هزینه‌ی هر خودرو در یک پرونده‌ی یکپارچه.",
    widget: "vehicles",
  },
  {
    icon: "badge",
    iconTone: "bg-success-container text-success",
    badge: "هشدار هوشمند",
    title: "مدیریت رانندگان",
    desc: "گواهینامه، شیفت و سابقه‌ی هر راننده، همراه با هشدار پیش از انقضا.",
    widget: "drivers",
  },
];

const MINOR_FEATURES = [
  { icon: "assignment", tone: "bg-primary-container text-primary", title: "درخواست مأموریت", desc: "ثبت درخواست، تأیید مدیر و تخصیص خودرو بدون یک برگ کاغذ.", tag: "گردش کار آنلاین", tagTone: "text-primary" },
  { icon: "build", tone: "bg-warning-container text-warning", title: "سرویس و نگهداری", desc: "یادآور بیمه، معاینه‌ی فنی و سرویس‌های دوره‌ای، پیش از رسیدن سررسید.", tag: "پیشگیری از توقف", tagTone: "text-warning" },
  { icon: "bar_chart", tone: "bg-surface-container-high text-on-surface", title: "گزارش‌های مدیریتی", desc: "گزارش سوخت، کارکرد و هزینه برای هر واحد و هر خودرو، آماده‌ی تصمیم‌گیری.", tag: "خروجی مدیریتی", tagTone: "text-on-surface" },
  { icon: "verified_user", tone: "bg-success-container text-success", title: "دسترسی نقش‌محور", desc: "هر کاربر متناسب با مسئولیتش می‌بیند و همه‌ی تغییرات ثبت می‌شود.", tag: "امنیت و رهگیری", tagTone: "text-success" },
];

const STEPS = [
  ["قدم ۱", "ثبت درخواست دمو", "فرم پایین صفحه را پر کنید تا در کمتر از یک روز کاری با شما تماس بگیریم."],
  ["قدم ۲", "نیازسنجی و دمو", "سامانه را می‌بینید و نیاز ناوگان شما در یک جلسه‌ی اختصاصی بررسی می‌شود."],
  ["قدم ۳", "قرارداد و لایسنس", "پلن متناسب انتخاب و لایسنس سالانه‌ی سازمان صادر می‌شود."],
  ["قدم ۴", "نصب و آموزش", "اطلاعات خودروها وارد و کاربران در جلسات کوتاه آموزشی آماده می‌شوند."],
  ["قدم ۵", "پشتیبانی", "در طول سال لایسنس کنار شما هستیم؛ آپدیت و به‌روزرسانی هم سامانه است."],
];

const PLANS = [
  {
    name: "پایه", size: "تا ۳۰ خودرو", main: false,
    desc: "برای ناوگان‌های کوچک که می‌خواهند کار را از کاغذ جدا کنند.",
    items: ["پرونده‌ی خودرو و راننده", "درخواست و تأیید مأموریت", "یادآور مدارک و سرویس", "گزارش‌های استاندارد"],
  },
  {
    name: "سازمانی", size: "تا ۲۰۰ خودرو", main: true, badge: "پیشنهاد روبان",
    desc: "برای سازمان‌های با چند واحد و گردش تأیید چندی.",
    items: ["همه‌ی امکانات پایه", "مدیریت سوخت و هزینه", "هشدارهای سررسید", "گردش تأیید دلخواه"],
  },
  {
    name: "گسترده", size: "بیش از ۲۰۰ خودرو", main: false,
    desc: "برای ناوگان‌های بزرگ و الزامات استقرار داخلی.",
    items: ["همه‌ی امکانات سازمانی", "چند شعبه و چند ساختمان", "اتصال به سامانه‌های داخلی", "نصب روی سرور سازمان"],
  },
];

const FAQ = [
  ["لایسنس روبان چگونه است؟", "لایسنس روبان به‌صورت سالانه و بر اساس تعداد خودروهای ناوگان صادر می‌شود و شامل به‌روزرسانی‌ها و پشتیبانی فنی است."],
  ["آیا می‌توان روبان را روی سرور خود سازمان نصب کرد؟", "بله. نصب داخلی برای سازمان‌هایی که داده نباید از شبکه‌شان خارج شود، در پلن گسترده در نظر گرفته شده است."],
  ["برای استفاده، تجهیزات خاصی لازم است؟", "خیر. روبان با مرورگر روی رایانه و گوشی استفاده می‌شود و هیچ سخت‌افزاری روی خودروها نصب نمی‌شود."],
  ["اطلاعات قبلی خودروها را می‌توان وارد کرد؟", "بله. فهرست خودروها و رانندگان از فایل اکسل وارد می‌شود و پرونده‌های قبلی قابل انتقال است."],
  ["پشتیبانی و آموزش چگونه انجام می‌شود؟", "پس از نصب، کاربران آموزش داده می‌شوند و در طول دوره‌ی لایسنس از طریق تلفن و ایمیل پشتیبانی می‌کنید."],
];

const HERO_BARS = [
  ["h-8", "bg-primary"],
  ["h-12", "bg-primary"],
  ["h-10", "bg-success"],
  ["h-14", "bg-primary"],
  ["h-8", "bg-warning"],
  ["h-5", "bg-success"],
];

function scrollToId(id) {
  return (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
}

function VehicleWidget() {
  const rows = [
    ["سواری ۱۰۴ · آماده", "فعال", "text-success"],
    ["ون ۲۱۱ · در مأموریت", "در حال انجام", "text-primary"],
    ["وانت ۳۲۰ · نیازمند سرویس", "۴۲۰ کیلومتر", "text-warning"],
  ];
  return (
    <div className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-container-low p-4 text-body-sm tabular-nums">
      {rows.map(([label, value, tone]) => (
        <div key={label} className="flex items-center justify-between gap-3">
          <span className="text-on-surface">{label}</span>
          <span className={`shrink-0 font-label text-label-sm ${tone}`}>{value}</span>
        </div>
      ))}
    </div>
  );
}

function DriverWidget() {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface-container-low p-4 tabular-nums">
      <div className="flex flex-col gap-1">
        <span className="font-body text-body-sm text-on-surface">معتبر: ۴۲ راننده</span>
        <span className="font-body text-body-sm text-warning">نزدیک به تمدید: ۵ راننده</span>
        <span className="font-body text-body-sm text-error">نیازمند بررسی: ۱ راننده</span>
      </div>
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-4 border-success font-headline text-headline-md text-on-surface">
        ۸۸٪
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
          <a href="#top" className="flex items-center gap-2.5" aria-label="روبان، بازگشت به بالای صفحه">
            <span className="grid h-9 w-9 place-items-center rounded-md border border-outline-variant bg-primary-container text-primary">
              <MIcon name="monitoring" size={24} />
            </span>
            <span className="font-headline text-headline-md text-on-surface">روبان</span>
          </a>
          <nav className="hidden items-center gap-6 md:flex" aria-label="منوی اصلی">
            {NAV.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={scrollToId(id)}
                className="font-body text-body-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={LOGIN_HREF}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container px-4 py-2 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-container-high"
            >
              <MIcon name="login" size={16} />
              ورود
            </a>
            <a
              href="#demo-form"
              onClick={scrollToId("demo-form")}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-on-primary-container"
            >
              درخواست دمو
              <MIcon name="arrow_back" size={16} />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid-cols-12 lg:py-16">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-3.5 py-1.5 font-label text-label-md text-on-primary-container">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                سامانه‌ی مدیریت ناوگان سازمانی
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile text-on-surface text-balance lg:text-display-lg">
              نبض هوشمند <span className="text-primary">ناوگان سازمانی</span>
            </h1>
            <p className="max-w-prose font-body text-body-lg text-on-surface-variant text-pretty">
              خودروها، رانندگان و مأموریت‌ها را در یک پنل یکپارچه ببینید؛ درخواست‌ها را بی‌درنگ تأیید کنید و پیش از رسیدن سررسید، اقدام کنید.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#demo-form"
                onClick={scrollToId("demo-form")}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-on-primary-container"
              >
                درخواست دمو
                <MIcon name="arrow_back" size={18} />
              </a>
              <a
                href={LOGIN_HREF}
                className="inline-flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container px-6 py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-container-high"
              >
                مشاهده‌ی پنل
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-on-surface-variant">
              {["لایسنس سالانه", "نصب روی سرور سازمان", "آموزش و پشتیبانی"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 font-body text-body-sm">
                  <MIcon name="check_circle" size={16} className="text-success" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Mobile Fleet Preview Showcase */}
          <div className="flex justify-center lg:col-span-6">
            <div className="relative flex w-full max-w-md flex-col gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-6">
              <div className="flex items-center gap-2.5 self-start rounded-md border border-outline-variant bg-surface-container-high px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">مأموریت تأیید شد</span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">سواری ۱۰۴ تخصیص یافت</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl border border-outline bg-surface p-4">
                <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">ناوگان امروز</span>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">۱۰:۴۲</span>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container p-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-body-sm text-on-surface-variant">وضعیت کل ناوگان</span>
                    <span className="font-headline text-headline-lg text-on-surface tabular-nums">۴۸ خودرو</span>
                  </div>
                  <span className="rounded-full bg-success-container px-3 py-1 font-label text-label-sm text-on-success-container tabular-nums">۶۵٪ آماده</span>
                </div>

                <div className="grid grid-cols-4 gap-2 tabular-nums">
                  {[
                    ["۳۱", "آماده", "text-success"],
                    ["۱۲", "مأموریت", "text-primary"],
                    ["۳", "سرویس", "text-warning"],
                    ["۲", "هشدار", "text-error"],
                  ].map(([v, l, tone]) => (
                    <div key={l} className="rounded-md border border-outline-variant bg-surface-container-low p-2.5 text-center">
                      <span className={`block font-headline text-headline-sm ${tone}`}>{v}</span>
                      <span className="block font-label text-label-sm text-on-surface-variant">{l}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container-low p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-on-surface">مأموریت‌های هفته</span>
                    <span className="font-label text-label-sm text-primary tabular-nums">۲۸ مأموریت</span>
                  </div>
                  <div className="grid h-16 grid-cols-6 items-end gap-2 pt-2" aria-hidden="true">
                    {HERO_BARS.map(([h, c], i) => (
                      <div key={i} className={`rounded-sm ${h} ${c}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end rounded-md border border-outline-variant bg-surface-container-high px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-warning" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">یادآور سرویس</span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">وانت ۳۲۰ · تعویض روغن</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organization Strip */}
        <section className="border-y border-outline-variant bg-surface-container-low py-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6">
            <p className="text-center font-body text-body-sm text-on-surface-variant">سازمان‌هایی که ناوگان خود را با روبان مدیریت می‌کنند</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CLIENTS.map((c) => (
                <div key={c} className="rounded-md border border-outline-variant bg-surface-container px-4 py-2.5 text-center font-label text-label-md text-on-surface-variant">
                  {c}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KPI Strip */}
        <section className="mx-auto max-w-7xl px-6 py-12" aria-label="روبان در یک نگاه">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => (
              <article key={s.label} className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container p-6">
                <span className={`font-display text-display-md tabular-nums ${s.tone}`}>
                  {s.value}
                  {s.suffix && <span className="font-body text-body-lg"> {s.suffix}</span>}
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">{s.label}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{s.note}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-8 px-6 py-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="font-label text-label-md text-primary">امکانات روبان</span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">هر چیزی که واحد نقلیه لازم دارد، در یک جا</h2>
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant text-pretty">
              ابزارهای روزمره‌ی مدیریت ناوگان، ساده و کنار هم؛ بدون اکسل‌های پراکنده و فرم‌های کاغذی.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {MAJOR_FEATURES.map((f) => (
              <article key={f.title} className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-6">
                <div className="flex items-center justify-between">
                  <span className={`grid h-10 w-10 place-items-center rounded-md ${f.iconTone}`}>
                    <MIcon name={f.icon} size={22} />
                  </span>
                  <span className="rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 font-label text-label-sm text-on-surface-variant">{f.badge}</span>
                </div>
                <h3 className="font-headline text-headline-md text-on-surface">{f.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{f.desc}</p>
                {f.widget === "vehicles" ? <VehicleWidget /> : <DriverWidget />}
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {MINOR_FEATURES.map((f) => (
              <article key={f.title} className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container p-6">
                <span className={`grid h-9 w-9 place-items-center rounded-md ${f.tone}`}>
                  <MIcon name={f.icon} size={20} />
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">{f.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{f.desc}</p>
                <span className={`mt-auto font-label text-label-sm ${f.tagTone}`}>{f.tag}</span>
              </article>
            ))}
          </div>
        </section>

        {/* Interactive Dashboard Preview */}
        <section id="panel-preview" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-8 px-6 py-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="font-label text-label-md text-primary">نگاهی به داخل پنل</span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">یک پنل، همه‌ی بخش‌های ناوگان</h2>
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant text-pretty">
              ماژول‌ها را جابه‌جا کنید و ببینید هر بخش چطور کار روزانه‌ی شما را ساده‌تر می‌کند.
            </p>
          </div>
          <Modules />
        </section>

        {/* 5-Step Onboarding */}
        <section id="onboarding" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-8 px-6 py-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="font-label text-label-md text-primary">نحوه‌ی تهیه</span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">از درخواست تا راه‌اندازی، در پنج قدم</h2>
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant text-pretty">
              مسیر استقرار روبان شفاف و کوتاه است؛ شما روی ناوگان تمرکز کنید، بقیه با ما.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {STEPS.map(([step, title, desc]) => (
              <article key={step} className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container p-5">
                <span className="font-label text-label-md text-primary tabular-nums">{step}</span>
                <h3 className="font-headline text-headline-sm text-on-surface">{title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-8 px-6 py-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="font-label text-label-md text-primary">لایسنس سالانه</span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">پلنی متناسب با اندازه‌ی ناوگان شما</h2>
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant text-pretty">
              قیمت بر اساس تعداد خودرو و شیوه‌ی نصب اعلام می‌شود؛ بدون هزینه‌ی پنهان.
            </p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
            {PLANS.map((p) => (
              <article
                key={p.name}
                className={`flex flex-col gap-5 rounded-lg bg-surface-container p-6 ${p.main ? "border-2 border-primary" : "border border-outline-variant"}`}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-label text-label-md ${p.main ? "text-primary" : "text-on-surface-variant"}`}>{p.name}</span>
                    {p.badge && (
                      <span className="rounded-full border border-primary/30 bg-primary/15 px-3 py-0.5 font-label text-label-sm text-primary">{p.badge}</span>
                    )}
                  </div>
                  <h3 className="font-headline text-headline-lg text-on-surface tabular-nums">{p.size}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">{p.desc}</p>
                </div>
                <ul className={`flex flex-col gap-2.5 font-body text-body-md ${p.main ? "text-on-surface" : "text-on-surface-variant"}`}>
                  {p.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <MIcon name="check" size={16} className={`mt-0.5 ${p.main ? "text-primary" : "text-success"}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#demo-form"
                  onClick={scrollToId("demo-form")}
                  className={`mt-auto inline-flex items-center justify-center rounded-md px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
                    p.main
                      ? "bg-primary text-on-primary hover:bg-on-primary-container"
                      : "border border-outline-variant bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
                  }`}
                >
                  استعلام قیمت
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-20 grid-cols-1 gap-10 px-6 py-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <span className="font-label text-label-md text-primary">پرسش‌های پرتکرار</span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">هر چیزی که پیش از شروع خوب است بدانید</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              پاسخ سؤالتان را پیدا نکردید؟ در جلسه‌ی دمو مستقیم از تیم روبان بپرسید.
            </p>
            <a href="#demo-form" onClick={scrollToId("demo-form")} className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary">
              گفت‌وگو با کارشناس روبان
              <MIcon name="arrow_back" size={16} />
            </a>
          </div>
          <div className="flex flex-col gap-3 lg:col-span-7">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-lg border border-outline-variant bg-surface-container p-4">
                <summary className="flex cursor-pointer items-center justify-between gap-3 font-title text-title-md text-on-surface">
                  <span>{q}</span>
                  <MIcon name="expand_more" size={20} className="text-on-surface-variant transition-transform duration-state-change group-open:rotate-180" />
                </summary>
                <p className="mt-3 font-body text-body-md text-on-surface-variant">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Demo Request Form */}
        <section id="demo-form" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-12">
          <div className="grid grid-cols-1 items-center gap-8 rounded-xl border border-outline-variant bg-surface-container p-8 lg:grid-cols-12 lg:p-10">
            <div className="flex flex-col gap-4 lg:col-span-5">
              <span className="font-label text-label-md text-primary">شروع همکاری</span>
              <h2 className="font-headline text-headline-lg text-on-surface text-balance">روبان را روی ناوگان خودتان ببینید</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                فرم را پر کنید تا برای یک جلسه‌ی دموی اختصاصی هماهنگ کنیم؛ دمو بدون هزینه است و اطلاعات شما محفوظ می‌ماند.
              </p>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
                {["دموی اختصاصی با داده‌های نمونه", "بررسی نیاز ناوگان در همان جلسه", "پاسخ در کمتر از یک روز کاری"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <MIcon name="check_circle" size={16} className="text-success" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-7">
              <DemoForm />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 md:grid-cols-3">
          <div className="flex flex-col gap-3">
            <span className="font-headline text-headline-md text-on-surface">روبان</span>
            <p className="font-body text-body-sm text-on-surface-variant">
              روبان، نبض هوشمند ناوگان سازمانی؛ خودرو، راننده و مأموریت را در یک پنل یکپارچه کنار هم داشته باشید.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-variant">
                <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" /> لایسنس سالانه
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-variant">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" /> پشتیبانی و آموزش
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">دسترسی سریع</span>
            {NAV.map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={scrollToId(id)} className="font-body text-body-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface">
                {label}
              </a>
            ))}
            <a href={LOGIN_HREF} className="font-body text-body-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface">ورود به پنل</a>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-on-surface">تماس با ما</span>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">شماره تماس: ۰۲۱-۸۸۰۰۰۰۰۰</span>
            <span className="font-body text-body-sm text-on-surface-variant">نشانی ایمیل: info@roban.ir</span>
            <span className="font-body text-body-sm text-on-surface-variant">تهران، خیابان ولیعصر</span>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-outline-variant px-6 pt-6 text-on-surface-variant">
          <span className="font-body text-body-sm tabular-nums">© ۱۴۰۵ روبان. همه‌ی حقوق محفوظ است.</span>
          <span className="font-body text-body-sm">سامانه‌ی مدیریت ناوگان سازمانی</span>
        </div>
      </footer>
    </div>
  );
}
