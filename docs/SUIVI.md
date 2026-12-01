# Suivi du projet : les trois sites

*Mis à jour le 01/12/2026. À relire en début de session : c'est ici que sont notées les consignes, les décisions et ce qui reste à faire.*

## Les consignes (30/11/2026)

1. **Trois sites prêts**, pas des maquettes, à présenter à Xavier Rimbault pour choisir en entonnoir.
2. **Mêmes couleurs pour les trois** (palette Galerie : crème, pierre, encre, grenat). Ne changent que la **mise en page** et **ce qui est mis en place** (fonctionnalités, parcours). Chaque site défend un parti pris net.
3. **La Galerie fait partie des trois.** Elle garde son parti pris.
4. Des sites **graphiques et épurés**, qui **mettent les annonces en avant**.
5. **Pas de gros moteur de recherche** : agence indépendante, peu de biens en ligne. Le site est une **vitrine qui génère des contacts** (leads).
6. **Méthode :**
   - une **analyse concurrentielle** par site ;
   - pour chaque site, un **binôme** : un agent développeur et un agent designer critique, qui repère les erreurs et les mauvais choix. Les deux itèrent ensemble.

Voir aussi la mémoire du projet (goût visuel : planche d'échantillons à cocher quand une variante ne convainc pas).

## Où on en est

| Étape | État |
|---|---|
| Analyse des besoins et 3 propositions | ✅ |
| Socle commun (logique, formulaires, couleurs, sélecteur de version) : voir [SOCLE.md](SOCLE.md) | ✅ commit `39714b6` |
| Analyses concurrentielles : [galerie](concurrence/galerie.md), [registre](concurrence/registre.md), [vitrine](concurrence/vitrine.md) | ✅ |
| Trois sites construits en binômes (4 relectures maximum par site) | ✅ commit `af99cbd` |
| Tests : 170 e2e (desktop et mobile) et 69 tests unitaires | ✅ verts |
| PR [#17](https://github.com/lucassrblt/cabinet-rimbault-vitrine/pull/17) « Trois sites à présenter au client » | ⏳ ouverte, à relire et fusionner |
| Présentation au client | ⏳ à faire |

| Site | Adresse | Parti pris | Note du designer |
|---|---|---|---|
| La Galerie | `/` | Les biens accrochés comme des œuvres, avec leur cartel à côté. L'acheteur d'abord. | 7,5/10, validée |
| Le Registre | `/v/registre` | Un index typographique de tous les biens. La fiche s'ouvre dans un panneau, sans quitter la liste. | 8/10, validée |
| La Vitrine | `/v/vitrine` | Un bien par écran, avec une barre « Appeler / Demander une visite » toujours visible. | 7,5/10, non validée (photos) |

Démonstration en local : voir la fin de [SOCLE.md](SOCLE.md). Elle s'ouvre sur le port 3005, avec la barre de sélection en bas de l'écran.

## À faire

### Avant de présenter au client
- [ ] **Republier les photos** des biens 09.345, 10.131 et 09.362 dans le back-office. Elles renvoient une erreur 400 depuis Supabase, et la Vitrine en souffre le plus. À défaut, présenter avec des biens dont les photos fonctionnent.
- [ ] Envoyer les [questions au client](QUESTIONS-CLIENT.md). Les questions 1 à 7 bloquent la mise en ligne.

### Une fois le site choisi (changements du socle demandés par les trois binômes)
- [ ] Un vrai objet « alerte » dans le formulaire de contact, et une notification à l'agent côté API. Aujourd'hui : objet « autre » avec un message prérempli.
- [ ] Un objet « visite » relié au sujet `APPOINTMENT` de l'API.
- [ ] Un préfixe d'identifiants dans le formulaire de contact, pour avoir deux formulaires sur une même page.
- [ ] Remonter dans le socle la vérification des photos en ligne (`photosEnLigne`), si l'on garde la Galerie ou la Vitrine.
- [ ] Retirer les sites non retenus et rouvrir l'indexation (`robots`).

### Démo seulement
- [ ] Décaler la barre de sélection : sur mobile, elle chevauche la barre basse des fiches.

### Ménage
- [ ] PR [#12](https://github.com/lucassrblt/cabinet-rimbault-vitrine/pull/12) (previews Netlify), ouverte depuis septembre : fusionner ou fermer.
- [ ] Retirer les 3 anciens worktrees de `.claude/worktrees/` (galerie-accueil, galerie-contact, galerie-vendre). Leurs branches sont déjà fusionnées.
