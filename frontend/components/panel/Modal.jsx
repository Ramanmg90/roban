"use client";

import { useEffect, useRef } from "react";

// پنجره‌ی گفت‌وگو با بستن از طریق Escape، کلیک روی پس‌زمینه، نگه‌داشتن فوکوس داخل کادر و بازگرداندن فوکوس.
export default function Modal({ open, onClose, title, subtitle, labelledBy = "pn-modal-title", children, wide = false }) {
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4" onMouseDown={onBackdrop}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`my-auto flex max-h-[92vh] w-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container shadow-2xl ${wide ? "max-w-3xl" : "max-w-lg"}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant px-6 py-4">
          <div className="min-w-0">
            <h2 id={labelledBy} className="font-headline text-headline-md text-on-surface">{title}</h2>
            {subtitle && <p className="mt-1 font-body text-body-sm text-on-surface-variant">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18, width: 18, height: 18 }} aria-hidden="true">close</span>
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
