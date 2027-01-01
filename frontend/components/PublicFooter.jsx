import Logo from "./Logo";
import Icon from "./Icon";
import { CONTACT, DEMO_HREF, LOGIN_HREF, NAV_ITEMS } from "./site";

export function ContactList({ compact = false }) {
  return (
    <ul className={`contact-list${compact ? " is-compact" : ""}`}>
      <li>
        <span className="tone-orange"><Icon name="phone" size={17} /></span>
        <a href={CONTACT.phoneHref} dir="ltr">{CONTACT.phoneDisplay}</a>
      </li>
      <li>
        <span className="tone-yellow"><Icon name="mail" size={17} /></span>
        <a href={CONTACT.emailHref} dir="ltr">{CONTACT.email}</a>
      </li>
      <li>
        <span className="tone-green"><Icon name="pin" size={17} /></span>
        <span>{CONTACT.address}</span>
      </li>
    </ul>
  );
}

export default function PublicFooter() {
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <Logo href="/" />
          <p>روبان؛ نبض هوشمند ناوگان سازمانی. خودرو، راننده و مأموریت را در یک پنل یکپارچه کنار هم داشته باشید.</p>
          <div className="foot-chips">
            <span className="tone-green"><i /> لایسنس سالانه</span>
            <span className="tone-yellow"><i /> پشتیبانی آموزش</span>
          </div>
        </div>
        <div>
          <h3>دسترسی سریع</h3>
          <nav className="foot-links" aria-label="دسترسی سریع">
            {NAV_ITEMS.map((item) => <a key={item.key} href={item.href}>{item.label}</a>)}
            <a href={DEMO_HREF}>درخواست دمو</a>
            <a href={LOGIN_HREF}>ورود به پنل</a>
          </nav>
        </div>
        <div>
          <h3>تماس با ما</h3>
          <ContactList />
        </div>
      </div>
      <div className="wrap copy">
        <span>© ۱۴۰۵ روبان. همه‌ی حقوق محفوظ است.</span>
        <span>سامانه‌ی مدیریت ناوگان سازمانی</span>
      </div>
      <div className="foot-mark" aria-hidden="true">روبان</div>
    </footer>
  );
}
