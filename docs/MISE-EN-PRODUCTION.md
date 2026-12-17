# Mise en production : liste à cocher

Le code est prêt (revue du 02/12/2026). Il reste des décisions de contenu et des
réglages de services, à faire dans cet ordre.

## 1. Contenu (admin `/keystatic`, en local ou sur la preview)

- [x] **Tarifs de livraison** : validés (Lettre suivie 4,50 €, Colissimo 7,90 € offert dès 60 €).
- [x] **Dans tes parvis** : inversion corrigée (A4 12,50 €, A3 18,50 €).
- [x] **Le courrier suspendu** : prix de la description (Solo 12,50 €, Duo 20 €, tarifs France).
- [x] **Catégorie « Coloriages »** : créée lors de la migration, à valider.
- [x] **Mentions légales** : relecture par Sasa (éditrice, adresse, hébergeur).
- [ ] *(Optionnel)* descriptions des images produits, plus précises que « … — visuel 2 ».

## 2. Stripe (mode **live**)

- [ ] Compte activé (informations légales, IBAN de versement).
- [ ] Settings → Payment methods : moyens de paiement actifs (CB, Apple Pay…).
- [ ] Settings → Branding : logo et couleurs (page de paiement et reçus).
- [ ] Settings → Customer emails : reçus de paiement activés.
- [ ] Settings → Public details : libellé sur le relevé bancaire (ex. `SAPOESIE`).
- [ ] Developers → Webhooks → endpoint **live** `https://www.sapoesie.fr/api/webhooks/stripe`,
      événements `checkout.session.completed` et `checkout.session.async_payment_succeeded`.

## 3. Resend (emails de commande)

- [x] Domaine `sapoesie.fr` ajouté et vérifié (enregistrements DNS chez le registrar).

## 4. Admin en production (Keystatic + GitHub)

- [ ] Compte GitHub pour Sasa, ajoutée comme collaboratrice du repo.
- [ ] App GitHub Keystatic créée (procédure guidée : `docs/CONTENU.md`), avec l'URL de
      production autorisée (`https://www.sapoesie.fr`).
- [x] Repo passé en **public** : Vercel déploie alors les commits de la responsable sans
      siège payant (voir `docs/CONTENU.md`).
- [ ] Sans ces variables, `/keystatic` est volontairement désactivé en production (404).

## 5. Vercel

- [ ] Équipe passée en **Pro** (usage commercial).
- [ ] Fusion de `refonte-boutique` dans `main` (= déploiement de production).
- [ ] Projet → **Analytics** et **Speed Insights** : cliquer *Enable* (le code est déjà
      en place, rien n'est envoyé tant que ce n'est pas activé). Sans cookie : pas de bandeau.
- [ ] Variables d'environnement, **environnement Production** :

| Variable | Valeur |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.sapoesie.fr` (Production uniquement) |
| `STRIPE_SECRET_KEY` | clé `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` de l'endpoint **live** |
| `RESEND_API_KEY` | clé Resend |
| `EMAIL_FROM` | `SaPoésie <commandes@sapoesie.fr>` (domaine vérifié) |
| `EMAIL_SHOP_OWNER` | `ratsimbarisonsarindra@gmail.com` |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` + 4 `KEYSTATIC_*` | cf. étape 4 |

  Les previews gardent les clés Stripe **test** (variables scope Preview).

## 6. Bascule du domaine

- [ ] Vercel → Domains : ajouter `www.sapoesie.fr` et `sapoesie.fr` (redirigé vers `www`).
- [ ] Chez le registrar : DNS vers Vercel (Vercel indique les enregistrements).
- [ ] Les anciennes adresses sont redirigées automatiquement (`next.config.ts` → `redirects`).

## 7. Après la mise en ligne

- [ ] Une vraie commande de quelques euros, puis remboursement : paiement, emails, Stripe.
- [ ] Google Search Console : propriété `sapoesie.fr` + envoi de `/sitemap.xml`.
- [ ] Partage d'un lien (WhatsApp, Instagram) pour vérifier l'image d'aperçu.
- [ ] **Export des commandes Medusa** (historique, compta) dès que l'ancien site répond,
      puis arrêt du service Render. L'ancien projet Sanity pourra être supprimé.
