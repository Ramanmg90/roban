"use client";

import { useEffect, useRef } from "react";
import Icon from "../Icon";

export default function PwaSheet({ open, onClose, title, subtitle, labelledBy = "pwa-sheet-title", children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => panelRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="pwa-sheet-ov"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current?.();
      }}
    >
      <section
        className="pwa-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        ref={panelRef}
      >
        <span className="pwa-sheet-handle" aria-hidden="true" />
        <header className="pwa-sheet-head">
          <div>
            <h2 id={labelledBy}>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="pwa-sheet-x" onClick={() => closeRef.current?.()} aria-label="بستن">
            <Icon name="close" size={18} />
          </button>
        </header>
        <div className="pwa-sheet-body">{children}</div>
      </section>
    </div>
  );
}
