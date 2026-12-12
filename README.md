# Yandess

Des outils simples, pour tout le monde. Gratuit, sans compte, léger sur téléphone. Français d’abord, anglais en `/en/`.

## Comment ça se publie (rien à faire)

1. Tu (ou Claude) modifies un fichier dans `src/` et tu pousses sur `main`.
2. GitHub Actions lance `node build.mjs` : ça fabrique toutes les pages (FR, EN, pages d’exemples, sitemap, robots.txt…) à la racine du dépôt.
3. Cloudflare Pages voit le nouveau commit et republie tout seul.

**Réglages Cloudflare Pages** : framework « None », commande de build **vide**, dossier de sortie **`/`** (la racine). Domaine actuel : `https://yandess.pages.dev` (à changer dans `build.mjs`, variable `BASE`, quand le vrai domaine arrive).

## Où est quoi

| Dossier / fichier | Rôle |
|---|---|
| `src/data.mjs` | Tous les textes : titres, questions fréquentes, pages d’exemples (SEO longue traîne), FR et EN |
| `src/icons.mjs` | Les icônes 3D (SVG, rouge / noir / blanc) |
| `src/css/style.css` | Le design |
| `src/js/core.js` | Les petits outils communs (nombres, dates, boutons) |
| `src/js/<outil>.js` | La logique de chaque outil |
| `build.mjs` | Fabrique le site. Aucune dépendance |
| Le reste à la racine | **Généré** : ne pas modifier à la main |

## Ajouter un outil

1. Ajouter ses textes et son icône dans `src/data.mjs` et `src/icons.mjs` (et dans `ORDER`, `ICON`, `JS`).
2. Écrire `src/js/<outil>.js` avec `Y.run(function(app,P){ … })`.
3. Pousser. C’est tout.

Test local : `OUT=/tmp/site node build.mjs` puis un petit serveur sur `/tmp/site`.
