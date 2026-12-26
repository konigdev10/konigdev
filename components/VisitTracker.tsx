"use client";

import { useEffect } from "react";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_KEY,
  getClientInfo,
} from "@/lib/analytics";

const SESSION_FLAG = "konigdev_visit_logged";

/**
 * Enregistre une visite anonyme via `/api/track` (Worker Cloudflare avec
 * validation et rate limiting) uniquement après consentement cookies.
 */
export default function VisitTracker() {
  useEffect(() => {
    const recordVisit = () => {
      try {
        if (window.sessionStorage.getItem(SESSION_FLAG) === "1") return;
        window.sessionStorage.setItem(SESSION_FLAG, "1");
      } catch {
        // ignore storage errors
      }

      const info = getClientInfo();
      const referrer =
        document.referrer && !document.referrer.includes(window.location.hostname)
          ? document.referrer
          : "Accès direct";

      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: window.location.pathname || "/",
          referrer,
          device_type: info.deviceType,
          browser: info.browser,
          os: info.os,
          language: info.language,
          timezone: info.timezone,
          screen: info.screen,
        }),
        keepalive: true,
      }).catch(() => {
        // ignore network errors on optional analytics
      });
    };

    try {
      if (window.localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted") {
        recordVisit();
      }
    } catch {
      // ignore storage errors
    }

    const onConsentChange = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail === "accepted") {
        recordVisit();
      }
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
    };
  }, []);

  return null;
}
