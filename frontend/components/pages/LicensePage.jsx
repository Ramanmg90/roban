import PublicShell from "../PublicShell";
import PageHero from "../PageHero";
import CtaBand from "../CtaBand";
import Icon from "../Icon";
import { CONTACT, DEMO_HREF, LICENSE_MATRIX, PLANS, route } from "../site";

const DEMO_PAGE = `${route("/how-to-buy/")}#demo`;

const INCLUDES = [
  { tone: "yellow", icon: "shield", title: "پشتیبانی در طول سال", desc: "پاسخ‌گویی تلفنی و ایمیلی برای پرسش‌ها و رفع اشکال در روزهای کاری." },
  { tone: "green", icon: "refresh", title: "به‌روزرسانی نسخه‌ها", desc: "نسخه‌های جدید و بهبودها در طول دوره‌ی لایسنس در اختیار سازمان قرار می‌گیرد." },
  { tone: "orange", icon: "download", title: "پشتیبان‌گیری منظم", desc: "اطلاعات سازمان به‌صورت منظم پشتیبان‌گیری می‌شود تا خیال‌تان راحت باشد." },
  { tone: "red", icon: "target", title: "آموزش کاربران", desc: "کاربران کلیدی در جلسات کوتاه با بخش‌های اصلی سامانه آشنا می‌شوند." },
];

const TERMS = [
  "لایسنس به‌صورت سالانه و بر اساس تعداد خودروهای سازمان صادر می‌شود.",
  "پلن انتخابی در طول دوره قابل ارتقا است؛ اختلاف هزینه به‌صورت محاسبه‌شده دریافت می‌شود.",
  "نصب روی سرور سازمان در پلن گسترده و با هماهنگی تیم فنی انجام می‌شود.",
  "در پایان هر سال، تمدید لایسنس بدون نیاز به راه‌اندازی مجدد انجام می‌شود.",
];

function MatrixCell({ value }) {
  if (typeof value === "string") return <span className="lic-text">{value}</span>;
  return (
    <span className={value ? "lic-yes" : "lic-no"} aria-label={value ? "دارد" : "ندارد"}>
      {value ? <Icon name="check" size={16} /> : "—"}
    </span>
  );
}

export default function LicensePage() {
  return (
    <PublicShell active="license">
      <PageHero
        crumb="لایسنس"
        kicker="لایسنس سالانه"
        title={<>پلنی متناسب با <span className="hl">اندازه‌ی ناوگان شما</span></>}
        lead="قیمت بر اساس تعداد خودرو و شیوه‌ی نصب اعلام می‌شود؛ بدون هزینه‌ی پنهان. پلن مناسب سازمان خود را انتخاب کنید و در پایان هر سال به‌سادگی تمدید کنید."
        points={["سه سطح لایسنس", "قیمت‌گذاری شفاف", "امکان نصب روی سرور سازمان"]}
        actions={(
          <>
            <a className="btn primary" href={DEMO_PAGE}>استعلام قیمت <Icon name="arrow" size={18} /></a>
            <a className="btn line" href={route("/faq/")}>پرسش‌های لایسنس</a>
          </>
        )}
        art={(
          <div className="glance-card" aria-label="پلن‌های لایسنس روبان">
            <div className="glance-head">
              <div>
                <span>لایسنس سالانه</span>
                <b>سه سطح متناسب با ناوگان</b>
              </div>
              <span className="glance-badge"><i /> شفاف</span>
            </div>
            <div className="tier-mini">
              {PLANS.map((plan, index) => (
                <div
                  key={plan.name}
                  className={`tier-row${plan.main ? " is-main" : ""}`}
                  style={{ "--c": `var(--${plan.tone})` }}
                >
                  <span className="tier-name"><Icon name={plan.icon} size={17} />{plan.name}</span>
                  <small>{plan.size}</small>
                  <span className="tier-bars" aria-hidden="true">
                    {[0, 1, 2].map((bar) => <i key={bar} className={bar < index + 1 ? "on" : ""} />)}
                  </span>
                </div>
              ))}
            </div>
            <div className="glance-foot"><Icon name="key" size={15} /> صدور لایسنس سالانه و تمدید ساده در پایان دوره</div>
          </div>
        )}
      />

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>پلن‌های لایسنس</span>
            <h2 data-in style={{ "--d": "60ms" }}>پلن مناسب سازمان خود را انتخاب کنید</h2>
            <p data-in style={{ "--d": "120ms" }}>
              همه‌ی پلن‌ها شامل نصب، آموزش کاربران و پشتیبانی در طول دوره‌ی لایسنس هستند.
            </p>
          </header>
          <div className="plans license-plans">
            {PLANS.map((plan, index) => (
              <article
                key={plan.name}
                className={`${plan.main ? "plan main" : "plan"} spot`}
                data-in
                style={{ "--c": `var(--${plan.tone})`, "--d": `${index * 80}ms` }}
              >
                {plan.badge && <span className="plan-badge">{plan.badge}</span>}
                <h3><span className="plan-mark"><Icon name={plan.icon} size={15} /></span>{plan.name}</h3>
                <span className="plan-meter" aria-hidden="true">
                  {[0, 1, 2].map((bar) => <i key={bar} className={bar < plan.level ? "on" : ""} />)}
                </span>
                <strong className="plan-size">{plan.size}</strong>
                <p className="plan-desc">{plan.desc}</p>
                <ul>{plan.items.map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul>
                <a className={plan.main ? "btn primary" : "btn line"} href={DEMO_PAGE}>
                  استعلام قیمت <Icon name="arrow" size={17} />
                </a>
              </article>
            ))}
          </div>
          <p className="plans-note" data-in>
            <Icon name="spark" size={15} />
            برای سازمان‌های چند‌شعبه‌ای یا نیازهای خاص، پلن اختصاصی هم داریم؛ در جلسه‌ی دمو درباره‌اش صحبت می‌کنیم.
          </p>
        </div>
      </section>

      <section className="pub-section alt">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>مقایسه‌ی پلن‌ها</span>
            <h2 data-in style={{ "--d": "60ms" }}>کدام امکانات در هر پلن فعال است؟</h2>
            <p data-in style={{ "--d": "120ms" }}>
              جدول زیر خلاصه‌ی امکانات هر سطح لایسنس را نشان می‌دهد تا انتخاب راحت‌تر باشد.
            </p>
          </header>
          <div className="table-scroll lic-table-wrap" data-in>
            <table className="lic-table">
              <thead>
                <tr>
                  <th>امکانات</th>
                  <th>پایه</th>
                  <th className="is-featured">سازمانی</th>
                  <th>گسترده</th>
                </tr>
              </thead>
              <tbody>
                {LICENSE_MATRIX.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td><MatrixCell value={row.base} /></td>
                    <td className="is-featured"><MatrixCell value={row.org} /></td>
                    <td><MatrixCell value={row.ent} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="wrap">
          <header className="pub-head center">
            <span className="kicker" data-in>در همه‌ی پلن‌ها</span>
            <h2 data-in style={{ "--d": "60ms" }}>لایسنس روبان شامل چه چیزهایی است؟</h2>
          </header>
          <div className="extra-grid license-includes">
            {INCLUDES.map((item, index) => (
              <article
                key={item.title}
                className="extra-card spot"
                data-in
                style={{ "--c": `var(--${item.tone})`, "--d": `${index * 60}ms` }}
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

      <section className="pub-section alt">
        <div className="wrap">
          <div className="terms-grid">
            <div data-in>
              <span className="kicker">شرایط و تمدید</span>
              <h2>لایسنس شفاف، تمدید ساده</h2>
              <p className="terms-lead">
                هدف ما این است که سازمان شما روی مدیریت ناوگان تمرکز کند، نه درگیر پیچیدگی‌های قرارداد و لایسنس شود.
                برای دریافت استعلام قیمت یا گفت‌وگو درباره‌ی نیازهای خاص، با ما تماس بگیرید.
              </p>
              <ul className="terms-list">
                {TERMS.map((term) => (
                  <li key={term}><Icon name="check" size={15} />{term}</li>
                ))}
              </ul>
              <div className="terms-contact">
                <a className="btn primary" href={DEMO_PAGE}>دریافت استعلام قیمت <Icon name="arrow" size={18} /></a>
                <a className="btn line" href={CONTACT.phoneHref} dir="ltr"><Icon name="phone" size={17} />{CONTACT.phoneDisplay}</a>
              </div>
            </div>
            <aside className="license-side-card" data-in style={{ "--d": "100ms" }}>
              <span className="license-side-ic"><Icon name="info" size={22} /></span>
              <h3>پلن مناسب را انتخاب نکرده‌اید؟</h3>
              <p>
                در یک جلسه‌ی کوتاه، اندازه‌ی ناوگان، تعداد واحدها و نیازهای گزارش‌گیری شما بررسی می‌شود و
                پیشنهاد شفاف پلن و هزینه ارائه می‌گردد.
              </p>
              <ul>
                <li><Icon name="check" size={14} /> مشاوره‌ی بدون هزینه</li>
                <li><Icon name="check" size={14} /> امکان ارتقای پلن در طول دوره</li>
                <li><Icon name="check" size={14} /> پشتیبانی از تصمیم‌گیری فنی سازمان</li>
              </ul>
              <a className="text-link" href={route("/how-to-buy/")}>مراحل تهیه‌ی روبان <Icon name="arrow" size={16} /></a>
            </aside>
          </div>
        </div>
      </section>

      <CtaBand
        title="استعلام قیمت لایسنس روبان"
        desc="فرم درخواست دمو را پر کنید تا کارشناس روبان بر اساس اندازه‌ی ناوگان شما پلن و هزینه را اعلام کند."
        primary={{ label: "درخواست دمو", href: DEMO_HREF }}
        secondary={{ label: "پرسش‌های پرتکرار", href: route("/faq/") }}
      />
    </PublicShell>
  );
}
