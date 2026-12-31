"use client";

import { useEffect, useRef } from "react";
import Icon from "../Icon";

// پنجره‌ی گفت‌وگو با بستن از طریق Escape، کلیک روی پس‌زمینه، نگه‌داشتن فوکوس داخل کادر و بازگرداندن فوکوس.
export default function Modal({ open, onClose, title, subtitle, labelledBy = "pn-modal-title", children }) {
  const boxRef = useRef(null);
  const restoreRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      const box = boxRef.current;
      if (!box) return;
      const first = box.querySelector("[data-autofocus]") || box.querySelector("input, select, textarea, button");
      if (first) first.focus();
    }, 0);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current && closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const box = boxRef.current;
      if (!box) return;
      const items = Array.from(
        box.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      const restore = restoreRef.current;
      if (restore && typeof restore.focus === "function") restore.focus();
    };
  }, [open]);

  if (!open) return null;

  const onBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="pn-modal-ov" onMouseDown={onBackdrop}>
      <div className="pn-modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={boxRef}>
        <div className="pn-modal-head">
          <div>
            <h2 id={labelledBy}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="pn-modal-x" onClick={onClose} aria-label="بستن">
            <Icon name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
