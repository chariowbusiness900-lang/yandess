# Yandess

> **TL;DR pour une IA (EN)** : Yandess is a static site of 12 simple free tools (loan, percentage, age, BMI, QR code, password, word counter, converter, compound interest, calories, photo compressor, date). French first, English under `/en/`. Source lives in `src/`; `node build.mjs` generates every page at the repo root; a GitHub Action runs it on each push and Cloudflare Pages deploys. **Never edit generated files. Keep every page one self-contained HTML file, no external requests, no libraries, no images.** Read the rules below before changing anything.

Des outils simples, pour tout le monde. Gratuit, sans compte, rapide sur téléphone, même avec une petite connexion (cible : Togo et Afrique de l'Ouest). Site en ligne : https://yandess.pages.dev

Propriétaire : Mide (MEPEA SERVICE, Lomé). Il construit avec l'aide d'IA et ne code pas lui-même : **explique simplement, ne lui demande jamais de toucher à un fichier généré, et fais le travail de bout en bout.**

---

## 1. Règles d'or (à respecter à chaque modification)

**Vitesse (priorité n°1)**
- Une page = **un seul fichier HTML** avec le CSS et le JS intégrés. Une visite = une requête.
- **Zéro** image, **zéro** police externe (pas de Google Fonts), **zéro** bibliothèque, **zéro** CDN. Polices = celles du téléphone.
- Budget : une page reste sous **12 Ko compressés** (`gzip -9 -c page.html | wc -c`). Aujourd'hui : 7 à 10 Ko.
- Aucune requête réseau au chargement. Seule exception : le convertisseur de devises demande les taux du jour après affichage, avec un délai maximum de 5 s et des taux de secours.
- Pas d'animation d'apparition (le contenu doit être visible tout de suite). Pas de `filter`, pas de flou, pas d'ombres douces coûteuses.

**Respect de l'utilisateur**
- Pas de compte, pas d'email, pas de cookie, pas d'analytics, pas de publicité. Tout se calcule sur l'appareil. Les photos et mots de passe ne quittent jamais l'appareil.
- Gratuit.
- **Pas de mode hors ligne** (décision de Mide) : aucun service worker, aucune mise en cache côté navigateur. En revanche l'**installation est recommandée** : bouton « Installer Yandess » sur l'accueil (Android : invite native ; iPhone : explication « Partager puis Sur l'écran d'accueil »).

**Langue et ton**
- Français d'abord, tutoiement, phrases courtes, mots simples (« ma mère doit comprendre sans explication »). Anglais en `/en/`.
- Typographie : apostrophe courbe `’`, guillemets `« »` en français, `“ ”` en anglais.
- Ne jamais inventer un chiffre officiel (taux, loi). Si tu n'es pas sûr : écris « vérifie » dans le texte. Les taux d'intérêt des exemples sont des exemples.

**Design**
- Couleurs : blanc `#fff`, blanc cassé `#f4f2ee`, noir `#0b0b0c`, rouge `#e2231a`. Aucune autre couleur.
- Style : épuré, gros titres noirs très gras, un accent rouge, ombres **dures** décalées (jamais floues), bords arrondis.
- **Icônes = emojis simples** dans une pastille (voir `src/icons.mjs`). Choisis des emojis anciens (Unicode 7 ou avant) pour qu'ils s'affichent sur les vieux Android. Ne remets ni icônes 3D ni images : c'est testé, c'était trop lourd.
- Mobile d'abord (tester à 390 px de large).

---

## 2. Comment le site est publié (rien à faire à la main)

1. Modifier un fichier dans `src/` (ou `build.mjs`) puis pousser sur `main`.
2. GitHub Actions (`.github/workflows/build.yml`) installe `esbuild`, lance `node build.mjs`, et le robot `yandess-bot` commite les pages générées (« Site régénéré automatiquement »).
3. Cloudflare Pages voit le commit et republie. Réglages Cloudflare : framework **None**, commande de build **vide**, dossier de sortie **`/`**.

À savoir :
- Le robot ajoute un commit après le tien : fais `git pull` avant ton prochain push.
- **Tout ce qui est à la racine sauf `src/`, `build.mjs`, `package.json`, `README.md`, `.github/` est généré** (`index.html`, `en/`, les dossiers d'outils, `sitemap.xml`, `robots.txt`, `404.html`, `sw.js`, `_headers`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`). `.build-manifest.json` liste ces fichiers ; le build les efface et les recrée.
- Sans `esbuild` le build marche quand même (pages non minifiées).
- Les icônes d'installation (`icon-192.png`, `icon-512.png`) sont **dessinées par `build.mjs`** (fond noir, Y blanc, point rouge). Il n'y a aucun fichier binaire dans `src/`.
- Le domaine est `https://yandess.pages.dev`. Pour un autre domaine : variable d'environnement `SITE_URL` ou constante `BASE` dans `build.mjs`.

## 3. Carte du dépôt

| Fichier | Rôle |
|---|---|
| `src/data.mjs` | **Tous les textes** (FR et EN) : titres, questions fréquentes, pages d'exemples, accueil, à propos |
| `src/icons.mjs` | Un emoji par outil + le favicon |
| `src/css/style.css` | Tout le design. Le build retire les règles inutiles page par page |
| `src/js/core.js` | Petits outils communs `Y` (nombres, dates, boutons, copier) |
| `src/js/<outil>.js` | La logique d'un outil (12 fichiers) |
| `build.mjs` | Fabrique toutes les pages. Aucune dépendance obligatoire |
| `.github/workflows/build.yml` | Lance le build à chaque push |

Pages produites : accueil FR/EN, 12 outils × 2 langues, 35 pages d'exemples FR, à propos FR/EN, sitemap avec hreflang.

---

## 4. Ajouter ou modifier un outil

1. **Textes** : dans `src/data.mjs`, ajouter l'identifiant dans `ORDER` (l'ordre = l'importance, le premier est mis en vedette sur l'accueil), dans `ICON` et `JS`, puis un bloc dans `TOOLS` :
   - `kw` : mots de recherche pour le filtre de l'accueil (sans accents).
   - `rel` : 4 outils liés (maillage interne).
   - `fr` et `en` : `slug`, `name`, `q` (la question en une ligne affichée sur la tuile), `title` (60 caractères max), `desc` (155 max), `h1`, `lead`, `how` (3 ou 4 étapes), `faq` (liste de paires question, réponse).
   - `presets` (FR uniquement) : voir section 5.
2. **Icône** : un emoji dans `EMOJI` (`src/icons.mjs`).
3. **Logique** : créer `src/js/<outil>.js` :
   ```js
   Y.run(function(app, P){ /* app = la zone #app, P = valeurs préremplies (window.YP) */ });
   ```
   Aides disponibles dans `core.js` : `Y.t(fr,en)` (texte selon la langue), `Y.f(n,decimales)` (nombre formaté), `Y.num(texte)` (lit un nombre tapé avec espaces ou virgule), `Y.inp(id,label,valeur,unite,{e:unite,m:'numeric'})` (champ), `Y.seg(el,[[cle,label]],courant,callback)` (boutons de choix), `Y.copy(texte,bouton)`, `Y.today()`, `Y.iso(date)`, `Y.pd('AAAA-MM-JJ')`, `Y.ymd(a,b)`, `Y.days(a,b)`, `Y.wd(date)`.
   - Utiliser les classes de `style.css` (`.res` panneau noir de résultat, `.big`, `.kv` tuiles, `.seg`, `.btn`, `.msg`, `.err`, `.chips`).
   - Ne jamais injecter du texte tapé par l'utilisateur avec `innerHTML` sans l'échapper.
   - Un seul fichier, pas de dépendance, ES2017 maximum.
4. Tester (section 6), puis pousser.

## 5. Pages d'exemples (référencement longue traîne)

Chaque `presets` crée une page `/<outil>/<slug>/` qui ouvre le même outil, déjà rempli, avec son propre titre et sa propre phrase. Cible : les petites phrases précises que les gens tapent vraiment (« prêt moto », « TVA 18 % Togo », « convertir FCFA en euros »), surtout en FCFA, pour le Togo et l'Afrique de l'Ouest.

Format :
```js
{ s:`slug`, t:`Titre 60 car. | Yandess`, h1:`La vraie question`, lead:`1 ou 2 phrases`, d:`Description 155 car.`, v:{ /* valeurs préremplies */ } }
```
Les clés de `v` dépendent de l'outil (voir `P.` dans son fichier JS ; exemple prêt : `a` montant, `n` mois, `t` taux, `b` mensualité, `md:'b'`).

Écris comme un humain : pas de bourrage de mots-clés, des chiffres réalistes, aucune promesse. Les volumes de recherche n'ont pas été mesurés : à vérifier dans Google Search Console.

---

## 6. Tester avant de pousser

```bash
npm install                      # installe esbuild (facultatif)
OUT=/tmp/site node build.mjs     # génère dans /tmp/site sans toucher au dépôt
python3 -m http.server 8000 -d /tmp/site
```
Vérifier : aucune erreur dans la console du navigateur, chaque outil donne le bon résultat (comparer avec un calcul à la main), la page reste sous 12 Ko compressés, la page s'affiche bien à 390 px. Playwright (Chromium) marche bien pour tester. Le QR Code se vérifie en décodant l'image avec `cv2.QRCodeDetector` (OpenCV). Valeurs de référence : prêt 500 000 sur 12 mois à 10 % = 43 958 par mois ; 10 000 par mois à 5 % pendant 5 ans = 680 061 ; 100 °C = 212 °F ; 1 euro = 655,957 FCFA (fixe).

## 7. Pousser sans `git` (IA qui n'a que l'API GitHub)

Méthode éprouvée : pour chaque fichier `POST /git/blobs` (contenu en `utf-8`), puis `POST /git/trees` (avec `base_tree`), `POST /git/commits`, `PATCH /git/refs/heads/main`. Contrôle : `git hash-object fichier` en local doit donner exactement le `sha` renvoyé pour le blob. Astuce : écrire les sources avec peu de guillemets doubles et d'antislashs rend l'envoi bien moins risqué. Ensuite, vérifier dans l'onglet Actions que le workflow est vert.

## 8. Pièges connus

- **`sw.js` est volontairement un nettoyeur** : d'anciennes versions du site avaient un service worker (hors ligne). Ce fichier efface leur cache et se supprime, pour que les anciens visiteurs voient bien la dernière version. Ne pas le supprimer avant plusieurs mois, et ne **pas** réenregistrer de service worker.
- **Taux de change** : seuls XOF/XAF ↔ EUR sont exacts (parité fixe). Les autres sont indicatifs tant que la mise à jour en ligne échoue.
- **Impression du QR Code** : le CSS d'impression utilise `:has()`. Sur un vieux navigateur, la page entière s'imprime (sans gravité).
- **HEIC (iPhone)** : l'outil photo ne lit pas ce format sur tous les navigateurs.
- `content-visibility` est utilisé sur `.doc` et `.rel` pour accélérer l'affichage.

## 9. Idées à faire

- Domaine personnel (puis `SITE_URL`).
- Image de partage (`og:image`) en PNG léger.
- Google Search Console : envoyer `sitemap.xml`, regarder quelles pages d'exemples marchent, en créer d'autres sur le même modèle.
- Pages d'exemples en anglais.
- Nouveaux outils : toujours un seul fichier JS, une vraie question que les gens se posent toute leur vie.

## 10. Historique

- v1 : accueil + 3 outils (vert et orange, emojis).
- v2 : 12 outils, FR/EN, 35 pages d'exemples, charte blanc / noir / rouge, icônes 3D (trop lourdes).
- v3 : vitesse maximale. Pages autonomes (CSS et JS intégrés), plus de police externe, plus de fichiers séparés, emojis à la place des icônes 3D, CSS allégé page par page, préchargement au toucher.
- v3.1 : plus de hors ligne ; bouton « Installer Yandess » sur l'accueil, manifeste et icônes d'installation générées, nettoyage des anciens service workers.
