-- =====================================================================
-- Schéma Supabase Admin — Portfolio KoniG.dev
-- À exécuter dans : Supabase Dashboard → SQL Editor → New query
--
-- IMPORTANT : Remplacez `VOTRE_ADMIN_USER_UUID` ci-dessous par l'UUID
-- de votre compte administrateur (Authentication → Users → User UID).
-- =====================================================================

-- 1. Table des administrateurs autorisés (source de vérité pour le RLS)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admin can read own row" on public.admin_users;
create policy "Admin can read own row"
  on public.admin_users for select
  using (auth.uid() = user_id);

-- Fonction utilitaire réutilisée par toutes les politiques RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- Décommentez et remplacez l'UUID après création de votre compte dans Auth :
-- insert into public.admin_users (user_id) values ('VOTRE_ADMIN_USER_UUID')
--   on conflict (user_id) do nothing;

-- =====================================================================
-- 2. Projets
-- =====================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nom text not null,
  categorie text not null default 'Site web',
  annee text,
  statut text not null default 'En ligne',
  role text not null default '',
  resume text not null default '',
  outils text[] not null default '{}',
  resultat text,
  image text,
  lien text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public read published projects" on public.projects;
create policy "Public read published projects"
  on public.projects for select
  using (published = true or public.is_admin());

drop policy if exists "Admin manage projects" on public.projects;
create policy "Admin manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================================
-- 3. Services
-- =====================================================================
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_title text not null,
  tagline text not null default '',
  price_starting_at text not null default '',
  typical_duration text not null default '',
  description text not null default '',
  technologies text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "Public read published services" on public.services;
create policy "Public read published services"
  on public.services for select
  using (published = true or public.is_admin());

drop policy if exists "Admin manage services" on public.services;
create policy "Admin manage services"
  on public.services for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================================
-- 4. Témoignages clients
-- =====================================================================
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text not null default '',
  quote text not null,
  project_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

drop policy if exists "Public read published testimonials" on public.testimonials;
create policy "Public read published testimonials"
  on public.testimonials for select
  using (published = true or public.is_admin());

drop policy if exists "Admin manage testimonials" on public.testimonials;
create policy "Admin manage testimonials"
  on public.testimonials for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================================
-- 5. FAQ
-- =====================================================================
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

drop policy if exists "Public read published faqs" on public.faqs;
create policy "Public read published faqs"
  on public.faqs for select
  using (published = true or public.is_admin());

drop policy if exists "Admin manage faqs" on public.faqs;
create policy "Admin manage faqs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================================
-- 6. Bucket Storage pour les captures de projets (`portfolio-media`)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin upload portfolio media" on storage.objects;
create policy "Admin upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin update portfolio media" on storage.objects;
create policy "Admin update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin delete portfolio media" on storage.objects;
create policy "Admin delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- =====================================================================
-- 7. Données initiales (reprises de votre portfolio actuel)
-- =====================================================================
insert into public.projects (slug, nom, categorie, annee, statut, role, resume, outils, resultat, image, lien, sort_order, published)
values
  (
    'le-viceto',
    'Le Viceto',
    'Site web',
    '2026',
    'En ligne',
    'Conception UI/UX, développement full-stack et intégration WhatsApp',
    'Vitrine numérique et parcours de commande complet pour un restaurant de Brazzaville. Menu interactif avec ardoise du jour dynamique, panier client et bon de commande transmis instantanément sur WhatsApp. Adresse : Rue Mbochi, au-dessus de la pharmacie, Imm. INAYE.',
    array['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    'Commande en ligne opérationnelle depuis le lancement — menu, panier et validation WhatsApp sans friction, accessible sur mobile et desktop.',
    '/viceto.png',
    'https://viceto.vercel.app/',
    1,
    true
  ),
  (
    'neodomotique-congo',
    'Neodomotique Congo',
    'Site web',
    null,
    'En ligne',
    'Conception UI/UX, développement front-end et tunnel de devis WhatsApp',
    'Site vitrine d''une agence de domotique qui équipe des logements à Brazzaville et Pointe-Noire : éclairage intelligent, commande vocale, automatisation sur mesure. Chaque action du visiteur — choisir un pack, demander une information, lancer un devis — ouvre WhatsApp avec un message déjà rédigé, pour que la conversation démarre sans formulaire. Interface sombre rehaussée de doré, assistant intégré et parcours de devis en étapes.',
    array['Next.js', 'Tailwind CSS', 'WhatsApp (wa.me)', 'Vercel'],
    null,
    '/neodomotique.png',
    'https://neodomotique-congo.vercel.app/',
    2,
    true
  )
on conflict (slug) do nothing;

insert into public.services (slug, title, short_title, tagline, price_starting_at, typical_duration, description, technologies, sort_order, published)
values
  (
    'automatisation-ia',
    'Automatisation et IA',
    'Automatisation et IA',
    'Flux de travail autonomes et assistants connectés à vos outils.',
    'À partir de 60 000 FCFA',
    '1 à 2 semaines',
    'Mise en place de flux n8n, webhooks et modèles de langage pour traiter vos emails, synchroniser vos données dans Google Sheets ou Airtable, et automatiser vos tâches récurrentes sans erreurs.',
    array['n8n', 'Mistral AI', 'Python', 'Webhooks', 'PostgreSQL'],
    1,
    true
  ),
  (
    'presence-en-ligne',
    'Présence en ligne',
    'Présence en ligne',
    'Sites vitrines rapides, soignés et lisibles sur tous les écrans.',
    'À partir de 80 000 FCFA',
    '1 à 3 semaines',
    'Conception et développement de sites web professionnels pour présenter votre activité, vos réalisations et permettre à vos prospects de vous contacter directement via WhatsApp.',
    array['Next.js', 'TypeScript', 'Tailwind CSS', 'SEO'],
    2,
    true
  ),
  (
    'applications-sur-mesure',
    'Applications sur mesure',
    'Applications sur mesure',
    'Outils de gestion internes, portails clients et applications mobiles.',
    'À partir de 250 000 FCFA',
    '3 à 6 semaines',
    'Développement de plateformes logicielles complètes pour vos opérations : portails d''administration, suivi de commandes, gestion de stock et applications mobiles Flutter pour Android et iOS.',
    array['Next.js', 'Flutter', 'Supabase', 'PostgreSQL', 'REST APIs'],
    3,
    true
  ),
  (
    'design',
    'Design',
    'Design',
    'Maquettes d''interfaces ergonomiques, prototypes et chartes graphiques.',
    'À partir de 15 000 FCFA',
    '3 à 7 jours',
    'Création de maquettes Figma prêtes pour le développement, organisation de vos parcours clients, refonte graphique d''interfaces existantes et conception de supports numériques événementiels.',
    array['Figma', 'Design System', 'Prototypage', 'UI/UX'],
    4,
    true
  )
on conflict (slug) do nothing;

insert into public.faqs (question, answer, sort_order, published)
values
  (
    'Quels modes de paiement acceptez-vous ?',
    'Paiement par Mobile Money (Airtel Money, MTN MoMo), virement bancaire ou en espèces à Brazzaville. Les modalités (acompte au démarrage et solde à la livraison) sont précisées clairement dans le devis.',
    1,
    true
  ),
  (
    'La maintenance est-elle incluse après la mise en ligne ?',
    'Une période de vérification et de corrections post-lancement est prévue à la livraison. Ensuite, vous pouvez me solliciter ponctuellement ou convenir d''un suivi mensuel pour les mises à jour et évolutions.',
    2,
    true
  ),
  (
    'Comment fonctionnent l''hébergement et le nom de domaine ?',
    'Je vous accompagne pour choisir et enregistrer votre nom de domaine à votre nom, puis je configure un hébergement rapide et sécurisé (Cloudflare ou Vercel) avec HTTPS inclus.',
    3,
    true
  ),
  (
    'Combien de temps faut-il pour livrer un projet ?',
    'Comptez en moyenne 3 à 7 jours pour une maquette Design, 1 à 2 semaines pour une automatisation IA, 1 à 3 semaines pour un site vitrine, et 3 à 6 semaines pour une application sur mesure.',
    4,
    true
  );

-- =====================================================================
-- 8. Journal des visites (écriture via le Worker `/api/track` uniquement)
-- =====================================================================
create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null default '/',
  referrer text,
  device_type text,
  browser text,
  os text,
  language text,
  timezone text,
  screen text,
  created_at timestamptz not null default now()
);

alter table public.page_views enable row level security;

-- Fermé à `anon` : seul le Worker (service_role) peut insérer après validation/rate-limit.
drop policy if exists "Anyone can insert page view" on public.page_views;

drop policy if exists "Admin read page views" on public.page_views;
create policy "Admin read page views"
  on public.page_views for select
  using (public.is_admin());

drop policy if exists "Admin delete page views" on public.page_views;
create policy "Admin delete page views"
  on public.page_views for delete
  using (public.is_admin());

-- =====================================================================
-- 9. Journal des tentatives de connexion à /admin (sécurité serveur)
-- =====================================================================
create table if not exists public.admin_access_logs (
  id uuid primary key default gen_random_uuid(),
  email_attempted text,
  status text not null check (status in ('success', 'failed')),
  device_type text,
  browser text,
  os text,
  language text,
  created_at timestamptz not null default now()
);

alter table public.admin_access_logs enable row level security;

-- Fermé à `anon` : seul le Worker (service_role) peut journaliser côté serveur.
drop policy if exists "Anyone can insert admin access log" on public.admin_access_logs;

drop policy if exists "Admin read access logs" on public.admin_access_logs;
create policy "Admin read access logs"
  on public.admin_access_logs for select
  using (public.is_admin());

drop policy if exists "Admin delete access logs" on public.admin_access_logs;
create policy "Admin delete access logs"
  on public.admin_access_logs for delete
  using (public.is_admin());
