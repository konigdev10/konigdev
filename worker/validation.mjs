/**
 * Validation stricte des entrées côté serveur (anti-XSS, anti-injection,
 * liste blanche de champs pour éviter le mass assignment).
 */

export const ADMIN_TABLES = new Set([
  "projects",
  "services",
  "testimonials",
  "faqs",
]);

const PROJECT_CATEGORIES = new Set([
  "Site web",
  "Application web",
  "Application mobile",
  "Automatisation IA",
  "Graphisme",
]);

const PROJECT_STATUSES = new Set(["En ligne", "En cours", "Étude de cas"]);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidUuid(value) {
  return typeof value === "string" && UUID_RE.test(value);
}

/** Rejette toute URL dangereuse (`javascript:`, `data:`, `vbscript:`, `//evil.com`). */
export function sanitizeSafeUrl(value, { allowRelative = false } = {}) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) return undefined;

  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function cleanString(value, maxLen, { required = false } = {}) {
  if (value === null || value === undefined) {
    return required ? undefined : null;
  }
  if (typeof value !== "string") return undefined;
  // Supprime les caractères de contrôle ASCII
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  if (required && !cleaned) return undefined;
  if (cleaned.length > maxLen) return undefined;
  return cleaned || null;
}

function cleanStringArray(value, maxItems = 20, maxItemLen = 60) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > maxItems) return undefined;
  const out = [];
  for (const item of value) {
    const s = cleanString(item, maxItemLen, { required: true });
    if (!s) return undefined;
    out.push(s);
  }
  return out;
}

function cleanOrder(value) {
  if (value === undefined || value === null) return 0;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 10000) return undefined;
  return n;
}

function cleanBool(value, defaultValue = true) {
  if (value === undefined) return defaultValue;
  return typeof value === "boolean" ? value : undefined;
}

export function validateAdminPayload(table, body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Corps JSON invalide." };
  }

  if (table === "projects") {
    const nom = cleanString(body.nom, 120, { required: true });
    const slug = cleanString(body.slug, 120, { required: true });
    const categorie = cleanString(body.categorie, 40, { required: true });
    const statut = cleanString(body.statut, 40, { required: true });
    const annee = cleanString(body.annee, 10);
    const role = cleanString(body.role, 220) ?? "";
    const resume = cleanString(body.resume, 1200, { required: true });
    const resultat = cleanString(body.resultat, 600);
    const outils = cleanStringArray(body.outils);
    const image = sanitizeSafeUrl(body.image, { allowRelative: true });
    const lien = sanitizeSafeUrl(body.lien, { allowRelative: false });
    const sort_order = cleanOrder(body.sort_order);
    const published = cleanBool(body.published, true);

    if (
      !nom ||
      !slug ||
      !SLUG_RE.test(slug) ||
      !categorie ||
      !PROJECT_CATEGORIES.has(categorie) ||
      !statut ||
      !PROJECT_STATUSES.has(statut) ||
      !resume ||
      outils === undefined ||
      image === undefined ||
      lien === undefined ||
      sort_order === undefined ||
      published === undefined
    ) {
      return { ok: false, error: "Champs projet invalides." };
    }

    return {
      ok: true,
      data: {
        slug,
        nom,
        categorie,
        annee,
        statut,
        role,
        resume,
        outils,
        resultat,
        image,
        lien,
        sort_order,
        published,
        updated_at: new Date().toISOString(),
      },
    };
  }

  if (table === "services") {
    const slug = cleanString(body.slug, 120, { required: true });
    const title = cleanString(body.title, 120, { required: true });
    const short_title = cleanString(body.short_title, 80, { required: true });
    const tagline = cleanString(body.tagline, 240) ?? "";
    const price_starting_at = cleanString(body.price_starting_at, 80) ?? "";
    const typical_duration = cleanString(body.typical_duration, 80) ?? "";
    const description = cleanString(body.description, 1000, { required: true });
    const technologies = cleanStringArray(body.technologies);
    const sort_order = cleanOrder(body.sort_order);
    const published = cleanBool(body.published, true);

    if (
      !slug ||
      !SLUG_RE.test(slug) ||
      !title ||
      !short_title ||
      !description ||
      technologies === undefined ||
      sort_order === undefined ||
      published === undefined
    ) {
      return { ok: false, error: "Champs service invalides." };
    }

    return {
      ok: true,
      data: {
        slug,
        title,
        short_title,
        tagline,
        price_starting_at,
        typical_duration,
        description,
        technologies,
        sort_order,
        published,
        updated_at: new Date().toISOString(),
      },
    };
  }

  if (table === "testimonials") {
    const author_name = cleanString(body.author_name, 100, { required: true });
    const author_role = cleanString(body.author_role, 120) ?? "";
    const quote = cleanString(body.quote, 800, { required: true });
    const project_url = sanitizeSafeUrl(body.project_url, {
      allowRelative: false,
    });
    const sort_order = cleanOrder(body.sort_order);
    const published = cleanBool(body.published, true);

    if (
      !author_name ||
      !quote ||
      project_url === undefined ||
      sort_order === undefined ||
      published === undefined
    ) {
      return { ok: false, error: "Champs témoignage invalides." };
    }

    return {
      ok: true,
      data: {
        author_name,
        author_role,
        quote,
        project_url,
        sort_order,
        published,
        updated_at: new Date().toISOString(),
      },
    };
  }

  if (table === "faqs") {
    const question = cleanString(body.question, 240, { required: true });
    const answer = cleanString(body.answer, 1200, { required: true });
    const sort_order = cleanOrder(body.sort_order);
    const published = cleanBool(body.published, true);

    if (!question || !answer || sort_order === undefined || published === undefined) {
      return { ok: false, error: "Champs FAQ invalides." };
    }

    return {
      ok: true,
      data: {
        question,
        answer,
        sort_order,
        published,
        updated_at: new Date().toISOString(),
      },
    };
  }

  return { ok: false, error: "Table non autorisée." };
}

export function validateTrackPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Payload invalide." };
  }

  const path = cleanString(body.path, 120, { required: true });
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return { ok: false, error: "Chemin invalide." };
  }

  return {
    ok: true,
    data: {
      path,
      referrer: cleanString(body.referrer, 300) ?? "Accès direct",
      device_type: cleanString(body.device_type, 20),
      browser: cleanString(body.browser, 40),
      os: cleanString(body.os, 40),
      language: cleanString(body.language, 20),
      timezone: cleanString(body.timezone, 60),
      screen: cleanString(body.screen, 30),
    },
  };
}
