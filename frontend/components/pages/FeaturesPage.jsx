import PublicShell from "../PublicShell";
import PageHero from "../PageHero";
import CtaBand from "../CtaBand";
import Icon from "../Icon";
import {
  DEMO_HREF,
  EXTRA_FEATURES,
  FEATURES,
  LOGIN_HREF,
  pad2,
  route,
} from "../site";

export default function FeaturesPage() {
  return (
    <PublicShell active="features">
      <PageHero
        crumb="امکانات"
        kicker="امکانات روبان"
        title={<>هر چیزی که واحد نقلیه لازم دارد، <span className="hl">در یک جا</span></>}
        lead="ابزارهای روزمره‌ی مدیریت ناوگان، ساده و کنار هم؛ بدون اکسل‌های پراکنده و فرم‌های کاغذی. از پرونده‌ی خودرو تا گزارش مدیریتی، همه در یک پنل یکپارچه."
        points={["۶ ماژول یکپارچه", "قابل استفاده روی موبایل و رایانه", "گزارش‌گیری مدیریتی"]}
        actions={(
          <>
            <a className="btn primary" href={DEMO_HREF}>درخواست دمو <Icon name="arrow" size={18} /></a>
            <a className="btn line" href={route("/panel-tour/")}>مشاهده‌ی داخل پنل</a>
          </>
        )}
        art={(
          <div className="glance-card" aria-label="نقشه‌ی امکانات روبان">
            <div className="glance-head">
              <div>
                <span>نقشه‌ی امکانات</span>
                <b>شش ماژول، یک پنل</b>
              </div>
              <span className="glance-badge"><i /> یکپارچه</span>
            </div>
            <div className="glance-grid">
              {FEATURES.map((item) => (
                <div className="glance-item" key={item.title} style={{ "--c": `var(--${item.tone})` }}>
                  <span className="glance-ic"><Icon name={item.icon} size={18} /></span>
                  <div>
                    <b>{item.title}</b>
                    <small>{item.tag}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="glance-foot"><Icon name="spark" size={15} /> همه‌ی ماژول‌ها با یک ورود و دسترسی نقش‌محور</div>
          </div>
        )}
      />

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>ماژول‌های اصلی</span>
            <h2 data-in style={{ "--d": "60ms" }}>هر بخش ناوگان، یک پرونده‌ی کامل</h2>
            <p data-in style={{ "--d": "120ms" }}>
              هر ماژول مستقل کار می‌کند و در کنار بقیه، تصویر کامل ناوگان را می‌سازد.
            </p>
          </header>
          <div className="feat-grid">
            {FEATURES.map((item, index) => (
              <article
                key={item.title}
                className="feat-card spot"
                data-in
                style={{ "--c": `var(--${item.tone})`, "--d": `${index * 60}ms` }}
              >
                <div className="feat-card-top">
                  <span className="feature-ic"><Icon name={item.icon} size={23} /></span>
                  <span className="feature-no">{pad2(index + 1)}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <ul className="feat-list">
                  {item.items.map((line) => (
                    <li key={line}><Icon name="check" size={14} />{line}</li>
                  ))}
                </ul>
                <span className="feature-tag">{item.tag}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section alt">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>فراتر از ماژول‌ها</span>
            <h2 data-in style={{ "--d": "60ms" }}>جزئیاتی که کار روزمره را روان‌تر می‌کند</h2>
            <p data-in style={{ "--d": "120ms" }}>
              از هشدارهای به‌موقع تا تجربه‌ی موبایل و خروجی گزارش؛ همه‌چیز برای استفاده‌ی واقعی تیم‌ها آماده است.
            </p>
          </header>
          <div className="extra-grid">
            {EXTRA_FEATURES.map((item, index) => (
              <article
                key={item.title}
                className="extra-card spot"
                data-in
                style={{ "--c": `var(--${item.tone})`, "--d": `${index * 50}ms` }}
              >
                <span className="extra-ic"><Icon name={item.icon} size={21} /></span>
                <div>
                  <b>{item.title}</b>
                  <p>{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="wrap">
          <div className="feature-strip" data-in>
            <div>
              <span className="kicker">تجربه‌ی واقعی</span>
              <h2>همین حالا پنل را ببینید</h2>
              <p>با ورود به دموی نمایشی، صفحه‌های مدیریتی خودروها و رانندگان را با داده‌ی نمونه امتحان کنید.</p>
            </div>
            <div className="feature-strip-actions">
              <a className="btn primary" href={LOGIN_HREF}>ورود به دمو <Icon name="arrow" size={18} /></a>
              <a className="btn line" href={route("/faq/")}>پرسش‌های پرتکرار</a>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="روبان را روی ناوگان خودتان ببینید"
        desc="فرم درخواست دمو را پر کنید تا در کمتر از یک روز کاری برای یک جلسه‌ی اختصاصی هماهنگ کنیم."
        primary={{ label: "درخواست دمو", href: DEMO_HREF }}
        secondary={{ label: "مشاهده‌ی پلن‌ها", href: route("/license/") }}
      />
    </PublicShell>
  );
}
