/**
 * Point d'entrée Cloudflare Worker — Protection serveur de `/admin` & `/api/*`.
 *
 * - Authentification 100 % gratuite (sans Cloudflare Zero Trust ni carte bancaire) :
 *   chaque appel `/api/admin/*` est vérifié côté serveur via Supabase Auth
 *   (`/auth/v1/user`) + liste blanche `ALLOWED_ADMIN_EMAILS`. Refus par défaut.
 * - Exécuté AVANT tout fichier statique admin (`run_worker_first` dans `wrangler.jsonc`).
 * - `/admin` ne contient aucune donnée privée (uniquement le formulaire de connexion)
 *   et est servi avec `no-store`, `noindex`, `frame-ancestors 'none'` et CSP stricte.
 * - Aucune clé privée (`SUPABASE_SERVICE_ROLE_KEY`) n'est exposée au navigateur.
 */

import { verifySupabaseAdmin } from "./supabase-auth.mjs";
import { checkRateLimit } from "./rate-limit.mjs";
import {
  ADMIN_TABLES,
  isValidUuid,
  validateAdminPayload,
  validateTrackPayload,
} from "./validation.mjs";

const MAX_ADMIN_BODY_BYTES = 16 * 1024;
const MAX_TRACK_BODY_BYTES = 4 * 1024;

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const BASE_SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline'",
    "connect-src 'self' https://*.supabase.co",
  ].join("; "),
};

const ADMIN_EXTRA_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function applyHeaders(response, isAdmin) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(BASE_SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  if (isAdmin) {
    for (const [k, v] of Object.entries(ADMIN_EXTRA_HEADERS)) {
      headers.set(k, v);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(payload, status, isAdmin, extraHeaders = {}) {
  return applyHeaders(
    new Response(JSON.stringify(payload), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ...extraHeaders,
      },
    }),
    isAdmin
  );
}

/** Détermine si un chemin relève de l'espace d'administration. */
export function isAdminPath(rawPathname) {
  let decoded = rawPathname;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return true;
  }
  const lower = decoded.toLowerCase();
  return (
    lower === "/admin" ||
    lower === "/admin/" ||
    lower.startsWith("/admin/") ||
    lower === "/admin.html" ||
    lower === "/admin.txt" ||
    lower.startsWith("/_next/static/chunks/app/admin/") ||
    lower.startsWith("/api/admin/") ||
    lower === "/api/admin"
  );
}

/** Journalisation structurée sans données sensibles (jamais de jeton/secret/mot de passe). */
function auditLog(level, event, details = {}) {
  const entry = {
    ts: new Date().toISOString(),
    event,
    ...details,
  };
  if (level === "warn") console.warn(JSON.stringify(entry));
  else console.log(JSON.stringify(entry));
}

function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** Protection CSRF pour les requêtes mutantes `/api/admin/*`. */
function isValidCsrfOrigin(request, expectedOrigin) {
  const secFetchSite = request.headers.get("Sec-Fetch-Site");
  if (secFetchSite === "cross-site") return false;

  const origin = request.headers.get("Origin");
  if (!origin) return false;
  return origin === expectedOrigin;
}

async function readJsonWithLimit(request, maxBytes) {
  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (contentLength > maxBytes) {
    return { ok: false, status: 413, error: "Payload trop volumineux." };
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > maxBytes) {
    return { ok: false, status: 413, error: "Payload trop volumineux." };
  }
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return { ok: false, status: 400, error: "JSON invalide." };
  }
}

async function handleAdminApi(request, url, env, identity, fetchImpl) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin:${identity.email}:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    auditLog("warn", "admin_rate_limited", {
      email: identity.email,
      path: url.pathname,
      method: request.method,
    });
    return jsonResponse(
      { error: "Trop de requêtes." },
      429,
      true,
      { "Retry-After": String(rl.retryAfterSec) }
    );
  }

  if (
    STATE_CHANGING_METHODS.has(request.method) &&
    !isValidCsrfOrigin(request, url.origin)
  ) {
    auditLog("warn", "admin_csrf_blocked", {
      email: identity.email,
      path: url.pathname,
      method: request.method,
    });
    return jsonResponse({ error: "Origine non autorisée." }, 403, true);
  }

  const supabaseUrl = env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse(
      { error: "Configuration serveur Supabase incomplète." },
      503,
      true
    );
  }

  const segments = url.pathname.split("/").filter(Boolean); // ['api', 'admin', table]
  const table = segments[2];
  const allowedReadTables = new Set([
    ...ADMIN_TABLES,
    "page_views",
    "admin_access_logs",
  ]);

  if (!table || !allowedReadTables.has(table)) {
    return jsonResponse({ error: "Ressource inconnue." }, 404, true);
  }

  const supabaseHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  if (request.method === "GET") {
    const orderParam =
      table === "page_views" || table === "admin_access_logs"
        ? "created_at.desc&limit=100"
        : "sort_order.asc";
    const res = await fetchImpl(
      `${supabaseUrl}/rest/v1/${table}?select=*&order=${orderParam}`,
      { headers: supabaseHeaders }
    );
    const body = await res.text();
    auditLog("info", "admin_read", {
      email: identity.email,
      table,
      status: res.status,
    });
    return applyHeaders(
      new Response(body, {
        status: res.status,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
      true
    );
  }

  if (request.method === "POST" || request.method === "PATCH") {
    if (!ADMIN_TABLES.has(table)) {
      return jsonResponse({ error: "Méthode non autorisée." }, 405, true);
    }

    const parsed = await readJsonWithLimit(request, MAX_ADMIN_BODY_BYTES);
    if (!parsed.ok) {
      return jsonResponse({ error: parsed.error }, parsed.status, true);
    }

    const validated = validateAdminPayload(table, parsed.data);
    if (!validated.ok) {
      auditLog("warn", "admin_validation_failed", {
        email: identity.email,
        table,
        method: request.method,
      });
      return jsonResponse({ error: validated.error }, 400, true);
    }

    const id = url.searchParams.get("id");
    if (request.method === "PATCH" && !isValidUuid(id)) {
      return jsonResponse({ error: "Identifiant invalide." }, 400, true);
    }

    const endpoint =
      request.method === "PATCH"
        ? `${supabaseUrl}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`
        : `${supabaseUrl}/rest/v1/${table}`;

    const res = await fetchImpl(endpoint, {
      method: request.method,
      headers: supabaseHeaders,
      body: JSON.stringify(validated.data),
    });
    const body = await res.text();
    auditLog(
      "info",
      request.method === "PATCH" ? "admin_update" : "admin_create",
      {
        email: identity.email,
        table,
        status: res.status,
      }
    );
    return applyHeaders(
      new Response(body, {
        status: res.status,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
      true
    );
  }

  if (request.method === "DELETE") {
    const id = url.searchParams.get("id");
    if (!isValidUuid(id)) {
      return jsonResponse({ error: "Identifiant invalide." }, 400, true);
    }
    const res = await fetchImpl(
      `${supabaseUrl}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,
      { method: "DELETE", headers: supabaseHeaders }
    );
    auditLog("info", "admin_delete", {
      email: identity.email,
      table,
      status: res.status,
    });
    return jsonResponse({ ok: res.ok }, res.ok ? 200 : res.status, true);
  }

  return jsonResponse({ error: "Méthode non autorisée." }, 405, true);
}

async function handlePublicTrack(request, env, fetchImpl) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Méthode non autorisée." }, 405, false);
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonResponse(
      { error: "Trop de requêtes." },
      429,
      false,
      { "Retry-After": String(rl.retryAfterSec) }
    );
  }

  const parsed = await readJsonWithLimit(request, MAX_TRACK_BODY_BYTES);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, parsed.status, false);
  }

  const validated = validateTrackPayload(parsed.data);
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400, false);
  }

  const supabaseUrl = env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse({ ok: true, stored: false }, 202, false);
  }

  const res = await fetchImpl(`${supabaseUrl}/rest/v1/page_views`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validated.data),
  });

  return jsonResponse({ ok: res.ok }, res.ok ? 201 : 502, false);
}

export function createWorker(options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const adminRoute = isAdminPath(url.pathname);

      // 1. Endpoint public de mesure de visite (validation + rate limit)
      if (url.pathname === "/api/track") {
        return handlePublicTrack(request, env, fetchImpl);
      }

      // 2. Toutes les API admin -> vérification serveur Supabase Auth obligatoire (refus par défaut)
      if (url.pathname.startsWith("/api/admin/") || url.pathname === "/api/admin") {
        const auth = await verifySupabaseAdmin(request, env, { fetchImpl });
        if (!auth.ok) {
          auditLog("warn", "admin_access_denied", {
            path: url.pathname,
            method: request.method,
            reason: auth.reason,
            status: auth.status,
          });
          return jsonResponse({ error: "Accès refusé." }, auth.status, true);
        }
        return handleAdminApi(request, url, env, auth, fetchImpl);
      }

      // 3. Coque statique `/admin` (formulaire de connexion uniquement, aucune donnée privée)
      //    toujours servie avec `no-store`, `noindex` et CSP stricte.
      if (adminRoute) {
        const assetRes = await env.ASSETS.fetch(request);
        return applyHeaders(assetRes, true);
      }

      // 4. Site public statique
      const assetRes = await env.ASSETS.fetch(request);
      return applyHeaders(assetRes, false);
    },
  };
}

export default createWorker();
