# Backlog

Objectif : une partie obligatoire **complète, solide et propre**, sans rien ajouter que le sujet ne demande pas.
Chaque ticket part d'un constat dans le code (fichier cité) ou d'une exigence du sujet (section citée).

- **Taille** : S ≈ une demi-journée · M ≈ 1 à 2 jours · L ≈ 3 jours ou plus. Ce sont des ordres de grandeur.
- **Phases** : 0 = organisation, 1 = corrections et socle, 2 = obligatoire manquant, 3 = preuves pour la soutenance.
- Ce qui a été **volontairement écarté** est listé [à la fin](#volontairement-hors-périmètre). Le relire avant d'ajouter un ticket.

Le backlog est découpé en trois fichiers :

| Fichier | Contenu |
| --- | --- |
| [api.md](api.md) | API : corrections, obligatoire manquant, CI, sécurité, test de charge |
| [app.md](app.md) | App iOS : fusion de `front/home`, socle, corrections, obligatoire manquant |
| Ce fichier | Les décisions à prendre, les tickets communs aux deux, et ce qui est écarté pour tout le projet |

## Sommaire des tickets communs

| ID | Ticket | Taille | Dépend de | Phase |
| --- | --- | --- | --- | --- |
| **Organisation** | | | | |
| [ORG-1](#org-1--versionner-la-documentation-commune) | Versionner la documentation commune | S | — | 0 |
| [ORG-5](#org-5--suivi-des-tickets-revue-et-journal-des-décisions) | Suivi des tickets, revue et journal des décisions | S | — | 0 |
| [ORG-6](#org-6--relire-confirmer-et-tenir-à-jour-la-documentation) | Relire, confirmer et tenir à jour la documentation | M | — | 0 |
| **Preuves pour la soutenance** | | | | |
| [DOC-2](#doc-2--justification-des-choix-techniques) | Justification des choix techniques | S | — | 3 |
| [DOC-5](#doc-5--usage-de-lia) | Usage de l'IA | S | — | 3 |
| [DOC-6](#doc-6--répétition-de-la-soutenance) | Répétition de la soutenance | S | tout | 3 |

---

## Décisions à prendre d'abord

Chaque décision a son ADR au statut « Proposée » dans [ADR/](../ADR/README.md) : D1 → 0021, D2 → 0022, D3 → 0023, D4 → 0024, D5 → 0025, D6 → 0026. On tranche dans l'ADR.

| | Question | Recommandation |
| --- | --- | --- |
| **D1** | Un dépôt git par composant (`music-room-api`, `music-room-app`), ou un seul dépôt pour tout ? | **Décidé le 28/11/2026** : on garde un dépôt par composant ([ADR-0021](../ADR/0021-archi-un-depot-par-composant.md)). |
| **D2** | Le sujet fait de « voter sur place, à une heure donnée » une licence optionnelle (V.2.1), et dit que « par défaut, tout le monde peut voter ». Dans l'API, c'est une règle permanente de toute playlist VOTE. | **Aligner sur le sujet** ([API-9](api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote)). Un correcteur qui teste la licence par défaut depuis chez lui verra le vote refusé. |
| **D3** | « Adresse du back configurable dans l'application » (V.5) : réglage dans l'app, ou configuration de build ? | Réglage dans l'app, modifiable sans recompiler ([APP-2](app.md#app-2--adresse-du-back-configurable)). C'est la lecture la plus sûre du sujet. |
| **D4** | « Toute action sur l'app doit générer des logs sur le back » (V.6). | Chaque requête est une action, et elle est loguée avec la plateforme, l'appareil et la version ([API-14](api.md#api-14--logs--plateforme-appareil-version)). Pas de route `/logs` pour remonter les actions purement locales : toutes les actions métier passent déjà par l'API. Le [plan des écrans](../description-metier.md#à-valider-par-léquipe) liste les actions qui ne seraient pas loguées (point 5). |
| **D5** | Champs du profil : infos publiques, réservées aux amis, privées, préférences musicales (V.1). | Un petit jeu de champs fixes, voir [API-10](api.md#api-10--profil-utilisateur). Pas de visibilité réglable champ par champ. |
| **D6** | Le sujet (V.8) exige que les identifiants et clés soient dans un fichier local ignoré par git. Les client ID Google iOS doivent aller dans `Info.plist`. | Les mettre dans un `.xcconfig` non versionné, avec un exemple versionné. Un client ID n'est pas secret, mais le risque d'échec du projet ne vaut pas le débat en soutenance. |

---

## Organisation

### ORG-1 · Versionner la documentation commune
**S**
- **Constat** :
  - Il y a un dépôt git par composant ([ADR-0021](../ADR/0021-archi-un-depot-par-composant.md)).
  - **Fait le 29/11/2026** : la documentation commune (documentation, ADR, backlog) a son propre dépôt public, `music-room-docs` (`github.com/Arivima/music-room-docs`), dans son dossier `docs/`. Elle est publiée avec GitHub Pages à chaque push sur `main`, après une vérification des liens : https://arivima.github.io/music-room-docs/. Voir [CONTRIBUTING.md](../CONTRIBUTING.md#modifier-la-documentation), et le [README du dépôt](https://github.com/Arivima/music-room-docs#readme) pour les commandes.
  - Les liens vers le dépôt de l'API sont des liens GitHub absolus.
- **À faire** :
  - Donner à toute l'équipe l'accès en écriture au dépôt.
  - Protéger `main` comme dans les autres dépôts : PR obligatoire, une approbation, vérification des liens au vert.
  - Ajouter, dans le README de l'API et de l'app, un lien vers la page Évaluation de la documentation : https://arivima.github.io/music-room-docs/evaluation.html.
- **Fini quand** : toute l'équipe peut proposer une PR sur `music-room-docs`, et les README de l'API et de l'app renvoient vers la documentation.

### ORG-5 · Suivi des tickets, revue et journal des décisions
**S**
- **Constat** :
  - Sujet V.8 : s'organiser en équipe et remettre en question ses décisions (voir [description-equipe.md](../description-equipe.md)).
  - Aucun suivi de tâches visible.
  - Une seule PR dans l'historique de l'API.
  - `logbook.org` n'a pas d'entrée depuis septembre 2026.
- **À faire** (règles décidées dans [CONTRIBUTING.md](../CONTRIBUTING.md#règles-de-travail)) :
  - Créer les tickets des trois fichiers du backlog en issues GitHub, dans un tableau GitHub Projects (à faire, en cours, en revue, fait), avec une personne par ticket.
  - Protéger `main` sur GitHub : PR obligatoire, une approbation, CI au vert. Plus aucune fusion directe à partir du 28/11/2026.
  - Trancher les décisions D1 à D6 dans leurs ADR (0021 à 0026), puis écrire une ADR pour chaque nouvelle décision.
- **Fini quand** : chaque ticket en cours a une issue et une personne, `main` est protégée, et les ADR 0021 à 0026 sont acceptées ou abandonnées.

### ORG-6 · Relire, confirmer et tenir à jour la documentation
**M**
- **Constat** :
  - La documentation de ce dépôt a été rédigée avec l'IA pendant l'audit de mi-parcours, à partir du code et de l'historique git ([description-equipe.md](../description-equipe.md#utilisation-de-lia)).
  - Rien n'a été exécuté pendant cet audit.
  - Certains points ont été déduits, et non vérifiés.
- **À confirmer** :
  - **Les identités git** de chaque membre ([description-equipe.md](../description-equipe.md#léquipe)) : `cardiox12`, `tbellavia` et `Tony Bellavia` → Tony, `fullife32` → Etan, `mvo-van` → Mai-Nhi.
  - **Les dates et les décideurs des ADR 0001 à 0020** : ils sont tirés du commit qui introduit chaque décision.
  - **Les blocs « À compléter » des ADR** que DOC-2 ne couvre pas : 0003, 0005 à 0015, 0017, 0018 et 0020. Pour les retrouver : `grep -rn "À compléter" docs/ADR`, depuis la racine de `music-room-docs`.
  - **Les constats du code, en l'exécutant** :
    - `npm test` et `make test-e2e` passent ;
    - les données PostgreSQL sont perdues après `make stop` (API-8) ;
    - les bugs de l'app relevés à la lecture se reproduisent sur simulateur (APP-4, APP-5, APP-13).

    Chaque constat du backlog vient d'une lecture du code : le reproduire avant de le corriger.
  - **Le rendu des schémas Mermaid** ([description-architecture.md](../description-architecture.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [description-metier.md](../description-metier.md)) : ils n'ont jamais été affichés.
  - **Les tailles des tickets**, qui sont des estimations.
  - **Le plan de l'app** ([description-metier.md](../description-metier.md#lapplication--navigation-parcours-et-écrans)) : ses écrans, ses parcours, et ses [8 points à valider](../description-metier.md#à-valider-par-léquipe), en réunion avec toute l'équipe.
- **À faire** :
  - Relire toute la documentation, chaque partie par la personne qui la connaît : l'API par Tony, l'app par Etan et Mai-Nhi, le reste par Arielle.
  - Obtenir les accès GitHub pour créer les tickets (ORG-5) : Tony donne l'accès en écriture aux deux dépôts et au tableau GitHub Projects, puis `gh auth refresh -s project` sur le poste qui crée les tickets.
  - Décider si les consignes données à l'IA sont versionnées. Le commit `add claude guidelines` (`84002ac`) ne contient aucun fichier.
  - Tenir la documentation à jour au fil des tickets :
    - l'état de chaque exigence et la ligne « État décrit » de [description-sujet.md](../description-sujet.md) ;
    - les éléments en pointillés et la ligne « État décrit » de [description-architecture.md](../description-architecture.md) ;
    - les états de [description-securite.md](../description-securite.md) ;
    - les liens et les tickets du backlog.
  - Avant la soutenance, dérouler [Lancer le projet](../evaluation.md#lancer-le-projet) tel qu'il est écrit, sur un Mac qui n'a jamais lancé le projet.
- **Fini quand** : chaque fichier de `docs/`, dans `music-room-docs`, a été relu par la personne qui connaît sa partie, et chaque point ci-dessus est confirmé ou corrigé.

---

## Preuves pour la soutenance

### DOC-2 · Justification des choix techniques
**S**
- **Constat** :
  - Sujets IV.1 et V.4 : il faut justifier la stack, REST et JSON, et en expliquer les caractéristiques.
  - Les schémas sont dans [architecture.md](../description-architecture.md) et les décisions dans les [ADR](../ADR/README.md). Il manque les raisons des choix : ce sont les blocs « À compléter » des ADR.
- **À faire** :
  - Compléter en priorité les ADR [0001](../ADR/0001-archi-backend-nestjs.md) (NestJS et TypeScript), [0002](../ADR/0002-archi-postgresql-typeorm.md) (PostgreSQL), [0004](../ADR/0004-archi-api-rest-json.md) (REST et JSON), [0016](../ADR/0016-archi-musique-youtube.md) (YouTube) et [0019](../ADR/0019-archi-app-ios-swiftui.md) (iOS).
  - Dans 0004, expliquer les caractéristiques de REST et de JSON, et pourquoi elles conviennent à une app native.
- **Fini quand** : plus aucun « À compléter » dans ces cinq ADR.

### DOC-5 · Usage de l'IA
**S**
- **Constat** : sujet II, être transparent sur l'usage de l'IA et identifier ce qu'elle a généré.
- **À faire** : la base est écrite dans [description-equipe.md](../description-equipe.md#utilisation-de-lia). L'équipe complète le bloc « À compléter » (outils utilisés, pour quelles parties, comment c'est relu), et relit la partie sur l'audit de mi-parcours.
- **Fini quand** : plus aucun « À compléter » dans cette section.

### DOC-6 · Répétition de la soutenance
**S · dépend de tous les tickets**
- **À faire** : un scénario de démo joué de bout en bout sur iPhone contre `make start`, en suivant [Lancer le projet](../evaluation.md#lancer-le-projet). Un second appareil (iPhone ou simulateur) sert pour le multi-utilisateur. Le scénario suit les [parcours du plan de l'app](../description-metier.md#les-parcours), dans l'ordre du sujet :
  - P1 : inscription avec validation de l'email, connexion Google, mot de passe oublié ;
  - P2 : profil et liaison Google ;
  - P3 : amis, et visibilité du profil selon l'amitié ;
  - P4 et P5 : Event public, privé, avec chaque licence, rejoindre sur place, votes simultanés ;
  - P6 : Mix avec déplacement simultané et conflit.

  Puis, hors parcours : les logs avec plateforme, appareil et version, et le rapport de charge.

  Lancer `make seed` juste avant.

---

## Volontairement hors périmètre

Ces points ne sont pas demandés par le sujet, ou ont une parade plus simple. Ne pas les ajouter sans en reparler.

| Écarté | Pourquoi |
| --- | --- |
| Music Control Delegation | Le sujet demande 2 services sur 3 |
| Connexion Facebook | « Facebook **ou** Google » : Google suffit |
| Bonus (multi-plateforme, IoT, abonnement, hors ligne) | Évalués seulement si l'obligatoire est parfait |
