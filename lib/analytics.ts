export interface ClientInfo {
  deviceType: "Mobile" | "Tablette" | "Desktop";
  browser: string;
  os: string;
  language: string;
  timezone: string;
  screen: string;
}

/**
 * Extrait des métadonnées techniques basiques et respectueuses de la vie privée
 * depuis le navigateur (sans jamais tenter de récupérer d'identité personnelle).
 */
export function getClientInfo(): ClientInfo {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";

  let deviceType: ClientInfo["deviceType"] = "Desktop";
  if (/iPad|Tablet/i.test(ua)) deviceType = "Tablette";
  else if (/Mobi|Android|iPhone/i.test(ua)) deviceType = "Mobile";

  let browser = "Autre";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  let os = "Autre";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  const language =
    typeof navigator !== "undefined" ? navigator.language || "fr" : "fr";
  const timezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
      : "UTC";
  const screen =
    typeof window !== "undefined"
      ? `${window.screen.width}×${window.screen.height}`
      : "";

  return { deviceType, browser, os, language, timezone, screen };
}

export const COOKIE_CONSENT_KEY = "konigdev_cookie_consent";
export const COOKIE_CONSENT_EVENT = "kd:cookie-consent";
