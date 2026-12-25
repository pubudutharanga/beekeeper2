"use client";

import { useEffect } from "react";
import { isAdDebugEnabled, loadAdScripts } from "../lib/ads";

const INTERACTION_EVENTS = ["pointerdown", "scroll", "keydown", "touchstart", "mousemove"];
const FALLBACK_DELAY_MS = 1500;

export default function AdScripts() {
  useEffect(() => {
    const debug = isAdDebugEnabled();
    const startMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    const log = debug
      ? (msg, extra) => {
          const now = typeof performance !== "undefined" ? performance.now() : Date.now();
          const elapsed = Math.round(now - startMs);
          if (extra !== undefined) {
            console.info(`[tb2-ads +${elapsed}ms] ${msg}`, extra);
          } else {
            console.info(`[tb2-ads +${elapsed}ms] ${msg}`);
          }
        }
      : () => {};

    let activated = false;
    const listeners = [];
    let timer = null;

    const cleanup = () => {
      for (const [target, evt, fn] of listeners) {
        target.removeEventListener(evt, fn);
      }
      listeners.length = 0;
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const activate = (reason) => {
      if (activated) return;
      activated = true;
      cleanup();
      log(`trigger fired (${reason})`);
      loadAdScripts({ log });
    };

    log("mounted (SSR HTML stayed ad-free)", { readyState: document.readyState });

    if (document.readyState === "complete") {
      timer = window.setTimeout(() => activate("readyState:complete"), 0);
      return cleanup;
    }

    const onLoad = () => activate("window:load");
    window.addEventListener("load", onLoad, { once: true });
    listeners.push([window, "load", onLoad]);

    for (const evt of INTERACTION_EVENTS) {
      const handler = () => activate(`gesture:${evt}`);
      window.addEventListener(evt, handler, { passive: true, once: true });
      listeners.push([window, evt, handler]);
    }

    timer = window.setTimeout(() => activate(`timeout:${FALLBACK_DELAY_MS}ms`), FALLBACK_DELAY_MS);
    return cleanup;
  }, []);

  return null;
}
