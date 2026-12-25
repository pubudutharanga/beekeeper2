export const POPUNDER_SRC = "https://capitalhospitals.org/1/aa6a58283f8d7c0dd76072b25d3ef660";
export const POPUNDER_HOST = "capitalhospitals.org";
export const POPUNDER_KEY = "aa6a58283f8d7c0dd76072b25d3ef660";
export const SOCIAL_BAR_SRC = "https://czernik.org/14/ccf79df00b0a023ef0309118954d5ec6";

export const COOLDOWN_KEY = "tb2:popunder_last_fired";
export const PENDING_AD_KEY = "tb2:popunder_pending";
export const COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes per tab session

const ARM_WINDOW_MS = 250;
const GUARD_KEY = "__tb2PopunderCapture";

function safeGet(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private browsing / disabled storage)
  }
}

function safeRemove(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function parseHttpUrl(input) {
  if (!input) return null;
  try {
    const parsed = new URL(String(input), window.location.href);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function isKnownPopunderUrl(urlStr) {
  const parsed = parseHttpUrl(urlStr);
  if (!parsed) return false;
  return (
    parsed.hostname === POPUNDER_HOST ||
    parsed.hostname.endsWith(`.${POPUNDER_HOST}`) ||
    parsed.href.includes(POPUNDER_KEY)
  );
}

function isExternalHttpUrl(urlStr) {
  const parsed = parseHttpUrl(urlStr);
  if (!parsed) return false;
  return parsed.origin !== window.location.origin;
}

export function isPopunderInCooldown() {
  if (typeof window === "undefined") return false;
  const raw = safeGet(COOLDOWN_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts < COOLDOWN_MS;
}

export function markPopunderFired() {
  if (typeof window === "undefined") return;
  safeSet(COOLDOWN_KEY, String(Date.now()));
  safeRemove(PENDING_AD_KEY);
  const state = window[GUARD_KEY];
  if (state) state.capturedAdUrl = null;
}

function getPendingAdUrl() {
  const state = typeof window !== "undefined" ? window[GUARD_KEY] : null;
  const candidate = state?.capturedAdUrl || safeGet(PENDING_AD_KEY);
  if (!candidate) return null;
  const parsed = parseHttpUrl(candidate);
  return parsed && parsed.origin !== window.location.origin ? parsed.href : null;
}

function savePendingAdUrl(urlStr) {
  const parsed = parseHttpUrl(urlStr);
  if (!parsed || parsed.origin === window.location.origin) return;
  const state = window[GUARD_KEY];
  if (state) state.capturedAdUrl = parsed.href;
  safeSet(PENDING_AD_KEY, parsed.href);
}

export function armPopunderCapture() {
  if (typeof window === "undefined") return;
  const state = window[GUARD_KEY];
  if (!state) return;
  state.armed = true;
  if (state.armTimer) window.clearTimeout(state.armTimer);
  state.armTimer = window.setTimeout(() => {
    state.armed = false;
    state.armTimer = null;
  }, ARM_WINDOW_MS);
}

export function disarmPopunderCapture() {
  if (typeof window === "undefined") return;
  const state = window[GUARD_KEY];
  if (!state) return;
  state.armed = false;
  if (state.armTimer) {
    window.clearTimeout(state.armTimer);
    state.armTimer = null;
  }
}

function openWithAnchorFallback(url) {
  try {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  }
}

export function releaseHeldPopunder() {
  if (typeof window === "undefined") return false;
  const state = window[GUARD_KEY];
  disarmPopunderCapture();

  if (isPopunderInCooldown()) {
    safeRemove(PENDING_AD_KEY);
    if (state) state.capturedAdUrl = null;
    return false;
  }

  const url = getPendingAdUrl();
  if (!url) return false;

  let opened = false;
  try {
    if (state?.rawWindowOpen) {
      // Per spec, window.open(..., "noopener") always returns null even on
      // success, so do not chain the anchor fallback unless it throws.
      state.rawWindowOpen(url, "_blank", "noopener");
      opened = true;
    } else {
      opened = openWithAnchorFallback(url);
    }
  } catch {
    opened = openWithAnchorFallback(url);
  }

  if (opened) {
    markPopunderFired();
  }
  return opened;
}

export function installPopunderCapture() {
  if (typeof window === "undefined") return;
  if (window[GUARD_KEY]?.installed) return;

  const rawWindowOpen = window.open.bind(window);
  const state = {
    installed: true,
    rawWindowOpen,
    armed: false,
    armTimer: null,
    capturedAdUrl: safeGet(PENDING_AD_KEY) || null,
    lastClickAt: 0,
  };
  window[GUARD_KEY] = state;

  window.open = function interceptedWindowOpen(url, target, features) {
    const urlStr = url == null ? "" : String(url);
    const knownAd = isKnownPopunderUrl(urlStr);
    const external = isExternalHttpUrl(urlStr);
    const duringRecentClick = Date.now() - state.lastClickAt < ARM_WINDOW_MS;

    // Suppress popunder opens during the 30-minute session cooldown.
    if (isPopunderInCooldown() && (knownAd || (external && (state.armed || duringRecentClick)))) {
      disarmPopunderCapture();
      return null;
    }

    // Hold instead of interrupting the active user interaction.
    if ((state.armed && external) || knownAd) {
      savePendingAdUrl(urlStr);
      disarmPopunderCapture();
      return null;
    }

    return rawWindowOpen(url, target, features);
  };

  // Capture at window level (window -> document -> target) so primary links,
  // buttons, and FAQ disclosures execute ahead of document-level ad listeners.
  window.addEventListener(
    "click",
    (event) => {
      state.lastClickAt = Date.now();
      const target = event.target instanceof Element ? event.target.closest("a, button, summary") : null;
      if (!target) return;

      const isExternalNewTabLink =
        target.tagName === "A" &&
        target.getAttribute("target") === "_blank" &&
        isExternalHttpUrl(target.getAttribute("href") || "");

      // Never compete with outbound theater links (e.g. AMC, Regal, Fandango).
      if (isExternalNewTabLink) return;

      if (isPopunderInCooldown()) {
        armPopunderCapture();
        return;
      }

      if (getPendingAdUrl()) {
        const fired = releaseHeldPopunder();
        if (fired) {
          // Stop a duplicate popunder from firing on the same click while still
          // allowing the browser's default link or <summary> action to proceed.
          event.stopPropagation();
        }
        return;
      }

      armPopunderCapture();
    },
    true
  );
}
