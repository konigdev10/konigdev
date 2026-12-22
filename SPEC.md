# SPEC — Refonte vitrine simple du portfolio KoniG.dev (v2)

> Cette version, datée du 16 décembre 2026, **remplace intégralement** l'ancienne
> SPEC (sections « animations au scroll », « hero crème/orange », « préchargeur »
> et « refonte monochrome ») : toute disposition antérieure, contradictoire ou
> non reprise ci-dessous, est **annulée** et ne doit plus être appliquée.

Statut : contrat de refonte, à valider par l'utilisateur avant tout code.
Rédaction : architecte, sur la base de l'existant vérifié le 16/12/2026.

---

## 1. Objectif

### 1.1 Objectif produit (hypothèse v2, tranchée)

Transformer le portfolio actuel — riche mais lourd (3D, préchargeur, admin,
animations complexes, backend) — en **une page vitrine simple, rapide et
facile à maintenir**, qui sert d'outil de conversion freelance.

### 1.2 Objectif utilisateur visé

Permettre à un visiteur (fondateur, PME, indépendant) de comprendre en
moins d'une minute qui est Esdras Thychel MBOULOUKOUE (`KoniG.dev`,
Développeur Full-Stack & Solutions IA Freelance, Brazzaville), ce qu'il peut
livrer, de voir des réalisations réelles, puis de le contacter en un clic
(WhatsApp ou e-mail). Le site doit décrocher des missions freelance ; ce n'est
ni un blog, ni une console d'administration, ni un produit SaaS.

### 1.3 Identité vérifiée à réutiliser

Source actuelle : `lib/constants.ts` (`SITE_CONFIG`) et `README.md` —
nom complet « Esdras Thychel MBOULOUKOUE », marque « KoniG.dev », titre
« Développeur Full-Stack & IA Freelance », localisation « Brazzaville,
République du Congo ». L'orthographe du nom varie selon les fichiers
(`lib/about-data.ts`, `components/Footer.tsx`) : la v2 normalise sur la forme
de `SITE_CONFIG` / README (voir §9).

---

## 2. Périmètre

### 2.1 Inclus en v2

- Une **page unique** `/` (one-page) avec en-tête, hero, services,
  réalisations, à propos, contact et pied de page, navigable par ancres
  (`#accueil`, `#services`, `#realisations`, `#a-propos`, `#contact`).
- Contenu statique repris des données existantes vérifiées (§3).
- Contact **direct, sans formulaire ni base de données** : liens `mailto:`,
  `https://wa.me/…` et réseaux sociaux, depuis `SITE_CONFIG`.
- SEO de base déjà en place et conservé : métadonnées du layout racine
  (`app/layout.tsx` : title, description, Open Graph, Twitter, icônes,
  manifeste), `app/robots.ts`, `app/sitemap.ts` (adaptés à la mono-page, §5.4).
- Révélation discrète au scroll en CSS (§5.3), responsive dès 360 px,
  accessibilité WCAG AA (§5).

### 2.2 Exclus en v2 (explicitement supprimés du périmètre)

- ❌ 3D / WebGL (`three`, `@react-three/fiber`), canvas décoratifs,
  « services en livre/classeur 3D », curseur personnalisé, effets magnétiques.
- ❌ Préchargeur et rideau d'intro ; transitions de page animées ;
  barre de progression de scroll ; marquee/ticker défilant.
- ❌ Admin (`app/admin/**`, `components/admin/**`), authentification, MFA,
  middleware de session.
- ❌ **Backend et base de données : ni Supabase, ni API, ni formulaire vers
  BDD.** Le contact passe uniquement par `mailto:` / WhatsApp / réseaux.
- ❌ Défilement forcé/lissé par bibliothèque (scroll natif du navigateur).
- ❌ Blog, CMS, comptage de visites, intégrations n8n/Turnstile.
- ❌ Sous-pages publiques séparées (`/services`, `/realisations`,
  `/a-propos`, `/contact`) : leur contenu est fondu dans la page unique.
- ❌ Projets dont la fiche n'est pas complète et vérifiable (§3.4).

### 2.3 Déviation à la stack par défaut (CLAUDE.md)

La stack par défaut de l'équipe est Next.js 14 + TypeScript strict +
Tailwind CSS + Supabase. **Déviation assumée et justifiée par le choix
utilisateur « vitrine simple »** : Supabase (et tout backend) sort du
périmètre v2. Next.js 14 App Router, TypeScript strict et Tailwind CSS sont
**conservés** tels qu'installés, pour éviter une migration inutile. Tout
retour d'un backend exigera un nouvel addendum à cette SPEC.

### 2.4 Dépendances

| Décision | Paquets | Justification |
|---|---|---|
| **Conserver** | `next` 14.2.35, `react`, `react-dom`, `lucide-react` (icônes UI) | Socle déjà en place ; icônes sobres. `clsx` + `tailwind-merge` uniquement si `lib/utils.ts` (`cn()`) est conservé à l'usage. |
| **Retirer** | `three`, `@react-three/fiber`, `@types/three` | Aucun import trouvé dans le code au 16/12/2026 : dépendances mortes, en plus d'être hors périmètre. |
| **Retirer** | `@supabase/ssr`, `@supabase/supabase-js` | Backend/admin exclus (§2.2) ; seuls `lib/supabase/*` et `middleware.ts` les importent. |
| **Retirer** | `lenis` | Scroll natif en v2 ; seul `components/SmoothScroll.tsx` l'importe. |
| **Retirer** | `framer-motion` | Arbitrage §5.3 : révélation CSS seule, plus légère. |
| **Retirer** (après vérification des imports) | `zod`, `simple-icons`, `sharp` | `zod` : validation serveur de l'ancien formulaire, sans objet en v2. `simple-icons` : les SVG sociaux inline déjà présents dans `components/Footer.tsx` suffisent. `sharp` : à retirer s'il n'est utilisé par aucun code/script du périmètre v2. |
| **Conserver (dev)** | `typescript`, `eslint`, `eslint-config-next`, `tailwindcss`, `postcss`, `@types/node`, `@types/react`, `@types/react-dom` | Outillage build/lint/tests inchangé. |
| **Nouvelle dépendance** | **aucune** | Règle v2 : aucun ajout sans justification et validation. |

---

## 3. Structure de la page et contenu réutilisé

Page unique `app/(public)/page.tsx` (assemblage simplifié), sections dans
cet ordre. En-tête et pied de page hors `<main>`.

### 3.1 En-tête (simple, non animé)

- Logo `/logo.png` (présent dans `public/`) + marque « KoniG.dev ».
- Navigation par ancres : Services, Réalisations, À propos, Contact.
  Sur mobile, les ancres restent visibles (retour à la ligne autorisé) :
  pas de menu burger, pas d'état client.
- CTA WhatsApp à droite (lien `SITE_CONFIG.whatsapp.url`).

### 3.2 Hero (`#accueil`)

Contenu vérifié, repris tel quel des sources :

- Surtitre/localisation : « Brazzaville, République du Congo » (`SITE_CONFIG`).
- Titre : nom complet + marque, ex. « Esdras Thychel MBOULOUKOUE — KoniG.dev ».
- Accroche : « Développeur Full-Stack & Solutions IA Freelance »,
  phrase d'appui déjà présente dans les métadonnées : « Applications web
  modernes, agents IA et architectures logicielles sur-mesure pour fondateurs
  et équipes. » (`app/layout.tsx`).
- CTA principal : WhatsApp ; CTA secondaire : « Voir les réalisations »
  (ancre `#realisations`).
- Portrait : `/konigdev.png` (présent dans `public/`), en image optimisée
  `next/image`, avec texte alternatif explicite. Pas de carte flottante,
  pas d'anneau/halo décoratif, pas de parallaxe. Si l'utilisateur préfère
  s'en passer (§9), la section reste valide sans lui.
- Pas de ticker de technologies (les compétences sont en §3.5).

### 3.3 Services (`#services`)

Source unique : `SERVICE_OFFERS` dans `lib/services-data.ts` — les 4 offres
vérifiées, présentées en cartes sobres (titre, tagline, description courte,
technologies) :

1. **Automatisation et IA** — « Flux de travail autonomes et assistants
   connectés à vos outils. »
2. **Présence en ligne** — « Sites vitrines rapides, soignés et lisibles sur
   tous les écrans. »
3. **Applications sur mesure** — « Outils de gestion internes, portails
   clients et applications mobiles. »
4. **Design** — « Maquettes d'interfaces ergonomiques, prototypes et chartes
   graphiques. »

Prix de départ et durées typiques (`priceStartingAt`, `typicalDuration`)
n'apparaissent que si l'utilisateur confirme qu'ils sont toujours d'actualité
(§9). Sont **exclus** de la v2 : les packs tarifaires détaillés
(`SERVICE_PACKS`), le processus en 4 étapes détaillé (`PROCESS_STEPS`) et la
FAQ (`FAQ_ITEMS`) — contenu jugé trop lourd pour une vitrine simple ; ils
pourront revenir en addendum ultérieur.

### 3.4 Réalisations / Projets (`#realisations`)

**Règle : aucun projet inventé.** Seules les fiches complètes et leurs images
présentes dans `public/` sont publiées. Au 16/12/2026, exactement **2
projets** satisfont ce critère (source : `lib/projects-data.ts`) :

1. **Le Viceto** (Site web, 2026) — vitrine et commande WhatsApp pour un
   restaurant de Brazzaville. Image `/viceto.png` (présente), lien
   `https://viceto.vercel.app/`, outils Next.js 14 / TypeScript / Tailwind.
2. **Neodomotique Congo** (Site web) — site vitrine d'une agence de domotique
   (Brazzaville, Pointe-Noire), devis via WhatsApp. Image
   `/neodomotique.png` (présente), lien
   `https://neodomotique-congo.vercel.app/`.

Les 4 autres fiches actuelles (« Application web de gestion »,
« Application mobile multiplateforme », « Automatisation de flux
opérationnels », « Identité de marque et supports graphiques ») contiennent
des mentions `[À REMPLIR]` et référencent des images `/realisations/*.jpg`
**absentes** (`public/realisations/` est vide) : elles sont **exclues de la
v2**. Toute réalisation supplémentaire exige un contenu à fournir/valider par
l'utilisateur (nom, résumé, image présente dans `public/`, lien éventuel)
avant intégration — jamais rédigée par un agent.

Chaque carte : image `next/image`, nom, catégorie, résumé, outils, lien
externe si présent (`target="_blank"`, `rel="noopener noreferrer"`).

### 3.5 À propos (`#a-propos`)

Version courte, source `lib/about-data.ts` :

- Identité : nom complet, « Développeur indépendant (Freelance) »,
  Brazzaville, « Ouvert aux nouveaux projets », langues (français, anglais
  technique).
- Compétences : résumer `SKILL_CATEGORIES` (Web & Front-end, Mobile,
  Backend & Données, IA & Automatisation, Outils) en listes simples.
- **Exclu** : la frise chronologique en 4 chapitres (`TIMELINE_CHAPTERS`),
  trop longue pour la v2.

### 3.6 Contact (`#contact`)

Aucun formulaire. Bloc sobre avec appels à l'action directs :

- Bouton principal WhatsApp (`SITE_CONFIG.whatsapp.url`).
- Lien e-mail (`mailto:` depuis `SITE_CONFIG.email`).
- Liens sociaux repris de `SITE_CONFIG` : GitHub, LinkedIn, TikTok
  (et Facebook/Telegram si l'utilisateur les confirme, §9), icônes avec
  noms accessibles, `rel="noopener noreferrer"`.

**Point de vigilance (à valider avant la tâche frontend Contact, §9)** : les
coordonnées divergent entre les sources — `lib/constants.ts` (WhatsApp et
e-mail aux lignes 7–16) et `README.md` (lignes 24, 46–47) ne donnent **pas les
mêmes valeurs**. La v2 aura une source unique — `SITE_CONFIG` corrigé — mais
l'utilisateur doit désigner les valeurs canoniques ; aucun agent ne choisit
à sa place ni ne recopie une valeur sans validation.

### 3.7 Pied de page

Sobre, statique : marque « KoniG.dev », © année dynamique, « Brazzaville,
Congo • UTC+1 », liens sociaux en icônes (libellés accessibles). Pas de
mot-symbole géant animé, pas d'animation de lettres.

### 3.8 Assets vérifiés présents dans `public/`

Réutilisables : `logo.png`, `konigdev.png` (portrait), `viceto.png`,
`neodomotique.png`, `og-image.png`, `favicon.*`, `icon.png`,
`apple-touch-icon.png`, `site.webmanifest`. Non requis en v2 :
`logo-white.png`, `logo-original.jpg` (thème clair uniquement).
`public/realisations/` est vide.

---

## 4. Direction visuelle (une seule palette, sobre)

### 4.1 Palette unique — tokens existants conservés

La v2 **conserve la palette déjà centralisée** dans `app/globals.css` /
`tailwind.config.ts` (fond clair crème/orange) et abandonne toutes les
autres directions ayant coexisté dans l'ancienne SPEC et le README
(monochrome noir/gris/blanc, bordeaux, bleu-gris, vert néon) :

| Rôle | Valeur | Usage |
|---|---|---|
| Fond de page | `#F4F1EA` (`--background`) | Fond général |
| Surface / cartes | `#FFFDF8` (`--surface`) | Cartes, sections |
| Titre / texte principal | `#14130F` (`--text-title`) | Titres, corps fort |
| Texte courant | `#4A463D` (`--text-body`) | Paragraphes |
| Texte secondaire | `#6B675C` (`--text-muted`) | Petits textes, footer |
| Accent signal (graphique) | `#FF4D1C` (`--accent`) | Boutons, éléments graphiques, grands titres accentués |
| Accent texte (petits textes) | `#C93408` (`--accent-dark`) | Liens et petits textes accentués — **jamais `#FF4D1C` en petit texte sur crème** (contraste AA non garanti) |
| Erreur | `#B3261E` (`--error`) | Uniquement si un état d'erreur subsiste (404, image manquante) |

Règles : aucune couleur codée en dur hors ces jetons ; pas de fond sombre
plein écran ; les images de contenu (portrait, captures de projets)
conservent leurs couleurs, sans filtre global.

### 4.2 Typographie allégée

Le layout actuel charge 5 familles (`app/layout.tsx`). La v2 en conserve
**2** : **Plus Jakarta Sans** (titres et texte courant) et **JetBrains Mono**
(étiquettes, surtitres, prix éventuels) — `display: "swap"` conservé.
`Bricolage_Grotesque`, `Syne` et `Instrument_Serif` sont retirés du layout
v2 (gain de poids, cohérence « vitrine simple »). Les classes utilitaires de
titres existantes doivent être ramenées à ces deux familles.

### 4.3 Style général

Épuré et éditorial clair : cartes à bordure fine et ombre douce existantes,
espacements généreux, une colonne centrée sur mobile. Aucun verre, halo,
grain ou effet « neumorphism » ne doit être **ajouté** ; les jetons d'ombre
classiques (`--shadow-card`) suffisent.

---

## 5. Exigences transverses

### 5.1 Responsive

- Rendu correct dès **360 px** de large, sans **aucun débordement
  horizontal** (critère : `document.scrollWidth ≤ largeur du viewport`).
- Sections en une colonne sur mobile, grille 2 colonnes (projets/services)
  à partir des breakpoints Tailwind usuels `--md`.
- Aucune hauteur imposée de type `100svh` en hero ; le hero se dimensionne
  à son contenu.
- Cibles tactiles ≥ 44 px ; images fluides (`next/image` avec `sizes`).

### 5.2 Accessibilité (WCAG AA)

- Contrastes : ≥ 4,5:1 texte courant, ≥ 3:1 grand texte et éléments
  graphiques nécessaires (voir la règle accent §4.1).
- Focus clavier visible sur tous les liens/boutons (`:focus-visible`
  existant conservé).
- Ordre de tabulation logique, un seul `<h1>`, hiérarchie `h2`/`h3` par
  section ; lien d'évitement « Aller au contenu » conservé si présent.
- Icônes sociales : `aria-label` explicite ; images informatives avec
  `alt`, décoratives en `aria-hidden`.
- **`prefers-reduced-motion: reduce`** : aucune translation ni révélation ;
  tout le contenu est immédiatement visible et statique (règle CSS globale
  déjà présente dans `globals.css`, à conserver et à compléter pour le
  mécanisme §5.3).

### 5.3 Animations — arbitrage : CSS uniquement, Framer Motion retiré

Décision : **la v2 n'utilise pas Framer Motion.** La seule animation
retenue est une révélation douce au scroll : opacité + translation verticale
de 12 px, ~500 ms, une seule fois par élément. Mécanisme : petit composant
client unique fondé sur `IntersectionObserver` (ajout d'une classe CSS),
styles en CSS/Tailwind.

Justification : Framer Motion ne sert plus, en v2, qu'à cette révélation ;
son coût (poids JS, `"use client"` partout) est disproportionné pour une
vitrine simple. Le CSS natif + `IntersectionObserver` suffit, est gratuit,
et se désactive proprement en mouvement réduit.

Garde-fous obligatoires :

- **Amélioration progressive** : sans JavaScript (ou avant hydratation), le
  contenu est **entièrement visible** ; l'état « caché avant révélation »
  ne peut être appliqué que par le JS, jamais dans le HTML/CSS initial.
- Aucun défilement forcé, aucun délai bloquant, aucun préchargeur.
- Survols : changements d'opacité/couleur discrets uniquement.

### 5.4 Performance et SEO

Performance (budget simple, vérifiable) :

- Aucun WebGL/Three.js, aucun Lenis, aucune bibliothèque d'animation :
  le JS client est limité au composant de révélation (§5.3) et à l'année
  du footer, si elle reste côté client.
- Page principale rendue en statique (SSG) ; `next/image` pour portrait et
  captures, formats modernes, `sizes` adaptées.
- Deux familles de polices maximum (§4.2), `display: "swap"`.

SEO de base (existant à conserver) :

- Métadonnées du layout racine inchangées sur le fond : titre, description,
  Open Graph + Twitter avec `/og-image.png`, icônes, `lang="fr"`,
  `metadataBase` (fallback `https://konigdev.com`).
- `app/sitemap.ts` adapté : seule la racine `/` (les anciennes sous-routes
  n'existent plus en v2). `app/robots.ts` : `allow: "/"` sans disallow
  `/admin/` ni `/api/` (ces routes disparaissent).
- Variables d'environnement : la v2 n'exige **aucun secret** ; seule
  `NEXT_PUBLIC_SITE_URL` (optionnelle, avec fallback déjà codé) peut
  subsister pour la base SEO. `.env.example` sera réduit en conséquence
  lors de la phase de nettoyage (§7) — aucun nom de variable de l'ancien
  backend ne doit rester utile au nouveau code, et aucune valeur réelle
  n'y figure jamais.

---

## 6. Stack et conventions

- **Next.js 14.2.35, App Router, React 18, TypeScript strict, Tailwind CSS
  3.4** — versions déjà installées, ne pas migrer.
- Alias d'import `@/` conservé ; composants en `components/`, données
  statiques en `lib/`.
- Langue du contenu publié : français (`lang="fr"`).
- Les liens externes conservent `target="_blank"` +
  `rel="noopener noreferrer"`.
- Aucun secret en dur ; aucune variable d'environnement requise en v2
  (§5.4). `.env.local` n'est ni lu ni copié par les agents travaillant sur
  la v2.
- Travail par branche (jamais de commit direct sur `main`), suppressions
  uniquement après validation de cette SPEC et du PLAN (règles `CLAUDE.md`).

### Arborescence cible allégée

```
app/
  (public)/
    layout.tsx        # habillage minimal : plus de Preloader, Lenis,
                      # curseur, transitions, barre de progression
    page.tsx          # Hero + Services + Réalisations + À propos + Contact
  layout.tsx          # métadonnées SEO conservées, 2 polices
  globals.css         # jetons conservés, mécanisme de révélation CSS,
                      # nettoyage des styles décoratifs (hero 100svh, grain,
                      # curseur personnalisé, Lenis…)
  sitemap.ts          # racine uniquement
  robots.ts           # allow "/" 
  not-found.tsx       # page 404 simple
  error.tsx           # erreur simple (vérifier l'absence de dépendance backend)
  global-error.tsx    # idem, simplifié si nécessaire
components/
  Header.tsx  Hero.tsx  Services.tsx  Projects.tsx  About.tsx
  Contact.tsx  Footer.tsx
  Reveal.tsx          # seul composant client (§5.3) — ou équivalent hook
lib/
  constants.ts        # SITE_CONFIG, source unique des contacts (§3.6)
  services-data.ts    # SERVICE_OFFERS uniquement
  projects-data.ts    # les 2 projets vérifiés uniquement (§3.4)
  about-data.ts       # identité + compétences uniquement (§3.5)
  utils.ts            # cn() si conservé
public/               # assets §3.8, inchangés
```

---

## 7. Fichiers concernés et plan de nettoyage (phases, après validation)

Cette SPEC fait foi comme contrat ; **aucune suppression n'est exécutée par
l'architecte**. Les phases suivantes seront découpées en tâches par le chef
d'équipe dans `PLAN.md`, chacune avec périmètre et critère de fin. À titre
de repérage pour le nettoyage (phase dédiée, frontend sauf mention contraire) :

- **Phase A — Refonte page unique** : réécrire `app/(public)/page.tsx`,
  `app/(public)/layout.tsx`, les sections listées §6, `app/layout.tsx`
  (2 polices), `app/globals.css` et `tailwind.config.ts` (jetons §4.1) ;
  adapter `app/sitemap.ts` et `app/robots.ts`.
- **Phase B — Nettoyage du lourd** (suppressions, une fois la phase A en
  place) : `app/admin/**`, `app/api/**`, `middleware.ts`, `lib/supabase/**`,
  `lib/security/**`, `lib/env.ts`, `lib/visitor.ts`, `lib/projects-service.ts`,
  `components/admin/**`, `components/Preloader*.tsx`, `components/preloaderConfig.ts`,
  `components/SmoothScroll.tsx`, `components/CustomCursor.tsx`,
  `components/ScrollProgress.tsx`, `components/TechTicker.tsx`,
  `components/GlassFolder.tsx`, `components/NavAnimatedButton.*`,
  `components/useMagnetic.ts`, `components/transition/**`,
  `components/motion/**` (hors éventuel `Reveal`), `components/about/**`,
  `components/projects/**`, `components/services/**`,
  `components/ContactForm.tsx`, `app/(public)/template.tsx`,
  `app/(public)/services/**`, `app/(public)/realisations/**`,
  `app/(public)/a-propos/**`, `app/(public)/contact/**`, `app/fonts/**`
  (si les polices retirées y sont hébergées). Vérifier au préalable, par
  recherche d'imports, qu'aucun fichier conservé ne référence un fichier
  supprimé.
- **Phase C — Paquets et environnement** : désinstaller les paquets §2.4
  (`three`, `@react-three/fiber`, `@types/three`, `@supabase/*`, `lenis`,
  `framer-motion`, puis `zod`/`simple-icons`/`sharp` après vérification) et
  mettre à jour `package.json`, le lockfile et `.env.example` (réduit à
  `NEXT_PUBLIC_SITE_URL` optionnelle). Scripts `test:*` de `package.json`
  liés à l'ancien backend (`scripts/verif-*.mts`) : retirés ou remplacés
  par le testeur selon leur objet réel.
- **Phase D — Vérification** : testeur puis reviewer selon le §8, tâche par
  tâche.

---

## 8. Critères d'acceptation mesurables

La refonte v2 est terminée quand **toutes** les conditions suivantes sont
vraies, vérifiées par le testeur puis relues par le reviewer :

1. `npx tsc --noEmit`, `npm run lint` et `npm run build` passent sans erreur.
2. La page `/` affiche, dans l'ordre : en-tête, hero, services (4 offres),
   réalisations (2 projets vérifiés, images présentes), à propos, contact,
   pied de page.
3. **Responsive** : à 360 px (et aux largeurs courantes), aucun débordement
   horizontal ; tous les textes et CTA lisibles et atteignables.
4. **Mouvement réduit** : avec `prefers-reduced-motion: reduce`, aucune
   révélation ni translation ; tout le contenu est immédiatement visible.
5. **Sans JavaScript** : hero et sections entièrement lisibles (amélioration
   progressive, §5.3).
6. **Accessibilité** : contrastes AA (§5.2), focus clavier visible sur tous
   les éléments interactifs, noms accessibles sur icônes et liens sociaux.
7. **Liens valides** : WhatsApp, e-mail et réseaux pointent sur les URLs de
   `SITE_CONFIG` (valeurs canoniques validées, §3.6/§9) ; liens projets
   fonctionnels ; `sitemap.xml` et `robots.txt` ne référencent que des
   routes existantes.
8. **Nettoyage effectif** : recherche d'imports dans `app/`, `components/`,
   `lib/` — zéro occurrence de `three`, `@react-three/fiber`, `lenis`,
   `@supabase/*`, `framer-motion` ; les routes `/admin` et `/api` n'existent
   plus ; aucune image référencée n'est absente de `public/`.
9. **Sécurité/hygiène** : aucun secret en dur dans le code ni dans
   `.env.example` ; aucune variable d'environnement requise pour la v2 hors
   `NEXT_PUBLIC_SITE_URL` optionnelle.
10. Aucun projet, prix ou coordonnée inventé : tout contenu publié est
    présent dans les sources §3 ou validé par l'utilisateur (§9).

---

## 9. Hypothèses et points à valider

### 9.1 À valider par l'utilisateur **avant** la tâche frontend concernée
(non bloquant pour la validation de cette SPEC, bloquant pour le code visé)

1. **Coordonnées canoniques** : `lib/constants.ts` et `README.md` divergent
   sur le numéro WhatsApp et l'adresse e-mail (§3.6). Désigner la source
   unique à corriger dans `SITE_CONFIG`.
2. **Palette et mono-page** : confirmer la palette crème/orange unique (§4.1)
   et la page unique avec ancres, donc la disparition des sous-pages
   publiques et des anciennes URLs (`/services`, `/realisations`,
   `/a-propos`, `/contact` → 404, sauf consigne contraire de redirection).
3. **Prix et durées des offres** (`lib/services-data.ts`) : toujours
   d'actualité ? Affichés ou non en v2 (§3.3) ?
4. **Portrait** `/konigdev.png` dans le hero : conservé ou retiré (§3.2) ?
5. **Réseaux affichés** : GitHub, LinkedIn, TikTok seuls, ou aussi
   Facebook et Telegram encore présents dans `SITE_CONFIG` (§3.6) ?
6. **Dénomination** « KoniG Labs » (`lib/about-data.ts`) vs « KoniG.dev »
   (`SITE_CONFIG`) dans l'à propos et le pied de page.

### 9.2 Hypothèses non bloquantes (appliquées par défaut si pas d'objection)

- Orthographe du nom normalisée sur « Esdras Thychel MBOULOUKOUE »
  (§1.3) ; domaine canonique `https://konigdev.com` déjà utilisé par les
  métadonnées et le sitemap.
- Les 2 projets §3.4 sont « en ligne » et leurs liens publics restent valides.
- `logo.png` est le logo à afficher (thème clair) ; `logo-white.png` et
  `logo-original.jpg` ne sont pas utilisés en v2.
- La phrase « Réponse sous 24h » déjà présente dans l'ancien bloc contact
  est conservée telle quelle, sauf objection.
- Les suppressions de la phase B (§7) sont couvertes par la validation de
  cette SPEC et du PLAN, et réalisées sur une branche dédiée.
