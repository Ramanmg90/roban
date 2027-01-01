"use client";

import { useEffect, useState } from "react";

const MIN_VISIBLE_MS = 900;
const MAX_WAIT_MS = 2400;
const EXIT_MS = 520;

export default function BootScreen() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let maxTimer = 0;
    let exitTimer = 0;
    let removeTimer = 0;

    document.documentElement.classList.add("boot-active");

    const waitForLoad =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    const waitForFonts = document.fonts?.ready ?? Promise.resolve();
    const maxWait = new Promise((resolve) => {
      maxTimer = window.setTimeout(resolve, MAX_WAIT_MS);
    });

    Promise.race([Promise.allSettled([waitForLoad, waitForFonts]), maxWait]).then(() => {
      if (cancelled) return;
      window.clearTimeout(maxTimer);
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
      exitTimer = window.setTimeout(() => {
        if (cancelled) return;
        document.documentElement.classList.remove("boot-active");
        setLeaving(true);
        removeTimer = window.setTimeout(() => {
          if (!cancelled) setGone(true);
        }, EXIT_MS);
      }, wait);
    });

    return () => {
      cancelled = true;
      document.documentElement.classList.remove("boot-active");
      window.clearTimeout(maxTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      id="app-boot"
      className={`boot-screen${leaving ? " is-hiding" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری روبان"
    >
      <div className="boot-bg" aria-hidden="true">
        <span className="boot-grid" />
        <span className="boot-glow boot-glow-a" />
        <span className="boot-glow boot-glow-b" />
      </div>

      <div className="boot-core">
        <div className="boot-mark" aria-hidden="true">
          <span className="boot-orbit" />
          <span className="boot-orbit boot-orbit-2" />
          <span className="boot-tile">
            <svg viewBox="0 0 40 40" width="58" height="58">
              <defs>
                <linearGradient id="boot-wave-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#e8873a" />
                  <stop offset=".55" stopColor="#e6b84c" />
                  <stop offset="1" stopColor="#57b27f" />
                </linearGradient>
              </defs>
              <path
                className="boot-wave"
                d="M7.5 21.5h6l3.3-8.5 4.8 15 3.1-8.2h7.3"
                pathLength="100"
                fill="none"
                stroke="url(#boot-wave-grad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle className="boot-dot" cx="32" cy="19.8" r="2.2" fill="#e45a50" />
            </svg>
          </span>
        </div>

        <div className="boot-word">
          <strong className="boot-title">روبان</strong>
          <span className="boot-tagline">نبض هوشمند ناوگان سازمانی</span>
        </div>

        <div className="boot-progress">
          <span className="boot-progress-track" aria-hidden="true">
            <i />
          </span>
          <span className="boot-progress-copy">
            در حال آماده‌سازی ناوگان
            <span className="boot-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </span>
        </div>
      </div>

      <div className="boot-foot" aria-hidden="true">
        <span className="boot-pill">
          <i />
          نسخه‌ی نمایشی
        </span>
        <span className="boot-version">ROBAN · FLEET OS</span>
      </div>
    </div>
  );
}
