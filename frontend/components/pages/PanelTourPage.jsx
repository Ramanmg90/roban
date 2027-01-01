import PublicShell from "../PublicShell";
import PageHero from "../PageHero";
import CtaBand from "../CtaBand";
import Modules from "../Modules";
import Icon from "../Icon";
import { DEMO_HREF, LOGIN_HREF, pad2, route } from "../site";

const ROLES = [
  {
    tone: "yellow",
    icon: "layers",
    title: "مدیر ناوگان",
    desc: "کنترل کامل خودروها، رانندگان، مأموریت‌ها و هزینه‌ها در یک نمای واحد.",
    items: ["مدیریت خودروها و رانندگان", "تأیید درخواست‌های مأموریت", "گزارش سوخت، کارکرد و هزینه", "هشدارهای سررسید"],
  },
  {
    tone: "green",
    icon: "route",
    title: "راننده",
    desc: "درخواست خودرو ثبت می‌کند، مأموریت‌های خود را می‌بیند و وضعیت خودرو را دنبال می‌کند.",
    items: ["ثبت درخواست مأموریت", "مشاهده‌ی مأموریت‌های من", "پرونده‌ی خودروی در اختیار", "اعلان‌های مرتبط"],
  },
  {
    tone: "orange",
    icon: "shield",
    title: "راهبر سامانه",
    desc: "کاربران، نقش‌ها، سازمان‌ها و رخدادهای سامانه را مدیریت و پایش می‌کند.",
    items: ["مدیریت کاربران و نقش‌ها", "سازمان‌ها و ساختمان‌ها", "گزارش رخدادها و تغییرات", "تنظیمات دسترسی‌ها"],
  },
];

const DAILY_FLOW = [
  { tone: "yellow", icon: "route", title: "ثبت درخواست", desc: "واحد متقاضی درخواست خود را در چند ثانیه ثبت می‌کند." },
  { tone: "green", icon: "shield", title: "تأیید مدیر", desc: "مدیر درخواست را می‌بیند و تصمیم می‌گیرد." },
  { tone: "orange", icon: "car", title: "تخصیص خودرو", desc: "خودرو و راننده‌ی مناسب به مأموریت اختصاص می‌یابد." },
  { tone: "red", icon: "log", title: "پایان و گزارش", desc: "پایان سفر ثبت می‌شود و در گزارش‌ها می‌نشیند." },
];

const PWA_POINTS = [
  { tone: "yellow", icon: "download", title: "نصب روی صفحه‌ی اصلی", desc: "روی گوشی و رایانه نصب می‌شود و مثل یک اپلیکیشن مستقل باز می‌شود." },
  { tone: "green", icon: "menu", title: "ناوبری پایین صفحه", desc: "دسترسی سریع به خودروها و رانندگان با ناوبری مخصوص موبایل." },
  { tone: "orange", icon: "search", title: "جستجو و فیلتر سریع", desc: "بین کارت‌های خودرو و راننده بر اساس وضعیت و واحد جستجو کنید." },
  { tone: "red", icon: "refresh", title: "آماده برای آفلاین", desc: "صفحه‌های دیده‌شده در قطعی موقت اینترنت هم قابل مشاهده‌اند." },
];

export default function PanelTourPage() {
  return (
    <PublicShell active="panel">
      <PageHero
        crumb="داخل پنل"
        kicker="نگاهی به داخل پنل"
        title={<>یک پنل، <span className="hl">همه‌ی بخش‌های ناوگان</span></>}
        lead="ماژول‌های روبان را ببینید و متوجه شوید هر بخش چطور کار روزانه‌ی واحد نقلیه را ساده‌تر می‌کند؛ از پرونده‌ی خودرو تا تأیید مأموریت و گزارش مدیریتی."
        points={["۴ ماژول اصلی در نمای نمونه", "سه نقش کاربری مشخص", "نسخه‌ی موبایل PWA"]}
        actions={(
          <>
            <a className="btn primary" href={LOGIN_HREF}>ورود به دموی پنل <Icon name="arrow" size={18} /></a>
            <a className="btn line" href={route("/features/")}>مشاهده‌ی امکانات</a>
          </>
        )}
        art={(
          <div className="glance-card panel-preview" aria-label="نمای نمونه‌ی پنل مدیر">
            <div className="glance-head">
              <div>
                <span>پنل روبان</span>
                <b>نمای مدیر ناوگان</b>
              </div>
              <span className="glance-badge"><i /> داده‌ی نمایشی</span>
            </div>
            <div className="preview-kpis">
              <div className="preview-kpi" style={{ "--c": "var(--green)" }}><span><i />آماده</span><b>۴۲</b></div>
              <div className="preview-kpi" style={{ "--c": "var(--yellow)" }}><span><i />در مأموریت</span><b>۵</b></div>
              <div className="preview-kpi" style={{ "--c": "var(--red)" }}><span><i />سررسید</span><b>۲</b></div>
            </div>
            <div className="preview-rows">
              <div className="preview-row" style={{ "--c": "var(--yellow)" }}>
                <i /><b>جلسه در استانداری</b><small>سواری ۱۰۴</small><span>در حال انجام</span>
              </div>
              <div className="preview-row" style={{ "--c": "var(--orange)" }}>
                <i /><b>تحویل اسناد</b><small>در انتظار خودرو</small><span>منتظر تأیید</span>
              </div>
              <div className="preview-row" style={{ "--c": "var(--green)" }}>
                <i /><b>بازدید پروژه</b><small>مینی‌بوس ۴۰۲</small><span>پایان‌یافته</span>
              </div>
            </div>
            <div className="glance-foot"><Icon name="shield" size={15} /> دسترسی نقش‌محور و ثبت خودکار تغییرات</div>
          </div>
        )}
      />

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>ماژول‌های پنل</span>
            <h2 data-in style={{ "--d": "60ms" }}>چهار بخش اصلی را از نزدیک ببینید</h2>
            <p data-in style={{ "--d": "120ms" }}>
              روی هر بخش کلیک کنید تا خلاصه‌ی وضعیت، شاخص‌ها و رکوردهای نمونه‌ی آن نمایش داده شود.
            </p>
          </header>
          <Modules />
        </div>
      </section>

      <section className="pub-section alt">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>نقش‌های کاربری</span>
            <h2 data-in style={{ "--d": "60ms" }}>هر نقش، نمای مخصوص خودش</h2>
            <p data-in style={{ "--d": "120ms" }}>
              کاربران فقط بخش‌های مرتبط با مسئولیت خود را می‌بینند تا کار سریع‌تر و امن‌تر انجام شود.
            </p>
          </header>
          <div className="role-grid">
            {ROLES.map((role, index) => (
              <article
                key={role.title}
                className="role-card spot"
                data-in
                style={{ "--c": `var(--${role.tone})`, "--d": `${index * 80}ms` }}
              >
                <span className="role-ic"><Icon name={role.icon} size={23} /></span>
                <h3>{role.title}</h3>
                <p>{role.desc}</p>
                <ul>
                  {role.items.map((item) => (
                    <li key={item}><Icon name="check" size={14} />{item}</li>
                  ))}
                </ul>
                <a className="text-link" href={LOGIN_HREF}>ورود به نمای {role.title} <Icon name="arrow" size={15} /></a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>جریان کار روزانه</span>
            <h2 data-in style={{ "--d": "60ms" }}>از درخواست تا گزارش، در چهار گام</h2>
            <p data-in style={{ "--d": "120ms" }}>گردش کار مأموریت‌ها شفاف است و همه‌ی مراحل قابل پیگیری‌اند.</p>
          </header>
          <ol className="flow panel-flow">
            {DAILY_FLOW.map((step, index) => (
              <li key={step.title} className="spot" data-in style={{ "--c": `var(--${step.tone})`, "--d": `${index * 80}ms` }}>
                <span className="flow-wm" aria-hidden="true"><Icon name={step.icon} size={92} /></span>
                <em>{pad2(index + 1)}</em>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pub-section alt">
        <div className="wrap">
          <div className="showcase-grid">
            <div className="showcase-copy" data-in>
              <span className="kicker">تجربه‌ی موبایل</span>
              <h2>پنل مدیریتی، در جیب شما</h2>
              <p>
                صفحه‌های مدیریتی روبان با رویکرد اپلیکیشن موبایل طراحی شده‌اند؛ روی صفحه‌ی اصلی گوشی نصب می‌شوند،
                کارت‌های خوانا، شیت‌های جزئیات و ناوبری پایین صفحه دارند و در قطعی اینترنت هم پاسخ‌گو هستند.
              </p>
              <ul className="subhero-points showcase-points">
                <li><Icon name="check" size={15} /> نصب‌پذیر روی اندروید، iOS و رایانه</li>
                <li><Icon name="check" size={15} /> طراحی RTL و راست‌به‌چپ کامل</li>
                <li><Icon name="check" size={15} /> صفحه‌ی راه‌انداز اختصاصی روبان</li>
              </ul>
              <a className="btn primary" href={LOGIN_HREF}>امتحان نسخه‌ی دمو <Icon name="arrow" size={18} /></a>
            </div>
            <div className="pwa-stack" data-in style={{ "--d": "100ms" }}>
              {PWA_POINTS.map((point, index) => (
                <article key={point.title} className="pwa-point" style={{ "--c": `var(--${point.tone})`, "--d": `${index * 55}ms` }}>
                  <span className="pwa-point-ic"><Icon name={point.icon} size={19} /></span>
                  <div>
                    <b>{point.title}</b>
                    <p>{point.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="داخل پنل را با داده‌ی نمونه امتحان کنید"
        desc="برای دسترسی به دموی نمایشی وارد شوید یا برای بررسی نیاز ناوگان خودتان درخواست دمو ثبت کنید."
        primary={{ label: "درخواست دمو", href: DEMO_HREF }}
        secondary={{ label: "ورود به پنل", href: LOGIN_HREF }}
      />
    </PublicShell>
  );
}
