/**
 * Vérification standard des jetons Cloudflare Access (JWT RS256).
 *
 * - Utilise exclusivement l'API Web Crypto standard (`crypto.subtle`) :
 *   aucune cryptographie maison.
 * - Refuse par défaut (`fail closed`) si la configuration est absente,
 *   si l'algorithme n'est pas `RS256`, si la signature est invalide,
 *   si `iss`/`aud`/`exp`/`nbf` échouent ou si l'e-mail n'est pas autorisé.
 */

const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
const CLOCK_SKEW_SEC = 30;

/** Cache mémoire par domaine d'équipe (par isolate Worker). */
const jwksCache = new Map();

function base64UrlToUint8Array(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  const padded = pad ? normalized + "=".repeat(4 - pad) : normalized;
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJsonSegment(segment) {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text);
}

/**
 * Normalise `CF_ACCESS_TEAM_DOMAIN` en origine HTTPS stricte.
 * Accepte `mon-equipe.cloudflareaccess.com` ou `https://mon-equipe.cloudflareaccess.com`.
 */
export function normalizeTeamIssuer(rawDomain) {
  if (!rawDomain || typeof rawDomain !== "string") return null;
  const trimmed = rawDomain.trim().replace(/\/+$/, "");
  const withScheme = trimmed.startsWith("https://")
    ? trimmed
    : trimmed.startsWith("http://")
    ? null
    : `https://${trimmed}`;

  if (!withScheme) return null;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "https:") return null;
    if (!parsed.hostname.endsWith(".cloudflareaccess.com")) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

/** Extrait le jeton JWT depuis l'en-tête Cloudflare Access ou le cookie. */
export function extractAccessToken(request) {
  const headerToken = request.headers.get("Cf-Access-Jwt-Assertion");
  if (headerToken && headerToken.trim()) {
    return headerToken.trim();
  }

  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");
  for (const part of cookies) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === "CF_Authorization") {
      const value = rest.join("=").trim();
      return value ? decodeURIComponent(value) : null;
    }
  }
  return null;
}

function parseAllowedEmails(rawList) {
  if (!rawList || typeof rawList !== "string") return new Set();
  return new Set(
    rawList
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

async function fetchJwksKeys(issuer, fetchImpl, forceRefresh = false) {
  const now = Date.now();
  const cached = jwksCache.get(issuer);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.keys;
  }

  const response = await fetchImpl(`${issuer}/cdn-cgi/access/certs`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`JWKS fetch failed (${response.status})`);
  }
  const body = await response.json();
  const keys = Array.isArray(body?.keys) ? body.keys : [];
  jwksCache.set(issuer, { keys, expiresAt: now + JWKS_CACHE_TTL_MS });
  return keys;
}

export function clearJwksCache() {
  jwksCache.clear();
}

/**
 * Vérifie un jeton Cloudflare Access.
 * Retourne `{ ok: true, email, sub }` ou `{ ok: false, status, reason }`.
 */
export async function verifyAccessJwt(request, env, options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const nowSec =
    typeof options.nowSec === "number"
      ? options.nowSec
      : Math.floor(Date.now() / 1000);

  const issuer = normalizeTeamIssuer(env.CF_ACCESS_TEAM_DOMAIN);
  const expectedAud =
    typeof env.CF_ACCESS_AUD === "string" ? env.CF_ACCESS_AUD.trim() : "";
  const allowedEmails = parseAllowedEmails(env.ALLOWED_ADMIN_EMAILS);

  // Refus par défaut si la configuration de sécurité est incomplète
  if (!issuer || !expectedAud || allowedEmails.size === 0) {
    return {
      ok: false,
      status: 503,
      reason: "access_config_missing",
    };
  }

  const token = extractAccessToken(request);
  if (!token) {
    return {
      ok: false,
      status: 401,
      reason: "missing_token",
    };
  }

  const parts = token.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return {
      ok: false,
      status: 403,
      reason: "malformed_token",
    };
  }

  let header;
  let payload;
  let signature;
  try {
    header = decodeJsonSegment(parts[0]);
    payload = decodeJsonSegment(parts[1]);
    signature = base64UrlToUint8Array(parts[2]);
  } catch {
    return {
      ok: false,
      status: 403,
      reason: "invalid_encoding",
    };
  }

  // Empêche toute attaque de confusion d'algorithme (`none`, `HS256`, etc.)
  if (header?.alg !== "RS256" || typeof header?.kid !== "string") {
    return {
      ok: false,
      status: 403,
      reason: "invalid_alg_or_kid",
    };
  }

  let jwk = null;
  try {
    let keys = await fetchJwksKeys(issuer, fetchImpl, false);
    jwk = keys.find((k) => k.kid === header.kid && k.kty === "RSA") ?? null;
    if (!jwk) {
      // Un seul rafraîchissement en cas de rotation de clé Cloudflare
      keys = await fetchJwksKeys(issuer, fetchImpl, true);
      jwk = keys.find((k) => k.kid === header.kid && k.kty === "RSA") ?? null;
    }
  } catch {
    return {
      ok: false,
      status: 503,
      reason: "jwks_unavailable",
    };
  }

  if (!jwk) {
    return {
      ok: false,
      status: 403,
      reason: "unknown_kid",
    };
  }

  let validSignature = false;
  try {
    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    validSignature = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signature,
      signingInput
    );
  } catch {
    validSignature = false;
  }

  if (!validSignature) {
    return {
      ok: false,
      status: 403,
      reason: "invalid_signature",
    };
  }

  // Vérification de l'émetteur (`iss`)
  if (payload?.iss !== issuer) {
    return {
      ok: false,
      status: 403,
      reason: "invalid_issuer",
    };
  }

  // Vérification de l'audience (`aud` peut être string ou array)
  const audClaim = payload?.aud;
  const audMatches = Array.isArray(audClaim)
    ? audClaim.includes(expectedAud)
    : audClaim === expectedAud;
  if (!audMatches) {
    return {
      ok: false,
      status: 403,
      reason: "invalid_audience",
    };
  }

  // Vérification de l'expiration (`exp`) et de `nbf`
  if (typeof payload?.exp !== "number" || payload.exp <= nowSec - CLOCK_SKEW_SEC) {
    return {
      ok: false,
      status: 403,
      reason: "token_expired",
    };
  }
  if (typeof payload?.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SEC) {
    return {
      ok: false,
      status: 403,
      reason: "token_not_yet_valid",
    };
  }

  // Vérification stricte de la liste blanche d'e-mails autorisés
  const email =
    typeof payload?.email === "string"
      ? payload.email.trim().toLowerCase()
      : "";
  if (!email || !allowedEmails.has(email)) {
    return {
      ok: false,
      status: 403,
      reason: "email_not_allowed",
    };
  }

  return {
    ok: true,
    email,
    sub: typeof payload?.sub === "string" ? payload.sub : "",
  };
}
