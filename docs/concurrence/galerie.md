# Analyse concurrentielle : « La Galerie »

> **But** : porter la Galerie (site en ligne, parti pris validé) au niveau des deux autres sites, sans changer ni ses couleurs ni son esprit. On cherche trois choses : comment d'autres maisons **accrochent** peu d'objets avec beaucoup de vide, comment nos **concurrents d'Asnières** captent l'acheteur, et quels **mécanismes de contact acheteur** fonctionnent quand on a une dizaine de biens.
>
> **Visites réelles, le 30 novembre 2026.** Playwright (1440×900 puis 390×844, locale fr-FR), bandeaux cookies refusés quand un bouton de refus existait (« Continuer sans accepter », « Tout refuser », « Decline »…). Aucun formulaire rempli ni envoyé. Sur trois fiches, le bouton de contact a été **ouvert** pour lire les champs du formulaire, sans rien saisir. Le texte, les liens `tel:`, `mailto:`, WhatsApp, les boutons et les éléments fixes ont été relevés dans le DOM.
>
> **Captures** (hors dépôt) : `/private/tmp/claude-501/-Users-lucasrimbault-Desktop-dev-cr-cabinet-rimbault-vitrine/3cad5258-5f7e-4b12-b50d-01189148ab4a/scratchpad/concurrence-galerie/out/` (`<site>-ecran.png`, `-page.png`, `-mobile.png`, `-clic.png`, et un `.json` par page). Notre propre site, vu sur le serveur de démonstration, est dans `…/concurrence-galerie/nous/`.
>
> **Ne sont pas revisités** : les 17 sites de `docs/reperage-2026-11/rapport.md` (ils sont cités par leur numéro, R01 à R17) ni ceux de `docs/refonte/01-recherche-bergkamp.md` (dont Laforêt Asnières et Entre Nous L'immobilier). Exception : pour quatre agences du repérage (R05 The Modern House, R07 Kvarteret, R08 Historiska Hem, R12 Patrice Besse), j'ai ouvert une **fiche de bien**, que le repérage n'avait pas regardée, pour étudier leurs mécanismes de contact.
>
> Tout ce qui n'a pas pu être vérifié est marqué **[non vérifié]**.

---

## 0. En 30 secondes

1. **Les galeries d'art posent le contact sur le cartel, pas à côté.** Chez David Zwirner, la page d'une œuvre est une photo à droite et un cartel à gauche (artiste, titre, technique, édition) ; sous le cartel, un seul bouton encadré, « Inquire ». C'est exactement notre fiche : le cartel du bien **porte** la demande de visite. Le contact acheteur devient un élément du cartel, pas un bandeau commercial.
2. **Les meilleures agences donnent deux portes à l'acheteur, à côté du prix.** The Modern House : « Request viewing » et « Register for similar homes », plus « or call » et le numéro, dans le cartel posé sur la photo. Kvarteret : « Boka visning » avec la date de la prochaine visite affichée comme une donnée du bien. Historiska Hem : « Anmäl intresse » toujours visible en bas à droite, et un « Spekulantregister » (registre d'acheteurs) dans le menu.
3. **Nos concurrents directs (franchises d'Asnières) font l'inverse de nous** : moteur de recherche en ouverture (Guy Hoquet, Imax), estimation vendeur avant les biens (Orpi Cabinet Arnel), numéro caché derrière « Afficher le numéro » (Guy Hoquet), fenêtres de discussion qui couvrent la fiche (Orpi sur mobile, Imax, Nestenn), biens de Bègles et Périgueux sur l'accueil d'un réseau « Hauts-de-Seine » (Imax). **Aucun ne propose une demande de visite rattachée à une date ni un « prévenez-moi des biens semblables » sur la fiche.** C'est là que la Galerie peut gagner.
4. **Notre accueil actuel met le vendeur avant l'acheteur.** Le seul bouton grenat au-dessus de la ligne de flottaison est « Faire estimer votre bien » ; « Voir les biens (5) » est un lien secondaire, et trois biens seulement sont accrochés. La fiche, elle, est déjà bonne (« Demander une visite » et le numéro à côté du prix) : il faut porter ce geste **partout où un bien est montré**.

---

## 1. Tableau récapitulatif

| # | Site | Cercle | Ce qu'on prend | Pour quelle page |
|---|---|---|---|---|
| G1 | [David Zwirner](https://www.davidzwirner.com) | Galerie | Cartel à gauche, photo à droite, bouton « Inquire » sous le cartel ; légende sous l'image d'ouverture | Fiche, accueil |
| G2 | [Galerie kreo](https://www.galeriekreo.com) | Galerie | Accrochage « une grande, quatre petites » ; bandeau d'état « La galerie est actuellement fermée » ; « Visite » au menu | Accueil, en-tête |
| G3 | [Galerie Patrick Seguin](https://www.patrickseguin.com) | Galerie | Une photo d'espace plein écran, puis des « Highlights » légendés « Auteur \| Titre, année » | Accueil |
| G4 | [Galerie Chantal Crousel](https://www.crousel.com) | Galerie | Une photo, puis un cartel en trois lignes (type, titre en italique, dates \| en cours) | Accueil, fiche |
| G5 | [OFFICE Kersten Geers David Van Severen](https://www.officekgdvs.com) | Architecture | Demi-écran photo / demi-écran plan ; numéro de projet en cartel (« OFFICE 349 ») | Liste des biens, fiche |
| G6 | [Lacaton & Vassal](https://www.lacatonvassal.com) | Architecture | Index de vignettes, en-tête en colonnes (nom, lieu, année, type, état) | Liste des biens (variante index) |
| G7 | [Tokyo R不動産](https://www.realtokyoestate.co.jp) | Agence (Japon) | Biens décrits par des étiquettes de caractère (« plafond haut », « vue », « eau / verdure ») | Cartels, accroches |
| G8 | [Le Collectionist](https://www.lecollectionist.com/fr) | Location de maisons | Trois manières de joindre : appeler, écrire, « Programmer un appel » | Pied de page, contact |
| R05 | [The Modern House](https://www.themodernhouse.com), fiche | Agence (rapport) | Cartel sur la photo avec « Request viewing », « Register for similar homes », « or call » ; barre fixe prix + visite | Fiche |
| R07 | [Kvarteret Mäkleri](https://www.kvarteretmakleri.se), fiche | Agence (rapport) | « Visning : 30 nov. » comme donnée du bien ; formulaire de visite avec créneau | Fiche |
| R08 | [Historiska Hem](https://historiskahem.se), fiche | Agence (rapport) | « Anmäl intresse » fixe ; « Spekulantregister » (registre d'acheteurs) | Fiche, menu |
| R12 | [Patrice Besse](https://www.patrice-besse.com), fiche | Agence (rapport) | Titre-phrase du bien ; « Nous contacter » sans téléphone visible (à ne pas copier) | Fiche |
| C1 | [Orpi Cabinet Arnel](https://www.orpi.com/cabinetarnel/), Asnières | Concurrent (franchise) | Barre fixe prix + « Écrire à l'agence » ; « Créer une alerte mail » | — |
| C2 | [Guy Hoquet Asnières](https://asnieres.guy-hoquet.com) | Concurrent (franchise) | À éviter : moteur en ouverture, numéro masqué | — |
| C3 | [Nestenn Asnières](https://nestenn.com/liste-agences/agence-immobiliere-asnieres-sur-seine-68851) | Concurrent (franchise) | Photo de la devanture en ouverture, l'équipe, les horaires | — |
| C4 | [Imax Immobilier](https://www.imax.fr) (Courbevoie, Levallois, Asnières…) | Concurrent (réseau régional) | « Alerte Immo » en bouton vert dans le menu | — |

---

## 2. Cercle 1 : le parti pris « galerie » chez les autres

### G1. David Zwirner (galerie, New York, Londres, Paris…)
**Vu** : accueil et page d'une œuvre (Stan Douglas, *Exquisite Corpse*).
- **Accueil** : une photo d'exposition sur toute la largeur utile, **sans texte dessus**. Le titre de l'exposition est posé **sous** l'image, en petit : un libellé (« Exhibition »), le nom en plus grand, le lieu, les dates en gris, puis « Learn More ». Les flèches de défilement sont deux petits cercles discrets à droite, sous l'image ; rien ne défile seul. Ensuite, des rangées de trois avec le même cartel sous chaque image.
- **Page d'œuvre** : la photo occupe les deux tiers droits ; le tiers gauche est un **cartel** de quelques lignes (artiste, titre en italique et année, technique, dimensions, édition). **Sous le cartel, un seul bouton encadré, pleine largeur de la colonne : « Inquire »**, qui reste fixe pendant le défilement (relevé dans les éléments fixes). Je n'ai pas réussi à ouvrir le formulaire derrière « Inquire » (le clic a échoué) : **son contenu n'est pas vérifié**.
- **Pour nous** :
  - **Fiche** : le cartel actuel (référence, titre, lieu, prix, tableau des pièces) est déjà dans cet esprit. Il faut faire du bouton « Demander une visite » **le dernier élément du cartel**, avec la même largeur que lui, et le garder fixe (`position: sticky`) dans la colonne pendant que les photos défilent. Il est encadré par un filet `--encre` ou rempli `--grenat`, mais c'est le seul bouton de la colonne. Le numéro passe en lien texte dessous (« ou appelez le 01 73 64 56 10 »).
  - **Accueil** : la légende **sous** la photo d'ouverture (type de bien, lieu, prix, « Voir le bien ») plutôt qu'à côté, quand la photo est très large.

### G2. Galerie kreo (design, Paris 6e)
**Vu** : accueil.
- Une bande noire fine en haut annonce l'état du lieu : « La galerie est actuellement fermée. » Le menu contient un lien **« Visite »** (page dédiée) et un lien « Nous contacter ».
- « Nouvelles pièces » : **une grande photo à gauche et quatre petites de tailles différentes à droite**, alignées sur les mêmes lignes de grille, sur fond gris très pâle, avec un seul bouton « Voir + » encadré.
- Ensuite, un texte centré de deux paragraphes, puis des blocs alternés photo / texte.
- **Défaut** : l'ouverture pose le texte **sur** la photo, en blanc. On ne le reprend pas (règle : rien sur les photos).
- **Pour nous** :
  - **Accueil** : l'accrochage « une grande, puis des petites » pour **montrer tous les biens** (cinq aujourd'hui, dix au plus) dans un seul mur, au lieu de trois : le bien le plus récent en grand, les autres plus petits sur la même grille, chacun avec son cartel.
  - **En-tête** : une ligne d'état **réelle**, tirée des horaires de `agency.ts` (« Ouvert aujourd'hui jusqu'à 19 h » ou « Fermé, rouvre mardi à 9 h »), en `--gris` sur `--mur`. Elle donne une raison d'appeler **maintenant**. Elle ne s'affiche que si `hoursConfirmed` est vrai.

### G3. Galerie Patrick Seguin (Prouvé, Perriand…, Paris 11e)
**Vu** : accueil.
- L'écran d'ouverture est **une seule photo de l'espace de la galerie**, sans texte posé dessus. Le nom est en capitales grasses au-dessus, avec le menu en petites capitales séparées par des points.
- Puis « Highlights » : chaque pièce est légendée sur une ligne, sous la forme **« Jean Prouvé | Maison Démontable 8×8, 1944 »**.
- **Pour nous** : une légende de bien sur une ligne, dans le même format : « **Asnières, Impressionnistes | 3 pièces, 59,5 m², 375 000 €** ». C'est le format idéal pour la **liste compacte** (index sous l'accrochage, pied de fiche « Les autres biens »). Point de vigilance : Seguin montre la galerie, pas les pièces, en ouverture ; nous faisons l'inverse (voir §6).

### G4. Galerie Chantal Crousel (Paris 3e)
**Vu** : accueil.
- Une photo d'exposition **centrée, entourée de vide** sur fond blanc. Dessous, à gauche, **trois lignes de cartel en serif** : « Exposition collective », le titre en *italique*, puis « 12 novembre 2026 — 9 janvier 2027 | en cours ». Le menu se réduit à « Menu » et aux langues.
- Le pied de page rassemble l'adresse, le téléphone, l'e-mail et les heures d'ouverture, en capitales, au même niveau.
- **Pour nous** : c'est la meilleure illustration de « une phrase serif par section ». Pour un bien : le type en Host Grotesk, **la phrase du bien en Newsreader italique** (tirée de la description de l'API, jamais réécrite), puis les chiffres. L'état « en cours » devient chez nous « En exclusivité » ou « Nouveau » **seulement si l'API le dit**.

### G5. OFFICE Kersten Geers David Van Severen (architectes, Bruxelles)
**Vu** : accueil.
- Chaque projet occupe un écran : **photo sur la moitié gauche, plan au trait sur la moitié droite**, sur fond blanc. Dessous, une ligne de cartel : la description à gauche (« Artist's atelier and a temporary residence in Leuven. ») et **le numéro à droite (« OFFICE 349 »)**.
- Les actualités suivent en grille à filets fins, avec la date en tête de case.
- **Pour nous** :
  - **Fiche, section « Pièces et surfaces »** : quand l'API fournit un plan, on l'accroche **à côté de la photo du séjour, à taille égale**, comme une œuvre. **[non vérifié : je n'ai pas vu si l'API expose les plans]**.
  - **Liste des biens** : le **numéro de référence en cartel à droite** (« Réf. 10.130 »), en chiffres tabulaires. Il sert de repère quand l'acheteur appelle (« je vous appelle pour le 10.130 »).

### G6. Lacaton & Vassal (architectes, Paris)
**Vu** : accueil (index des projets).
- Toute la page est un **index de petites vignettes**, alignées en rangées. En haut, une barre fixe avec des **colonnes de tri** : nom, lieu, année, catégorie, état. Pas de texte d'accroche.
- **Pour nous** : c'est l'inverse de notre accrochage, mais une idée est utile. Sous l'accrochage de l'accueil, un **index de tous les biens en une ligne chacun** (vignette, référence, type, lieu, surface, prix) donne d'un coup la vue d'ensemble que l'accrochage sacrifie. Sans tri ni filtre, puisqu'on a dix biens au plus.

### G7. Tokyo R不動産 (agence, Tokyo)
**Vu** : accueil (en japonais, lu par le texte relevé).
- C'est une agence de biens « à caractère ». Elle classe ses biens par **étiquettes d'ambiance** plutôt que par critères : « charme rétro », « belle vue », « eau / verdure », « plafond haut », « à rénover », « comme un entrepôt », « toit / balcon ». Elle propose aussi un **service d'e-mail des nouveaux biens** (« 新着お知らせメール »).
- **Défaut** : c'est un moteur de recherche, avec beaucoup de biens et beaucoup de cases. On n'en reprend pas la structure.
- **Pour nous** : **une seule étiquette de caractère par cartel**, seulement si elle se déduit **d'un champ de l'API** (terrasse, jardin, dernier étage, balcon, parking). Par exemple « Dernier étage » ou « Terrasse de 37,8 m² ». Jamais d'adjectif inventé.

### G8. Le Collectionist (location de maisons, France)
**Vu** : accueil.
- Le pied de page « Contactez-nous » propose **trois gestes distincts** : « Nous appeler » (avec le numéro), « Nous envoyer un message » et « Programmer un appel ». En haut, une ligne donne le numéro et les plages horaires où l'on répond.
- **Défauts** : un moteur de réservation en ouverture et beaucoup de logos de presse. Hors sujet pour nous.
- **Pour nous** : une **demande de rappel**, c'est-à-dire « Être rappelé » avec un champ téléphone et un créneau (matin, après-midi, samedi). Elle passe par le formulaire existant (objet « bien » + référence) et dit au cabinet **quand** appeler. Le brief exclut la prise de rendez-vous en ligne : ce n'est pas un agenda, seulement une préférence écrite dans le message.

---

## 3. Cercle 2 : les concurrents d'Asnières et alentour

> Constat général : les quatre concurrents visités sont des **franchises ou un réseau régional**. La recherche n'a pas trouvé d'autre agence indépendante d'Asnières avec un site propre, à part Entre Nous L'immobilier, déjà étudiée dans `docs/refonte/01-recherche-bergkamp.md`. Une piste à Bois-Colombes, Home Sweet Immo (homesweetimmo.com), n'a pas répondu (délai dépassé) : **[non vu]**.

### C1. Orpi, Cabinet Arnel (62 Grande Rue Charles-de-Gaulle, Asnières, présent dans le centre-ville depuis 1962 selon son site)
**Vu** : page d'agence, fiche d'un 3 pièces de 75 m² à 479 000 €, mobile.
- **Ce qu'ils montrent** : en ouverture, un module « Vous souhaitez ? Louer / Acheter / **Estimer** », ouvert sur l'onglet Estimer (« Estimez gratuitement votre bien en moins de 2 minutes »). Les biens n'arrivent qu'après : un carrousel de 9 biens, des appartements de Courbevoie, Gennevilliers et Asnières. Viennent ensuite des statistiques de prix au m², l'équipe (photos et téléphones portables de chacun) et 62 avis (4,3/5). La page affiche « 190 biens à vendre ».
- **Comment ils captent l'acheteur, sur la fiche** :
  - une **barre fixe** avec le type, le prix et « **Message / Écrire à l'agence** » ;
  - un formulaire qui demande prénom, nom, e-mail, téléphone, un message et « **Avez-vous un projet de vente ? Oui / Non** » (qualifier l'acheteur comme futur vendeur), avec deux cases de consentement ;
  - « **Créer une alerte mail** » ;
  - des partages WhatsApp et e-mail (partager la fiche, **pas** contacter l'agence par WhatsApp) ;
  - un téléphone `tel:`.
- **Ce qu'ils font mal** :
  - sur mobile, une **fenêtre de discussion assistée** (« On lance votre projet ? », avec des questions suggérées sur le prix et la visite) **recouvre la moitié de la fiche** dès l'arrivée (capture `f-orpi-mobile.png`) ;
  - les honoraires sont en petit gris sous le prix ;
  - l'avis de l'agent est un bloc de texte non structuré ;
  - la page d'agence parle d'abord d'estimation et de prix au m².
- **Pour nous** : reprendre **la barre fixe** (prix + un seul geste) et **l'alerte**. Ne jamais faire surgir une fenêtre sur la fiche.

### C2. Guy Hoquet Asnières (50 Grande Rue Charles-de-Gaulle)
**Vu** : accueil d'agence. La fiche n'a pas pu être ouverte : la liste se charge par script et aucun lien vers une fiche n'a été trouvé.
- **Ce qu'ils montrent** : un bandeau bleu nuit « Heureux de vous retrouver ! Et si nous relancions votre recherche ? » avec un **moteur à quatre champs** (localisation, type, budget min., budget max.). À gauche, une carte d'agence : photo de la devanture, adresse, e-mail, « S'y rendre », puis **« Afficher le numéro »**, « Nos horaires », « Notre équipe » et « Estimez votre bien ». Le lien en bas de page annonce « Voir nos 83 biens disponibles à la vente ».
- **Comment ils captent l'acheteur** : le moteur, un « Pass acquéreur » au menu, et un formulaire de contact avec **18 types de demande** (dont « Je souhaite faire une visite en visio » et « Je souhaite une pré-estimation en visio »), avec reCAPTCHA et un long texte RGPD.
- **Ce qu'ils font mal** :
  - **le numéro est masqué** derrière un bouton ;
  - le moteur est vide en ouverture ;
  - un formulaire générique à 18 objets ;
  - un menu sur deux lignes en capitales ;
  - aucune photo de bien au-dessus de la ligne de flottaison.
- **Pour nous** : le contre-modèle exact. Le numéro est **toujours en clair et cliquable**, la demande vient **de la fiche** (le bien est déjà connu) et le formulaire a quatre objets au plus (c'est déjà le cas : `OBJETS` du socle).

### C3. Nestenn Asnières (51 avenue de la Marne)
**Vu** : page d'agence. Le bandeau cookies a été refusé (« Continuer sans accepter »).
- **Ce qu'ils montrent** : la **photo de la devanture** en ouverture, à côté de « Votre agent immobilier ASNIERES SUR SEINE », puis l'adresse, les horaires, le téléphone en clair et « Contact par mail ». Viennent ensuite l'équipe en portraits ronds (trois personnes), « 93,3 % de clients satisfaits, 138 avis » (chiffre de la page), puis un long texte de statistiques INSEE sur Asnières, écrit pour le référencement.
- **Comment ils captent l'acheteur** : un moteur (type de transaction, ville, budget, type de bien), une bulle de discussion fixe en bas à droite, « Devenir franchisé » et « Nestenn recrute » en tête de page.
- **Ce qu'ils font mal** :
  - la tête de page parle aux **franchisés et aux candidats**, pas aux acheteurs ;
  - il n'y a pas de bien au-dessus de la ligne de flottaison ;
  - le texte de remplissage SEO ;
  - les titres en aplats turquoise.
- **Pour nous** : Nestenn confirme qu'**une devanture en photo, l'adresse et les horaires** font une bonne carte d'agence. Mais c'est **une fois**, en bas de parcours, et pas à la place des biens.

### C4. Imax Immobilier (réseau de 13 agences créé en 2002 selon son site : Levallois, Clichy, Courbevoie, Asnières…)
**Vu** : accueil. Le bandeau cookies a été refusé (« Tout refuser »).
- **Ce qu'ils montrent** : un salon plein écran avec un moteur posé dessus. L'image a l'aspect d'une image de synthèse **[non vérifié]**. « Nos clients nous recommandent » affiche deux notes (4,2/5 sur 757 avis et 4,7/5 sur 1 070 avis). Puis « Nos derniers coups de cœur » : 9 biens « EXCLUSIVITÉ » en carrousel… **dont trois à Bègles et Périgueux**, pour un site qui se présente comme « spécialiste immobilier sur Paris et l'Ouest parisien ».
- **Comment ils captent l'acheteur** : **« Alerte Immo » en bouton vert plein dans le menu**, une bulle « Bonjour, vous avez une question ? Envoyez-nous un message ici. » avec un portrait, et un bouton téléphone flottant en bas à gauche.
- **Ce qu'ils font mal** :
  - incohérence géographique ;
  - visuel de catalogue ;
  - trois éléments flottants qui se disputent l'écran ;
  - la même étiquette « EXCLUSIVITÉ » sur tous les biens, ce qui lui fait perdre son sens.
- **Pour nous** : l'**alerte** est mise en avant par un réseau local, ce qui confirme la demande. Mais on la propose **à côté des biens**, pas dans le menu.

### Ce qui distingue le Cabinet Rimbault face à eux (factuel, tiré de nos données)
- **Un seul interlocuteur** (engagement de `agency.ts`) face à des équipes de 3 à 8 personnes avec des portables différents.
- **4,9/5 sur Google** (`agency.ts`). Les notes affichées par les concurrents visités vont de 4,2 à 4,7, ou 93,3 % de satisfaits. Les sources diffèrent (Google, plateformes d'avis), donc **pas de comparaison chiffrée sur le site**.
- **Peu de biens, montrés en entier**, face à 83 ou 190 biens derrière un moteur.
- **Le numéro en clair** face au numéro masqué.

---

## 4. Cercle 3 : les mécanismes de contact acheteur

| Mécanisme | Où je l'ai vu | Ce qui marche | Transposition Galerie |
|---|---|---|---|
| **Demande de visite contextualisée** (le bien est déjà connu) | The Modern House (« Request viewing » dans le cartel et dans la barre fixe, plus `mailto:viewings@…`) ; Kvarteret (« Boka visning » ; formulaire : créneau, prénom, nom, e-mail, mobile, avec la promesse d'un rappel SMS 2 h avant) ; Historiska Hem (« Anmäl intresse », fixe) ; Orpi (« Écrire à l'agence ») | Le visiteur n'a rien à décrire : la référence part avec la demande | **Existe déjà** (fiche → `/contact?ref=` → `useFormulaireContact`, sujet `BIEN_SALE` / `BIEN_RENT`). À étendre : un bouton « Demander une visite » **sur chaque cartel de bien**, à l'accueil et dans la liste, pas seulement sur la fiche |
| **Prochaine visite affichée comme une donnée** | Kvarteret : « Visning 30 nov. » entre le prix et les charges | Crée un rendez-vous concret sans agenda en ligne | Seulement si l'API expose une date de visite **[non vérifié : aucun champ connu]**. Sinon, rien (pas de date inventée) |
| **Appel en un geste, numéro en clair** | The Modern House (« or call +44… » sous les boutons) ; Orpi ; Nestenn ; Le Collectionist (numéro + horaires de réponse) | Le numéro rassure même quand on ne l'utilise pas | Sous le bouton de visite : « ou appelez le 01 73 64 56 10 », en `tel:`, **avec l'état d'ouverture du jour** calculé depuis `agency.hours` |
| **« Prévenez-moi des prochains biens »** | The Modern House (« Register for similar homes » sur la fiche, « Receive property alerts » au pied) ; Historiska Hem (« Spekulantregister ») ; Orpi (« Créer une alerte mail ») ; Imax (« Alerte Immo ») ; Tokyo R (e-mail des nouveaux biens) | Récupère l'acheteur **quand aucun des dix biens ne lui convient**, ce qui est le cas le plus fréquent sur une petite vitrine | Un cartel vide accroché au mur, à la fin de l'accrochage : « Le prochain bien n'est pas encore accroché. » + « Être prévenu ». **Il faut un changement partagé** (voir §7) |
| **Demande de rappel** | Le Collectionist (« Programmer un appel ») | Convient à l'acheteur qui travaille et ne peut pas appeler entre 9 h et 19 h | Option du formulaire de visite : « Rappelez-moi plutôt » + un moment préféré, envoyé dans le message (pas d'agenda) |
| **Barre fixe sur mobile** | Orpi (type + prix + « Écrire à l'agence ») ; The Modern House (nom, prix, plan, DPE, carte, brochure, « Request viewing ») ; Historiska Hem | Le geste reste à portée sans revenir en haut | Sur la fiche mobile, une barre basse **prix + « Visite » + icône téléphone**, sur `--mur` avec un filet `--filet`, jamais sur la photo |
| **Liens d'accès rapide dans la fiche** | The Modern House (« Floorplan · EPC · Map · Brochure ») ; Kvarteret (colonne « Boka visning · Planlösning · Bilder · Information ») | L'acheteur saute au plan ou au DPE | Sous le prix : « Photos · Pièces · Énergie · Visite » en ancres. Le DPE est une mention légale : le rendre **trouvable en un geste** est un plus |
| **Bien suivant, biens semblables** | The Modern House (« Related sales », trois biens en bas de fiche) | Prolonge la visite au lieu de la finir | Pied de fiche : « Les autres biens accrochés », en index d'une ligne (format Seguin), **tous les biens**, sans algorithme |
| **WhatsApp** | **Vu nulle part comme canal de contact** : seulement comme bouton de **partage** (Orpi, The Modern House : « I saw this and thought of you ») | — | Le brief prévoit WhatsApp, mais `agency.whatsapp` vaut `null`. Ne l'afficher que quand le numéro sera confirmé. En attendant, un **partage** « Envoyer ce bien à un proche » (lien `wa.me/?text=` avec l'URL de la fiche, sans numéro de l'agence) est sans risque **[à valider par le client]** |
| **Fenêtre de discussion / assistant** | Orpi (couvre la fiche sur mobile), Imax, Nestenn | Rien de positif observé : ça masque le bien | **À ne pas faire** (le brief exclut aussi le chat) |

---

## 5. Notre Galerie aujourd'hui (relevé du 30/11 sur localhost:3005)

- **Accueil** :
  - le seul bouton plein grenat de l'ouverture est **« Faire estimer votre bien »** (vendeur) ; « Voir les biens (5) » est un lien souligné ;
  - « Nos biens du moment » accroche **3 biens sur 5** ;
  - viennent ensuite « Vendre avec nous », les avis, « Passez nous voir », puis le pied grenat ;
  - la devanture apparaît en ouverture. Le client signale qu'elle apparaît aussi au milieu de la page avec de grands vides. Sur ma capture à 1440 px, je ne la vois qu'une fois : le doublon dépend peut-être de la largeur **[à recontrôler à 768 à 1024 px]** ;
  - **aucune demande de visite** sur l'accueil ; chaque bien n'a que « Voir le bien ».
- **Fiche** : c'est le bon modèle. Le cartel à droite donne la référence, l'exclusivité, le titre, le lieu, le prix, les honoraires et le tableau. Viennent ensuite **« Demander une visite »** (bouton plein) et le numéro (encadré), puis les onglets Description / Pièces et surfaces / Demander une visite, le DPE et le GES aux couleurs officielles, et « Visiter ce bien » avec le numéro. Il manque l'**alerte**, la **suite du parcours** (autres biens), l'**état d'ouverture** et un bouton fixe pendant le défilement.
- Pendant la capture, les photos de deux biens sont restées grises. Ce sont probablement les erreurs 400 sur les images déjà connues des tests « fumée » **[non diagnostiqué]**.

---

## 6. Principes de mise en page à appliquer

1. **Le premier écran montre un bien, pas la devanture.** Comme Zwirner, Crousel et kreo, qui ouvrent sur **ce qui est exposé**. L'ouverture accroche le bien le plus récent, en grand, avec son cartel **à côté ou dessous, jamais dessus** : type, lieu, surface, prix, puis « Demander une visite » et « Voir le bien ». La phrase d'identité du cabinet (indépendant, 117 boulevard Voltaire, depuis 2009) devient une ligne de cartel au-dessus, en `--gris`.
2. **La devanture une seule fois**, dans « Passez nous voir », avec l'adresse, les horaires et l'itinéraire (le rôle de la carte d'agence de Nestenn). On supprime l'autre occurrence et les vides sans contenu.
3. **Accrocher tous les biens sur l'accueil**, dix au plus, en **un seul mur** : une grande et des petites, aux tailles variées mais sur une grille stricte (kreo). Pas trois biens et un lien.
4. **Puis un index d'une ligne par bien** (Lacaton & Vassal, Seguin) : vignette, référence, type, lieu, surface, prix, et « Visite » à droite. C'est la vue d'ensemble, en chiffres tabulaires, séparée par des filets `--filet`.
5. **Le cartel porte le contact.** Sur chaque bien montré (accueil, liste, fiche), le cartel finit par la même paire : un geste principal « Demander une visite » et un geste secondaire, le numéro. C'est le seul élément `--grenat` du cartel (bouton plein ou lien souligné selon la taille). Le grenat reste autour des images.
6. **Le cartel suit le défilement sur la fiche** (Zwirner) : la colonne du cartel est `sticky` ; les photos défilent à côté, sans aucune animation sur les images.
7. **Une phrase serif par section, tirée des données** (Crousel) : la première phrase de la description de l'API, en Newsreader italique. Jamais un slogan rédigé pour l'occasion.
8. **Une ligne d'état vivante, en tête** (kreo) : « Ouvert jusqu'à 19 h » ou « Fermé, réouverture mardi 9 h », calculée depuis `agency.hours`, en `--gris`, sans couleur d'alerte.
9. **La référence comme repère** (OFFICE) : la référence en cartel à droite, en chiffres tabulaires, pour que l'acheteur la cite au téléphone.
10. **L'acheteur d'abord, le vendeur ensuite** : sur l'accueil, l'estimation descend après les biens et les avis. Le bouton plein grenat de l'ouverture devient « Demander une visite » (bien à la une). « Faire estimer votre bien » devient un lien. Le parcours vendeur reste complet sur `/vendre`.
11. **Un cartel vide au bout de l'accrochage** : un cadre `--filet` de la taille d'une petite photo, sans image, avec « Le prochain bien n'est pas encore accroché » et « Être prévenu ». C'est un geste de galerie (le mur qui attend la prochaine œuvre) au service d'une alerte.

---

## 7. Fonctionnalités de contact à mettre en place

Par ordre de priorité, avec ce qui relève de la Galerie et ce qui demande un changement partagé.

1. **« Demander une visite » sur chaque cartel de bien** (accueil, liste, fiche) vers `/contact?ref=<réf>`. *Galerie seule* : c'est déjà supporté par le socle (`useFormulaireContact`, `BienCite`).
2. **Le numéro en clair sous chaque demande de visite**, en `tel:`, avec l'état d'ouverture du jour. *Galerie seule* : `agency.phone`, `agency.hours`.
3. **Cartel fixe sur la fiche (desktop) et barre basse fixe sur mobile** : prix, « Visite » et téléphone. *Galerie seule*. À vérifier : le commit récent sur la barre mobile de la fiche fait peut-être déjà une partie du travail.
4. **« Les autres biens accrochés » en pied de fiche** (index d'une ligne, tous les biens sauf le bien en cours). *Galerie seule* : `listViews`.
5. **« Être prévenu des prochains biens »** : le cartel vide de l'accueil et un lien sur la fiche (« Ce bien ne vous convient pas ? Être prévenu »). **Changement partagé à demander** : aujourd'hui `OBJETS` = bien, vente, location, autre. Il faut soit un objet « alerte » dans `src/socle/contact/sujets.ts` et un sujet côté API (avec une notification à l'agent, absente aujourd'hui selon le brief §9), soit, faute de mieux, l'objet « autre » avec un message prérempli que le visiteur peut modifier (type, budget, secteur). **Promesse à ne pas faire** tant que l'agent ne s'est pas engagé à envoyer ces messages : on écrit « nous vous écrirons quand un bien correspondant arrive » **seulement après sa confirmation**.
6. **« Rappelez-moi plutôt »** : une case dans le formulaire de visite, avec un moment préféré, ajoutée au message. *Galerie seule* si l'on reste dans le champ message existant. Un vrai champ demanderait un changement de l'action `contact.ts` (partagé).
7. **WhatsApp** : bouton « Écrire sur WhatsApp » à côté du numéro **dès que `agency.whatsapp` sera renseigné** (point ouvert du brief). En attendant, rien. Le partage « Envoyer ce bien à un proche » reste une option **[à valider]**.
8. **Ancres sous le prix** (« Photos · Pièces · Énergie · Visite ») sur la fiche. *Galerie seule*.

**Changements partagés à transmettre au chef de projet** :
- (a) un objet ou sujet « alerte » dans le socle et l'API ;
- (b) la notification e-mail à l'agent (déjà au brief) ;
- (c) le numéro WhatsApp à obtenir de l'agent ;
- (d) savoir si l'API expose une date de prochaine visite et des plans.

---

## 8. Erreurs à éviter (toutes observées)

- **Un moteur de recherche ou des filtres en ouverture** : Guy Hoquet, Imax, Nestenn, Tokyo R. Avec dix biens, c'est un mur vide.
- **Le numéro masqué** derrière « Afficher le numéro » (Guy Hoquet).
- **Une fenêtre de discussion, un assistant ou une bulle qui recouvre le bien** : Orpi sur mobile, Imax, Nestenn.
- **Le vendeur avant l'acheteur** : l'onglet « Estimer » ouvert par défaut chez Orpi, et notre propre bouton « Faire estimer votre bien » en tête d'accueil.
- **Du texte sur les photos** : l'ouverture de kreo, la fiche d'Historiska Hem (titre et boutons blancs sur la photo), la carte de The Modern House posée sur la photo. Chez nous, le cartel est **à côté**, toujours.
- **Une étiquette répétée jusqu'à perdre son sens** (« EXCLUSIVITÉ » sur 9 biens sur 9 chez Imax). Chez nous, l'exclusivité n'apparaît que si l'API la donne.
- **Des biens hors secteur** sur l'accueil (Bègles et Périgueux chez Imax).
- **Un formulaire générique** à 18 objets (Guy Hoquet), des pavés RGPD et des cases de consentement marketing (Orpi, Guy Hoquet). Chez nous : 4 objets, une mention RGPD courte, aucun consentement commercial.
- **Une tête de page qui parle aux recrues** (« Devenir franchisé », « Nestenn recrute »).
- **Du texte SEO de remplissage** (statistiques INSEE chez Nestenn).
- **Un contact sans téléphone visible** sur la fiche (Patrice Besse : « Nous contacter » seulement).
- **Des images de catalogue ou de synthèse** (aspect de l'ouverture d'Imax, [non vérifié]) : nous n'utilisons que les photos réelles des biens et de la devanture.
- **Un carrousel automatique** : aucun des bons sites vus n'en a ; Zwirner défile **au clic** seulement.
