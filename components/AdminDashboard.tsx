"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  getSupabaseBrowserClient,
  SUPABASE_MEDIA_BUCKET,
} from "@/lib/supabase";
import { SITE_CONFIG } from "@/lib/constants";

type AdminTab = "projects" | "services" | "testimonials" | "faqs" | "activity";

interface DbPageView {
  id: string;
  path: string;
  referrer: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  language: string | null;
  timezone: string | null;
  screen: string | null;
  created_at: string;
}

interface DbAccessLog {
  id: string;
  email_attempted: string | null;
  status: "success" | "failed";
  device_type: string | null;
  browser: string | null;
  os: string | null;
  language: string | null;
  created_at: string;
}

interface DbProject {
  id: string;
  slug: string;
  nom: string;
  categorie: string;
  annee: string | null;
  statut: string;
  role: string;
  resume: string;
  outils: string[];
  resultat: string | null;
  image: string | null;
  lien: string | null;
  sort_order: number;
  published: boolean;
}

interface DbService {
  id: string;
  slug: string;
  title: string;
  short_title: string;
  tagline: string;
  price_starting_at: string;
  typical_duration: string;
  description: string;
  technologies: string[];
  sort_order: number;
  published: boolean;
}

interface DbTestimonial {
  id: string;
  author_name: string;
  author_role: string;
  quote: string;
  project_url: string | null;
  sort_order: number;
  published: boolean;
}

interface DbFaq {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  published: boolean;
}

const CATEGORIES = [
  "Site web",
  "Application web",
  "Application mobile",
  "Automatisation IA",
  "Graphisme",
];

const STATUSES = ["En ligne", "En cours", "Étude de cas"];

function splitList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function adminApi<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...(init.headers || {}),
      },
    });
    const text = await res.text();
    const parsed = text ? JSON.parse(text) : null;
    if (!res.ok) {
      return {
        data: null,
        error:
          (parsed && typeof parsed.error === "string" && parsed.error) ||
          `Erreur serveur (${res.status})`,
      };
    }
    return { data: parsed as T, error: null };
  } catch {
    return { data: null, error: "Impossible de joindre l'API admin." };
  }
}

export default function AdminDashboard() {
  const supabase = getSupabaseBrowserClient();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("projects");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [projects, setProjects] = useState<DbProject[]>([]);
  const [services, setServices] = useState<DbService[]>([]);
  const [testimonials, setTestimonials] = useState<DbTestimonial[]>([]);
  const [faqs, setFaqs] = useState<DbFaq[]>([]);
  const [pageViews, setPageViews] = useState<DbPageView[]>([]);
  const [accessLogs, setAccessLogs] = useState<DbAccessLog[]>([]);

  // Formulaires d'édition (null = fermé)
  const [editingProject, setEditingProject] = useState<
    (Omit<DbProject, "id" | "outils"> & { id?: string; outilsText: string }) | null
  >(null);
  const [editingService, setEditingService] = useState<
    | (Omit<DbService, "id" | "technologies"> & {
        id?: string;
        technologiesText: string;
      })
    | null
  >(null);
  const [editingTestimonial, setEditingTestimonial] = useState<
    (Omit<DbTestimonial, "id"> & { id?: string }) | null
  >(null);
  const [editingFaq, setEditingFaq] = useState<
    (Omit<DbFaq, "id"> & { id?: string }) | null
  >(null);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    const token = session?.access_token;
    if (!token) return;
    setLoading(true);
    const [pRes, sRes, tRes, fRes, vRes, aRes] = await Promise.all([
      adminApi<DbProject[]>("/api/admin/projects", token),
      adminApi<DbService[]>("/api/admin/services", token),
      adminApi<DbTestimonial[]>("/api/admin/testimonials", token),
      adminApi<DbFaq[]>("/api/admin/faqs", token),
      adminApi<DbPageView[]>("/api/admin/page_views", token),
      adminApi<DbAccessLog[]>("/api/admin/admin_access_logs", token),
    ]);

    if (pRes.error) notify("err", `Projets : ${pRes.error}`);
    else setProjects(pRes.data ?? []);

    if (sRes.error) notify("err", `Services : ${sRes.error}`);
    else setServices(sRes.data ?? []);

    if (tRes.error) notify("err", `Témoignages : ${tRes.error}`);
    else setTestimonials(tRes.data ?? []);

    if (fRes.error) notify("err", `FAQ : ${fRes.error}`);
    else setFaqs(fRes.data ?? []);

    if (!vRes.error) setPageViews(vRes.data ?? []);
    if (!aRes.error) setAccessLogs(aRes.data ?? []);

    setLoading(false);
  }, [session?.access_token, notify]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (session) loadAll();
  }, [session, loadAll]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthLoading(false);
    if (error) {
      setAuthError("Identifiants invalides ou accès refusé.");
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !editingProject) return;

    setUploading(true);
    const ext = file.name.split(".").pop() || "png";
    const filePath = `projects/${Date.now()}-${slugify(
      editingProject.nom || "image"
    )}.${ext}`;

    const { error } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(filePath, file, { upsert: true });

    if (error) {
      notify("err", `Upload échoué : ${error.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .getPublicUrl(filePath);

    setEditingProject({ ...editingProject, image: data.publicUrl });
    notify("ok", "Image importée.");
    setUploading(false);
  };

  // --- Sauvegardes CRUD (via le Worker `/api/admin/*`) ---
  const saveProject = async (e: FormEvent) => {
    e.preventDefault();
    const token = session?.access_token;
    if (!editingProject || !token) return;
    setSaving(true);

    const payload = {
      slug: editingProject.slug.trim() || slugify(editingProject.nom),
      nom: editingProject.nom.trim(),
      categorie: editingProject.categorie,
      annee: editingProject.annee?.trim() || null,
      statut: editingProject.statut,
      role: editingProject.role.trim(),
      resume: editingProject.resume.trim(),
      outils: splitList(editingProject.outilsText),
      resultat: editingProject.resultat?.trim() || null,
      image: editingProject.image?.trim() || null,
      lien: editingProject.lien?.trim() || null,
      sort_order: Number(editingProject.sort_order) || 0,
      published: editingProject.published,
    };

    const { error } = await adminApi(
      editingProject.id
        ? `/api/admin/projects?id=${encodeURIComponent(editingProject.id)}`
        : "/api/admin/projects",
      token,
      {
        method: editingProject.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (error) notify("err", error);
    else {
      notify("ok", editingProject.id ? "Projet mis à jour." : "Projet ajouté.");
      setEditingProject(null);
      loadAll();
    }
  };

  const saveService = async (e: FormEvent) => {
    e.preventDefault();
    const token = session?.access_token;
    if (!editingService || !token) return;
    setSaving(true);

    const payload = {
      slug: editingService.slug.trim() || slugify(editingService.title),
      title: editingService.title.trim(),
      short_title: editingService.short_title.trim() || editingService.title.trim(),
      tagline: editingService.tagline.trim(),
      price_starting_at: editingService.price_starting_at.trim(),
      typical_duration: editingService.typical_duration.trim(),
      description: editingService.description.trim(),
      technologies: splitList(editingService.technologiesText),
      sort_order: Number(editingService.sort_order) || 0,
      published: editingService.published,
    };

    const { error } = await adminApi(
      editingService.id
        ? `/api/admin/services?id=${encodeURIComponent(editingService.id)}`
        : "/api/admin/services",
      token,
      {
        method: editingService.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (error) notify("err", error);
    else {
      notify("ok", editingService.id ? "Service mis à jour." : "Service ajouté.");
      setEditingService(null);
      loadAll();
    }
  };

  const saveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    const token = session?.access_token;
    if (!editingTestimonial || !token) return;
    setSaving(true);

    const payload = {
      author_name: editingTestimonial.author_name.trim(),
      author_role: editingTestimonial.author_role.trim(),
      quote: editingTestimonial.quote.trim(),
      project_url: editingTestimonial.project_url?.trim() || null,
      sort_order: Number(editingTestimonial.sort_order) || 0,
      published: editingTestimonial.published,
    };

    const { error } = await adminApi(
      editingTestimonial.id
        ? `/api/admin/testimonials?id=${encodeURIComponent(editingTestimonial.id)}`
        : "/api/admin/testimonials",
      token,
      {
        method: editingTestimonial.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (error) notify("err", error);
    else {
      notify(
        "ok",
        editingTestimonial.id ? "Témoignage mis à jour." : "Témoignage ajouté."
      );
      setEditingTestimonial(null);
      loadAll();
    }
  };

  const saveFaq = async (e: FormEvent) => {
    e.preventDefault();
    const token = session?.access_token;
    if (!editingFaq || !token) return;
    setSaving(true);

    const payload = {
      question: editingFaq.question.trim(),
      answer: editingFaq.answer.trim(),
      sort_order: Number(editingFaq.sort_order) || 0,
      published: editingFaq.published,
    };

    const { error } = await adminApi(
      editingFaq.id
        ? `/api/admin/faqs?id=${encodeURIComponent(editingFaq.id)}`
        : "/api/admin/faqs",
      token,
      {
        method: editingFaq.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (error) notify("err", error);
    else {
      notify("ok", editingFaq.id ? "FAQ mise à jour." : "Question ajoutée.");
      setEditingFaq(null);
      loadAll();
    }
  };

  const togglePublished = async (
    table: AdminTab,
    id: string,
    current: boolean
  ) => {
    const token = session?.access_token;
    if (!token) return;
    let payload: Record<string, unknown> | null = null;
    if (table === "projects") {
      const row = projects.find((r) => r.id === id);
      if (row) payload = { ...row, published: !current };
    } else if (table === "services") {
      const row = services.find((r) => r.id === id);
      if (row) payload = { ...row, published: !current };
    } else if (table === "testimonials") {
      const row = testimonials.find((r) => r.id === id);
      if (row) payload = { ...row, published: !current };
    } else if (table === "faqs") {
      const row = faqs.find((r) => r.id === id);
      if (row) payload = { ...row, published: !current };
    }
    if (!payload) return;

    const { error } = await adminApi(
      `/api/admin/${table}?id=${encodeURIComponent(id)}`,
      token,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );

    if (error) notify("err", error);
    else loadAll();
  };

  const deleteRow = async (table: AdminTab, id: string, label: string) => {
    const token = session?.access_token;
    if (!token) return;
    if (!window.confirm(`Supprimer « ${label} » définitivement ?`)) return;
    const { error } = await adminApi(
      `/api/admin/${table}?id=${encodeURIComponent(id)}`,
      token,
      { method: "DELETE" }
    );
    if (error) notify("err", error);
    else {
      notify("ok", "Élément supprimé.");
      loadAll();
    }
  };

  // --- Cas 1 : Variables Supabase absentes ---
  if (!supabase) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper p-6 text-ink">
        <div className="max-w-md rounded-3xl border border-ink/15 bg-surface p-8 shadow-card">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Configuration requise
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold">
            Supabase non configuré
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-text-body">
            Ajoutez <code>NEXT_PUBLIC_SUPABASE_URL</code> et{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dans votre environnement
            (local et Cloudflare), puis exécutez{" "}
            <code>supabase/admin-schema.sql</code>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour au portfolio
          </Link>
        </div>
      </main>
    );
  }

  // --- Cas 2 : Chargement session ---
  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper text-ink">
        <Loader2 className="h-6 w-6 animate-spin text-accent" aria-label="Chargement" />
      </main>
    );
  }

  // --- Cas 3 : Écran de connexion ---
  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper p-4 text-ink">
        <div className="w-full max-w-md rounded-3xl border border-ink/15 bg-surface p-8 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <Image
              src="/Logo%20KONIGDEV%20noir%20et%20rouge.png"
              alt={SITE_CONFIG.brand}
              width={2172}
              height={724}
              priority
              className="h-7 w-auto object-contain"
            />
            <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Admin
            </span>
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
            Connexion au tableau de bord
          </h1>
          <p className="mt-2 text-sm text-text-body">
            Réservé à l’administrateur autorisé via Supabase Auth.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted"
              >
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
              />
            </div>

            {authError ? (
              <p role="alert" className="text-xs font-semibold text-error">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
            >
              Se connecter
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour au site
          </Link>
        </div>
      </main>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; count: number }> = [
    { id: "projects", label: "Projets", count: projects.length },
    { id: "services", label: "Services", count: services.length },
    { id: "testimonials", label: "Témoignages", count: testimonials.length },
    { id: "faqs", label: "FAQ", count: faqs.length },
    { id: "activity", label: "Activité", count: pageViews.length + accessLogs.length },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Barre supérieure Admin */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Image
              src="/Logo%20KONIGDEV%20noir%20et%20rouge.png"
              alt={SITE_CONFIG.brand}
              width={2172}
              height={724}
              priority
              className="h-6 w-auto object-contain"
            />
            <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-ink/15 bg-paper px-4 text-xs font-semibold text-ink hover:border-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voir le site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-white hover:bg-accent"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Onglets + bouton Ajouter */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/12 pb-6">
          <nav aria-label="Sections admin" className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setEditingProject(null);
                  setEditingService(null);
                  setEditingTestimonial(null);
                  setEditingFaq(null);
                }}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-ink text-white"
                    : "border border-ink/15 bg-surface text-text-body hover:text-ink"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`font-mono text-[10px] ${
                    tab === t.id ? "text-accent" : "text-text-muted"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </nav>

          {tab === "activity" ? (
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-ink/15 bg-surface px-5 text-xs font-semibold text-ink hover:border-ink"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Actualiser
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
              if (tab === "projects") {
                setEditingProject({
                  slug: "",
                  nom: "",
                  categorie: "Site web",
                  annee: String(new Date().getFullYear()),
                  statut: "En ligne",
                  role: "",
                  resume: "",
                  outilsText: "",
                  resultat: "",
                  image: "",
                  lien: "",
                  sort_order: projects.length + 1,
                  published: true,
                });
              } else if (tab === "services") {
                setEditingService({
                  slug: "",
                  title: "",
                  short_title: "",
                  tagline: "",
                  price_starting_at: "",
                  typical_duration: "",
                  description: "",
                  technologiesText: "",
                  sort_order: services.length + 1,
                  published: true,
                });
              } else if (tab === "testimonials") {
                setEditingTestimonial({
                  author_name: "",
                  author_role: "",
                  quote: "",
                  project_url: "",
                  sort_order: testimonials.length + 1,
                  published: true,
                });
              } else {
                setEditingFaq({
                  question: "",
                  answer: "",
                  sort_order: faqs.length + 1,
                  published: true,
                });
              }
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-white hover:bg-accent-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-accent" />
          </div>
        ) : null}

        {/* -------------------- PROJETS -------------------- */}
        {!loading && tab === "projects" ? (
          <div className="mt-8 space-y-6">
            {editingProject ? (
              <form
                onSubmit={saveProject}
                className="rounded-3xl border border-ink/15 bg-surface p-6 shadow-card sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">
                    {editingProject.id ? "Modifier le projet" : "Nouveau projet"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    aria-label="Fermer"
                    className="rounded-full p-2 hover:bg-paper"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nom du projet *">
                    <input
                      required
                      value={editingProject.nom}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, nom: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Slug (URL)">
                    <input
                      value={editingProject.slug}
                      placeholder="auto-généré si vide"
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, slug: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Catégorie">
                    <select
                      value={editingProject.categorie}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          categorie: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Statut">
                    <select
                      value={editingProject.statut}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          statut: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Année">
                    <input
                      value={editingProject.annee ?? ""}
                      placeholder="2026"
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          annee: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Ordre d'affichage">
                    <input
                      type="number"
                      value={editingProject.sort_order}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sort_order: Number(e.target.value),
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Rôle" className="sm:col-span-2">
                    <input
                      value={editingProject.role}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, role: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Résumé *" className="sm:col-span-2">
                    <textarea
                      required
                      rows={3}
                      value={editingProject.resume}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          resume: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Résultat / Impact" className="sm:col-span-2">
                    <textarea
                      rows={2}
                      value={editingProject.resultat ?? ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          resultat: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field
                    label="Outils (séparés par des virgules)"
                    className="sm:col-span-2"
                  >
                    <input
                      value={editingProject.outilsText}
                      placeholder="Next.js 14, TypeScript, Tailwind CSS"
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          outilsText: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Lien en ligne">
                    <input
                      type="url"
                      value={editingProject.lien ?? ""}
                      placeholder="https://..."
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, lien: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Image (URL ou import Supabase)">
                    <div className="flex gap-2">
                      <input
                        value={editingProject.image ?? ""}
                        placeholder="/viceto.png ou https://..."
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            image: e.target.value,
                          })
                        }
                        className={INPUT_CLS}
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-paper px-3 text-xs font-semibold hover:border-accent">
                        {uploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </Field>
                </div>

                <label className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editingProject.published}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        published: e.target.checked,
                      })
                    }
                  />
                  Publié sur le site public
                </label>

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="min-h-[44px] rounded-full border border-ink/15 px-5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col justify-between rounded-2xl border border-ink/12 bg-surface p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                          #{p.sort_order} · {p.categorie}
                          {p.annee ? ` · ${p.annee}` : ""}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold">
                          {p.nom}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          p.published
                            ? "bg-whatsapp/15 text-[#15803d]"
                            : "bg-ink/10 text-text-muted"
                        }`}
                      >
                        {p.published ? "Publié" : "Masqué"}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-text-body">
                      {p.resume}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-ink/8 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          ...p,
                          outilsText: (p.outils ?? []).join(", "),
                        })
                      }
                      className={ACTION_BTN_CLS}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublished("projects", p.id, p.published)}
                      className={ACTION_BTN_CLS}
                    >
                      {p.published ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {p.published ? "Masquer" : "Publier"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRow("projects", p.id, p.nom)}
                      className={DELETE_BTN_CLS}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
              {projects.length === 0 ? (
                <p className="text-sm text-text-muted">Aucun projet enregistré.</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* -------------------- SERVICES -------------------- */}
        {!loading && tab === "services" ? (
          <div className="mt-8 space-y-6">
            {editingService ? (
              <form
                onSubmit={saveService}
                className="rounded-3xl border border-ink/15 bg-surface p-6 shadow-card sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">
                    {editingService.id ? "Modifier le service" : "Nouveau service"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    aria-label="Fermer"
                    className="rounded-full p-2 hover:bg-paper"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Titre *">
                    <input
                      required
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          title: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Titre court">
                    <input
                      value={editingService.short_title}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          short_title: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Tarif (ex. À partir de 80 000 FCFA)">
                    <input
                      value={editingService.price_starting_at}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          price_starting_at: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Durée (ex. 1 à 3 semaines)">
                    <input
                      value={editingService.typical_duration}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          typical_duration: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Accroche *" className="sm:col-span-2">
                    <input
                      required
                      value={editingService.tagline}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          tagline: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Description *" className="sm:col-span-2">
                    <textarea
                      required
                      rows={3}
                      value={editingService.description}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          description: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Technologies (virgules)">
                    <input
                      value={editingService.technologiesText}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          technologiesText: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Ordre">
                    <input
                      type="number"
                      value={editingService.sort_order}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          sort_order: Number(e.target.value),
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                </div>

                <label className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editingService.published}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        published: e.target.checked,
                      })
                    }
                  />
                  Publié sur le site public
                </label>

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="min-h-[44px] rounded-full border border-ink/15 px-5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <article
                  key={s.id}
                  className="flex flex-col justify-between rounded-2xl border border-ink/12 bg-surface p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                          #{s.sort_order} · {s.price_starting_at} ·{" "}
                          {s.typical_duration}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold">
                          {s.title}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          s.published
                            ? "bg-whatsapp/15 text-[#15803d]"
                            : "bg-ink/10 text-text-muted"
                        }`}
                      >
                        {s.published ? "Publié" : "Masqué"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-text-body">{s.tagline}</p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-ink/8 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingService({
                          ...s,
                          technologiesText: (s.technologies ?? []).join(", "),
                        })
                      }
                      className={ACTION_BTN_CLS}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublished("services", s.id, s.published)}
                      className={ACTION_BTN_CLS}
                    >
                      {s.published ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {s.published ? "Masquer" : "Publier"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRow("services", s.id, s.title)}
                      className={DELETE_BTN_CLS}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
              {services.length === 0 ? (
                <p className="text-sm text-text-muted">Aucun service enregistré.</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* -------------------- TÉMOIGNAGES -------------------- */}
        {!loading && tab === "testimonials" ? (
          <div className="mt-8 space-y-6">
            {editingTestimonial ? (
              <form
                onSubmit={saveTestimonial}
                className="rounded-3xl border border-ink/15 bg-surface p-6 shadow-card sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">
                    {editingTestimonial.id
                      ? "Modifier le témoignage"
                      : "Nouveau témoignage"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial(null)}
                    aria-label="Fermer"
                    className="rounded-full p-2 hover:bg-paper"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nom du client *">
                    <input
                      required
                      value={editingTestimonial.author_name}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          author_name: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Poste / Entreprise">
                    <input
                      value={editingTestimonial.author_role}
                      placeholder="Gérant · Le Viceto"
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          author_role: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Citation *" className="sm:col-span-2">
                    <textarea
                      required
                      rows={3}
                      value={editingTestimonial.quote}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          quote: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Lien du projet (optionnel)">
                    <input
                      type="url"
                      value={editingTestimonial.project_url ?? ""}
                      placeholder="https://..."
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          project_url: e.target.value,
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Ordre">
                    <input
                      type="number"
                      value={editingTestimonial.sort_order}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          sort_order: Number(e.target.value),
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                </div>

                <label className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editingTestimonial.published}
                    onChange={(e) =>
                      setEditingTestimonial({
                        ...editingTestimonial,
                        published: e.target.checked,
                      })
                    }
                  />
                  Publié sur le site public
                </label>

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial(null)}
                    className="min-h-[44px] rounded-full border border-ink/15 px-5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-ink/12 bg-surface p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                          #{t.sort_order} · {t.author_role || "Client"}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold">
                          {t.author_name}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          t.published
                            ? "bg-whatsapp/15 text-[#15803d]"
                            : "bg-ink/10 text-text-muted"
                        }`}
                      >
                        {t.published ? "Publié" : "Masqué"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm italic text-text-body">
                      « {t.quote} »
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-ink/8 pt-4">
                    <button
                      type="button"
                      onClick={() => setEditingTestimonial(t)}
                      className={ACTION_BTN_CLS}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        togglePublished("testimonials", t.id, t.published)
                      }
                      className={ACTION_BTN_CLS}
                    >
                      {t.published ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {t.published ? "Masquer" : "Publier"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteRow("testimonials", t.id, t.author_name)
                      }
                      className={DELETE_BTN_CLS}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
              {testimonials.length === 0 ? (
                <p className="text-sm text-text-muted">
                  Aucun témoignage pour le moment. La section publique restera
                  masquée tant qu’aucun témoignage publié n’existe.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* -------------------- FAQ -------------------- */}
        {!loading && tab === "faqs" ? (
          <div className="mt-8 space-y-6">
            {editingFaq ? (
              <form
                onSubmit={saveFaq}
                className="rounded-3xl border border-ink/15 bg-surface p-6 shadow-card sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">
                    {editingFaq.id ? "Modifier la question" : "Nouvelle question"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingFaq(null)}
                    aria-label="Fermer"
                    className="rounded-full p-2 hover:bg-paper"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4">
                  <Field label="Question *">
                    <input
                      required
                      value={editingFaq.question}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, question: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Réponse *">
                    <textarea
                      required
                      rows={3}
                      value={editingFaq.answer}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, answer: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="Ordre" className="max-w-[160px]">
                    <input
                      type="number"
                      value={editingFaq.sort_order}
                      onChange={(e) =>
                        setEditingFaq({
                          ...editingFaq,
                          sort_order: Number(e.target.value),
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </Field>
                </div>

                <label className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editingFaq.published}
                    onChange={(e) =>
                      setEditingFaq({
                        ...editingFaq,
                        published: e.target.checked,
                      })
                    }
                  />
                  Publiée sur le site public
                </label>

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFaq(null)}
                    className="min-h-[44px] rounded-full border border-ink/15 px-5 text-xs font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : null}

            <div className="space-y-3">
              {faqs.map((f) => (
                <article
                  key={f.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-ink/12 bg-surface p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                      #{f.sort_order} · {f.published ? "Publiée" : "Masquée"}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold">
                      {f.question}
                    </h3>
                    <p className="mt-1 text-sm text-text-body">{f.answer}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingFaq(f)}
                      className={ACTION_BTN_CLS}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublished("faqs", f.id, f.published)}
                      className={ACTION_BTN_CLS}
                    >
                      {f.published ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRow("faqs", f.id, f.question)}
                      className={DELETE_BTN_CLS}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
              {faqs.length === 0 ? (
                <p className="text-sm text-text-muted">Aucune question FAQ.</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* -------------------- ACTIVITÉ (VISITES & ACCÈS ADMIN) -------------------- */}
        {!loading && tab === "activity" ? (
          <div className="mt-8 space-y-10">
            {/* KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Visites enregistrées" value={pageViews.length} />
              <StatCard
                label="Visites sur mobile"
                value={pageViews.filter((v) => v.device_type === "Mobile").length}
              />
              <StatCard
                label="Connexions admin réussies"
                value={accessLogs.filter((a) => a.status === "success").length}
              />
              <StatCard
                label="Tentatives refusées"
                value={accessLogs.filter((a) => a.status === "failed").length}
                accent
              />
            </div>

            {/* Tentatives de connexion /admin */}
            <section aria-labelledby="access-logs-heading">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2
                  id="access-logs-heading"
                  className="font-display text-xl font-bold"
                >
                  Tentatives d’accès à /admin
                </h2>
                <span className="font-mono text-xs text-text-muted">
                  {accessLogs.length} entrée(s)
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-ink/12 bg-surface">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-ink/10 bg-paper font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Email tenté</th>
                      <th className="px-4 py-3">Statut</th>
                      <th className="px-4 py-3">Appareil</th>
                      <th className="px-4 py-3">Navigateur / OS</th>
                      <th className="px-4 py-3">Langue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {accessLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-text-muted">
                          {new Date(log.created_at).toLocaleString("fr-FR")}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {log.email_attempted || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              log.status === "success"
                                ? "bg-whatsapp/15 text-[#15803d]"
                                : "bg-error/15 text-error"
                            }`}
                          >
                            {log.status === "success" ? "Réussie" : "Refusée"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-body">
                          {log.device_type || "—"}
                        </td>
                        <td className="px-4 py-3 text-text-body">
                          {[log.browser, log.os].filter(Boolean).join(" · ") || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-text-muted">
                          {log.language || "—"}
                        </td>
                      </tr>
                    ))}
                    {accessLogs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-sm text-text-muted"
                        >
                          Aucune tentative enregistrée (exécutez les sections 8 &amp; 9 de{" "}
                          <code>supabase/admin-schema.sql</code>).
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Visites du portfolio */}
            <section aria-labelledby="visits-heading">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 id="visits-heading" className="font-display text-xl font-bold">
                  Visites du portfolio (avec consentement cookies)
                </h2>
                <span className="font-mono text-xs text-text-muted">
                  {pageViews.length} visite(s)
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-ink/12 bg-surface">
                <table className="w-full min-w-[740px] text-left text-sm">
                  <thead className="border-b border-ink/10 bg-paper font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Page</th>
                      <th className="px-4 py-3">Provenance</th>
                      <th className="px-4 py-3">Appareil</th>
                      <th className="px-4 py-3">Navigateur / OS</th>
                      <th className="px-4 py-3">Écran</th>
                      <th className="px-4 py-3">Fuseau</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {pageViews.map((v) => (
                      <tr key={v.id}>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-text-muted">
                          {new Date(v.created_at).toLocaleString("fr-FR")}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                          {v.path}
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-text-body">
                          {v.referrer || "Accès direct"}
                        </td>
                        <td className="px-4 py-3 text-text-body">
                          {v.device_type || "—"}
                        </td>
                        <td className="px-4 py-3 text-text-body">
                          {[v.browser, v.os].filter(Boolean).join(" · ") || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-text-muted">
                          {v.screen || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-text-muted">
                          {v.timezone || "—"}
                        </td>
                      </tr>
                    ))}
                    {pageViews.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-8 text-center text-sm text-text-muted"
                        >
                          Aucune visite enregistrée pour le moment.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : null}
      </main>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`animate-toast-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 font-mono text-xs font-semibold text-white shadow-card ${
            toast.type === "err" ? "bg-error" : "bg-ink"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}

const INPUT_CLS =
  "mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent";

const ACTION_BTN_CLS =
  "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3 text-xs font-semibold text-ink hover:border-ink";

const DELETE_BTN_CLS =
  "ml-auto inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-ink/15 bg-paper text-error hover:border-error hover:bg-error hover:text-white";

function StatCard({
  label,
  value,
  accent,
}: Readonly<{ label: string; value: number; accent?: boolean }>) {
  return (
    <div className="rounded-2xl border border-ink/12 bg-surface p-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
        {label}
      </p>
      <p
        className={`mt-2 font-display text-3xl font-bold tracking-tight ${
          accent && value > 0 ? "text-error" : "text-ink"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Field({
  label,
  className,
  children,
}: Readonly<{
  label: string;
  className?: string;
  children: React.ReactNode;
}>) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}
