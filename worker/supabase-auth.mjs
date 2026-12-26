/**
 * Vérification côté serveur (Worker) des jetons de session Supabase Auth.
 *
 * - Délègue 100 % de la vérification cryptographique (signature, expiration,
 *   révocation, existence du compte) à l'API officielle Supabase `/auth/v1/user`.
 *   Aucune cryptographie maison.
 * - Applique le refus par défaut (`fail closed`) si la config est absente,
 *   si le jeton manque, est invalide/expiré, si l'e-mail n'est pas confirmé
 *   ou s'il n'est pas dans la liste blanche `ALLOWED_ADMIN_EMAILS`.
 */

function parseAllowedEmails(rawList) {
  if (!rawList || typeof rawList !== "string") return new Set();
  return new Set(
    rawList
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function extractBearerToken(request) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token && token.length <= 4096 ? token : null;
}

/**
 * Vérifie un jeton Supabase Auth côté Worker.
 * Retourne `{ ok: true, email, sub }` ou `{ ok: false, status, reason }`.
 */
export async function verifySupabaseAdmin(request, env, options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  const supabaseUrl =
    typeof env.SUPABASE_URL === "string"
      ? env.SUPABASE_URL.trim().replace(/\/+$/, "")
      : "";
  const supabaseKey =
    typeof env.SUPABASE_SERVICE_ROLE_KEY === "string"
      ? env.SUPABASE_SERVICE_ROLE_KEY.trim()
      : "";
  const allowedEmails = parseAllowedEmails(env.ALLOWED_ADMIN_EMAILS);

  // Refus par défaut si la configuration serveur est incomplète
  if (!supabaseUrl || !supabaseKey || allowedEmails.size === 0) {
    return {
      ok: false,
      status: 503,
      reason: "auth_config_missing",
    };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return {
      ok: false,
      status: 401,
      reason: "missing_token",
    };
  }

  let user;
  try {
    const res = await fetchImpl(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        status: 401,
        reason: "invalid_or_expired_token",
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        status: 503,
        reason: "auth_service_error",
      };
    }

    user = await res.json();
  } catch {
    return {
      ok: false,
      status: 503,
      reason: "auth_service_unreachable",
    };
  }

  const email =
    typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";
  const confirmed = Boolean(user?.email_confirmed_at || user?.confirmed_at);

  if (!email) {
    return {
      ok: false,
      status: 403,
      reason: "missing_email",
    };
  }

  if (!confirmed) {
    return {
      ok: false,
      status: 403,
      reason: "email_not_confirmed",
    };
  }

  if (!allowedEmails.has(email)) {
    return {
      ok: false,
      status: 403,
      reason: "email_not_allowed",
    };
  }

  return {
    ok: true,
    email,
    sub: typeof user?.id === "string" ? user.id : "",
  };
}
