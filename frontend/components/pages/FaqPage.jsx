import PublicShell from "../PublicShell";
import PageHero from "../PageHero";
import CtaBand from "../CtaBand";
import FaqExplorer from "../FaqExplorer";
import Icon from "../Icon";
import { ContactList } from "../PublicFooter";
import { CONTACT, DEMO_HREF, FAQ_CATEGORIES, FAQ_ITEMS, LOGIN_HREF, fmtNum, route } from "../site";

const TOPICS = [
  { cat: "عمومی", tone: "yellow", icon: "info" },
  { cat: "لایسنس", tone: "green", icon: "key" },
  { cat: "استقرار", tone: "orange", icon: "server" },
  { cat: "پنل و استفاده", tone: "red", icon: "layers" },
  { cat: "پشتیبانی", tone: "green", icon: "phone" },
];

export default function FaqPage() {
  const total = FAQ_ITEMS.length;
  return (
    <PublicShell active="faq">
      <PageHero
        crumb="پرسش‌ها"
        kicker="پرسش‌های پرتکرار"
        title={<>پاسخ پرسش‌های شما، <span className="hl">پیش از شروع</span></>}
        lead="هر چیزی که درباره‌ی روبان، لایسنس، استقرار و استفاده از پنل خوب است بدانید؛ پاسخ‌ها را جستجو کنید یا بر اساس دسته‌بندی مرور کنید."
        points={[`${fmtNum(total)} پرسش در ${fmtNum(FAQ_CATEGORIES.length - 1)} دسته`, "جستجوی سریع", "پاسخ‌گویی در کمتر از یک روز کاری"]}
        actions={(
          <>
            <a className="btn primary" href="#faq-list">مشاهده‌ی پرسش‌ها <Icon name="arrow" size={18} /></a>
            <a className="btn line" href={route("/how-to-buy/")}>نحوه‌ی تهیه‌ی روبان</a>
          </>
        )}
        art={(
          <div className="glance-card" aria-label="دسته‌بندی پرسش‌های پرتکرار">
            <div className="glance-head">
              <div>
                <span>مرکز راهنما</span>
                <b>موضوع‌های پرتکرار</b>
              </div>
              <span className="glance-badge"><i /> {fmtNum(total)} پرسش</span>
            </div>
            <div className="faq-glance-list">
              {TOPICS.map((topic) => (
                <div className="faq-glance-row" key={topic.cat} style={{ "--c": `var(--${topic.tone})` }}>
                  <span className="glance-ic"><Icon name={topic.icon} size={18} /></span>
                  <b>{topic.cat}</b>
                  <small>{fmtNum(FAQ_ITEMS.filter((item) => item.cat === topic.cat).length)} پرسش</small>
                </div>
              ))}
            </div>
            <div className="glance-foot"><Icon name="clock" size={15} /> تیم روبان در روزهای کاری پاسخ می‌دهد</div>
          </div>
        )}
      />

      <section id="faq-list" className="pub-section faq-section">
        <div className="wrap">
          <div className="faq-layout">
            <div>
              <header className="pub-head faq-head">
                <span className="kicker" data-in>پرسش‌ها و پاسخ‌ها</span>
                <h2 data-in style={{ "--d": "60ms" }}>هر چیزی که پیش از شروع خوب است بدانید</h2>
                <p data-in style={{ "--d": "120ms" }}>
                  دسته‌بندی را انتخاب کنید یا عبارت مورد نظر را جستجو کنید تا پاسخ سریع‌تر پیدا شود.
                </p>
              </header>
              <FaqExplorer />
            </div>

            <aside className="faq-contact-card" id="contact" data-in style={{ "--d": "100ms" }}>
              <span className="faq-contact-ic"><Icon name="mail" size={22} /></span>
              <h3>پاسخ‌تان را پیدا نکردید؟</h3>
              <p>تیم روبان در روزهای کاری آماده‌ی پاسخ‌گویی است؛ از طریق تلفن، ایمیل یا حضوری با ما در ارتباط باشید.</p>
              <ContactList compact />
              <div className="faq-contact-actions">
                <a className="btn primary" href={DEMO_HREF}>درخواست دمو <Icon name="arrow" size={17} /></a>
                <a className="btn line small" href={LOGIN_HREF}>ورود به دموی پنل</a>
              </div>
              <span className="faq-contact-time"><i /> پاسخ‌گویی در روزهای کاری، کمتر از ۲۴ ساعت</span>
            </aside>
          </div>
        </div>
      </section>

      <section className="pub-section alt faq-address-section">
        <div className="wrap">
          <div className="address-strip" data-in>
            <div className="address-strip-copy">
              <span className="kicker">تماس با ما</span>
              <h2>در سنندج، میزبان شما هستیم</h2>
              <p>{CONTACT.address}</p>
            </div>
            <div className="address-strip-items">
              <a href={CONTACT.phoneHref} dir="ltr" className="address-item">
                <span className="tone-orange"><Icon name="phone" size={19} /></span>
                <div><small>شماره‌ی تماس</small><b>{CONTACT.phoneDisplay}</b></div>
              </a>
              <a href={CONTACT.emailHref} dir="ltr" className="address-item">
                <span className="tone-yellow"><Icon name="mail" size={19} /></span>
                <div><small>نشانی ایمیل</small><b>{CONTACT.email}</b></div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="پرسش دیگری دارید؟ در جلسه‌ی دمو بپرسید"
        desc="فرم درخواست دمو را پر کنید تا همکاران ما در کمتر از یک روز کاری با شما تماس بگیرند."
        primary={{ label: "درخواست دمو", href: DEMO_HREF }}
        secondary={{ label: "مشاهده‌ی امکانات", href: route("/features/") }}
      />
    </PublicShell>
  );
}
