# Église Plus (E+)

Application de gestion des activités d'une église locale — dashboard, cultes,
présences, offrandes, annonces, calendrier, membres, rapports et paramètres.

## État actuel

✅ Connecté à un vrai projet Supabase (base de données + authentification)
✅ Page de connexion avec mot de passe oublié / réinitialisation
✅ Mode sombre fonctionnel (persistant, avec bascule dans l'en-tête et les paramètres)
✅ Cultes, offrandes, annonces, membres et présences lisent/écrivent réellement dans Supabase
✅ Export CSV, Excel (.xlsx) et PDF fonctionnels sur les rapports et les membres
✅ Suppression fonctionnelle sur toutes les listes (cultes, offrandes, annonces, membres)

## Installation

```bash
npm install
npm run dev
```

Ouvre http://localhost:3000 — tu seras redirigé vers `/login`.

Le fichier `.env.local` est déjà rempli avec les identifiants de ton projet
Supabase **Eglise+ 2.0**. Ne le partage pas publiquement (il est exclu du
dépôt Git via `.gitignore`).

## Créer ton premier compte

Supabase n'a pas encore d'utilisateur. Deux options :

1. Depuis le dashboard Supabase (https://supabase.com/dashboard) → ton projet
   → Authentication → Users → "Add user" → renseigne un email + mot de passe.
2. Ou active temporairement les inscriptions publiques dans le code
   (`supabase.auth.signUp`) le temps de créer ton compte administrateur, puis
   redésactive-les.

Une fois le compte créé, connecte-toi sur `/login`.

## Structure du projet

```
app/
  (auth)/              login, forgot-password, reset-password (sans sidebar)
  (app)/               toutes les pages protégées (avec sidebar + header)
  auth/callback/       échange le lien email Supabase contre une session
middleware.ts          protège les routes, redirige selon l'état de connexion
lib/
  supabase/
    client.ts           client navigateur
    server.ts            client serveur (Server Components)
    queries.ts           fonctions CRUD typées (cultes, offrandes, membres...)
  export.ts             export CSV / Excel / PDF
  types.ts               types TypeScript (alignés sur les tables Supabase)
contexts/
  auth-context.tsx       utilisateur courant + déconnexion
  theme-context.tsx      mode sombre
  toast-context.tsx      notifications de confirmation
```

## Base de données (déjà créée)

Tables : `profiles`, `services` (cultes), `attendance` (présences),
`offerings` (offrandes), `announcements` (annonces), `events`, `members`,
`notifications` — toutes avec clés UUID et Row Level Security activée
(accès réservé aux utilisateurs authentifiés).

Un rôle (`Administrateur`, `Pasteur`, `Trésorier`, `Secrétaire`, `Lecteur`)
est stocké dans `profiles.role` pour chaque utilisateur — la restriction
fine des permissions par rôle est la prochaine étape possible (actuellement
tout utilisateur connecté a accès à tout).

## Déploiement

Le plus simple est Vercel :

1. Pousse ce projet sur GitHub (ou upload direct dans Vercel).
2. Sur vercel.com → "Add New Project" → importer le repo.
3. Dans les paramètres du projet, ajoute les variables d'environnement :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (les valeurs sont dans ton `.env.local`)
4. Déployer.
