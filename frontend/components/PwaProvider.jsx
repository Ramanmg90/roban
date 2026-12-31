"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const PwaContext = createContext(null);

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) throw new Error("usePwa must be used inside PwaProvider");
  return ctx;
}

export default function PwaProvider({ children }) {
  const [online, setOnline] = useState(true);
  const [standalone, setStandalone] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [swReady, setSwReady] = useState(false);
  const deferredRef = useRef(null);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );

    const media = window.matchMedia("(display-mode: standalone)");
    const checkStandalone = () => {
      setStandalone(Boolean(media.matches || window.navigator.standalone === true));
    };
    checkStandalone();
    if (media.addEventListener) media.addEventListener("change", checkStandalone);

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onBeforeInstall = (event) => {
      event.preventDefault();
      deferredRef.current = event;
      setCanPrompt(true);
    };
    const onInstalled = () => {
      deferredRef.current = null;
      setCanPrompt(false);
      setStandalone(true);
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      if (media.removeEventListener) media.removeEventListener("change", checkStandalone);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(`${BASE}/sw.js`, {
          scope: `${BASE}/`,
          updateViaCache: "none",
        });
        if (!cancelled) setSwReady(Boolean(registration));
      } catch {
        /* PWA اختیاری است؛ نبود سرویس‌ورکر نباید تجربه‌ی پنل را خراب کند */
      }
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  const install = useCallback(async () => {
    const event = deferredRef.current;
    if (!event) return "unavailable";
    deferredRef.current = null;
    setCanPrompt(false);
    try {
      event.prompt();
      await event.userChoice;
      return "prompted";
    } catch {
      return "unavailable";
    }
  }, []);

  const value = useMemo(
    () => ({ online, standalone, canPrompt, isIOS, swReady, install }),
    [online, standalone, canPrompt, isIOS, swReady, install]
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}
