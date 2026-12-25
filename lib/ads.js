export const POPUNDER_ID = "tb2-popunder";
export const POPUNDER_SRC = "https://capitalhospitals.org/1/aa6a58283f8d7c0dd76072b25d3ef660";
export const SOCIAL_BAR_ID = "tb2-social-bar";
export const SOCIAL_BAR_SRC = "https://czernik.org/14/ccf79df00b0a023ef0309118954d5ec6";

// Defer frequency capping to the ad network dashboard by default (0 = no extra
// client-side cap, preventing double-capping and lost revenue). Set to e.g. 15 or 30
// to skip injecting the popunder script inside that window per tab session.
export const POPUNDER_COOLDOWN_MINUTES = 0;
export const COOLDOWN_KEY = "tb2:popunder_last_fired";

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

export function getCooldownMs() {
  return Math.max(0, POPUNDER_COOLDOWN_MINUTES) * 60 * 1000;
}

export function isPopunderInCooldown(cooldownMs = getCooldownMs()) {
  if (typeof window === "undefined" || cooldownMs <= 0) return false;
  const raw = safeGet(COOLDOWN_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts < cooldownMs;
}

export function markPopunderFired() {
  if (typeof window === "undefined") return;
  safeSet(COOLDOWN_KEY, String(Date.now()));
}

export function isAdDebugEnabled() {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("addebug") === "1";
  } catch {
    return false;
  }
}

export function injectExternalScript({ id, src, onLoad, onError }) {
  if (typeof document === "undefined") return { status: "skipped-ssr", script: null };
  const existing = document.getElementById(id);
  if (existing) {
    return { status: "already-present", script: existing };
  }

  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  script.setAttribute("data-cfasync", "false");
  if (typeof onLoad === "function") script.addEventListener("load", onLoad, { once: true });
  if (typeof onError === "function") script.addEventListener("error", onError, { once: true });

  document.body.appendChild(script);
  return { status: "injected", script };
}

export function loadAdScripts({ log = () => {}, cooldownMs = getCooldownMs() } = {}) {
  const results = { popunder: null, socialBar: null };

  if (cooldownMs > 0 && isPopunderInCooldown(cooldownMs)) {
    log("popunder skipped (cooldown active)", { cooldownMs });
    results.popunder = "skipped-cooldown";
  } else {
    const popResult = injectExternalScript({
      id: POPUNDER_ID,
      src: POPUNDER_SRC,
      onLoad: () => {
        log("popunder loaded", { src: POPUNDER_SRC });
        if (cooldownMs > 0) {
          document.addEventListener("click", () => {
            markPopunderFired();
            log("popunder cooldown started", { cooldownMs });
          }, { capture: true, passive: true, once: true });
        }
      },
      onError: () => {
        log("popunder failed to load (network/adblocker/zone issue)", { src: POPUNDER_SRC });
      },
    });
    results.popunder = popResult.status;
    log(`popunder ${popResult.status}`, { id: POPUNDER_ID, src: POPUNDER_SRC });
  }

  const socialResult = injectExternalScript({
    id: SOCIAL_BAR_ID,
    src: SOCIAL_BAR_SRC,
    onLoad: () => log("social-bar loaded", { src: SOCIAL_BAR_SRC }),
    onError: () => log("social-bar failed to load (network/adblocker/zone issue)", { src: SOCIAL_BAR_SRC }),
  });
  results.socialBar = socialResult.status;
  log(`social-bar ${socialResult.status}`, { id: SOCIAL_BAR_ID, src: SOCIAL_BAR_SRC });

  return results;
}
