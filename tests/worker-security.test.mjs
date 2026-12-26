import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createWorker } from "../worker/index.mjs";
import { resetRateLimits } from "../worker/rate-limit.mjs";

const OWNER_EMAIL = "thychel2208@gmail.com";
const ORIGIN = "https://konigdev.thychel2208.workers.dev";
const SUPABASE_URL = "https://example.supabase.co";

function makeEnv(overrides = {}) {
  return {
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: "test-service-key-not-real",
    ALLOWED_ADMIN_EMAILS: OWNER_EMAIL,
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
    if (str === `${SUPABASE_URL}/auth/v1/user`) {
      const auth = init.headers?.Authorization || init.headers?.authorization || "";
      if (auth === "Bearer valid-owner-token") {
        return new Response(
          JSON.stringify({
            id: "uuid-owner-01",
            email: OWNER_EMAIL,
            email_confirmed_at: "2026-01-01T00:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (auth === "Bearer unconfirmed-owner-token") {
        return new Response(
          JSON.stringify({
            id: "uuid-owner-02",
            email: OWNER_EMAIL,
            email_confirmed_at: null,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (auth === "Bearer intruder-token") {
        return new Response(
          JSON.stringify({
            id: "uuid-intruder",
            email: "intrus@evil.com",
            email_confirmed_at: "2026-01-01T00:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ error: "invalid jwt" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (str.startsWith(`${SUPABASE_URL}/rest/v1/`)) {
      return new Response(JSON.stringify([{ ok: true, method: init.method ?? "GET" }]), {
        status: init.method === "POST" ? 201 : 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("Not found", { status: 404 });
  };
}

describe("Sécurité Worker (Supabase Auth gratuit, sans Zero Trust)", () => {
  let worker;

  beforeEach(() => {
    resetRateLimits();
    worker = createWorker({ fetchImpl: makeFetchMock() });
  });

  it("refuse sans jeton sur toutes les API admin", async () => {
    const env = makeEnv();
    const paths = [
      "/api/admin/projects",
      "/api/admin/services",
      "/api/admin/testimonials",
      "/api/admin/faqs",
      "/api/admin/page_views",
      "/api/admin/admin_access_logs",
    ];
    for (const path of paths) {
      const res = await worker.fetch(new Request(`${ORIGIN}${path}`), env);
      assert.equal(res.status, 401, `Attendu 401 sur ${path}`);
      assert.match(res.headers.get("Cache-Control") || "", /no-store/);
      assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
      assert.match(res.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
    }
  });

  it("refuse un jeton faux ou expiré (401)", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { Authorization: "Bearer fake-or-expired-jwt" },
      }),
      makeEnv()
    );
    assert.equal(res.status, 401);
  });

  it("refuse un e-mail non confirmé (403)", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { Authorization: "Bearer unconfirmed-owner-token" },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse un e-mail non autorisé (403)", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { Authorization: "Bearer intruder-token" },
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("refuse par défaut (503) si la config serveur manque", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { Authorization: "Bearer valid-owner-token" },
      }),
      makeEnv({ ALLOWED_ADMIN_EMAILS: "" })
    );
    assert.equal(res.status, 503);
  });

  it("autorise le propriétaire légitime sur GET /api/admin/projects", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        headers: { Authorization: "Bearer valid-owner-token" },
      }),
      makeEnv()
    );
    assert.equal(res.status, 200);
    assert.match(res.headers.get("Cache-Control") || "", /no-store/);
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
  });

  it("bloque une attaque CSRF (mauvais Origin) sur POST /api/admin/projects", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-owner-token",
          Origin: "https://attacker.example",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nom: "Test" }),
      }),
      makeEnv()
    );
    assert.equal(res.status, 403);
  });

  it("rejette une URL javascript: (validation serveur)", async () => {
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-owner-token",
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
    const res = await worker.fetch(
      new Request(`${ORIGIN}/api/admin/projects`, {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-owner-token",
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

  it("sert la coque /admin (login uniquement) avec no-store, noindex et CSP", async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/admin`), makeEnv());
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "ASSET:/admin");
    assert.match(res.headers.get("Cache-Control") || "", /no-store/);
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
    assert.match(res.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
  });

  it("laisse le site public accessible avec en-têtes de sécurité", async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/`), makeEnv());
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "ASSET:/");
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
  });

  it("cache /admin (404) et sert la coque sur le chemin secret ADMIN_PATH + manifest PWA", async () => {
    const secretPath = "/atelier-konig-9x4m";
    const env = makeEnv({ ADMIN_PATH: secretPath });

    const blocked = await worker.fetch(new Request(`${ORIGIN}/admin`), env);
    assert.equal(blocked.status, 404);

    const allowed = await worker.fetch(new Request(`${ORIGIN}${secretPath}`), env);
    assert.equal(allowed.status, 200);
    assert.equal(await allowed.text(), "ASSET:/admin.html");
    assert.match(allowed.headers.get("Cache-Control") || "", /no-store/);
    assert.match(allowed.headers.get("X-Robots-Tag") || "", /noindex/);

    const manifestRes = await worker.fetch(
      new Request(`${ORIGIN}/admin.webmanifest`),
      env
    );
    assert.equal(manifestRes.status, 200);
    const manifest = await manifestRes.json();
    assert.equal(manifest.start_url, secretPath);
    assert.equal(manifest.scope, secretPath);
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
