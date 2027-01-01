import PublicShell from "../PublicShell";
import PageHero from "../PageHero";
import DemoForm from "../DemoForm";
import Icon from "../Icon";
import { LOGIN_HREF, STEPS, pad2, route } from "../site";

const NEEDS = [
  { tone: "orange", icon: "car", title: "فهرست خودروها", desc: "شناسه، مدل، پلاک و واحد هر خودرو برای ورود اولیه به سامانه." },
  { tone: "green", icon: "user", title: "فهرست رانندگان", desc: "اطلاعات رانندگان و گواهینامه‌ها برای تشکیل پرونده‌ی راننده." },
  { tone: "yellow", icon: "calendar", title: "مدارک و سررسیدها", desc: "تاریخ بیمه، معاینه‌ی فنی و سرویس‌های دوره‌ای برای یادآوری‌ها." },
  { tone: "red", icon: "building", title: "ساختار واحدها", desc: "نام واحدها و ساختمان‌ها برای دسترسی و گزارش‌گیری دقیق‌تر." },
];

const QUICK_FAQ = [
  ["برای استفاده به تجهیزات خاصی نیاز داریم؟", "خیر. روبان روی مرورگر رایانه و گوشی اجرا می‌شود و نیازی به نصب سخت‌افزار روی خودروها نیست."],
  ["اطلاعات قبلی را می‌توان وارد کرد؟", "بله. فهرست خودروها و رانندگان از فایل اکسل قابل ورود است."],
  ["راه‌اندازی چقدر طول می‌کشد؟", "بسته به اندازه‌ی ناوگان معمولاً بین یک تا سه هفته از قرارداد تا آموزش کاربران زمان می‌برد."],
];

export default function HowToBuyPage() {
  return (
    <PublicShell active="buy">
      <PageHero
        crumb="نحوه‌ی تهیه"
        kicker="نحوه‌ی تهیه"
        title={<>از درخواست تا راه‌اندازی، <span className="hl">در پنج قدم</span></>}
        lead="مسیر استقرار روبان شفاف و کوتاه است؛ شما روی ناوگان تمرکز کنید و بقیه‌ی مراحل را با تیم روبان پیش ببرید."
        points={["بدون هزینه‌ی پنهان", "دموی اختصاصی و بدون هزینه", "آموزش و پشتیبانی در طول لایسنس"]}
        actions={(
          <>
            <a className="btn primary" href="#demo">شروع درخواست دمو <Icon name="arrow" size={18} /></a>
            <a className="btn line" href={route("/license/")}>مشاهده‌ی لایسنس</a>
          </>
        )}
        art={(
          <div className="glance-card" aria-label="خلاصه‌ی پنج گام تهیه‌ی روبان">
            <div className="glance-head">
              <div>
                <span>مسیر استقرار</span>
                <b>از دمو تا پشتیبانی</b>
              </div>
              <span className="glance-badge"><i /> ۵ گام</span>
            </div>
            <ol className="buy-mini">
              {STEPS.map((step, index) => (
                <li key={step.title} style={{ "--c": `var(--${step.tone})` }}>
                  <span className="buy-mini-no">{pad2(index + 1)}</span>
                  <span className="buy-mini-ic"><Icon name={step.icon} size={17} /></span>
                  <div>
                    <b>{step.title}</b>
                    <small>{step.time}</small>
                  </div>
                  <Icon name="check" size={15} />
                </li>
              ))}
            </ol>
            <div className="glance-foot"><Icon name="clock" size={15} /> معمولاً ۱ تا ۳ هفته از قرارداد تا راه‌اندازی</div>
          </div>
        )}
      />

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>مسیر گام‌به‌گام</span>
            <h2 data-in style={{ "--d": "60ms" }}>هر گام شامل چه چیزهایی است؟</h2>
            <p data-in style={{ "--d": "120ms" }}>
              در هر مرحله دقیقاً می‌دانید چه اتفاقی می‌افتد، چه چیزی تحویل می‌گیرید و چقدر زمان لازم است.
            </p>
          </header>
          <ol className="buy-steps">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="buy-step spot"
                data-in
                style={{ "--c": `var(--${step.tone})`, "--d": `${index * 70}ms` }}
              >
                <div className="buy-step-mark">
                  <em>{pad2(index + 1)}</em>
                  <span><Icon name={step.icon} size={22} /></span>
                </div>
                <div className="buy-step-copy">
                  <div className="buy-step-head">
                    <h3>{step.title}</h3>
                    <span className="buy-time"><Icon name="clock" size={14} />{step.time}</span>
                  </div>
                  <p>{step.desc}</p>
                  <ul className="buy-step-list">
                    {step.items.map((item) => (
                      <li key={item}><Icon name="check" size={14} />{item}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pub-section alt">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>آماده‌سازی</span>
            <h2 data-in style={{ "--d": "60ms" }}>برای شروع چه چیزهایی لازم است؟</h2>
            <p data-in style={{ "--d": "120ms" }}>
              فقط چند اطلاعات ساده از ناوگان؛ بقیه‌ی کارهای فنی و آموزشی با تیم روبان است.
            </p>
          </header>
          <div className="need-grid">
            {NEEDS.map((need, index) => (
              <article
                key={need.title}
                className="need-card spot"
                data-in
                style={{ "--c": `var(--${need.tone})`, "--d": `${index * 70}ms` }}
              >
                <span className="need-ic"><Icon name={need.icon} size={22} /></span>
                <h3>{need.title}</h3>
                <p>{need.desc}</p>
              </article>
            ))}
          </div>
          <div className="need-note" data-in>
            <span><Icon name="info" size={18} /></span>
            <p>
              نیازی به نصب سخت‌افزار روی خودروها نیست. روبان با مرورگر رایانه و گوشی کار می‌کند و برای سازمان‌هایی
              که داده نباید از شبکه خارج شود، امکان نصب روی سرور سازمان هم در پلن گسترده وجود دارد.
            </p>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="wrap">
          <div className="quick-faq-grid">
            <header className="pub-head" data-in>
              <span className="kicker">پرسش‌های رایج</span>
              <h2>قبل از شروع، این‌ها را بدانید</h2>
              <p>پاسخ پرسش‌های بیشتر را در صفحه‌ی پرسش‌های پرتکرار ببینید یا در جلسه‌ی دمو مستقیم بپرسید.</p>
              <div className="quick-faq-actions">
                <a className="text-link" href={route("/faq/")}>همه‌ی پرسش‌ها <Icon name="arrow" size={16} /></a>
                <a className="btn line small" href={LOGIN_HREF}>ورود به دموی پنل</a>
              </div>
            </header>
            <div className="faq" data-in style={{ "--d": "100ms" }}>
              {QUICK_FAQ.map(([q, a], index) => (
                <details key={q} open={index === 0}>
                  <summary><span className="faq-no">{pad2(index + 1)}</span><span className="faq-q">{q}</span></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="demo" className="pub-section cta demo-panel">
        <div className="wrap">
          <div className="cta-panel spot" data-in style={{ "--c": "var(--yellow)", "--d": "60ms" }}>
            <div className="cta-decor" aria-hidden="true">
              <i className="c1" /><i className="c2" />
            </div>
            <div className="cta-copy">
              <span className="kicker">شروع همکاری</span>
              <h2>درخواست دموی اختصاصی روبان</h2>
              <p>فرم را پر کنید تا برای یک جلسه‌ی دموی اختصاصی با شما هماهنگ کنیم. دمو بدون هزینه است و اطلاعات شما محفوظ می‌ماند.</p>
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
    </PublicShell>
  );
}
