import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import { beforeEach, describe, it } from "node:test";
import { clearJwksCache } from "../worker/access-jwt.mjs";
import { createWorker } from "../worker/index.mjs";
import { resetRateLimits } from "../worker/rate-limit.mjs";

const TEAM_DOMAIN = "konigdev-test.cloudflareaccess.com";
const ISSUER = `https://${TEAM_DOMAIN}`;
const AUD = "test-aud-konigdev-0001";
const OWNER_EMAIL = "thychel2208@gmail.com";
const ORIGIN = "https://konigdev.cg";
const NOW_SEC = 1_760_000_000;

// Vraies clés RSA 2048 bits générées pour tester la vérification RS256 réelle
const validPair = generateKeyPairSync("rsa", { modulusLength: 2048 });
const attackerPair = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicJwk = {
  ...validPair.publicKey.export({ format: "jwk" }),
  kid: "key-1",
  alg: "RS256",
  use: "sig",
};

function b64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function signJwt(payload, { privateKey = validPair.privateKey, alg = "RS256", kid = "key-1" } = {}) {
  const header = { alg, typ: "JWT", kid };
  const h = b64url(JSON.stringify(header));
  const p = b64url(JSON.stringify(payload));
  const signingInput = `${h}.${p}`;
  if (alg === "none") return `${signingInput}.`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const sig = signer.sign(privateKey);
  return `${signingInput}.${b64url(sig)}`;
}

function makePayload(overrides = {}) {
  return {
    iss: ISSUER,
    aud: [AUD],
    email: OWNER_EMAIL,
    sub: "user-owner-01",
    iat: NOW_SEC - 60,
    nbf: NOW_SEC - 60,
    exp: NOW_SEC + 3600,
    ...overrides,
  };
}

function makeEnv(overrides = {}) {
  return {
    CF_ACCESS_TEAM_DOMAIN: TEAM_DOMAIN,
    CF_ACCESS_AUD: AUD,
    ALLOWED_ADMIN_EMAILS: OWNER_EMAIL,
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-service-key-not-real",
    ASSETS: {
      async fetch(req) {
        const u = new URL(req.url);
        return new Response(`ASSET:${u.pathname}`, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    },
    ...overrides,
  };
}

function makeFetchMock() {
  return async (url, init = {}) => {
    const str = String(url);
    if (str === `${ISSUER}/cdn-cgi/access/certs`) {
      return new Response(JSON.stringify({ keys: [publicJwk] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (str.startsWith("https://example.supabase.co/rest/v1/")) {
      return new Response(JSON.stringify([{ ok: true, method: init.method ?? "GET" }]), {
        status: init.method === "POST" ? 201 : 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("Not found", { status: 404 });
  };
}

describe("Sécurité Worker — /admin & /api/*", () => {
  let worker;

  beforeEach(() => {
    clearJwksCache();
    resetRateLimits();
    worker = createWorker({ fetchImpl: makeFetchMock(), nowSec: NOW_SEC });
  });

  it("refuse sans jeton sur /admin, /admin.html, /admin.txt, chunks JS et API", async () => {
    const env = makeEnv();
    const paths = [
      "/admin",
      "/admin/",
      "/admin.html",
      "/admin.txt",
      "/_next/static/chunks/app/admin/page-abc123.js",
      "/api/admin/projects",
      "/api/admin/page_views",
    ];
    for (const path of paths) {
      const res = await worker.fetch(new Request(`${ORIGIN}${path}`), env);
      assert.equal(res.status, 401, `Attendu 401 sur ${path}, reçu ${res.status}`);
      assert.match(res.headers.get("Cache-Control") || "", /no-store/);
      assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
      assert.match(res.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
    }
  });

  it("refuse un jeton signé par un attaquant (signature invalide)", async () => {
    const forged = signJwt(makePayload(), { privateKey: attackerPair.privateKey });
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": forged },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse un jeton alg=none (confusion d'algorithme)", async () => {
    const noneToken = signJwt(makePayload(), { alg: "none" });
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": noneToken },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse un jeton expiré", async () => {
    const expired = signJwt(makePayload({ exp: NOW_SEC - 120 }));
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": expired },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse une mauvaise audience (aud)", async () => {
    const wrongAud = signJwt(makePayload({ aud: ["autre-app-aud"] }));
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { "Cf-Access-Jwt-Assertion": wrongAud },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse un mauvais émetteur (iss)", async () => {
    const wrongIss = signJwt(
      makePayload({ iss: "https://pirate.cloudflareaccess.com" })
    );
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": wrongIss },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse un e-mail non autorisé", async () => {
    const badEmail = signJwt(makePayload({ email: "intrus@evil.com" }));
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": badEmail },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse par défaut (503) si la config Access est absente", async () => {
    const token = signJwt(makePayload());
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": token },
      }),
      makeEnv({ CF_ACCESS_AUD: "", ALLOWED_ADMIN_EMAILS: "" })
    );
    assert.equal(res.status, 503);
  });

  it("autorise le propriétaire légitime sur /admin avec en-têtes no-store & noindex", async () => {
    const valid = signJwt(makePayload());
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin`, {
        headers: { "Cf-Access-Jwt-Assertion": valid },
      }),
      makeEnv()
    );
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "ASSET:/admin");
    assert.match(res.headers.get("Cache-Control") || "", /no-store/);
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
    assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
    assert.match(res.headers.get("Strict-Transport-Security") || "", /max-age=63072000/);
  });

  it("bloque une attaque CSRF (mauvais Origin) sur POST /api/admin/projects", async () => {
    const valid = signJwt(makePayload());
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          "Cf-Access-Jwt-Assertion": valid,
          Origin: "https://attacker.example",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nom: "Test" }),
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("rejette une URL javascript: (protection XSS/validation serveur)", async () => {
    const valid = signJwt(makePayload());
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          "Cf-Access-Jwt-Assertion": valid,
          Origin: ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: "projet-test",
          nom: "Projet Test",
          categorie: "Site web",
          statut: "En ligne",
          resume: "Résumé valide",
          lien: "javascript:alert(1)",
          outils: ["Next.js"],
          sort_order: 1,
          published: true,
        }),
      }),
      makeEnv()
    );
    assert.equal(res.status, 400);
  });

  it("accepte une création projet valide depuis la bonne origine", async () => {
    const valid = signJwt(makePayload());
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          "Cf-Access-Jwt-Assertion": valid,
          Origin: ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: "projet-ia",
          nom: "Assistant IA",
          categorie: "Automatisation IA",
          statut: "En ligne",
          resume: "Automatisation n8n + Mistral.",
          lien: "https://example.com",
          image: "/viceto.png",
          outils: ["n8n", "Mistral AI"],
          sort_order: 3,
          published: true,
        }),
      }),
      makeEnv()
    );
    assert.equal(res.status, 201);
  });

  it("laisse le site public accessible avec en-têtes de sécurité", async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/`), makeEnv());
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "ASSET:/");
    assert.match(res.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
  });

  it("applique le rate limiting (429) sur /api/track", async () => {
    const env = makeEnv();
    let lastStatus = 0;
    for (let i = 0; i < 12; i++) {
      const res = await worker.fetch(
        new Request(`${ORIGIN}/api/track`, {
          method: "POST",
          headers: {
            "CF-Connecting-IP": "198.51.100.10",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ path: "/", device_type: "Mobile" }),
        }),
        env
      );
      lastStatus = res.status;
    }
    assert.equal(lastStatus, 429);
  });
});
