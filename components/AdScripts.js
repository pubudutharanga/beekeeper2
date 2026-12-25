"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { POPUNDER_SRC, SOCIAL_BAR_SRC, installPopunderCapture } from "../lib/ads";

const INTERACTION_EVENTS = ["pointerdown", "scroll", "keydown", "touchstart"];
const FALLBACK_DELAY_MS = 5000;

export default function AdScripts() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    installPopunderCapture();

    let activated = false;
    const listeners = [];

    const cleanup = () => {
      for (const [evt, fn] of listeners) {
        window.removeEventListener(evt, fn);
      }
      listeners.length = 0;
      window.clearTimeout(timer);
    };

    const activate = () => {
      if (activated) return;
      activated = true;
      cleanup();
      setShouldLoad(true);
    };

    for (const evt of INTERACTION_EVENTS) {
      window.addEventListener(evt, activate, { passive: true, once: true });
      listeners.push([evt, activate]);
    }

    const timer = window.setTimeout(activate, FALLBACK_DELAY_MS);
    return cleanup;
  }, []);

  if (!shouldLoad) return null;

  return (
    <>
      <Script
        id="tb2-popunder"
        src={POPUNDER_SRC}
        strategy="lazyOnload"
        data-cfasync="false"
      />
      <Script
        id="tb2-social-bar"
        src={SOCIAL_BAR_SRC}
        strategy="lazyOnload"
        data-cfasync="false"
      />
    </>
  );
}
