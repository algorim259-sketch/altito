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

## Commande en ligne (WhatsApp)

Chaque plat a un bouton « + ». Le panier (bouton en haut, et barre fixe en bas sur mobile) envoie la commande au restaurant sur WhatsApp, en hébreu, avec les quantités et le total.

- Numéro qui reçoit les commandes : `whatsapp` dans `data.js` (format international sans « + », ex. `972557738980`). **À confirmer avec le restaurant.**
- Le panier est gardé dans le navigateur du client (localStorage).

## Brancher le domaine altito.co.il

1. Choisir l'adresse : `altito.co.il` (le site) et, par exemple, `commande.altito.co.il` pour BringIt si on la garde.
2. Dans GitHub : Settings → Pages → Custom domain → `altito.co.il` (GitHub crée un fichier `CNAME`), cocher « Enforce HTTPS ».
3. Chez le registrar du domaine : enregistrements A vers `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (et `www` en CNAME vers `algorim259-sketch.github.io`).
4. Remplacer `https://algorim259-sketch.github.io/altito/` par `https://altito.co.il/` dans `index.html` (balises `og:`, `canonical`, données structurées).

## Image de partage

`img/og.jpg` (1200 × 630) est générée à partir de `og-source.html` (capture d'écran de cette page).
