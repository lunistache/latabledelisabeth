# D'Elizia – L'Italie à votre table

Site vitrine d'Élisabeth Marques, cheffe italienne à domicile à Versailles.
Refonte du site Wix `marqueselisabeth.wixsite.com/latabledelisabeth` en site statique, rapide et responsive.

## Structure

```
src/pages/       Les pages (une par fichier). Métadonnées SEO en commentaire en tête de fichier.
src/partials/    head, en-tête et pied de page communs à toutes les pages
src/static/      favicon.svg
assets/css/      style.css (toute l'identité visuelle, variables en haut du fichier)
assets/js/       main.js (menu mobile, animations, formulaire)
assets/img/      images optimisées (AVIF + WebP, 3 tailles) + dims.json
assets/fonts/    Cormorant Garamond & Jost, auto-hébergées (pas d'appel à Google)
build.mjs        script de build, sans dépendance
dist/            le site généré, c'est ce dossier qu'on met en ligne
```

## Générer le site

Prérequis : Node.js 18 ou plus.

```bash
node build.mjs
```

Pour prévisualiser : `npx serve dist`, puis ouvrir http://localhost:3000.
Ouvrir `dist/index.html` en double-cliquant marche aussi.

Dans les pages, une image s'écrit `<pic src="nom-image" alt="…" sizes="…">`. Le build la transforme en `<picture>` responsive.

## Avant la mise en ligne

1. **Domaine** : renseigner `SITE_URL` en haut de `build.mjs` (ex. `https://www.delizia-versailles.fr`). Cela active les URL canoniques, les images de partage absolues, `sitemap.xml` et `robots.txt`.
2. **Formulaire de contact** : sans configuration, il ouvre la messagerie du visiteur avec la demande pré-remplie. Pour recevoir les demandes directement par e-mail :
   - créer un formulaire gratuit sur [Formspree](https://formspree.io) (ou Web3Forms, Netlify Forms…) ;
   - coller l'URL obtenue dans `data-endpoint="…"` de `src/pages/contact.html`.
3. **Mentions légales** : compléter les champs surlignés en jaune dans `src/pages/mentions-legales.html` (statut, SIRET, adresse, hébergeur).

## Hébergement

**En ligne actuellement :** https://lunistache.github.io/latabledelisabeth/
Chaque `git push` sur `main` reconstruit et redéploie le site automatiquement (GitHub Actions, `.github/workflows/deploy.yml`). Le dossier `dist/` n'est pas versionné.
Si un nom de domaine est acheté plus tard, mettre à jour `SITE_URL` dans `build.mjs` et configurer le domaine dans *Settings → Pages* du dépôt.

Autres options :

Le dossier `dist/` est un site 100 % statique, qui s'héberge gratuitement sur Netlify, Vercel, Cloudflare Pages ou GitHub Pages. On peut aussi l'envoyer en FTP chez n'importe quel hébergeur (OVH, o2switch…).
Configurer `404.html` comme page d'erreur.

## Ajouter ou changer une image

Les originaux ne sont pas dans le projet, car ils sont trop lourds (jusqu'à 30 Mo pièce sur Wix). Pour une nouvelle photo :

- l'exporter en AVIF et WebP en largeurs 480, 960 et 1600 px, nommées `nom-480.avif`, `nom-960.webp`, etc. ;
- ajouter son entrée dans `assets/img/dims.json`.
