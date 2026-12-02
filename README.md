# ALTITO — site vitrine

Site d'ALTITO (pizza, pâtes et vin, casher, Tours Azrieli, Tel-Aviv), en hébreu, anglais et français.
Site statique : HTML, CSS et JavaScript, sans framework ni étape de build.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page |
| `style.css` | Design (couleurs, mise en page, animations) |
| `data.js` | **Contenu** : menu, prix, descriptions, horaires, liens (commande, Instagram, apps) |
| `i18n.js` | Textes de l'interface dans les 3 langues |
| `app.js` | Roulette des pizzas, machine à pâtes, onglets, changement de langue, horaires |
| `img/` | Photos optimisées (WebP) et logos |

## Modifier le contenu

- **Prix, plats, descriptions** : `data.js`. Chaque plat a `name` et `desc` en `he`, `en` et `fr`.
- **Lien « Commander »** : `orderUrl` dans `data.js` (pointe aujourd'hui vers la boutique BringIt).
- **Horaires** : `hours` dans `data.js` (0 = dimanche … 6 = samedi, `null` = fermé).
- **Nouvelle photo de pizza ou de pâtes** : image ronde détourée, carrée, en `img/pizza-<id>.webp` ou `img/pasta-<id>.webp`.

## Tester en local

```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000.

## Mise en ligne

N'importe quel hébergeur statique convient (Netlify, Vercel, GitHub Pages, Cloudflare Pages) : publier le dossier tel quel.
