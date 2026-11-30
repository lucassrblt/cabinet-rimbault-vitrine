# Analyse concurrentielle : « Le Registre »

> **Parti pris du site** : tous les biens d'un coup d'œil. Un index typographique (une ligne par bien), un aperçu photo au survol ou au focus, la fiche qui s'ouvre dans un panneau sans quitter la liste (et reste une vraie page à `/v/registre/biens/<référence>`), la visite et le téléphone à portée de main. C'est le site de **l'acheteur pressé**.
>
> **Date des visites** : 30 novembre 2026.
> **Méthode** : recherche web, puis visite de chaque site avec Playwright (bureau 1440×900, mobile 390×844), avec survols, clics et lecture du texte de la page. Les bandeaux cookies ont été refusés quand un bouton de refus existait (« Tout refuser », « Continuer sans accepter », « Refuser tous les cookies », « No, thank you »). Aucun formulaire n'a été rempli ni envoyé : les formulaires de demande de visite ont été **ouverts** pour en lire les champs, sans plus.
> **Captures** (hors du dépôt) : `/private/tmp/claude-501/-Users-lucasrimbault-Desktop-dev-cr-cabinet-rimbault-vitrine/3cad5258-5f7e-4b12-b50d-01189148ab4a/scratchpad/concurrence-registre/shots/`. Ce dossier temporaire peut être effacé : les constats utiles sont recopiés ici.
> **Corpus** : ce rapport prolonge `docs/reperage-2026-11/rapport.md` (17 sites) **sans le refaire**. Les sites nouveaux sont marqués **[nouveau]**. Les anciens ne sont cités que lorsqu'ils servent.

---

## 0. L'essentiel en 30 secondes

1. **L'index numéroté est le format des grandes agences d'architecture**, et il convient bien à dix biens. Herzog & de Meuron, Office KGDVS et la Galerie Patrick Seguin présentent leurs œuvres comme un **catalogue raisonné** : un numéro, un nom, un lieu. Chez nous, le numéro devient la **référence du bien** (10.130, 09.345…). Ce chiffre existe déjà dans l'API, et il est exactement ce que l'acheteur cite au téléphone.
2. **Aucune agence voisine ne fait ça.** Les cinq agences visitées autour d'Asnières (deux franchises, trois indépendantes) ouvrent toutes sur un **moteur de recherche** (type, ville, budget, surface), même lorsqu'elles n'ont qu'une dizaine de biens. Elles empilent des cartes, signent leurs photos d'un **logo en filigrane** et cachent parfois le numéro derrière un bouton « Afficher le numéro ». **Un registre clair, sans filtre, avec le téléphone visible, se distingue tout de suite.**
3. **La meilleure fiche « contact » vue est celle d'Inigo** [nouveau] (Londres, agence de maisons anciennes, sœur de The Modern House). Un cartel posé à côté de la photo réunit tout sur un seul écran : prix, plan, carte, DPE, brochure, **« Request viewing »**, **« Register for similar homes »** et **« Call us »** avec le numéro en clair. C'est le contenu de notre panneau.
4. **Sur mobile, les deux franchises locales (Orpi, Laforêt) fixent en bas d'écran une barre « Appeler · Message ».** C'est la seule chose qu'elles font mieux que les indépendants, et nous la reprenons, à notre manière.
5. **Personne, ni parmi les agences voisines ni parmi les références, n'affiche de lien WhatsApp** (aucun lien `wa.me` relevé sur les 12 sites lus). C'est une place libre, dès que l'agent aura confirmé son numéro (`agency.whatsapp` vaut aujourd'hui `null`).

---

## 1. Tableau récapitulatif

| # | Site | Cercle | Ce qu'on prend |
|---|---|---|---|
| R1 | [herzogdemeuron.com/projects](https://www.herzogdemeuron.com/projects/) **[nouveau]** | Parti pris | Le **numéro devant le nom** (« 701 The Box Hannover »), une ligne par projet, et le choix Grille / Liste |
| R2 | [officekgdvs.com/projects](https://officekgdvs.com/projects) **[nouveau]** | Parti pris | Index numéroté en **cases à filets**, où **le plan laisse place à la photo au survol**, sur place, sans rien qui suive la souris |
| R3 | [lacatonvassal.com](https://www.lacatonvassal.com/) **[nouveau]** | Parti pris | Des **en-têtes de colonnes** (nom, lieu, année, catégorie, état) au-dessus du catalogue |
| R4 | [carusostjohn.com/projects](https://carusostjohn.com/projects/) **[nouveau]** | Parti pris | Le **cartel en deux voix** : titre en sans, lieu et dates en serif, sous une photo en vraie couleur |
| R5 | [davidchipperfield.com/projects](https://davidchipperfield.com/projects) **[nouveau]** | Parti pris | Grille décalée (hauteurs variables), sélecteur **Grid / List** flottant en bas d'écran |
| R6 | [patrickseguin.com](https://www.patrickseguin.com/category/designers/jean-prouve/inventaire-mobilier-jean-prouve/) **[nouveau]** | Parti pris | L'**inventaire** numéroté « 1/ FAUTEUIL… », avec une colonne de navigation fixe à gauche |
| R7 | [oma.com/projects](https://www.oma.com/projects?view=list&offset=0) **[nouveau]** | Parti pris (contre-exemple partiel) | La liste « vue comme LISTE / CARTE », mais **photos passées en noir et blanc** : interdit chez nous |
| R8 | [inigo.com](https://www.inigo.com/sales-list/wargrave-house) **[nouveau]** | Parti pris + contact | **Le panneau de contact idéal** : visite, alerte « biens similaires », appel, plan, DPE, brochure |
| L1 | [Entre Nous L'immobilier](https://www.entrenouslimmobilier.fr/) **[nouveau]** | Concurrent, indépendant, Asnières | Une fiche honnête et complète (honoraires, copropriété, DPE), mais un moteur, des filigranes et un cookie plein écran |
| L2 | [Adequadom](https://www.adequadom.com/) **[nouveau]** | Concurrent, indépendant, Bois-Colombes / Asnières | **Alerte e-mail** (« Créez votre alerte e-mail ») et fiche détaillée, sous une avalanche de filtres |
| L3 | [Bracke Immobilier](https://www.bracke-immobilier.com/) **[nouveau]** | Concurrent, indépendant (Agences Réunies), Asnières et Courbevoie | Ancienneté et avis mis en avant, mais un accueil de portail des années 2010 |
| L4 | [Orpi Cabinet Arnel](https://www.orpi.com/cabinetarnel/) **[nouveau]** | Concurrent, franchise, Asnières | Barre mobile « Appeler · Message », formulaire « Ce bien vous intéresse ? » sur la fiche |
| L5 | [Laforêt Asnières Mairie](https://www.laforet.com/agence-immobiliere/asnieres-sur-seine) **[nouveau]** | Concurrent, franchise, Asnières | Barre mobile « En savoir plus · Appeler », coût énergie en clair, mais badges et simulateur de crédit |
| — | The Modern House, Cuvelo, Modernist Estates, Historiska Hem (rapport de novembre) | Rappel | Déjà vus : la sélection sans moteur, l'accrochage |

Sites tentés mais **non vus** : zillow.com et compass.com (page anti-robot, « Access denied » / « Access Blocked »), christ-gantenbein.com (nom de domaine introuvable), sergisonbates.com (page de vérification de sécurité), homesweetimmo.fr (certificat SSL invalide). La page « Nos annonces » de Bracke n'a pas pu être ouverte (le lien n'a pas répondu au clic) : seul son accueil a été vu.

---

## 2. Premier cercle : les références qui pratiquent ce parti pris

### R1. Herzog & de Meuron, Bâle **[nouveau]**
*Vu : `/projects/` en grille, puis en liste, puis une fiche ; mobile.*

- **Ce que c'est** : le catalogue de toute l'agence (plus de 500 projets) sur une seule page. Trois vues en haut à droite (« Grid · List · Map »), « Filter · Search » à gauche. En **liste**, chaque ligne est une vignette de 230 px à gauche, puis **le numéro et le nom en gras** (« 708 Palace of Congresses »), avec la ville et le pays en dessous. En **grille**, les vignettes gardent leur format d'origine (paysage, portrait) et un bouton « – / + » flottant règle leur densité.
- **La fiche** est une page à part (`/projects/701-the-box-hannover/`), avec une transition de page (bibliothèque *swup*) mais **sans panneau**.
- **Ce qu'on retient pour le Registre** :
  - **La référence en tête de ligne, en chiffres tabulaires**, avant tout le reste : `10.130  Appartement  3 p.  59,5 m²  Asnières  375 000 €`. C'est le geste « catalogue raisonné » qui donne son nom au site.
  - **Deux lectures pour la même liste**, en sélecteur discret : « Lignes » (par défaut) et « Planche » (les photos seules, en grille). Avec 5 à 10 biens, la planche tient sur un écran. Petite typo Host Grotesk, état actif en `--encre`, inactif en `--gris`.
  - **On n'en prend pas** le filtre, la recherche ni la carte : avec dix biens, ils sont inutiles (brief §3).

### R2. Office Kersten Geers David Van Severen, Bruxelles **[nouveau]**
*Vu : accueil, `/projects`, survol d'une case, fiche « OFFICE 349 ».*

- **Ce que c'est** : un **tableau de cases égales séparées par des filets noirs d'1 px**. Chaque case porte un **grand numéro** (417, 416, 402…), un **plan au trait** et une légende en capitales (« MOBILITY HOUSE – Malmö »). **Au survol, le plan cède la place à la photo du bâtiment, dans la même case**, sans déplacement ni zoom (vérifié sur capture). Fiche : titre à gauche, « OFFICE 349 » au centre, compteurs « 1/6 » et « 1/5 » aux coins bas, « ↓ Info » pour descendre au texte.
- **Ce qu'on retient** :
  - **L'aperçu au survol, sur place.** C'est la meilleure réponse à notre règle « aucune animation sur les images » : rien ne suit la souris, l'image **apparaît en fondu** dans un emplacement fixe. Pour le Registre, cet emplacement fixe est une **colonne d'aperçu à droite de la liste** (sticky), qui montre la photo d'accrochage du bien survolé ou focalisé. Le même emplacement sert au clavier (`:focus-visible`), ce qu'une image qui suit la souris ne permet pas.
  - **Les filets** : `--filet` entre les lignes, rien d'autre. Pas de carte, pas d'ombre.
  - **Les compteurs « 1/6 »** dans le panneau photo de la fiche : sobres et utiles.

### R3. Lacaton & Vassal, Paris **[nouveau]**
*Vu : accueil.*

- **Ce que c'est** : une barre d'**en-têtes de colonnes** bilingues sous le menu : « nom / name ▾ · lieu / location ▾ · année / year ▾ · catégorie / type ▾ · état / status ▾ », puis un mur de vignettes à formats libres. Typo système, en petite taille, un seul accent orange pour la rubrique active.
- **Ce qu'on retient** :
  - **Une ligne d'en-têtes au-dessus du registre** (« Réf. · Bien · Pièces · Surface · Ville · Prix »), en 11 px capitales `--gris`, comme l'en-tête d'un tableau de notaire. Elle rend la liste **comparable d'un coup d'œil** sans ajouter un seul filtre.
  - **Possibilité à faire trancher par le client** : rendre deux de ces en-têtes cliquables pour **trier** (prix, surface). Un tri n'est pas un filtre et ne cache aucun bien, mais il rapproche le site d'un outil. Par défaut, on garde l'ordre de `listViews` (le plus récent d'abord).

### R4. Caruso St John Architects, Londres et Zurich **[nouveau]**
*Vu : `/projects/` et la fiche « Neue Pinakothek ».*

- **Ce que c'est** : une grille de 4 colonnes dont les photos ont des hauteurs différentes, alignées en bas. Le **cartel est en deux polices** : nom du projet en sans (Theinhardt) grand, lieu et dates en serif (Arnhem) petit. Fiche : en-tête en deux colonnes (identité à gauche, texte serif à droite, « Read more »), puis un filet et des **onglets de chapitre** (« Existing building · Construction · News · Credits ») au-dessus du diaporama.
- **Ce qu'on retient** :
  - **Le panneau du Registre en deux temps** : en haut, l'identité du bien (réf., titre, mesures, prix) en Host Grotesk et **une seule phrase en Newsreader** (l'accroche du bien, si l'API en fournit une). En dessous, des **onglets discrets** : « Photos · Le bien · Énergie · Honoraires ». Ils évitent un panneau interminable et gardent le contact visible.
  - **Les photos à hauteur variable alignées sur une même ligne de base** : c'est ce qu'il faut pour la « Planche » (R1), puisque nos photos iPhone n'ont pas toutes le même format.

### R5. David Chipperfield Architects, Londres et Berlin **[nouveau]**
*Vu : `/projects`.*

- **Ce que c'est** : une grille de 4 colonnes où les images sont **décalées verticalement** (hauteurs et marges hautes différentes), avec une légende d'une ligne. Le sélecteur « Grid · List · Filter + » **flotte en bas au centre de l'écran**, sur un fond gris translucide. (Le passage en liste par l'adresse `?list` n'a pas marché pendant la visite : seule la grille a été vue.)
- **Ce qu'on retient** :
  - **Le sélecteur de vue flottant en bas**, réutilisé sur mobile comme **barre de contact** : « Appeler · Visite » (voir §4).
  - Le **décalage vertical** est déjà le principe validé de la Galerie. Le Registre fait l'inverse, des lignes strictes, et c'est ce qui les distingue.

### R6. Galerie Patrick Seguin, Paris 11e **[nouveau]**
*Vu : accueil, inventaire « Jean Prouvé · Mobilier ».*

- **Ce que c'est** : un **inventaire numéroté** « 1/ FAUTEUIL DIRECTION N° 353 PIVOTANT, CA. 1951 », « 2/ TABLE TS 11, CA. 1947 », en capitales grasses sous de grandes photos sur fond de studio. La navigation reste fixe dans une colonne gauche étroite (artiste, puis rubriques), avec un bouton « RETOUR » noir.
- **Ce qu'on retient** :
  - **Le ton « inventaire »** : la référence et une désignation brève, en capitales, et rien d'autre sur la ligne. Le vocabulaire « Inventaire », « N° », « Réf. » donne le sérieux voulu sans aucun ornement.
  - **La colonne gauche fixe** : sur grand écran, l'en-tête du Registre peut tenir dans une colonne étroite à gauche (logotype, « Biens · Le cabinet · Contact », adresse, téléphone), et laisser toute la largeur au registre.

### R7. OMA, Rotterdam **[nouveau]** (contre-exemple partiel)
*Vu : `/projects` en liste, survol, fiche « FLAMA ».*

- **Ce que c'est** : un en-tête énorme (« OMA OFFICE WORK SEARCH »), puis une liste qui regroupe les projets par état (« Ongoing »), avec une vignette de 360 px et un titre en gras de 36 px. **Toutes les vignettes sont en noir et blanc.** La fiche est une page à part.
- **Ce qu'on retient** : le **groupement par intertitre** (chez nous, « En vente » puis « En location », si les deux existent, et sinon aucun intertitre).
- **Ce qu'on évite** : le **noir et blanc sur les photos**, interdit par nos règles (photos en vraie couleur, sans filtre). Il faut aussi éviter le titre surdimensionné, qui écrase l'index.

### R8. Inigo, Royaume-Uni **[nouveau]** (référence majeure pour le contact)
*Vu : `/all-homes`, la fiche « Wargrave House » (bureau et mobile), les fenêtres « Request viewing » et « Register for similar homes » ouvertes sans être remplies.*

- **Ce que c'est** : une agence de maisons anciennes, de la même maison que The Modern House (déjà vue en novembre). La liste « ALL HISTORIC HOMES FOR SALE · 170 HOMES » propose un tri (« Price: high to low », « Date added… ») et des filtres. Sur la **fiche**, la grande photo est accompagnée d'un **cartel gris ardoise** posé à gauche, qui contient :
  - « NEW », le nom (serif Caslon), « LONDON E2 », « £500 000 LEASEHOLD » ;
  - quatre liens soulignés : **Floorplan · Map · EPC · Brochure** (EPC est le DPE britannique, la brochure est un PDF) ;
  - deux boutons : **REQUEST VIEWING** et **REGISTER FOR SIMILAR HOMES** ;
  - **« Call us +44 (0)20 3687 3071 »**, le numéro en clair et cliquable (`tel:`).
  - « MORE PHOTOS » en bas à droite de la photo.
- **La demande de visite** s'ouvre en fenêtre, au titre du bien (« Wargrave House / *Request Viewing* », en italique serif), et demande : prénom, nom, e-mail, téléphone, adresse actuelle, code postal, puis **« What is your buying position? »** (« Current home under offer / on the market / not yet on the market / Nothing to sell ») et **« How will you be buying? »** (comptant, prêt accordé, prêt à obtenir…).
- **L'alerte « biens similaires »** ne demande qu'un **e-mail**, le choix de la marque (Inigo / The Modern House) et l'acceptation des conditions.
- **Sur mobile**, une **barre d'ancres fixée en haut** (« MAP · FLOORPLAN · EPC ») reste visible pendant la lecture.
- **Ce qu'on retient** :
  - **Le contenu exact du haut de notre panneau** : réf., titre, prix, puis trois liens (Plan, si l'API en a un · DPE · Honoraires), puis **« Demander une visite »** (action principale, la seule en `--grenat`), puis **« Appeler le 01 73 64 56 10 »** en clair.
  - **La demande de visite pré-titrée par le bien** : le titre du formulaire reprend la référence (« Visite · Réf. 10.130 »). Le champ « référence » est rempli d'avance (`saisieVide("bien", reference)` existe déjà dans `src/socle/contact/sujets.ts`).
  - **La question « Avez-vous un bien à vendre ? »** (voir aussi Orpi en L4) : c'est le pont naturel entre l'acheteur et le vendeur, qui est **notre deuxième objectif**. Chez nous, une seule question facultative, « Avez-vous un bien à vendre pour financer cet achat ? Oui / Non », et rien de plus. Les questions de financement d'Inigo sont trop intrusives pour un premier contact.
  - **L'alerte en un champ** (« Prévenez-moi des prochains biens »).

---

## 3. Deuxième cercle : les agences concurrentes d'Asnières et des environs

> Constat commun : **les cinq ouvrent sur un moteur de recherche**, **aucune n'a de lien WhatsApp**, **aucune ne présente ses biens en liste comparable**. Toutes publient correctement les honoraires et la copropriété sur la fiche (c'est la loi), et c'est un point sur lequel il faut être au moins aussi bon qu'elles.

### L1. Entre Nous L'immobilier, Asnières (1 bis rue Louis Vuitton) **[nouveau]**
*Indépendante (deux associées, Lou et Florence, d'après leur page d'accueil). Vu : accueil, fiche VA2182 « Coup de coeur pour ce superbe 3 pièces », bureau et mobile.*

- **Ce qu'elle montre** : un accueil avec un moteur (« Type d'offre · Type de bien · Localisation · Budget max · Surface min · Rechercher »), un texte de présentation, puis 5 biens en cartes avec des étiquettes (« Exclusivité », « Coup de cœur », « A voir absolument »). Polices Quicksand et script, orange et bleu marine.
- **Comment elle capte l'acheteur** : sur la fiche, le numéro mobile, « Envoyer un mail », « Ajouter aux favoris », « Imprimer », une « Calculatrice », et **un second formulaire qui enregistre un projet de recherche** (nom, e-mail, budget max, surface min, pièces min) : c'est une **alerte déguisée**.
- **Ce qu'elle fait bien** : la fiche est **très complète** : détail pièce par pièce avec les surfaces (« Chambre 1 · 11,6 m² »), et un bloc « Informations complémentaires » qui donne honoraires (3,5 % TTC acquéreur, prix hors honoraires), copropriété (336 lots, 2 650 €/an, aucune procédure) et classes énergie et climat.
- **Ce qu'elle fait mal** : un **logo en filigrane sur chaque photo** ; un bandeau cookies qui couvre la moitié de l'écran sur mobile ; un moteur pour 5 biens ; des majuscules criées dans la description (« ASNIERES - GRESILLONS - 3 PIECES… ») ; plusieurs étiquettes commerciales qui se concurrencent. Point **non élucidé** : le numéro de l'accueil (`+33 6 81 53 14 08`) et celui de la fiche (`+33 6 81 55 78 36`) diffèrent, peut-être celui de chacune des associées.
- **Pour nous** : reprendre le **détail pièce par pièce**, si l'API le fournit, sous forme de petit tableau dans l'onglet « Le bien ». Ne **jamais** poser de filigrane sur les photos.

### L2. Adequadom, Bois-Colombes / Asnières / Colombes / Courbevoie **[nouveau]**
*Indépendante depuis 2008 (d'après son site), membre des Agences Réunies. Vu : accueil, fiche KW1-1330, page « alerte e-mail ».*

- **Ce qu'elle montre** : en en-tête, un **moteur à onglets** (Acheter / Louer / Estimer, type, budget mini-maxi), « Voir les 31 annonces », puis une « sélection de biens coup de cœur » en carrousel. Polices Cormorant Garamond et Raleway, prune et rouge, un filet rouge qui encadre la page.
- **Comment elle capte l'acheteur** : un lien d'accueil **« Créez votre alerte e-mail »** (page `/alerte-email` dédiée), un cœur de sélection avec compteur, et un onglet « CONTACT » vertical collé au bord droit.
- **Ce qu'elle fait bien** : une **référence visible** en haut de fiche (« Réf : KW1-1330 »), un « Retour aux résultats », des « infos essentielles » et « infos financières » rangées en tableaux (lots, quote-part annuelle, prix honoraires inclus).
- **Ce qu'elle fait mal** : un **logo « A » prune incrusté sur la photo principale** ; un bandeau prune décoratif (photo teintée) derrière le fil d'Ariane ; une description **en double** dans la page (deux versions du même texte collées bout à bout, constaté dans le texte lu) ; un formulaire de recherche avancée d'une quarantaine de champs (pièces, chambres, exposition, équipements…).
- **Pour nous** : la **référence en tête** et l'**alerte e-mail** confirment nos choix ; tout le reste est à éviter.

### L3. Bracke Immobilier, Asnières (Gare et Bécon), Courbevoie, La Garenne **[nouveau]**
*Indépendante, « depuis 1959 », membre des Agences Réunies (« 1er groupement d'indépendants du Grand Paris », selon leur site). Vu : accueil seulement.*

- **Ce qu'elle montre** : un moteur « A vendre · Type de bien · GO » en tête, un titre en capitales « BIENVENUE SUR LE SITE DE BRACKE IMMOBILIER », un programme neuf mis en avant, un long texte de présentation, un **taux de recommandation sourcé** (« 96 %* … 634 clients … Opinion System ») et les **quatre agences** avec leur numéro.
- **Ce qu'elle fait bien** : l'ancienneté et la preuve sociale **avec leur source** ; une FAQ en bas de page (« Dans quelles villes intervient Bracke ? »).
- **Ce qu'elle fait mal** : un gabarit de portail daté (tableaux, Roboto, « GO ») ; aucun bien sur l'accueil (le programme neuf en tient lieu) ; **quatre numéros** de téléphone qui obligent l'acheteur à choisir la bonne agence.
- **Pour nous** : **un seul numéro**, partout, c'est un avantage de l'agent seul qu'il faut montrer. Notre avis Google (4,9/5, 32 avis, dans `agency.ts`) doit lui aussi **citer sa source** (« avis Google ») comme Bracke le fait.

### L4. Orpi, Cabinet Arnel, Asnières (62 Grande Rue Charles de Gaulle) **[nouveau]**
*Franchise Orpi. Vu : page de l'agence, liste des biens, une fiche (3 pièces 75 m² Asnières Bac, 479 000 €), bureau et mobile.*

- **Ce qu'elle montre** : la page d'agence d'Orpi, avec un estimateur (« Estimez gratuitement votre bien en moins de 2 minutes ») avant les biens, puis « Nos derniers biens » en cartes (Courbevoie, Asnières, Gennevilliers mélangés), puis horaires et adresse.
- **Comment elle capte l'acheteur** : sur la fiche, « Message · Écrire à l'agence », « Partager », « Favoris », le téléphone **caché derrière « Afficher le numéro »**, puis un formulaire **« Ce bien vous intéresse ? Contactez vite l'agence pour le visiter ! »** (prénom, nom, e-mail, téléphone, message facultatif) qui demande aussi **« Avez-vous un projet de vente ? Oui / Non »**, avec deux consentements de prospection. **Sur mobile, une barre fixe en bas « Appeler · Message »** reste visible tout au long de la fiche.
- **Ce qu'elle fait bien** : la barre mobile ; la question vendeur ; les honoraires en clair sous le prix (« 4.59 % TTC à la charge de l'acquéreur inclus. (458 000€ Hors Honoraires) ») ; l'échelle DPE dessinée.
- **Ce qu'elle fait mal** : le numéro **masqué** (un clic de plus pour l'acheteur pressé) ; une référence technique illisible (« Réf. Orpi : 7502a2ea-6926-… ») ; des consentements de prospection commerciale cochables dans un formulaire de visite ; une échelle GES en bleus-gris, alors que l'échelle officielle de 2021 est violette (constaté à l'écran, je n'ai pas vérifié ce qu'impose exactement la réglementation sur ce point).
- **Pour nous** : la **barre mobile fixe**, le **formulaire contextualisé** et la **question vendeur facultative**. Le numéro, lui, toujours **en clair**.

### L5. Laforêt Asnières Mairie (28 rue Pierre Brossolette) **[nouveau]**
*Franchise Laforêt. Vu : page de l'agence, liste « acheter », une fiche (T2 Gennevilliers, 253 000 €), bureau et mobile.*

- **Ce qu'elle montre** : le bandeau du réseau (« 4800 collaborateurs et 720 agences »), une note **4,7 (178 avis)**, l'équipe nommée avec ses fonctions, « Les coups de cœur de l'agence », puis « Biens à vendre (11) ».
- **Comment elle capte l'acheteur** : sur la fiche, des **ancres** (« Présentation · Caractéristiques · Description · Emplacement · Bilan énergétique · Simulateur · L'agence · Aux alentours »), « Appeler » (lien `tel:` direct), « Partager », « Enregistrer », un simulateur de crédit et « À partir de 1 342 € / mois » sous le prix. **Sur mobile, une barre fixe « En savoir plus · Appeler »** en bas.
- **Ce qu'elle fait bien** : le **coût annuel de l'énergie écrit en toutes lettres** (« entre 510,00 € et 700,00 € par an ») ; la copropriété (30 lots, charges, pas de procédure) ; la double référence (web et agence) ; le téléphone direct.
- **Ce qu'elle fait mal** : les **badges** (« EXCLUSIVITÉ », « ★ IDÉAL PREMIER ACHAT ») posés sur la photo ; la **mensualité estimée** sous le prix (promesse de financement) ; un bloc de statistiques communales génériques (« 760 commerces… ») ; une icône de chat flottante qui recouvre le bouton « Appeler » sur mobile (constaté sur la capture).
- **Pour nous** : les **ancres dans le panneau** (qui deviennent nos onglets) et le **coût énergie en une phrase** (déjà fourni par `energyCosts` dans `src/lib/property/energy.ts`). Ni badge sur les photos, ni mensualité, ni chat.

---

## 4. Troisième cercle : les mécanismes de contact acheteur

Classés de l'**effort le plus faible** pour l'acheteur au plus fort. « Vu chez » renvoie aux visites ci-dessus.

| Mécanisme | Vu chez | Verdict pour le Registre | Faisable avec le socle ? |
|---|---|---|---|
| **Numéro en clair, cliquable** (`tel:`) | Inigo (« Call us … »), Laforêt (« Appeler »), Entre Nous | **Oui, partout** : dans le panneau, sur la page fiche, au pied du registre. Jamais caché derrière « Afficher le numéro » (Orpi, Laforêt sur sa page d'agence) | Oui : `agency.phone` |
| **Barre fixe en bas sur mobile** | Orpi (« Appeler · Message »), Laforêt (« En savoir plus · Appeler »), Chipperfield (le principe du sélecteur flottant) | **Oui**, dans le panneau plein écran et sur la page fiche : deux boutons, « Appeler » (contour `--encre`) et « Visite » (plein `--grenat`). La barre ne recouvre jamais une photo au repos : elle se pose sous la galerie, sur `--mur` | Oui |
| **Demande de visite pré-titrée par le bien** | Inigo (« Wargrave House / Request Viewing »), Orpi (« Ce bien vous intéresse ? Contactez vite l'agence pour le visiter ! ») | **Oui, action principale du panneau.** Le formulaire s'ouvre **dans le panneau** (pas de seconde fenêtre par-dessus), avec un titre « Visiter le 10.130 » et la référence déjà remplie. Champs : prénom, nom, téléphone, e-mail, **créneaux préférés (cases : semaine / samedi ; matin / après-midi)**, message facultatif, RGPD | Oui en partie : `useFormulaireContact` + `saisieVide("bien", ref)`. L'API a un sujet `APPOINTMENT` (`src/lib/api/types.ts`) : à confirmer avec le chef de projet que l'action `envoyerContact` peut l'utiliser. Les créneaux iraient dans le message (voir §6) |
| **Question « Avez-vous un bien à vendre ? »** | Orpi (« Avez-vous un projet de vente ? »), Inigo (« buying position ») | **Oui, facultative**, en bas du formulaire de visite. C'est la passerelle vers l'objectif vendeur | Dans le message, en attendant un champ dédié |
| **Alerte « Prévenez-moi des prochains biens »** | Inigo (« Register for similar homes », e-mail seul), Adequadom (« Créez votre alerte e-mail »), Entre Nous (formulaire de recherche sur la fiche) | **Oui**, en **une ligne au pied du registre** (« Aucun bien ne vous correspond ? Laissez votre e-mail, nous vous écrivons au prochain. ») et en fin de panneau. Un seul champ e-mail, plus un champ facultatif « Ce que vous cherchez » en texte libre, sans curseurs de budget. C'est le **cœur du site pour une agence de dix biens** : le stock change peu, l'acheteur doit revenir | **Non sans aide** : aucun sujet « alerte » dans l'API. Provisoirement via le sujet `OTHER`, marqué « Alerte » dans le message. Voir §6 |
| **WhatsApp** | **Personne** (aucun lien `wa.me` sur les 12 sites lus) | **Oui, dès que l'agent confirme le numéro** : lien « WhatsApp » à côté d'« Appeler », avec un message pré-rempli « Bonjour, je vous écris au sujet du bien 10.130 ». Tant que `agency.whatsapp` vaut `null`, rien n'est affiché (règle « rien d'inventé ») | Oui : `agency.whatsapp` |
| **Partager / copier le lien du bien** | Orpi, Laforêt (« Partager ») | **Oui, discret** : « Copier le lien » dans le panneau. Il copie l'adresse `/v/registre/biens/<réf>`, ce qui fonctionne parce que le panneau a sa propre adresse. Utile pour l'acheteur qui envoie le bien à son conjoint | Oui (navigateur) |
| **Plan, brochure PDF** | Inigo (« Floorplan · Brochure ») | Plan : **seulement si l'API en fournit un**. Brochure : non en v1 | Selon l'API |
| **Favoris, comptes, « Ma sélection »** | Orpi, Laforêt, Entre Nous, Adequadom | **Non** : avec dix biens visibles d'un coup, la liste **est** la sélection | — |
| **Simulateur de crédit, mensualité sous le prix** | Laforêt, Entre Nous (« Calculatrice ») | **Non** : chiffre qui n'est pas le nôtre, et promesse implicite | — |
| **Chat, bulle flottante** | Laforêt (icône du réseau sur mobile) | **Non** (brief §7 : pas de chat), et elle masque le bouton « Appeler » | — |

---

## 5. Synthèse

### 5.1 Principes de mise en page à appliquer

1. **Le registre est la page d'accueil.** Aucun écran d'introduction : sous un en-tête très bas (logotype, « Le cabinet », « Contact », le numéro), la première chose visible est la **liste complète des biens**. Une seule phrase en Newsreader au-dessus (exemple, tiré des données : « Cinq biens à Asnières et Levallois, ce mois-ci. »), construite avec `villesPhrase` et `moisCourant`.
2. **Une ligne par bien, des colonnes alignées** (R1, R3) : `Réf. · Bien · Pièces · Surface · Ville · Prix · Vente/Location · Exclusivité`. Chiffres tabulaires (`font-variant-numeric: tabular-nums`), référence en tête. En-têtes de colonnes en 11 px capitales `--gris`, filets `--filet` d'1 px entre les lignes (R2), pas de cartes ni d'ombres. L'exclusivité est un **mot**, « Exclusivité », en `--grenat`, jamais un badge posé sur la photo (contrairement à L1 et L5).
3. **L'aperçu photo dans un emplacement fixe** (R2) : une colonne à droite, collante, qui montre en **vraie couleur** la photo d'accrochage du bien survolé **ou focalisé au clavier**, avec un fondu d'apparition de 200 à 300 ms. Elle ne suit pas la souris, ne zoome pas, et n'a ni voile ni dégradé. Au repos, elle montre le premier bien, ce qui évite un trou au chargement.
4. **Le panneau sur le côté, la liste qui reste visible.** Au clic, la fiche glisse depuis la droite (une fois, 400 à 500 ms, courbe douce, rien avec `prefers-reduced-motion`) et occupe environ 60 % de la largeur. La liste reste visible et cliquable à gauche, et **la ligne du bien ouvert est marquée** (filet `--grenat` à gauche). L'adresse du navigateur passe à `/v/registre/biens/<réf>` : **Retour** ferme le panneau, la page reste partageable, et un rechargement ouvre la vraie page fiche. Échap ferme le panneau, le focus revient à la ligne d'origine et reste piégé dans le panneau tant qu'il est ouvert. Un seul `h1` par page (le registre sur l'accueil, le bien sur la page fiche).
5. **Le panneau dans un ordre fixe** (R4, R8) : (a) réf., titre, mesures, prix et honoraires en une ligne ; (b) **« Demander une visite »** (seule action en `--grenat`) et **« Appeler le 01 73 64 56 10 »** ; (c) photos en vraie couleur, avec un compteur « 1/8 » et un fondu enchaîné au clic seulement ; (d) onglets « Le bien · Énergie · Honoraires et copropriété » ; (e) l'alerte. **DPE/GES et coût énergie sont visibles sans clic** sur la page fiche, et à un onglet au plus dans le panneau (mentions légales).
6. **Deux lectures, un sélecteur** (R1, R5) : « Lignes » (par défaut) et « Planche » (photos seules, alignées sur une ligne de base, légende réf. et prix). Rien de plus.
7. **Sur mobile, une suite de biens** : photo pleine largeur, puis **une ligne d'informations** en dessous (réf., pièces, surface, ville, prix), sans aperçu au survol. Le panneau devient **plein écran**, avec une **barre fixe « Appeler · Visite »** en bas (L4, L5) et une barre d'ancres en haut (R8, Inigo mobile). Il faut tester de 320 à 1440 px sans défilement horizontal : à 320 px, la ligne d'informations passe sur deux lignes, mais la référence et le prix restent sur la première.
8. **Le reste du site tient en peu de place.** Le cabinet (depuis 2009, adresse, horaires, avis Google 4,9/5 **avec la source**) en un bloc sous le registre, puis le pied réglementaire. L'estimation vendeur vient **après** le registre, en une ligne (« Vous vendez ? »), jamais avant les biens (contrairement à Orpi).

### 5.2 Fonctionnalités de contact à mettre en place

1. **Téléphone en clair et cliquable** dans l'en-tête, sur chaque ligne ouverte, dans le panneau et en barre mobile. Jamais derrière un bouton « Afficher ».
2. **Demande de visite contextualisée**, dans le panneau même : titre « Visiter le <réf.> », référence pré-remplie, choix de créneaux (semaine / samedi, matin / après-midi), message facultatif, question facultative « Avez-vous un bien à vendre ? ». Après l'envoi, un message de confirmation **dans le panneau**, avec le rappel du numéro et des horaires (`agency.hours`), sans promettre de délai (le délai réel n'est pas confirmé, brief §9).
3. **Alerte « Prévenez-moi des prochains biens »** : un e-mail, et un texte libre facultatif. Au pied du registre et à la fin du panneau.
4. **WhatsApp avec message pré-rempli** (référence du bien), affiché **seulement** quand `agency.whatsapp` sera renseigné.
5. **« Copier le lien »** du bien, pour l'acheteur qui le transmet.
6. **Barre fixe mobile « Appeler · Visite »** sur le panneau plein écran et sur la page fiche.

### 5.3 Erreurs à éviter

- **Tout moteur ou filtre** (les cinq concurrents en ont : c'est précisément ce qui les fait ressembler à des portails). Au plus, un tri par prix ou surface, et seulement si le client le demande.
- **Tout ce qui se pose sur les photos** : filigrane ou logo (L1, L2), badges (L5), passage en noir et blanc (R7), photo teintée en bandeau (L2), et toute couleur, voile ou dégradé, conformément aux règles du client.
- **Une image qui suit la souris** (le modèle « hover index » des gabarits Framer vus en recherche) : elle bouge, ne marche pas au clavier, et sent le « vibe codé ». On garde l'emplacement fixe (R2).
- **Le numéro masqué** (Orpi), ou **plusieurs numéros** (Bracke).
- **Une fenêtre de formulaire par-dessus le panneau** : on reste dans le panneau.
- **Les formulaires trop longs ou intrusifs** : adresse actuelle, mode de financement (Inigo), consentements de prospection commerciale (Orpi), recherche avancée à 40 champs (Adequadom).
- **Les chiffres qui ne sont pas les nôtres** : mensualité estimée, simulateur de crédit (Laforêt), statistiques communales génériques (Laforêt), taux de satisfaction sans source.
- **Les étiquettes commerciales en série** (« Coup de cœur », « A voir absolument », « IDÉAL PREMIER ACHAT ») : l'exclusivité, un fait fourni par l'API (`isExclusive`), suffit.
- **Les descriptions en double ou en capitales** (L1, L2) : on passe par `descriptionParagraphs`, qui nettoie déjà le texte.
- **Le bandeau cookies plein écran** (L1) : le site n'a pas de traceur, donc pas de bandeau.

---

## 6. Changements partagés à demander (hors de mon périmètre d'écriture)

Je n'ai rien modifié en dehors de ce fichier. Pour les fonctionnalités ci-dessus, il faudra que le chef de projet tranche :

1. **Sujet « visite »** : `envoyerContact` (`src/socle/actions/`) envoie-t-il le sujet `APPOINTMENT` de l'API ? Si ce n'est pas le cas, il faut ajouter un objet « visite » à `OBJETS` (`src/socle/contact/sujets.ts`), relié à `APPOINTMENT`, ou à défaut garder `bien`.
2. **Alerte** : l'API n'a pas de sujet « alerte ». En v1, on peut passer par `OTHER` avec le message préfixé « Alerte nouveaux biens : … ». À terme, il faudrait un sujet dédié côté API (`cabinet-rimbault-api`). Rappel du brief §9 : l'API **n'envoie aujourd'hui aucune notification à l'agent**, il faut la corriger avant de promettre une alerte.
3. **Créneaux de visite et question vendeur** : en v1, ils sont ajoutés au message. Un champ structuré demanderait une évolution du schéma `validateContact` (`src/lib/forms/contact-schema.ts`).
4. **WhatsApp** : un numéro à obtenir de l'agent (`agency.whatsapp`, brief §9).

---

## Annexe : ce qui n'a pas été vérifié

- Le comportement « fiche en panneau avec changement d'adresse » des portails américains (Zillow, Compass) n'a pas pu être observé : ces sites ont bloqué l'accès automatisé. **Aucune des références visitées n'ouvre sa fiche dans un panneau** : H&dM, OMA, KGDVS et Caruso St John ouvrent tous une page à part. Le panneau est donc **notre** proposition, et les références n'en garantissent pas l'efficacité.
- La page des annonces de Bracke n'a pas été vue (clic resté sans effet).
- Les statuts « indépendant » viennent des sites eux-mêmes (Bracke, Adequadom) ou de leur présentation (Entre Nous). Ils n'ont pas été vérifiés au registre du commerce.
- Les volumes de biens des concurrents (31 annonces chez Adequadom, 11 à vendre chez Laforêt Asnières) sont ceux affichés le 30/11/2026.
