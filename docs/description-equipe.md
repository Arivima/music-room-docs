# Équipe et organisation

L'équipe, son organisation, sa collaboration avec l'IA, et où trouver la réponse à chaque exigence du sujet sur le travail en équipe.

## Ce que le sujet demande, et où on y répond

| Le sujet demande | Notre réponse | Où |
| --- | --- | --- |
| Répartir les tâches entre les membres de l'équipe (III) | Une partie par personne, et du soutien sur les parties des autres | [L'équipe](#léquipe) |
| Travailler en équipe en faisant preuve d'agilité (V.8) | Une organisation légère, des tickets, une PR relue par ticket | [Notre organisation](#notre-organisation), [règles de travail](CONTRIBUTING.md#règles-de-travail) |
| Remettre en question ses décisions (V.8) | Une ADR par décision, et des décisions revues | [ADR/](ADR/README.md#décisions-remises-en-question) |
| Justifier ses choix (IV.1, V.4) | Une ADR par décision, reliée à chaque exigence | [description-sujet.md](description-sujet.md) |
| Tests ciblés pour chaque couche (V.8) | Tests unitaires par couche, et tests de bout en bout | [CONTRIBUTING.md](CONTRIBUTING.md#tester) |
| Intégration continue (V.8) | GitHub Actions sur chaque PR de l'API | [CONTRIBUTING.md](CONTRIBUTING.md#intégration-continue) |
| Identifiants et clés dans un `.env` ignoré par git (V.8) | `.env` exclu par le `.gitignore` de l'API, rien de secret dans l'app | [description-securite.md](description-securite.md) |
| Être transparent sur l'usage de l'IA (II) | Ce qui a été fait avec l'IA, et comment c'est relu | [Utilisation de l'IA](#utilisation-de-lia) |

---

## L'équipe

Nous sommes 4. Chacun a sa partie, et aide sur celles des autres.

| Membre | Partie principale | Identités git | Commits | Période |
| --- | --- | --- | --- | --- |
| **Tony** | **API** : comptes, amis, playlists, temps réel, données de démo, tests, documentation du contrat (`ROUTES.md`, `OAUTH.md`). Squelette du projet iOS | `cardiox12`, `tbellavia`, `Tony Bellavia` | 67 dans l'API, 2 dans l'app | mai → novembre 2026 |
| **Etan** | **App** : parcours de connexion (inscription, code, connexion, mot de passe oublié, stockage du token), accueil, profil, recherche de musique, déplacement et suppression dans un Mix, rangement des fichiers par fonctionnalité | `fullife32` | 26 dans l'app | juin → novembre 2026 |
| **Mai-Nhi** | **App** : écrans Event et Mix (création, votes, tri), lecteur YouTube, localisation et adresse, gestion des participants, écrans de code et de reset | `mvo-van` | 34 dans l'app | juin → novembre 2026 |
| **Arielle** | **Audit du projet à mi-parcours** (fin novembre 2026), puis **app** | — | — | à partir de fin novembre 2026 |

Les identités git sont regroupées d'après les noms d'auteur et les en-têtes des fichiers Xcode. **À confirmer par l'équipe.**

**Le soutien transverse se voit dans le code :**

- Tony a créé le projet iOS, écrit `OAUTH.md` pour l'équipe app, et ajouté un mode dev (`dev1` / `dev2`) et des données de démo pour le développement iOS.
- Etan et Mai-Nhi ont travaillé tous les deux sur l'inscription et la validation par code.
- L'audit d'Arielle couvre l'API et l'app : [conformité au sujet](description-sujet.md), [backlog](backlog/README.md), [ADR](ADR/README.md).

## Notre organisation

- **Pas de rituel imposé** : ni sprint, ni réunion quotidienne. Nous tenons des **réunions de travail**, en présentiel et à distance, quand il faut décider, intégrer l'API et l'app, ou faire le point.
- **Une partie par personne**, avec du soutien sur les parties des autres.
- **Un dépôt git par composant**, l'API et l'app, reliés par un contrat écrit ([ADR-0021](ADR/0021-archi-un-depot-par-composant.md)).
- **Les tickets sont dans GitHub Projects**, et chaque ticket passe par une PR relue. Les règles détaillées (branches, PR, relecture, CI, critères de fin) sont dans [CONTRIBUTING.md](CONTRIBUTING.md).
- **Les décisions sont prises en réunion et écrites dans une ADR** ([ADR/](ADR/README.md)).

---

## Utilisation de l'IA

Le sujet (chapitre II) demande d'être transparent sur l'usage de l'IA, et de garder la main sur les décisions.

### Ce que montrent les dépôts à ce jour (28/11/2026)

- **Aucune trace d'outil d'IA** dans le code ni dans les fichiers versionnés.
- **Un commit `add claude guidelines`** (`84002ac`, 22/10/2026, branche `feat/playlist`) ne modifie aucun fichier. Les consignes données à l'assistant, si elles existent, ne sont pas versionnées. Les versionner rendrait leur usage visible.

> **À compléter par l'équipe** : quels outils d'IA ont été utilisés (et lesquels non), pour quelles parties (code, tests, documentation), et comment le résultat a été relu.

### L'audit de mi-parcours (fin novembre 2026)

Arielle a utilisé **Claude** (Anthropic, via Claude Code) pour :

- **rédiger une base de documentation** à partir du code et de l'historique git : tous les fichiers du dossier `docs/` du dépôt `music-room-docs` (voir le [sommaire](README.md#documentation)), y compris les ADR et le backlog ;
- **analyser le dépôt** :
  - audit du code (par exemple la visibilité inversée à la création d'un Event, le lecteur qui joue une liste écrite en dur, la latitude et la longitude inversées) ;
  - audit de sécurité (par exemple le code de validation de l'email stocké en clair, l'absence de limitation du débit, la recherche musicale publique) ;
  - accès concurrents (par exemple des amitiés en double possibles) ;
  - suggestion des tickets du backlog.

### Nos règles

- **L'IA propose, l'équipe décide.** Les décisions restent des ADR « Proposées » tant que l'équipe ne les a pas tranchées en réunion.
- **Tout est relu et mis à jour par l'équipe.** Ce qui ne se déduit pas du code est marqué « À compléter » et rempli par la personne concernée.
- **À ce jour, l'IA n'a modifié aucun code de l'API ni de l'app**, et n'a lancé ni test ni build. Ses constats sont donc à vérifier en exécutant le code.
- **Chacun doit pouvoir expliquer ce qu'il présente**, y compris ce qui a été rédigé avec l'IA.
