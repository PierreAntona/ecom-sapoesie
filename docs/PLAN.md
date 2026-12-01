# Plan de développement : refonte SaPoésie

## Objectif

Remplacer **Medusa (Render) + Next.js (Vercel) + Sanity** par une seule app
**Next.js + Stripe** hébergée sur Vercel. Le contenu vit dans des fichiers du repo, édités
via une admin intégrée (**Keystatic**, `/keystatic`). Pas de serveur permanent, pas de base
de données, pas de CMS hébergé. L'app doit aussi servir de **template** pour d'autres boutiques.

| Besoin | Avant | Après |
| --- | --- | --- |
| Catalogue (85 produits, 5 catégories, 14 collections) | Medusa + Postgres | `content/products/*` |
| Pages, textes, menus | Sanity | `content/pages/*`, `content/settings.yaml` |
| Panier | API Medusa | `localStorage`, revalidé côté serveur |
| Paiement | Plugin Stripe Medusa | Stripe Checkout (page hébergée) |
| Frais de port | Medusa | Tarifs fixes (admin → Réglages) → Stripe |
| Commandes | Admin Medusa | Dashboard / app mobile Stripe |
| Emails | Medusa | Resend (gratuit jusqu'à 3 000/mois) |
| Codes promo | Medusa | Codes promo Stripe |
| Modifier le contenu | Studio Sanity + admin Medusa | Admin `/keystatic` → commit GitHub → redéploiement auto (~1 min) |

## Hébergement : Vercel Pro

Le plan Hobby est réservé à l'usage non commercial, donc une boutique nécessite **Pro**.
Pro est facturé **par équipe**, pas par projet : 20 $/mois avec 1 siège de déploiement
et 20 $ de crédit d'usage. **Toutes les boutiques vont dans la même équipe** et partagent
ce crédit. Un site 100 % statique à faible trafic consomme très peu : deux boutiques
devraient tenir dans le crédit inclus (à surveiller dans *Usage* le premier mois).

---

## ✅ Phase 0 : socle (fait)

- [x] Next.js 16, Tailwind v4, TypeScript strict, pnpm, Vitest, CI GitHub Actions
- [x] Modèle de contenu typé (`src/lib/types.ts`) + validation au build
- [x] **Catalogue complet migré** depuis le site en ligne : 85 produits (illustrations,
      stickers, marque-pages, coloriages, livres), 132 images, 14 collections, CGV, à propos
- [x] **Admin Keystatic** sur `/keystatic` : produits, catégories, collections, pages
      (constructeur de sections), réglages ; validation du contenu à chaque build
- [x] Identité visuelle « arches » (fenêtres de chapelle) : accueil et à propos refaits
- [x] Mentions légales (absentes du site actuel, obligatoires) : brouillon à relire
- [x] Pages : accueil, boutique, collections, fiche produit (+ « Vous aimerez aussi »),
      pages éditoriales, panier, confirmation, 404, sitemap, robots, JSON-LD produit
- [x] Panier → `/api/checkout` (prix relus côté serveur) → Stripe Checkout → webhook → emails
- [x] Accessibilité WCAG AA et responsive 320 → 1440 px (cf. ARCHITECTURE.md)

## Phase 1 : à valider par toi / Sasa (≈ 1 h)

- [ ] **Catégorie « Coloriages »** : créée par moi (les 6 illustrations à colorier n'avaient
      pas de catégorie dans Medusa). 7 stickers sans catégorie ont été rangés dans Stickers.
- [ ] **Le courrier suspendu** (pré-commande de Noël) : prix Solo/Duo repris de Medusa
      (10 € / 17,50 €) alors que la description annonce 12,50 € / 20 € et des tarifs Europe
      différents → à arbitrer. Marqué « frais de port inclus ».
- [ ] **Textes alternatifs** des images produits : génériques (« Psaume 23 — visuel 2 »),
      à préciser au fil de l'eau dans l'admin.

- [ ] **Tarifs de livraison** réels (admin → Réglages ; actuellement des
      valeurs d'exemple : Lettre suivie 4,50 €, Colissimo 7,90 €, gratuit dès 60 €).
- [ ] **« Dans tes parvis »** : A3 à 12,50 € et A4 à 18,50 € dans Medusa, sûrement une
      inversion (admin → Produits → Dans tes parvis).
- [ ] **Mentions légales** : relire (admin → Pages → Mentions légales).
- [ ] **Pays livrés** : FR, BE, CH, LU, MC par défaut (`src/config/site.ts`).
- [ ] Textes alternatifs des photos de pages (certaines sont marquées décoratives).

## Phase 2 : brancher les services (≈ ½ journée)

0. **Admin en production** : compte GitHub pour Sasa + app GitHub Keystatic (procédure
   guidée, cf. docs/CONTENU.md « Mettre en place l'accès »).

1. **Stripe** : clés test dans `.env.local`, activer CB / Apple Pay / Google Pay (PayPal non disponible sur ce compte)
   (*Settings → Payment methods*), activer les reçus email (*Settings → Emails*).
2. `pnpm dev` + `pnpm stripe:listen`, puis une commande test complète.
3. **Resend** : vérifier le domaine `sapoesie.fr` (DNS), puis `EMAIL_FROM` / `EMAIL_SHOP_OWNER`.
4. Installer l'**app mobile Stripe** pour Sasa (notifications de commande, détails, remboursements).

## Phase 3 : suivi des commandes (≈ ½ à 1 journée, optionnel)

Sans base de données, deux options pour l'email « commande expédiée » :
- **Simple** : petit script `pnpm order:shipped CMD-… <n° de suivi>`, qui retrouve le paiement
  Stripe, y enregistre le suivi (metadata) et envoie l'email via Resend.
- **Confort** : mini page `/admin` protégée par mot de passe, qui liste les paiements Stripe
  récents avec un bouton « Marquer expédiée ».

Également : écouter `charge.refunded` pour envoyer un email de remboursement.

## Phase 4 : mise en production (≈ ½ journée)

- [ ] Créer l'équipe **Vercel Pro**, y importer le repo.
- [ ] Variables d'env de prod (clés Stripe **live**, `NEXT_PUBLIC_SITE_URL=https://www.sapoesie.fr`).
- [ ] Webhook Stripe live → `https://www.sapoesie.fr/api/webhooks/stripe`.
- [ ] Commande réelle de faible montant, puis remboursement.
- [ ] Les URLs produits `/products/<handle>` sont **identiques** à Medusa : rien à rediriger.
      Les pages `/a-propos` et `/conditions-generales-de-vente` sont conservées aussi.
- [ ] Bascule DNS, puis **export des commandes Medusa** (historique/compta) avant
      d'arrêter Render. L'ancien projet Sanity peut ensuite être supprimé.
- [ ] Google Search Console : soumettre `/sitemap.xml`.

## Phase 5 : template

- [ ] Marquer le repo GitHub comme **Template repository**.
- [ ] Test e2e Playwright du parcours panier → Stripe (mode test) + audit axe-core en CI.
- [ ] Optionnel selon les futurs projets : multi-options (Format × Cadre), stock pour
      pièces uniques (Upstash/Vercel KV), multi-langue.

## Risques et points ouverts

| Sujet | Mitigation |
| --- | --- |
| Frais de port par transporteur non gérés | Tarifs fixes + seuil de gratuité ; Boxtal/Sendcloud plus tard si besoin |
| Sasa a besoin d'un compte GitHub pour l'admin | Une seule fois, connexion ensuite comme sur n'importe quel site |
| Une modif de contenu invalide | `pnpm build` lance la validation : le déploiement échoue, le site reste sur la version précédente |
| Pièces uniques (CGV art. 1.1) | Non géré pour l'instant (pas de stock) : `available: false` à la main après vente |
| Historique Medusa | Export CSV avant l'arrêt de Render |
