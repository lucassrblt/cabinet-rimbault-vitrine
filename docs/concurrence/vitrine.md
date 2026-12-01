# Analyse concurrentielle : « La Vitrine »

> **Parti pris étudié** : un bien par écran, en grand, comme dans la vitrine du 117 boulevard Voltaire. On passe au bien suivant d'un geste clair. Une barre « Demander une visite / Appeler », liée au bien affiché, reste toujours à portée. Le site du coup de cœur.
> **Date des visites** : 30 novembre 2026.
> **Méthode** : recherches WebSearch, puis visites réelles avec Playwright (desktop 1440 × 900 avec trois défilements de 900 px, mobile 390 × 844 en émulation iPhone). Le texte des pages a été extrait, ainsi que les éléments `fixed`/`sticky`, les liens `tel:` et WhatsApp et la présence de `scroll-snap`. Les captures sont **hors du dépôt**, dans `/private/tmp/claude-501/-Users-lucasrimbault-Desktop-dev-cr-cabinet-rimbault-vitrine/3cad5258-5f7e-4b12-b50d-01189148ab4a/scratchpad/concurrence-vitrine/`, sous la forme `<site>-d-1..4.png` et `<site>-m-1.png`, avec des planches `planche1..9.png`.
> **Cookies** : un refus a été cliqué chaque fois qu'il existait (« Tout refuser », « Continuer sans accepter », « Non merci », « No, thank you », « Decline all »). Sur Aman, seuls « Accept all » et « Cookie settings » étaient proposés : rien n'a été accepté et le bandeau reste sur les captures. Le même cas s'est produit sur quelques autres sites où le refus n'a pas pu être cliqué, ce qui est signalé plus bas. **Aucun formulaire n'a été rempli.** Pour Guy Hoquet, le bouton « Prendre un rendez-vous » a été ouvert afin de voir le formulaire, sans rien saisir.
> **Hors champ** : les 17 sites de `docs/reperage-2026-11/rapport.md` n'ont pas été refaits. Deux d'entre eux sont cités ci-dessous pour un point précis qui n'avait pas été relevé (The Modern House, n° 05). Inigo est le site frère de The Modern House : il n'était pas dans le repérage, il est nouveau ici.
> **Règle** : tout ce qui n'a pas été vu de mes yeux est marqué **[non vérifié]**.

---

## 0. L'essentiel en 30 secondes

1. **Le parti pris existe, mais pas chez les agents immobiliers.** Le défilement « un sujet par écran », avec aimantation, se trouve chez les **architectes** (John Pawson, Office KGDVS, Aires Mateus) et les **galeries** (David Zwirner, Chantal Crousel). Aucune agence immobilière visitée, ni de caractère ni locale, ne montre ses biens un par un sur l'accueil. C'est un vrai territoire libre pour le Cabinet Rimbault.
2. **La meilleure barre de contact vue est celle d'Inigo** (fiche d'un bien). Un bandeau fixe en bas d'écran apparaît dès qu'on quitte la photo d'ouverture : *nom du bien · prix · Map · Floorplan · EPC · Brochure · **Request viewing***. C'est exactement notre « barre contextualisée », à transposer sur l'accueil et sur la fiche.
3. **Les concurrents locaux captent l'acheteur par la fiche, pas par l'accueil.** Formulaire « Ce bien vous intéresse ? », « Afficher le numéro », barre mobile « Appeler / Message ». Ils l'enterrent sous du bruit : moteur de recherche, badges, chatbot IA, bulle d'assistant qui **masque le bouton Appeler** sur mobile (Laforêt), mensualité de crédit avant les surfaces.
4. **Le mécanisme qui manque à tout le monde, et qui convient à une agence de dix biens**, c'est le **« Prévenez-moi du prochain bien »**. Inigo (« Register for similar homes »), Alvhem et ESNY (« Spekulantregister », le registre d'acheteurs suédois), Féau et Orpi (« Alerte e-mail ») le proposent. Avec dix biens, l'acheteur qui ne trouve pas son bien aujourd'hui est le contact le plus précieux de demain.
5. **Erreurs locales à ne pas reproduire** : données contradictoires sur une même fiche (Guy Hoquet : 84 m² dans les pictogrammes, 86 m² dans le texte ; construction en 1965 dans la fiche technique, « copropriété de 1990 » dans le descriptif), contact placé après un très long texte (Entre Nous), barre de recherche sur un stock d'une dizaine de biens (Entre Nous).

---

## 1. Premier cercle : références qui pratiquent « un sujet par écran »

### 1.1 John Pawson, architecte, Londres : la page Projets
`johnpawson.com/johnpawson-projects` · captures `pawson-proj-d-*.png`, `pawson-proj-key.png`, `pawson-d-1.png`

- **Vu** : `scroll-snap-type: y mandatory` sur `<html>` et 28 éléments aimantés. Chaque projet occupe un écran : à gauche un **cartel de trois lignes** en petite linéale grise (nom, lieu, années), à droite **une seule photo** sur un mur blanc, avec beaucoup de vide autour. La touche Page suivante fait avancer d'un projet (scrollY = 1233 après ↓ puis Page↓). L'accueil est une seule photo plein écran, sans texte.
- **Ce qu'on retient** : c'est la **grammaire exacte de la Vitrine**. Un bien par écran, un cartel de trois lignes (*Appartement 3 pièces · 59,5 m² · Asnières · 375 000 €*), la photo en vraie couleur à côté du cartel et non dessous, sur fond `--mur`. L'aimantation (`scroll-snap`) donne le « geste clair » sans carrousel : c'est le défilement natif, il marche à la molette, au trackpad, au doigt et au clavier (Page↓, espace, flèches).
- **Attention** : `mandatory` peut piéger quand un écran dépasse la hauteur de la fenêtre (paysage mobile, texte agrandi). Il faut `proximity` ou des sections de `min-height: 100svh` sans contenu qui déborde. La photo est à droite et le cartel en haut à gauche : sur un écran de 1440 px, l'œil part du cartel, ce qui est bon pour nous (le prix se lit avant la photo).

### 1.2 Office Kersten Geers David Van Severen (KGDVS), Bruxelles : l'accueil
`officekgdvs.com` · captures `kgdvs-d-1..4.png`, `kgdvs-m-1.png`

- **Vu** : l'accueil enchaîne les projets **un par écran**. La photo pleine hauteur occupe la moitié gauche, le **plan** au trait est posé à droite sur fond blanc, et le cartel se réduit à « OFFICE 349 » plus une phrase (« Artist's atelier and a temporary residence in Leuven. »). Aucune animation constatée.
- **Ce qu'on retient** : le **couple photo et plan** sur un même écran. Si l'API fournit un plan (à vérifier dans `getProperty`, sinon on n'affiche rien), l'écran du bien peut montrer photo + plan sans un mot de plus. Le numéro de projet transposé donne la **référence du bien** (« Réf. 10.130 ») en tête de cartel, comme dans la vitrine sur rue.

### 1.3 Aires Mateus, architectes, Lisbonne : l'accueil
`airesmateus.com` · captures `airesmateus-d-1.png`, `aires-click.png`

- **Vu** : une seule photo occupe presque tout l'écran (marge blanche), avec le nom du studio en tout petit dans l'angle bas droit. Ni la flèche → ni le clic n'ont changé l'image pendant mon test : je n'ai pas trouvé de geste pour passer à la suite **[mécanisme de navigation non identifié]**.
- **Ce qu'on retient** : la **retenue extrême** (une photo, un mot) est saisissante. Elle montre aussi le **piège** : sans geste visible, on ne sait pas qu'il y a une suite. Notre écran de bien doit montrer en permanence **où l'on est et comment avancer** (« 2 / 5 », flèche « Bien suivant », indice de défilement).

### 1.4 David Zwirner, galerie : l'accueil
`davidzwirner.com` · captures `zwirner-d-1..3.png`, `zwirner-m-1.png`

- **Vu** : l'exposition à la une occupe presque tout le premier écran. C'est une vue de salle blanche avec les œuvres en vraie couleur et un cartel très court dessous (type, artiste, lieu, dates, « Learn More »). Viennent ensuite des rangées de trois avec le même cartel.
- **Ce qu'on retient** : le **cartel sous la photo, aligné à gauche, en quatre lignes**, avec un seul lien. Il convient au mobile (sur 390 px, la photo puis le cartel tiennent sur un écran, `zwirner-m-1.png`). Pour nous, ce sera : *type · surface · ville · prix*, puis « Voir le bien ».

### 1.5 Galerie Chantal Crousel, Paris 3e : l'accueil
`crousel.com` · captures `crousel-d-1..3.png`

- **Vu** : la première exposition est une grande photo de salle, puis un cartel avec le **titre en italique serif** (« Après Nature »), les dates et la mention « en cours ». L'en-tête est minuscule et l'adresse et le téléphone de la galerie sont dans le pied de page (lien `tel:`). Le refus des cookies n'a pas pu être cliqué : un bandeau reste sur les captures.
- **Ce qu'on retient** : **une seule phrase en serif italique par bien**, le titre du cartel en Newsreader, ce qui correspond à la règle « une phrase serif au plus par section ». Le statut « en cours » se transpose en **état du bien** (« Exclusivité », « Sous offre », si l'API le donne), écrit en petites capitales et non en pastille de couleur.

### 1.6 Inigo, agence de maisons anciennes, Royaume-Uni : la fiche d'un bien
`inigo.com/sales-list/the-cottage` · captures `inigo-fiche-d-1..4.png`, `inigo-fiche-m-1.png`, `inigo-d-*.png`

- **Vu** :
  - **ouverture plein cadre** : une seule photo occupe tout l'écran sous l'en-tête. Une carte grise posée **sur** la photo porte le nom, le lieu, le prix, des liens Floorplan · Map · EPC · Brochure, les boutons « Request viewing » et « Register for similar homes » et « Call us + numéro ». Un bouton « More photos » est placé dans l'angle ;
  - **barre fixe en bas de l'écran** dès qu'on descend : *The Cottage · £375 000 · MAP · FLOORPLAN · EPC · BROCHURE · **REQUEST VIEWING*** (bouton clair, les autres en contour). Elle est absente du premier écran (la carte y joue ce rôle) et présente sur les écrans 2 à 4 ;
  - sur mobile, une barre fixe « MAP · FLOORPLAN · EPC » ;
  - une seule citation en serif italique tirée du texte (« A pretty cottage garden… »), puis le texte ;
  - en bas : « Request viewing », « Register for similar homes », « Email us », le téléphone, puis « Related listings » ;
  - dans le pied de page : « Receive property alerts ».
- **Ce qu'on retient** :
  - la **barre contextuelle** : nom court du bien, prix, raccourcis vers les mentions (DPE, plan, honoraires), action principale. Pour nous : *Réf. 10.130 · 3 pièces · 375 000 € · DPE · [Demander une visite] · [Appeler]* ;
  - la **barre qui passe le relais** : sur le premier écran, le cartel porte les actions ; dès qu'on le quitte, la barre les reprend. On n'a jamais deux fois les mêmes boutons à l'écran ;
  - « **Register for similar homes** » placé juste à côté de « Request viewing » : la deuxième chance de contact, au moment du désir ;
  - **ce qu'on ne copie pas** : la carte posée sur la photo (nos règles l'interdisent : rien sur les images). Chez nous, le cartel vit **à côté** de la photo (desktop) ou **dessous** (mobile).

### 1.7 The Modern House, Royaume-Uni : le bloc « Today at The Modern House » (complément au n° 05 du repérage)
`themodernhouse.com` · captures `tmh-home-d-1..3.png`, `tmh-home-m-1.png`

- **Vu** : le premier écran est **un seul bien**. La photo occupe environ les deux tiers gauches, un panneau crème à droite porte une surtitre en petites capitales (« Today at The Modern House »), **une phrase en serif** qui raconte le bien et un bouton « View sales listing ». La grille vient ensuite. L'en-tête contient « Alerts ».
- **Ce qu'on retient** : un **écran de bien en deux colonnes** (photo à gauche, cartel sur fond `--creme` à droite) est la variante desktop la plus sobre de notre écran. Une seule phrase serif, un seul lien, pas de liste de caractéristiques.

### 1.8 Grands Boulevards Experimental, hôtel, Paris 2e
`experimentalgroup.com/paris/grands-boulevards-experimental` · captures `gdsbd-d-*.png`, `gdsbd-m-1.png`

- **Vu** : un bouton « BOOK NOW » **fixé** dans l'en-tête sur desktop, et **fixé en bas** sur mobile (élément `fixed` relevé : « BOOK NOW »). Grandes photos pleine largeur et une phrase en serif italique. Le bandeau cookies n'a pas pu être refusé : il reste sur les captures.
- **Ce qu'on retient** : l'hôtel a résolu le même problème que nous, « l'action reste à portée pendant qu'on rêve ». Sur mobile, **une seule action fixe en bas**, pleine largeur, à portée de pouce. Pour nous, c'est la barre basse mobile : *[Demander une visite]* plus une icône téléphone.

### 1.9 Aman, hôtels
`aman.com` · captures `aman-d-*.png`, `aman-m-1.png` (bandeau cookies non refusable, rien n'a été accepté)

- **Vu** : un « Reserve » fixe dans l'en-tête sur desktop, une barre « Reserve » fixe en bas sur mobile, et un lien WhatsApp (`wa.me/…`) sur la page.
- **Ce qu'on retient** : la confirmation qu'une **barre basse mobile à action unique** est la norme de l'hôtellerie de qualité, et que **WhatsApp** y a sa place sans dégrader l'image. Pour nous, ce sera seulement si l'agent l'active (`agency.whatsapp` vaut aujourd'hui `null`).

### Écartés
- **Studio KO** (`studioko.fr`) : l'accueil est une animation (nuage sur fond noir) avant le contenu. Elle est contraire à nos règles et je n'ai pas vu de liste de projets sans interaction. Le site n'est pas retenu.
- **Vincent Van Duysen** (`vincentvanduysen.com`) : les captures sont vides (rendu non obtenu), le site n'est pas analysé.
- **Fantastic Frank** et **Hauser & Wirth** : ils sont bloqués par une page « Vercel Security Checkpoint » (contrôle anti-robot, non contourné). Ils ne sont pas analysés.
- **Perrotin** : grand visuel noir et blanc puis un carrousel horizontal à flèches. Il ne correspond pas au parti pris « un par écran » ; on peut citer au plus la flèche ← → avec le compteur sous le carrousel.
- **Espaces Atypiques, Daniel Féau, Émile Garcin, ESNY, Alvhem** (accueils) : grand visuel d'ouverture **avec moteur de recherche** ou carrousel de biens. Ce n'est pas notre parti pris. Ils servent seulement au troisième cercle (alertes, registre d'acheteurs).

---

## 2. Deuxième cercle : agences concurrentes réelles à Asnières

Toutes ont été visitées le 30/11/2026, sur l'accueil **et** sur une fiche d'un bien à Asnières.

### 2.1 Entre Nous L'immobilier, indépendante, 1 bis rue Louis Vuitton, Asnières
`entrenouslimmobilier.fr` · fiche `…/vente/appartement-t3-3-pieces-asnieres-sur-seine-92600,VA2182` · captures `entrenous-*.png`, `entrenous-fiche-*.png`

- **Ce qu'elles montrent** : en ouverture, une photo de Paris (tour Eiffel) avec un **moteur de recherche** (type, bien, localisation, budget, surface). Vient ensuite un texte de présentation des deux associées, avec leurs prénoms. Les biens sont listés avec des **étiquettes commerciales** : « Coup de cœur », « A voir absolument », « Exclusivité », « A saisir ». Les avis passent par Opinion System.
- **Comment elles captent l'acheteur** : sur la fiche, un titre accrocheur (« Coup de coeur pour ce superbe 3 pièces ») et le prix sur un bandeau bleu, sous une mosaïque de cinq photos. **Le téléphone du négociateur et « Envoyer un mail » ne viennent qu'à la toute fin**, après un très long descriptif, un tableau de caractéristiques et « Les points forts du bien ». Pas de barre fixe sur mobile (seul élément fixe relevé : un bouton sans texte). Outils annexes : « Calculatrice », « Ajouter aux favoris », « Imprimer ».
- **Ce qu'elles font mal** : moteur de recherche sur un petit stock ; contact enterré ; superlatifs (« superbe », « coup de cœur ») au lieu de faits ; la photo d'ouverture de l'accueil n'est pas Asnières.
- **Ce que ça nous apprend** : c'est le **concurrent le plus proche du Cabinet Rimbault** (agence indépendante de quartier, un petit stock). Elle n'a pas de « mise en vitrine » : nos biens en grand et notre contact toujours à portée la distinguent immédiatement. Des données de tiers (RealAdvisor : 11 ventes en 24 mois, prix médian 357 k€ ; horaires 118712) sont **[non vérifiées]** et ne servent ici qu'à situer l'échelle.

### 2.2 Orpi Cabinet Arnel, franchise Orpi, Asnières
`orpi.com/cabinetarnel/` · fiche `orpi.com/annonce-vente-appartement-t3-asnieres-sur-seine-92600-7502a2ea-…/` · captures `orpiarnel-*.png`, `orpi-fiche-*.png`

- **Ce qu'elle montre** : la page d'agence avec un moteur de recherche, une note (4,3/5 visible sur la capture), des listes de biens, « Demander une estimation de mon bien » et trois numéros de téléphone (`tel:`).
- **Comment elle capte l'acheteur** (fiche) :
  - une **colonne droite fixe** avec la carte de l'agence, « Afficher le numéro » et le formulaire « **Ce bien vous intéresse ? Contactez vite l'agence pour le visiter !** » (prénom, nom, e-mail, téléphone, message). Le formulaire pose la question « **Avez-vous un projet de vente ? Oui / Non** » puis demande deux consentements (téléphone, e-mail et SMS) ;
  - « **Créer une alerte mail** » ;
  - un **assistant IA** en bas de page : « On lance votre projet ? », avec les suggestions « Résumer l'offre », « Pourquoi je devrais visiter ce bien ? », « Contacter un conseiller » ;
  - sur mobile, une **barre fixe « Appeler » (vert) / « Message » (rouge)** ;
  - un partage WhatsApp (`wa.me/?text=<url de l'annonce>`) : c'est un partage de l'annonce, pas un contact de l'agence ;
  - de bonnes mentions : honoraires « 4.59 % TTC à la charge de l'acquéreur inclus (458 000 € hors honoraires) », DPE C (126 kWh) et GES A (3 kg) sur l'échelle officielle, lien Géorisques.
- **Ce qu'elle fait mal** : la page est encombrée (favoris, compte, partage, assistant, deux formulaires) ; l'assistant chevauche le formulaire de contact sur desktop ; les couleurs de la barre mobile (vert et rouge vifs) relèvent du portail, pas de l'agence de quartier.
- **Ce qu'on retient** : la **question « Avez-vous aussi un bien à vendre ? »** glissée dans la demande de visite. À Asnières, l'acheteur est souvent aussi vendeur : c'est le pont naturel vers le second objectif (estimation), sans tunnel séparé. Il faut aussi retenir la **qualité de la mention des honoraires**, avec le montant hors honoraires en clair.

### 2.3 Guy Hoquet Asnières, franchise, 50 Grande Rue Charles de Gaulle
`asnieres.guy-hoquet.com` · fiche `…/achat-vente/appartement-4-pieces-asnieres-sur-seine-92600-1915880` · captures `guyhoquet-*.png`, `gh-fiche-*.png`, `gh-rdv.png`

- **Ce qu'elle montre** : un en-tête bleu marine chargé (Acheter, Louer, Vendre, Investir, Estimer, Faire gérer, Le Pass acquéreur…), un moteur de recherche et une **vidéo d'accueil avec mascotte** (« Un Cook'Guy ? ») qui occupe un quart de l'écran sur desktop comme sur mobile, en plus du bandeau cookies.
- **Comment elle capte l'acheteur** (fiche) :
  - un bloc à droite de la galerie : prix, « Simuler mon prêt », « Afficher le numéro », « **Prendre un rendez-vous** », « Contacter l'agence » ;
  - « Prendre un rendez-vous » ouvre une fenêtre qui **rappelle le bien** (titre, ville, prix, référence) puis propose un **calendrier du mois** avec « Sélectionner une plage horaire » : c'est une demande de visite **vraiment contextualisée** ;
  - DPE et GES complets, coût annuel de l'énergie (« entre 2470 € et 3400 € »), charges annuelles (4158 €), procédure contre le syndicat (« Pas de procédure en cours ») : c'est complet.
- **Ce qu'elle fait mal** : des **données contradictoires sur la même fiche**, comme 84 m² dans les pictogrammes contre 86 m² dans le descriptif, ou « Année construction 1965 » contre « copropriété de 1990 » dans le texte. On voit aussi « 0 sdb » affiché comme une donnée, une vidéo avec mascotte et de l'encombrement.
- **Ce qu'on retient** : la **demande de visite qui récapitule le bien en tête** (photo, réf., prix), puis propose des **créneaux souhaités** (et non une prise de rendez-vous ferme : le brief §7 exclut la prise de rendez-vous en ligne). Le contre-exemple aussi : **une seule source par donnée** (c'est déjà la règle du socle : tout vient de l'API, valeur absente = non affichée).

### 2.4 Laforêt Asnières-sur-Seine Mairie, franchise
`laforet.com/agence-immobiliere/asnieres-sur-seine` · fiche `…/acheter/asnieres-sur-seine/appartement-3-pieces-52957169` · captures `laforet-*.png`, `laforet-fiche-*.png` (le refus Cookiebot n'a été obtenu que sur certaines vues)

- **Ce qu'elle montre** : une page d'agence très longue (10 800 px). On y trouve « Contacter l'agence », « Estimation en ligne », « Appeler », « Visite virtuelle », « Prendre rendez-vous » et un **assistant** (« Bonjour, je peux vous aider à entrer en contact avec votre agence ! »).
- **Comment elle capte l'acheteur** (fiche) :
  - deux boutons en haut, « En savoir plus » et « Appeler » ;
  - une **mensualité affichée sous le prix** (« A partir de 1 464 € / mois ») ;
  - une barre d'ancres (Présentation, Caractéristiques, Description, Emplacement, Bilan énergétique, Simulateur, L'agence, Aux alentours) ;
  - un formulaire en colonne avec « **Avez-vous un bien à vendre ? Oui / Non** » ;
  - un partage par **SMS** pré-rempli (`sms:?body=Achat appartement … 276 000 € <url>`) ;
  - sur mobile, une **barre fixe « En savoir plus / Appeler »** ;
  - des mentions de copropriété claires : « Soumis à la copropriété · Nb lots copro : 6 · Charges mensuelles copro : 120 € ».
- **Ce qu'elle fait mal** : sur mobile, **la bulle de l'assistant recouvre le bouton « Appeler »** de la barre fixe (`laforet-fiche-m-1.png`). Le seul geste qui compte est masqué par un gadget. Elle fait aussi passer le prix au second plan derrière une mensualité de crédit.
- **Ce qu'on retient** : le **partage SMS ou WhatsApp pré-rempli** est pertinent ici, car l'acheteur en couple ou en famille envoie le bien à l'autre. On ne pose **jamais d'élément flottant au-dessus de la barre d'action**.

### 2.5 Nestenn Asnières, franchise, avenue de la Marne (vue rapide)
`nestenn.com/liste-agences/agence-immobiliere-asnieres-sur-seine-68851` · captures `nestenn-*.png`

- **Vu** : une page d'agence avec des titres en aplats bleu turquoise, une photo de vitrine, les portraits des conseillers, une statistique en grand et un texte SEO sur la démographie d'Asnières (INSEE). Le bandeau cookies (« Continuer sans accepter ») n'a pas été fermé sur les captures. Je n'ai pas visité de fiche **[contact sur fiche non vérifié]**.
- **Ce qu'on retient** : rien à transposer. Le site illustre ce que le brief appelle l'« anti-modèle » des franchises.

### Synthèse du deuxième cercle

| | Entre Nous (indép.) | Orpi Arnel | Guy Hoquet | Laforêt |
|---|---|---|---|---|
| Moteur de recherche à l'accueil | oui | oui | oui | oui |
| Biens montrés un par un en grand | non | non | non | non |
| Contact sur la fiche | en fin de page | colonne fixe + formulaire | bloc + rendez-vous avec calendrier | 2 boutons + formulaire |
| Barre fixe mobile | non | Appeler / Message | non (en-tête fixe seulement) | En savoir plus / Appeler (masquée par l'assistant) |
| Alerte « prochains biens » | non vue | « Créer une alerte mail » | non vue | non vue |
| « Avez-vous un bien à vendre ? » | non | oui | non | oui |
| Gadgets (assistant, mascotte, simulateur) | calculatrice | assistant IA | vidéo mascotte, simulateur | assistant, simulateur, mensualité |

**Le créneau libre** : aucune agence d'Asnières ne fait de la **mise en vitrine** (le bien seul, en grand, en vraie couleur, avec une action claire) ni ne propose de **contact propre, sans gadget**. Les franchises ont les bons mécanismes (formulaire lié au bien, barre mobile, alerte, question vendeur) noyés dans le bruit ; l'indépendante a l'humain mais pas les mécanismes.

---

## 3. Troisième cercle : les mécanismes de contact acheteur qui marchent avec peu de biens

| Mécanisme | Où je l'ai vu (30/11/2026) | Ce qu'on en fait |
|---|---|---|
| **Barre contextuelle fixe** (nom du bien, prix, action) | Inigo, fiche (barre basse dès le 2e écran) | **Oui, c'est le cœur de la Vitrine.** Sur l'accueil, la barre suit le bien affiché (réf., type, prix) et met à jour la cible de « Demander une visite » quand l'écran change. Sur la fiche, elle apparaît une fois le cartel d'ouverture quitté. |
| **Barre basse mobile à une action** | Grands Boulevards Experimental (« Book now »), Aman (« Reserve »), Orpi (« Appeler / Message »), Laforêt (« En savoir plus / Appeler ») | **Oui.** Deux zones au plus : [Demander une visite] (grenat, pleine largeur moins l'icône) et une icône téléphone `tel:`, rien par-dessus, et la zone de sécurité respectée (`env(safe-area-inset-bottom)`). |
| **Demande de visite qui récapitule le bien** | Guy Hoquet (fenêtre avec titre, prix, réf. et calendrier) ; Orpi (« Ce bien vous intéresse ? ») | **Oui, sans calendrier ferme** (brief §7 : pas de prise de rendez-vous en ligne). Panneau : vignette + réf. + prix en tête, puis **disponibilités souhaitées en cases** (« en semaine / samedi / soirée », envoyées dans le message), nom, téléphone, e-mail, RGPD. Branché sur `useFormulaireContact` avec `objet: "bien"` et la référence pré-remplie. |
| **Créneaux de visite publiés** | Alvhem, fiche (« Visning » avec date et heure, bouton « Boka visning »), relevé par lecture du texte de la page, **sans capture** | **Plus tard, seulement si l'agent organise des visites groupées** et si l'API porte la donnée. Aujourd'hui rien de tel dans l'API : on n'affiche rien. |
| **« Prévenez-moi du prochain bien »** | Inigo (« Register for similar homes », « Receive property alerts ») ; The Modern House (« Alerts ») ; Alvhem et ESNY (« Spekulantregister ») ; Féau (« Alerte e-mail ») ; Orpi (« Créer une alerte mail ») | **Oui, et c'est le mécanisme le plus adapté à dix biens.** Il prend place sur le **dernier écran de la Vitrine** (après le dernier bien : « Vous n'avez pas trouvé ? Nous vous écrivons quand un bien comme celui-ci arrive ») et dans la fiche, à côté de « Demander une visite ». Formulaire court : ce que vous cherchez (texte libre), e-mail ou téléphone. **Changement partagé nécessaire**, décrit au §5. |
| **Appel direct** (`tel:`) | Partout ; Inigo « Call us + numéro » en clair ; Orpi et Guy Hoquet « Afficher le numéro » (numéro masqué) | **Oui, numéro en clair** (`agency.phone`). Le masquer derrière « Afficher le numéro » ajoute un clic pour rien ; c'est un mécanisme de traçage de portail. |
| **Question « Avez-vous aussi un bien à vendre ? »** | Orpi, Laforêt (dans le formulaire acheteur) | **Oui, en option discrète** (une case) dans la demande de visite. C'est le pont vers les vendeurs, sans détourner l'acheteur. Avec un seul objet par envoi dans l'API, la case ajoute une ligne au message (« Je souhaite aussi faire estimer mon bien »). |
| **WhatsApp** | Aman (`wa.me/<numéro>`) ; Orpi (partage d'annonce `wa.me/?text=`) | **Contact WhatsApp seulement si `agency.whatsapp` est renseigné** (aujourd'hui `null`). Le lien pré-remplit « Bonjour, je suis intéressé(e) par le bien réf. 10.130 ». |
| **Partage du bien** (SMS, WhatsApp, copier le lien) | Laforêt (`sms:?body=` pré-rempli), Orpi (WhatsApp) | **Oui, en lien discret** sur la fiche (« Envoyer ce bien à un proche »), avec `navigator.share` sur mobile et la copie du lien en repli. C'est utile au coup de cœur partagé en couple. |
| **Assistant IA ou chatbot** | Orpi, Laforêt | **Non.** Le brief l'exclut (« pas de chat ») et Laforêt montre le risque : l'assistant masque le bouton Appeler. |
| **Simulateur de prêt, mensualité** | Guy Hoquet, Laforêt, Entre Nous (calculatrice) | **Non.** C'est du bruit, et la mensualité affichée ressemble à un engagement chiffré qu'on ne peut pas garantir. |

---

## 4. Ce qu'on applique

### 4.1 Principes de mise en page

1. **Un bien, un écran.** Sections de `min-height: 100svh` avec `scroll-snap-type: y proximity` sur l'accueil (pas `mandatory`, piégeant si un écran déborde). On s'inspire de John Pawson et de KGDVS. Le défilement natif est le geste principal : il marche à la molette, au doigt et au clavier, sans bibliothèque.
2. **Photo en vraie couleur, rien dessus.** Le cartel est **à côté** sur desktop (environ 2/3 photo et 1/3 cartel sur `--mur` ou `--creme`, comme The Modern House) et **dessous** sur mobile (comme David Zwirner). Ni carte posée sur la photo (à la différence d'Inigo), ni dégradé, ni texte.
3. **Cartel de trois ou quatre lignes, une phrase serif au plus** : réf. en petites capitales (KGDVS), *type · surface · ville* en Host Grotesk, prix, puis une phrase serif seulement si elle existe dans l'API (titre du bien, comme chez Crousel ou The Modern House). Le cartel ne comporte jamais de superlatif inventé.
4. **Toujours dire où l'on est.** Un compteur « 2 / 5 » et des flèches « Bien précédent / Bien suivant » (boutons, flèches ↑ ↓ et Page↑ Page↓ actives), plus un indice de défilement sur le premier écran. C'est la leçon d'Aires Mateus : sans geste visible, pas de suite. Les flèches ne déplacent que la page, jamais l'image.
5. **La barre passe le relais** (comme Inigo) : sur un écran de bien, les actions sont dans le cartel ; la barre fixe basse reprend *réf. · prix · [Demander une visite] · [Appeler]* et se met à jour (`IntersectionObserver`) quand le bien affiché change. Le texte de la barre est annoncé une seule fois, avec `aria-live="polite"` et un délai, pour ne pas bavarder.
6. **Après les biens, le cabinet en un écran** : avis Google (4,9, 32 avis, lien vers la fiche), adresse, horaires (`agency.hours`), téléphone. On ne met pas de bloc « méthode » ici, car il est dans la Galerie.
7. **La fiche prolonge la vitrine** : on ouvre sur la première photo en grand, puis on fait défiler les photos **une par écran ou en planche** au clic (fondu enchaîné au clic seulement, jamais automatique). Viennent ensuite les informations, puis les mentions (DPE/GES 2021, coût de l'énergie, honoraires, copropriété), avec des ancres depuis la barre (« DPE », comme « EPC » chez Inigo).
8. **Mouvement** : seulement le fondu d'apparition du cartel (300 à 500 ms, une fois) et le glissement d'entrée de la barre (200 à 300 ms). Rien ne bouge avec `prefers-reduced-motion`.

### 4.2 Fonctionnalités de contact

1. **Barre contextuelle fixe** (accueil et fiche) : réf. et prix du bien affiché, [Demander une visite] en grenat (une seule action grenat par écran), [Appeler] en contour. Sur mobile, deux zones à portée de pouce et rien par-dessus.
2. **Panneau « Demander une visite »** qui récapitule le bien (vignette, réf., prix). Il propose des disponibilités souhaitées en cases (pas de calendrier ferme), les coordonnées et la case « J'ai aussi un bien à vendre ». Il est branché sur `useFormulaireContact` (`objet: "bien"`, référence pré-remplie) et s'ouvre dans un `<dialog>` modal accessible (focus piégé, Échap, retour du focus au bouton).
3. **Téléphone en clair** partout (`agency.phone`), sans « Afficher le numéro ».
4. **« Prévenez-moi du prochain bien »** sur le dernier écran de la Vitrine et sur la fiche (voir §5).
5. **WhatsApp** pré-rempli avec la référence, **seulement si `agency.whatsapp`** est renseigné.
6. **« Envoyer ce bien à un proche »** sur la fiche, avec `navigator.share` et la copie du lien en repli.

### 4.3 Erreurs à éviter (toutes constatées)

- Un moteur de recherche ou des filtres sur dix biens (les quatre agences locales le font).
- Le contact relégué en fin de fiche, après le texte (Entre Nous).
- Un élément flottant (assistant, bulle, bandeau) **au-dessus du bouton d'appel** (Laforêt, mobile).
- Un chatbot, une mascotte, une vidéo d'accueil, un simulateur de crédit ou une mensualité sous le prix (Orpi, Guy Hoquet, Laforêt).
- Le numéro caché derrière « Afficher le numéro » (Orpi, Guy Hoquet).
- Des étiquettes commerciales et des superlatifs (« A saisir », « A voir absolument », « superbe ») (Entre Nous).
- Des **données contradictoires** sur une même fiche (Guy Hoquet : 84 ou 86 m², 1965 ou 1990).
- Une carte de texte posée **sur** la photo (Inigo), ce que nos règles interdisent.
- Un premier écran sans indice de suite (Aires Mateus) ou une animation d'intro (Studio KO).
- Des couleurs de portail pour les boutons d'action (vert et rouge vifs chez Orpi) : chez nous, c'est le grenat pour l'action principale et le contour `--encre` pour le reste.
- `scroll-snap: mandatory` sur des écrans dont le contenu peut dépasser la hauteur (mobile paysage, texte agrandi).

---

## 5. Changements partagés à demander (hors de mon périmètre d'écriture)

1. **Alerte « prochains biens »** : l'API n'a pas d'objet dédié (`ContactSubject` : `BIEN_SALE`, `BIEN_RENT`, `ESTIMATION`, `OTHER`…). Il y a deux options :
   - (a) envoyer en `OTHER` avec un message structuré (« Alerte : je cherche… »), sans toucher au socle mais moins exploitable par l'agent ;
   - (b) ajouter un objet `alerte` dans `src/socle/contact/sujets.ts` (`OBJETS`, `OBJET_LABELS`), et un sujet `ALERTE` côté API si le back-office doit les trier.
   Décision à prendre par le chef de projet.
2. **Disponibilités et « J'ai aussi un bien à vendre »** : si on veut les recevoir comme champs séparés plutôt que dans le message, il faut étendre `Saisie` dans `sujets.ts` et la Server Action `envoyerContact`. Sinon, on les concatène au message côté Vitrine, sans changement partagé.
3. **WhatsApp** : `agency.whatsapp` vaut `null`. Il faut que l'agent le renseigne (brief §7 : c'est un de ses canaux réels).

---

## Annexe : liste des pages visitées

**Premier cercle** : johnpawson.com, johnpawson.com/johnpawson-projects ; officekgdvs.com ; airesmateus.com ; davidzwirner.com ; crousel.com ; inigo.com, inigo.com/sales-list/the-cottage ; themodernhouse.com ; experimentalgroup.com/paris/grands-boulevards-experimental ; aman.com ; perrotin.com/fr.
**Écartés ou bloqués** : studioko.fr, vincentvanduysen.com, fantasticfrank.com (Vercel), hauserwirth.com (Vercel), barozziveiga.com (une seule grande image puis une grille).
**Deuxième cercle** : entrenouslimmobilier.fr (+ fiche VA2182) ; orpi.com/cabinetarnel (+ fiche T3 Asnières 479 000 €) ; asnieres.guy-hoquet.com (+ fiche 4 pièces Bécon 590 000 €) ; laforet.com/agence-immobiliere/asnieres-sur-seine (+ fiche T3 276 000 €) ; nestenn.com (page agence).
**Troisième cercle** : espaces-atypiques.com, danielfeau.com, emilegarcin.com, esny.se, alvhem.com (accueils, captures) ; fiche Alvhem `alvhem.com/objekt/majorsgatan-10-linnestaden-4/`, lue par WebFetch seulement (la capture Playwright a expiré).

**Scripts** (hors dépôt) : `visit.cjs` (captures et relevés), `probe.cjs`, `probe2.cjs` (aimantation Pawson, barre Inigo, fenêtre de rendez-vous Guy Hoquet, liens WhatsApp), `planche.py` (planches), dans le dossier de captures cité en tête.
