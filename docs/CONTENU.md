# Modifier le contenu

Tout le contenu (produits, catégories, collections, pages, réglages) se gère depuis
l'**admin : `/keystatic`**. Les modifications sont enregistrées dans des fichiers du repo :

```
content/
├─ settings.yaml          nom, menus, email, réseaux, tarifs de livraison
├─ homepage.yaml          sections de la page d'accueil
├─ pages/*.yaml           à propos, CGV, mentions légales…
├─ categories/*.yaml      Illustrations, Stickers, Marque-pages, Coloriages, Livres
├─ collections/*.yaml     sous-ensembles (ex. « Des filles et des fleurs »)
└─ products/<slug>.md     un fichier par produit (infos en en-tête + description)
public/images/
├─ products/<slug>/       images des produits
└─ pages/                 photos des pages
```

## Comment ça marche

| | En local (`pnpm dev`) | En production |
| --- | --- | --- |
| Adresse | http://localhost:3000/keystatic | https://www.sapoesie.fr/keystatic |
| Connexion | aucune | compte GitHub (collaborateur du repo) |
| « Sauvegarder » | écrit les fichiers sur le disque | crée un commit sur GitHub |
| Mise en ligne | après ton commit/push | automatique : Vercel redéploie (~1 min) |

Sans base de données : l'historique complet des modifications est dans Git, et on peut
revenir en arrière à tout moment.

## Mettre en place l'accès de la responsable (une fois)

1. La responsable crée un compte GitHub (double authentification activée) ; on l'ajoute
   comme **collaboratrice** du repo (*Settings → Collaborators*).
2. **Vercel** ne déploie les commits d'une autre personne que si le repo est **public**,
   ou si cette personne est membre de l'équipe Vercel (siège payant en Pro). Chaque
   « Sauvegarder » de l'admin est un commit à son nom : sans ça, ses modifications
   arrivent sur GitHub mais jamais sur le site.
3. Dans `.env.local` : `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=proprietaire/nom-du-repo`, puis
   `pnpm dev` et ouvrir `localhost:3000/keystatic` (Keystatic redirige vers `127.0.0.1`).
   Formulaire : laisser « organization » vide, et mettre l'URL de production
   (`https://www.sapoesie.fr`) dans l'URL déployée, sinon la connexion en production
   échouera. Keystatic crée l'app GitHub et écrit les 4 variables `KEYSTATIC_*` dans `.env`.
4. Installer l'app sur le repo (lien proposé, « Only select repositories »). Une seule
   tentative suffit : en cas d'erreur, relancer `pnpm dev` plutôt que recréer une app.
5. Ajouter les 5 variables dans Vercel (*Settings → Environment Variables*, environnement
   **Production** seulement : les adresses de preview changent à chaque déploiement),
   puis redéployer.
6. La responsable se connecte sur `/keystatic` avec son compte GitHub et autorise l'app
   à la première connexion.

## Ajouter un produit

Admin → **Produits** → **Ajouter** :
- **Nom** (l'adresse URL est générée automatiquement, ne plus la changer ensuite)
- **Catégorie**, éventuellement **Collections**
- **Images** : la première sert de vignette. Remplir la *description de l'image*
  (accessibilité : « Illustration Psaume 23 encadrée dans un salon »).
- **Prix et choix** : un choix par format/taille (ex. A5 / A4 / A3). Pour un produit
  sans option, un seul choix avec le libellé vide.
- **Blocs d'informations** : laisser vide pour reprendre ceux de la catégorie
  (caractéristiques, livraison…), ou en saisir de spécifiques.
- **Description** : l'éditeur à gauche (gras, listes, liens).

Autres réglages utiles : **Visible sur le site** (brouillon), **Mis en avant sur
l'accueil**, **Disponible** (par choix), **Prix barré**, **Frais de port inclus**.

> ⚠️ Ne pas renommer le libellé d'un choix (ex. « A4 ») d'un produit en ligne : il sert
> d'identifiant dans les paniers en cours.

## Pages et sections

Chaque page est une pile de **sections** (bouton *Add*, glisser-déposer pour réordonner) :

| Section | Usage |
| --- | --- |
| Bandeau d'ouverture | `split` (texte + image), `editorial` (grand titre centré + photo large), `arch` (photo en arche) |
| Texte + image | photo en arche, petite fiche optionnelle (ex. Origine : Madagascar) |
| Texte | standard ou « titre à gauche », intro mise en avant, sommaire (CGV) |
| Citation / verset | encadré ou bandeau pleine largeur |
| Produits | grille, carrousel ou mosaïque ; mis en avant, récents, catégorie, collection ou sélection |
| Catégories de la boutique | les catégories en arches (accueil) |
| Offres | 2 ou 3 « vitraux » avec image, texte et lien |
| Manifeste | une lettre signée avec cachet + les valeurs |
| Grande phrase / Valeurs | variantes plus simples |
| Appel à l'action | bloc foncé avec bouton |

Dans les titres, `*un mot*` s'affiche en italique (accent typographique).

## Référencement et partage

Chaque page génère automatiquement son titre (« Nom de la page | SaPoésie »), sa
description, son adresse canonique et son image de partage (réseaux sociaux, WhatsApp…) :

| Page | Description | Image de partage |
| --- | --- | --- |
| Accueil | Accueil → *Description pour Google* | image par défaut (`public/images/og-default.jpg`) |
| Pages | Pages → *Description pour Google* | 1re photo de la page |
| Catégories | Catégories → *Description* | vignette du produit le plus récent |
| Collections | *Description*, sinon générée (nombre et noms des produits) | 1re image de la collection |
| Produits | accroche + nom + choix et prix (toujours unique) | 1re image du produit |

Pour soigner une description de produit, il suffit d'écrire une accroche plus précise.

## Garde-fous

`pnpm test` (lancé en CI sur chaque commit) vérifie : images présentes, catégories et
collections existantes, prix valides, pas de choix en double, adresses réservées… Si
une modification casse quelque chose, le déploiement échoue et le site en ligne reste
sur la version précédente.
