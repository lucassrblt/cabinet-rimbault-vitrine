# Le socle commun des trois sites

*30/11/2026.* Le client verra **trois sites complets** : la Galerie (en ligne), le Registre et la Vitrine. Ils partagent la marque et la logique, et ne diffèrent que par la **mise en page** et les **fonctionnalités**.

## Ce qui est commun (`src/socle/`, `src/lib/`)

| Fichier | Rôle |
|---|---|
| `src/socle/marque.css` | Palette (murs, encre, grenat), piles de polices, courbes de mouvement, sur `:root`. **Aucun site ne redéfinit ces couleurs.** |
| `src/socle/polices.ts` | Host Grotesk et Newsreader 300, posées sur `<html>`. |
| `src/socle/donnees.ts` | Biens triés (`listViews`), offre publiée, photo d'accrochage, avis Google, petites mises en forme. |
| `src/socle/vendre.ts` | Déroulé d'une vente, états du bien. |
| `src/socle/contact/sujets.ts` | Objets du formulaire et validation. |
| `src/socle/contact/useFormulaireContact.ts` | Tout le comportement du formulaire de contact, sans style. |
| `src/socle/estimation/useTunnelEstimation.ts` | Tout le comportement du tunnel d'estimation (6 questions, brouillon, historique, focus, envoi), sans style. |
| `src/socle/actions/` | Server Actions `envoyerContact` et `submitEstimation`. |
| `src/socle/versions.ts` | Les trois sites, leur parti pris, et `liensDe(racine)` pour les adresses internes. |
| `src/socle/SelecteurVersion.tsx` | Barre de présentation pour passer d'un site à l'autre sur la même page (`NEXT_PUBLIC_SELECTEUR_VERSIONS=on`, **jamais en production**). |
| `src/lib/…` | API, formatage des biens, DPE/GES, honoraires, SEO, légal : inchangés. |

## Ce qui est propre à chaque site

- **Galerie** : routes `src/app/(galerie)/`, habillage `src/variantes/galerie/`.
- **Registre** : routes `src/app/v/registre/`, habillage `src/variantes/registre/`.
- **Vitrine** : routes `src/app/v/vitrine/`, habillage `src/variantes/vitrine/`.

Chaque site a son analyse concurrentielle dans `docs/concurrence/<site>.md`. La Galerie et la Vitrine vérifient chacune leurs photos en ligne (requête HEAD) : à remonter dans le socle si le client garde l'une des deux.

Les pages légales (honoraires, mentions, confidentialité) restent communes, à la racine.

## Règles pour un nouvel habillage

1. Liens internes : toujours via `liensDe(racine)`, jamais en dur.
2. Formulaires : brancher `useTunnelEstimation` / `useFormulaireContact`, ne dessiner que les champs.
3. Couleurs : seulement les variables de `marque.css` (DPE/GES exceptés : échelle officielle 2021).
4. Mêmes règles que la Galerie : photos en vraie couleur, aucune animation sur les images, `prefers-reduced-motion`, un seul `h1`, accessibilité AA, de 320 à 1440 px. Rien d'inventé.
5. Métadonnées : `robots: { index: false }` dans le layout du site tant que le client n'a pas choisi (`robots.txt` ferme aussi `/v/`).

## Lancer la démonstration en local

Le layout racine affiche la barre de sélection si `NEXT_PUBLIC_SELECTEUR_VERSIONS=on`. Avec l'API factice (5 biens réels) :

```bash
node e2e/mock-api.mjs
```

```bash
PUBLIC_API_URL=http://127.0.0.1:3101/api/public PUBLIC_API_KEY=e2e-test-key NEXT_PUBLIC_SELECTEUR_VERSIONS=on npx next dev -p 3005
```
