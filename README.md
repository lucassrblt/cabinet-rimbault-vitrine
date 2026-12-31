# Site du Cabinet Rimbault

Next.js léger : les pages sont des composants React rendus à la fabrication, sans React envoyé au visiteur. Les animations sont de petits scripts dans `public/js`.

```bash
npm install
MAINTENANCE_MODE=off npm run dev   # sans ce réglage, le mur est fermé
npm run build                      # fabrique, puis teste ; un test en échec bloque la mise en ligne
```

## Le mur « Site en cours de développement »

`src/proxy.ts` couvre toutes les adresses, fichiers compris. Deux variables sur Netlify :

- `MAINTENANCE_MODE` : seul `off` ouvre le site. Toute autre valeur, **ou l'absence de la variable**, le laisse fermé.
- `MAINTENANCE_BYPASS_TOKEN` : `?preview=<jeton>` montre le site pendant 30 jours sur l'appareil. Sans cette variable, personne n'entre.

Mur fermé, rien n'est indexé par Google.

## Où changer quoi

- Annonces : `src/donnees/annonces.ts`. Les 7 annonces actuelles sont inventées (`exemple: true`) : jamais indexées, absentes du plan du site.
- Photos : mettre l'original dans un dossier, puis voir `scripts/photos.mjs`. Une photo remplacée doit changer de nom (cache d'un an).
- Pages : `src/pages`. Styles : `src/styles`.

## Avant l'ouverture

- Les formulaires n'envoient rien : ils affichent un message.
- Remplacer les annonces d'exemple, les lignes « Vendus par notre agence » et les textes « à compléter ».
