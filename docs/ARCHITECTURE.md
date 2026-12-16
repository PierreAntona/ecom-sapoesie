# Architecture

```
Responsable ──► /keystatic (admin) ──commit──► GitHub ──► Vercel rebuild (~1 min)
Client      ──► Next.js (Vercel)
                ├─ pages : HTML statique généré au build depuis content/
                ├─ POST /api/checkout          panier → relit prix/dispo dans content/ → Stripe Checkout
                └─ POST /api/webhooks/stripe   paiement confirmé → emails (Resend) + n° de commande sur Stripe
Stripe : paiement, adresse, livraison, codes promo, reçus, **liste des commandes**
```

Pas de base de données, pas de CMS hébergé, pas de comptes clients.

## Arborescence

```
keystatic.config.tsx         ← schéma du contenu + interface d'admin
content/                     ← le contenu (YAML / Markdown), cf. docs/CONTENU.md
public/images/               ← images produits et pages
src/
├─ config/site.ts            ← config technique (devise, pays livrés, routes, TVA)
├─ assets/                   ← logos
├─ app/
│  ├─ theme.css, fonts.ts    ← identité visuelle
│  ├─ (site)/                ← boutique (layout avec header/footer/panier)
│  │  ├─ page.tsx, [slug]/, products/, categories/, collections/, panier/, commande/
│  ├─ keystatic/             ← admin (layout séparé)
│  ├─ global-not-found.tsx   ← 404 des URL inconnues
│  └─ api/{checkout, webhooks/stripe, keystatic}
├─ components/{layout, product, cart, sections, ui}
└─ lib/
   ├─ content.ts             ← lit content/ et le convertit vers les types de l'app
   ├─ types.ts               ← types de l'app (indépendants du stockage)
   ├─ catalog.ts             ← API de lecture utilisée par les pages
   ├─ content-validation.ts  ← règles de cohérence (lancées au build)
   └─ commerce/              ← panier, argent, checkout, commandes, emails, Stripe
tests/                       ← Vitest (lancés par `pnpm build`)
```

**Découplage** : les composants ne connaissent que `src/lib/types.ts`. Changer de
système d'édition (autre CMS, base de données…) ne demanderait de réécrire que
`src/lib/content.ts`.

## Catalogue

- **Catégories** (Illustrations, Stickers, Marque-pages, Coloriages, Livres) : 1er niveau
  de navigation, `/categories/<slug>`. Elles portent les **blocs d'informations par
  défaut** (caractéristiques, livraison) hérités par leurs produits.
- **Collections** : 2e niveau, `/collections/<slug>`, affichées comme sous-filtres.
- **Produits** : `/products/<slug>` (mêmes adresses que l'ancien site Medusa). Une option
  (Format, Taille…) avec un ou plusieurs choix ; identifiant de choix dérivé du libellé.
- 85 produits, 132 images migrés depuis le site Medusa d'origine.

## Flux d'achat

1. **Fiche produit** : choix, puis ajout au panier (`localStorage`, clé `slug` + `variantId`).
2. **Passer commande** : `POST /api/checkout`. Le serveur **relit prix et disponibilité
   dans `content/`** (le prix envoyé par le navigateur est ignoré). Il calcule ensuite les frais
   de port : tarifs + seuil de gratuité, ou livraison incluse si tout le panier l'inclut.
3. **Stripe Checkout** : adresse, livraison, code promo, paiement.
4. **Webhook** : emails client et boutique, puis le paiement Stripe est marqué
   (`metadata.order_notified`) pour ne jamais envoyer deux fois. Le n° `CMD-AAMMJJ-XXXXX`
   est écrit en description du paiement.
5. **Retour** sur `/commande/confirmation` : le panier est vidé.

`next.config.ts` embarque `content/**` dans la fonction `/api/checkout`
(`outputFileTracingIncludes`), puisqu'elle lit les fichiers à l'exécution.

## Rendu

- Toutes les pages sont générées au build ; `dynamicParams = false` → vraies 404.
- `/keystatic` et `/api/*` sont les seules routes dynamiques.
- Images servies par `next/image` (AVIF/WebP à la bonne taille). L'image principale de la page
  (1er bandeau, 1re photo d'une fiche) passe par `imagePriority` : `fetchPriority="high"`.

## Admin Keystatic : deux particularités

- **Images d'une fiche** : Keystatic cherche l'image d'une fiche de collection dans
  `<dossier>/<adresse de la fiche>/` (ex. `/images/pages/a-propos/…`). Rangée ailleurs,
  il la croit absente et refuse d'enregistrer : `content-validation.ts` le vérifie. Les
  pages uniques (accueil) n'ont pas de sous-dossier. À l'enregistrement, Keystatic
  renomme lui-même les images d'après leur place dans la fiche (`sections/0/value/image/src.jpg`).
- **Correctif `patches/@keystatic__core@0.6.10.patch`** (`pnpm patch`, appliqué à
  l'installation) : quand « Sauvegarder » est bloqué par un champ invalide, une alerte
  liste les champs à corriger (« Sections de la page › n° 1 › Bandeau d'ouverture ›
  Image : champ obligatoire vide ») ; sans lui, l'erreur n'apparaît que dans la
  console. À reporter si on met à jour `@keystatic/core` (pnpm prévient s'il ne
  s'applique plus).

## Accessibilité (objectif WCAG 2.2 AA)

| Sujet | Mise en œuvre |
| --- | --- |
| Clavier | lien « Aller au contenu », focus visible, ordre logique |
| Panier | `<dialog>` natif modal : focus piégé, Échap ou clic sur le fond (`closedby`), focus rendu ; ses annonces sont faites dans le panneau (le reste de la page est inerte) |
| Annonces | `role="status"` : ajout au panier, prix mis à jour, quantités |
| Menu mobile | popover natif (`popovertarget`) : Échap, clic à côté, focus rendu ; polyfill chargé seulement si l'API manque |
| Formulaires | choix = vrais boutons radio dans `fieldset`/`legend` |
| Structure | un seul `h1`, niveaux sans saut, landmarks |
| Navigation | `aria-current` (menu, fil d'Ariane, catégories, collections) |
| Images | textes alternatifs saisis dans l'admin ; décor en `aria-hidden` |
| Contrastes | texte ≥ 4,5:1, bordures de contrôles ≥ 3:1 (`theme.css`) |
| Mouvement | `prefers-reduced-motion` respecté, pas d'autoplay |
| Contrastes élevés | choix coché / catégorie active soulignés (le fond disparaît en `forced-colors`) |
| Cibles | ≥ 44 px (`min-h-11`, `size-11`) |

Responsive vérifié à 320, 390, 768 et 1440 px.

## Choix assumés

- **Frais de port fixes** (5 tarifs max), pas de calcul transporteur.
- **Pas de gestion de stock** (impression à la demande) : « Disponible » à décocher à la main.
- **Commandes dans Stripe** : pas d'interface de suivi dédiée (cf. PLAN phase 3).
