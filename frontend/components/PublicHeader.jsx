"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import Icon from "./Icon";
import { NAV_ITEMS, LOGIN_HREF, DEMO_HREF } from "./site";

export default function PublicHeader({ active = "" }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (event) => event.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header className={`nav ${scrolled || menu ? "solid" : ""}`}>
      <div className="wrap nav-in">
        <Logo href="/" />
        <nav id="menu" className={`nav-links ${menu ? "open" : ""}`} aria-label="منوی اصلی">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className={active === item.key ? "active" : ""}
              aria-current={active === item.key ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              {item.label}
            </a>
          ))}
          <a className="btn line small nav-menu-login" href={LOGIN_HREF}>
            ورود به پنل <Icon name="key" size={15} />
          </a>
          <a className="btn primary small nav-menu-cta" href={DEMO_HREF}>
            درخواست دمو <Icon name="arrow" size={16} />
          </a>
        </nav>
        <div className="nav-cta-group">
          <a className="btn line small nav-login" href={LOGIN_HREF}>
            ورود <Icon name="key" size={15} />
          </a>
          <a className="btn primary small nav-cta" href={DEMO_HREF}>
            درخواست دمو <Icon name="arrow" size={16} />
          </a>
        </div>
        <button
          type="button"
          className={`burger ${menu ? "open" : ""}`}
          aria-expanded={menu}
          aria-controls="menu"
          aria-label={menu ? "بستن منو" : "باز کردن منو"}
          onClick={() => setMenu((open) => !open)}
        >
          <i /><i /><i />
        </button>
      </div>
    </header>
  );
}
