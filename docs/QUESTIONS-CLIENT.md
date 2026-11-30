# Questions pour Xavier Rimbault

*30/11/2026. Ce qu'il nous faut du cabinet, quelle que soit la version du site retenue. Les sources sont `npm run check:launch` (état du code) et `docs/galerie/AUDIT-SITE-EN-LIGNE.md` (06/11/2026).*

Chaque réponse lève un contrôle de mise en ligne. Une ligne marquée **à confirmer d'un mot** a déjà une valeur proposée : un « oui » suffit.

## 1. Bloquant : sans ces réponses, l'indexation reste fermée

| # | Question | Ce que l'on sait | Où cela va |
|---|---|---|---|
| 1 | Quel est votre **médiateur de la consommation** (nom, adresse, site) ? | Rien. C'est obligatoire pour tout professionnel qui vend à des particuliers. | `agency.ts › legal.mediator` |
| 2 | Quelle est l'**adresse du garant financier** (LLOYD'S France) ? Elle figure sur votre attestation de garantie. | Nom seul. | `agency.ts › legal.guarantorAddress` |
| 3 | Votre **barème d'honoraires** : est-ce bien celui-ci, depuis quelle date, et qui paie (vendeur ou acquéreur) ? | L'ancien site affiche un brouillon : 5 000 € TTC forfaitaires jusqu'à 100 k€, puis 5 / 4 / 3 / 2 % par tranche. Il porte deux dates contradictoires (2024 et 2026). En location, ce sont les plafonds légaux des trois zones, pas un tarif. | `honoraires.ts › feeSchedule` |
| 4 | Asnières est-elle en **zone très tendue** pour les honoraires de location ? Quelle part paie le bailleur ? | Vraisemblablement oui (zone A bis), donc 12 €/m² + 3 €/m² pour l'état des lieux. À vérifier sur le simulateur officiel. | idem |
| 5 | Quelle **adresse e-mail** publier : `xrimbault@numericable.fr`, ou une adresse sur le domaine (`contact@cabinet-rimbault.fr`, redirigée vers la première) ? | Nous recommandons l'adresse sur le domaine. | `agency.ts › email` |
| 6 | **Directeur de la publication** : Xavier Rimbault ? (À confirmer d'un mot : c'est de droit le président de la SAS.) | Proposition : « Xavier Rimbault ». | `agency.ts › legal.publicationDirector` |
| 7 | **Durée de conservation** des demandes : trois ans après le dernier échange ? (À confirmer d'un mot : c'était le texte de l'ancien site.) | Proposition : « trois ans après notre dernier échange ». | `legal.ts › dataRetention` |

## 2. Utile, non bloquant

| # | Question | Proposition |
|---|---|---|
| 8 | Quelles **communes** couvrez-vous ? | Asnières-sur-Seine, Gennevilliers, Colombes, Bois-Colombes, Courbevoie, Clichy, Levallois-Perret. |
| 9 | Peut-on lier votre **fiche Google** ? | `https://maps.google.com/?cid=15320125724361112987` |
| 10 | L'estimation est-elle **gratuite et sans engagement** ? Peut-on l'écrire ? | Oui sur l'ancien site, jamais confirmé. |
| 11 | Sur quel **délai de réponse** pouvez-vous vous engager ? | Aucun n'est affiché tant que vous ne l'avez pas fixé (l'ancien site disait 24 h, 48 h et 72 h selon les pages). |
| 12 | Avez-vous un **numéro WhatsApp** à publier ? | — |
| 13 | Le « **Trouver chez nous, votre futur chez vous.** » de l'ancien site : y tenez-vous ? | Il peut servir d'accroche dans l'une des trois versions. |

## 3. Pour les trois nouvelles versions du site

| # | Besoin | Pourquoi |
|---|---|---|
| 14 | Une **vraie photo de la devanture**, de face, par temps clair, sans voiture devant | Elle est au cœur des versions « L'Enseigne » et « Le Quartier ». L'actuelle est petite, de biais et provisoire. |
| 15 | Deux ou trois **photos d'Asnières** (le boulevard Voltaire, la place, les bords de Seine) | L'accueil de la version « Le Quartier » en dépend. |
| 16 | La **photo principale** de chaque bien, choisie dans l'admin | Aujourd'hui, trois photos d'accroche sont choisies dans le code (`PHOTO_CHOISIE`). |
| 17 | Peut-on montrer les **biens vendus récemment** comme preuve ? | L'API les liste, mais leur fiche répond 404. |
