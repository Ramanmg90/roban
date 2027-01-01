"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { CONTACT, route } from "./site";

const STORAGE_KEY = "roban-support-chat-v1";
const MAX_STORED = 40;
const WA_NUMBER = "989925562301";

const WELCOME = {
  id: "welcome",
  role: "support",
  text: "سلام 👋 خوش آمدید! من دستیار پشتیبانی روبان هستم. درباره‌ی امکانات، لایسنس، دمو یا کار با پنل بپرسید؛ برای گفت‌وگو با کارشناس هم می‌توانید از دکمه‌ی واتساپ در بالای پنجره استفاده کنید.",
};

const QUICK_REPLIES = [
  { id: "license", label: "قیمت و لایسنس", text: "درباره‌ی لایسنس و هزینه‌ها راهنمایی می‌خواهم." },
  { id: "demo", label: "درخواست دمو", text: "برای دریافت دموی روبان چه کنم؟" },
  { id: "features", label: "امکانات روبان", text: "امکانات روبان را معرفی کنید." },
  { id: "tech", label: "مشکل فنی", text: "در استفاده از سامانه به مشکل خورده‌ام." },
  { id: "human", label: "صحبت با کارشناس", text: "می‌خواهم با کارشناس پشتیبانی صحبت کنم." },
];

const LINKS = {
  license: [
    { label: "مشاهده‌ی پلن‌های لایسنس", href: route("/license/") },
    { label: "پرسش‌های لایسنس", href: route("/faq/") },
  ],
  demo: [
    { label: "مراحل تهیه‌ی روبان", href: route("/how-to-buy/") },
    { label: "ثبت درخواست دمو", href: `${route("/how-to-buy/")}#demo` },
  ],
  features: [
    { label: "امکانات روبان", href: route("/features/") },
    { label: "نگاهی به داخل پنل", href: route("/panel-tour/") },
  ],
  server: [
    { label: "پلن‌ها و شرایط استقرار", href: route("/license/") },
    { label: "پرسش‌های استقرار", href: route("/faq/") },
  ],
  pwa: [
    { label: "تجربه‌ی موبایل PWA", href: route("/panel-tour/") },
    { label: "پرسش‌های پرتکرار", href: route("/faq/") },
  ],
  faq: [{ label: "راهنمای پرسش‌های پرتکرار", href: route("/faq/") }],
};

const normalize = (value) =>
  value
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .toLowerCase()
    .trim();

function buildReply(rawText) {
  const text = normalize(rawText);

  if (/^(سلام|درود|وقت بخیر|وقتتون بخیر|خسته نباشید|hi|hello)[\s!.,،؟?]*$/.test(text)) {
    return {
      text: "سلام! وقت‌تان بخیر 🌿 چطور می‌توانم کمکتان کنم؟ می‌توانید درباره‌ی لایسنس، دمو، امکانات یا کار با پنل بپرسید.",
    };
  }

  if (/(کارشناس|اپراتور|انسان|آدم|مستقیم|تماس|تلفن|شماره|واتساپ|whatsapp|پشتیبان|پشتیبانی انسانی)/.test(text)) {
    return {
      text: "حتماً؛ برای گفت‌وگوی مستقیم با کارشناس روبان از گزینه‌های زیر استفاده کنید. اگر پیامی در گفت‌وگو نوشته‌اید، در واتساپ یا ایمیل همراه متن شما برای کارشناس ارسال می‌شود.",
      handoff: true,
    };
  }

  if (/(مشکل|خطا|ارور|error|خراب|باز نمی|بازنمی|ورود نمی|لاگین|کند|کندی|قطع|نمایش نمی|کار نمی|باز نمیشه)/.test(text)) {
    return {
      text: "ممنون که اطلاع دادید. یک‌بار صفحه را بازخوانی کنید و اگر مشکل ادامه داشت، از طریق گزینه‌ی زیر مستقیم با کارشناس فنی روبان در ارتباط باشید تا سریع‌تر بررسی کند.",
      links: LINKS.faq,
      handoff: true,
    };
  }

  if (/(سرور|میزبانی|استقرار داخلی|داده‌های|داده ها|شبکه داخلی)/.test(text)) {
    return {
      text: "برای سازمان‌هایی که داده نباید از شبکه‌شان خارج شود، نصب روی سرور سازمان در پلن گسترده امکان‌پذیر است. فهرست خودروها و رانندگان هم از فایل اکسل قابل ورود است.",
      links: LINKS.server,
    };
  }

  if (/(قیمت|هزینه|لایسنس|تعرفه|پلن|پرداخت|تخفیف|فاکتور|قرارداد|اشتراک)/.test(text)) {
    return {
      text: "لایسنس روبان سالانه است و سه سطح دارد: پایه (تا ۳۰ خودرو)، سازمانی (تا ۲۰۰ خودرو) و گسترده (بیش از ۲۰۰ خودرو). قیمت بر اساس تعداد خودرو و شیوه‌ی نصب اعلام می‌شود؛ برای استعلام، فرم درخواست دمو را تکمیل کنید.",
      links: LINKS.license,
    };
  }

  if (/(دمو|خرید|تهیه|شروع|راه‌اندازی|استقرار|ثبت نام|ثبت‌نام|مشاوره|جلسه|نمایش)/.test(text)) {
    return {
      text: "مسیر شروع همکاری پنج گام دارد: ثبت درخواست دمو، نیازسنجی و دمو، قرارداد و لایسنس، نصب و آموزش، و پشتیبانی. فرم درخواست دمو را پر کنید تا در کمتر از یک روز کاری با شما تماس بگیریم.",
      links: LINKS.demo,
    };
  }

  if (/(اپلیکیشن|pwa|نصب.*(گوشی|موبایل|رایانه|صفحه)|افزودن به|آفلاین|موبایل|گوشی|اندروید|ios|آیفون)/.test(text)) {
    return {
      text: "صفحه‌های مدیریتی روبان به‌صورت PWA طراحی شده‌اند؛ روی گوشی و رایانه نصب می‌شوند، صفحه‌ی راه‌انداز اختصاصی دارند و صفحه‌های دیده‌شده در قطعی موقت اینترنت هم قابل مشاهده‌اند.",
      links: LINKS.pwa,
    };
  }

  if (/(امکانات|ویژگی|ماژول|خودرو|راننده|مأموریت|ماموریت|گزارش|سوخت|نگهداری|سرویس)/.test(text)) {
    return {
      text: "روبان شش ماژول اصلی دارد: مدیریت خودروها، مدیریت رانندگان، درخواست مأموریت، سرویس و نگهداری، گزارش‌های مدیریتی و دسترسی نقش‌محور. همه‌ی بخش‌ها در یک پنل یکپارچه و قابل استفاده روی موبایل و رایانه هستند.",
      links: LINKS.features,
    };
  }

  return {
    text: "پیام شما را دیدم. برای پاسخ دقیق‌تر می‌توانید درباره‌ی لایسنس، درخواست دمو، امکانات یا مشکل فنی بپرسید؛ یا اگر ترجیح می‌دهید مستقیم با کارشناس روبان صحبت کنید، از گزینه‌های زیر استفاده کنید.",
    links: LINKS.faq,
    handoff: true,
  };
}

const formatTime = (date) =>
  date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

const isValidStoredMessage = (message) =>
  message &&
  (message.role === "user" || message.role === "support") &&
  typeof message.text === "string" &&
  message.text.trim().length > 0 &&
  message.text.length <= 1200;

function HandoffActions({ transcript }) {
  const waText = encodeURIComponent(transcript);
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    "درخواست پشتیبانی از سایت روبان"
  )}&body=${encodeURIComponent(transcript)}`;

  return (
    <div className="support-handoff">
      <a
        className="support-handoff-main"
        href={`https://wa.me/${WA_NUMBER}?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="support-handoff-ic"><Icon name="chat" size={17} /></span>
        <span>
          <b>ادامه در واتساپ</b>
          <small>گفت‌وگوی مستقیم با کارشناس روبان</small>
        </span>
        <Icon name="external" size={15} />
      </a>
      <div className="support-handoff-row">
        <a href={CONTACT.phoneHref} dir="ltr">
          <Icon name="phone" size={15} />
          {CONTACT.phoneDisplay}
        </a>
        <a href={mailHref}>
          <Icon name="mail" size={15} />
          ایمیل به پشتیبانی
        </a>
      </div>
    </div>
  );
}

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [WELCOME]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(0);

  const loadedRef = useRef(false);
  const idRef = useRef(0);
  const timersRef = useRef(new Set());
  const listRef = useRef(null);
  const modalRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);

  const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(idRef.current += 1).toString(36)}`;

  const schedule = useCallback((callback, delay) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer);
      callback();
    }, delay);
    timersRef.current.add(timer);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const restored = parsed
            .filter(isValidStoredMessage)
            .slice(-MAX_STORED)
            .map((message) => ({
              id: typeof message.id === "string" ? message.id : makeId("m"),
              role: message.role,
              text: message.text,
              time: typeof message.time === "string" ? message.time : "",
              links: Array.isArray(message.links)
                ? message.links.filter(
                    (link) =>
                      link &&
                      typeof link.label === "string" &&
                      typeof link.href === "string" &&
                      link.href.startsWith("/")
                  )
                : undefined,
              handoff: Boolean(message.handoff),
            }));
          if (restored.length > 0) setMessages(restored);
        }
      }
    } catch {
      /* اگر حافظه‌ی مرورگر در دسترس نباشد، گفت‌وگو در همین صفحه ادامه پیدا می‌کند. */
    }
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch {
      /* ذخیره‌نشدن تاریخچه مانع استفاده از گفت‌وگو نمی‌شود. */
    }
  }, [messages]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    },
    []
  );

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const focusTimer = window.setTimeout(() => {
      const modal = modalRef.current;
      if (!modal) return;
      if (window.matchMedia("(pointer: fine)").matches) {
        inputRef.current?.focus({ preventScroll: true });
      } else {
        modal.focus({ preventScroll: true });
      }
    }, 90);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body) {
        previousFocus.focus?.({ preventScroll: true });
      } else {
        fabRef.current?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, pending, open]);

  const sendMessage = useCallback(
    (rawText) => {
      const text = rawText.replace(/\s+/g, " ").trim();
      if (!text) return;

      const userMessage = {
        id: makeId("u"),
        role: "user",
        text: text.slice(0, 600),
        time: formatTime(new Date()),
      };
      setMessages((previous) => [...previous, userMessage]);
      setDraft("");
      setPending((count) => count + 1);

      const reply = buildReply(userMessage.text);
      const replyDelay = 750 + Math.min(550, userMessage.text.length * 7);
      schedule(() => {
        setMessages((previous) => [
          ...previous,
          {
            id: makeId("s"),
            role: "support",
            text: reply.text,
            time: formatTime(new Date()),
            links: reply.links,
            handoff: reply.handoff,
          },
        ]);
        setPending((count) => Math.max(0, count - 1));
      }, replyDelay);
    },
    [schedule]
  );

  const resetChat = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setPending(0);
    setMessages([{ ...WELCOME }]);
    setDraft("");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* نادیده گرفتن خطای حافظه */
    }
    inputRef.current?.focus({ preventScroll: true });
  };

  const closeModal = () => setOpen(false);

  const transcript = useMemo(() => {
    const userMessages = messages
      .filter((message) => message.role === "user")
      .map((message) => message.text)
      .slice(-5);
    if (userMessages.length === 0) return "سلام، از پشتیبانی سایت روبان راهنمایی می‌خواهم.";
    return `سلام، از طریق چت سایت روبان پیام دادم:\n${userMessages
      .map((text) => `• ${text}`)
      .join("\n")}\nلطفاً راهنمایی‌ام کنید.`;
  }, [messages]);

  const headerWaHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(transcript)}`;

  const handleComposerKeyDown = (event) => {
    if (event.key === "Tab" && modalRef.current) {
      const focusable = modalRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className={`support-fab${open ? " is-open" : ""}`}
        aria-label="گفت‌وگو با پشتیبانی روبان"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "support-dialog" : undefined}
        title="گفت‌وگو با پشتیبانی روبان"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="support-fab-pulse" aria-hidden="true" />
        <span className="support-fab-core"><Icon name="chat" size={25} /></span>
        <span className="support-fab-status" aria-hidden="true" />
        <span className="support-fab-tip" aria-hidden="true">پشتیبانی آنلاین</span>
      </button>

      {open && (
        <div
          className="support-ov"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            id="support-dialog"
            ref={modalRef}
            className="support-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-title"
            tabIndex={-1}
            onKeyDown={handleComposerKeyDown}
          >
            <header className="support-head">
              <div className="support-id">
                <span className="support-avatar" aria-hidden="true">
                  <Icon name="headset" size={20} />
                  <i className="support-online" />
                </span>
                <div>
                  <h2 id="support-title">پشتیبانی روبان</h2>
                  <p><i aria-hidden="true" /> آنلاین • پاسخ‌گویی فوری</p>
                </div>
              </div>
              <div className="support-head-actions">
                <a
                  className="support-head-wa"
                  href={headerWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="گفت‌وگو با کارشناس در واتساپ"
                  title="گفت‌وگو با کارشناس در واتساپ"
                >
                  <Icon name="chat" size={17} />
                </a>
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="شروع گفت‌وگوی جدید"
                    title="شروع گفت‌وگوی جدید"
                  >
                    <Icon name="refresh" size={17} />
                  </button>
                )}
                <button type="button" onClick={closeModal} aria-label="بستن پنجره‌ی پشتیبانی" title="بستن">
                  <Icon name="close" size={18} />
                </button>
              </div>
            </header>

            <div
              className="support-chat"
              ref={listRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label="گفت‌وگوی پشتیبانی"
            >
              <span className="support-day">امروز</span>
              {messages.map((message) => (
                <div key={message.id} className={`support-msg is-${message.role}`}>
                  {message.role === "support" && (
                    <span className="support-msg-av" aria-hidden="true"><Icon name="headset" size={14} /></span>
                  )}
                  <div className="support-bubble">
                    <p>{message.text}</p>
                    {message.links && message.links.length > 0 && (
                      <div className="support-links">
                        {message.links.map((link) => (
                          <a
                            key={link.href + link.label}
                            className="support-link"
                            href={link.href}
                            onClick={closeModal}
                          >
                            <span>{link.label}</span>
                            <Icon name="arrow" size={15} />
                          </a>
                        ))}
                      </div>
                    )}
                    {message.handoff && <HandoffActions transcript={transcript} />}
                    {message.time && <time>{message.time}</time>}
                  </div>
                </div>
              ))}
              {pending > 0 && (
                <div className="support-msg is-support support-typing" role="status" aria-label="در حال نوشتن پاسخ">
                  <span className="support-msg-av" aria-hidden="true"><Icon name="headset" size={14} /></span>
                  <div className="support-bubble">
                    <span className="support-dots" aria-hidden="true"><i /><i /><i /></span>
                  </div>
                </div>
              )}
            </div>

            <div className="support-quick" role="group" aria-label="پرسش‌های سریع">
              {QUICK_REPLIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="support-chip"
                  disabled={pending > 0}
                  onClick={() => sendMessage(item.text)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form
              className="support-composer"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(draft);
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="پیام خود را بنویسید…"
                aria-label="متن پیام برای پشتیبانی"
                maxLength={600}
                autoComplete="off"
              />
              <button type="submit" className="support-send" disabled={!draft.trim()} aria-label="ارسال پیام" title="ارسال">
                <Icon name="arrow" size={19} />
              </button>
            </form>
            <p className="support-note">پاسخ‌های اولیه خودکار است؛ برای گفت‌وگو با کارشناس از واتساپ یا تماس استفاده کنید.</p>
          </section>
        </div>
      )}
    </>
  );
}
