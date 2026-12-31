# Site du Cabinet Rimbault

Next.js léger : les pages sont des composants React rendus à la fabrication, sans React envoyé au visiteur. Les animations sont de petits scripts dans `public/js`.

```bash
npm install
npm run annonces                   # lit les biens de l'agence ; à faire avant le premier dev
MAINTENANCE_MODE=off npm run dev   # sans ce réglage, le mur est fermé
npm run build                      # lit les biens, fabrique, puis teste ; un échec bloque la mise en ligne
```

## Le mur « Site en cours de développement »

`src/proxy.ts` couvre toutes les adresses, fichiers compris. Deux variables sur Netlify :

- `MAINTENANCE_MODE` : seul `off` ouvre le site. Toute autre valeur, **ou l'absence de la variable**, le laisse fermé.
- `MAINTENANCE_BYPASS_TOKEN` : `?preview=<jeton>` montre le site pendant 30 jours sur l'appareil. Sans cette variable, personne n'entre.

Mur fermé, rien n'est indexé par Google.

## Les biens

`scripts/annonces.mjs` lit l'API de l'agence à chaque fabrication, réduit les photos et écrit `src/donnees/annonces.json` et `public/photos/biens/`. Ces deux chemins ne vont **jamais** dans le dépôt, qui est public.

- `PUBLIC_API_URL` et `PUBLIC_API_KEY` : à régler chez l'hébergeur, pour la fabrication **et** pour les fonctions (formulaires). La clé n'entre dans aucune page.
- `ANNONCES_FICHIER=<export.json>` : lit un export de la base à la place, pour travailler sans l'API.
- API en panne, clé refusée ou aucune annonce : la fabrication échoue et le site en ligne reste tel quel.
- Un bien modifié dans l'admin apparaît à la fabrication suivante. L'agent la lance avec « Mettre le site à jour » : l'admin appelle un lien de fabrication (« build hook ») de l'hébergeur.
- `public/mise-a-jour.json`, écrit à chaque fabrication, ne contient que la date des annonces. L'admin le lit pour dire si le site est à jour : il passe donc le mur.
- Ouvrir une fiche de l'API ajoute une vue à son compteur : une fiche inchangée depuis moins d'un jour n'est pas relue.
- Un champ vide est calculé ou masqué. La fabrication écrit ce qui manque, bien par bien.
- « Nos dernières ventes » s'affiche à partir de trois ventes réelles.

## Les formulaires

Tous passent par `src/pages/api/demande.ts`, qui garde la clé et transmet à l'API de l'agence : `evaluation` pour une estimation, `contact` pour le reste. L'API enregistre la demande dans l'admin, puis écrit à l'agence. L'adresse de réception se règle là-bas (`AGENCY_NOTIFICATION_EMAIL`, sinon les réglages de l'admin), jamais ici. Si l'API ne répond pas, le visiteur est invité à appeler.

## Où changer quoi

- Annonces : dans l'admin de l'agence, jamais ici (voir « Les biens »). Leur traduction en textes du site : `scripts/traduire.mjs`.
- Photos du site : mettre l'original dans un dossier, puis voir `scripts/photos.mjs`. Une photo remplacée doit changer de nom (cache d'un an).
- Icône du site : `icon.svg`, `favicon.ico` et `apple-touch-icon.png` dans `public`, appelées par `src/composants/icones.tsx`. Changer la version (`?v=`) à chaque modification.
- Pages : `src/pages`. Styles : `src/styles`.

## Avant l'ouverture

- Envoyer une vraie demande depuis chaque formulaire et vérifier que l'e-mail arrive à l'agence.
- Remplacer les textes « à compléter », et les photos provisoires `bien1` et `bien12` (accueil, estimation).
