# Créer une nouvelle boutique à partir de ce repo

Compter environ 1 h pour une boutique fonctionnelle en mode test (hors saisie des produits).

## 1. Copier le code

Sur GitHub : **Use this template** (si le repo est marqué comme template), ou :

```bash
git clone <ce-repo> ma-boutique && cd ma-boutique
rm -rf .git && git init
pnpm install
```

## 2. Personnaliser

| Fichier | Quoi |
| --- | --- |
| `src/config/site.ts` | locale, devise, pays livrés, mention TVA |
| `src/app/theme.css` | couleurs (revérifier les contrastes indiqués), rayons |
| `src/app/fonts.ts` | polices Google (garder les noms de variables CSS) |
| `src/assets/` | logos (header, footer) |
| `src/app/favicon.ico`, `icon.png`, `apple-icon.png` | icônes d'onglet et d'écran d'accueil (monogramme sur fond de la marque) |
| `public/images/og-default.jpg` | image de partage par défaut (1200×630) sur les réseaux sociaux |
| `content/`, `public/images/` | le contenu : à vider puis remplir via `/keystatic` |
| `keystatic.config.tsx` | nom affiché dans l'admin (`ui.brand.name`) |

Pour repartir de zéro : supprimer `content/products/*`, `content/collections/*`,
`public/images/products/*`, adapter catégories, pages et réglages via `pnpm dev` +
`/keystatic`. `pnpm test` signale tout ce qui manque ou est incohérent.

## 3. Services

1. **Stripe** : nouveau compte (un compte par entreprise/SIREN), clés test, moyens de paiement.
2. **Resend** (optionnel) : domaine vérifié (un compte Resend peut gérer plusieurs domaines).
3. **Admin** : app GitHub Keystatic propre à ce repo (cf. CONTENU.md).
4. `cp .env.example .env.local` et remplir.

## 4. Déployer sur Vercel

1. Dans la **même équipe Vercel** que les autres boutiques : *Add New → Project* →
   importer le repo. Un seul abonnement Pro couvre tous les projets de l'équipe.
2. Copier les variables d'environnement (clés Stripe **live** en production).
3. Ajouter le domaine.
4. Webhook Stripe → `https://<domaine>/api/webhooks/stripe`
   (événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`).
5. Projet Vercel → activer **Analytics** et **Speed Insights** (déjà intégrés au code).
6. Mettre à jour les **mentions légales** (éditeur, hébergeur, mesure d'audience) et les **CGV**.

## Faire évoluer le template

Les améliorations génériques (bug, nouvelle section…) se font dans le repo template.
Pour les récupérer dans une boutique dérivée :

```bash
git remote add template <url-du-template>
git fetch template && git merge template/main
```

Pour limiter les conflits, garder les personnalisations dans `site.ts`, `theme.css`,
`fonts.ts`, `src/assets/`, `content/` et `public/images/`, et ne pas modifier les
composants génériques.
