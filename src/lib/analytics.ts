"use client";

import { COOKIE_CONSENT_KEY } from "@/components/CookieConsent";

export type AnalyticsEventName =
  | "signup"
  | "login"
  | "add_to_cart"
  | "purchase"
  | "wishlist_pin";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  metadata?: Record<string, string | number | boolean>
): void {
  if (!hasAnalyticsConsent()) return;

  try {
    const win = window as unknown as {
      gtag?: (cmd: string, name: string, params?: Record<string, unknown>) => void;
    };
    if (typeof win.gtag === "function") {
      win.gtag("event", event, metadata);
    }

    const payload = JSON.stringify({
      event,
      path: window.location.pathname,
      metadata: metadata ?? {},
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics",
        new Blob([payload], { type: "application/json" })
      );
    } else {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Never break user flows on analytics failure
  }
}
