# ADR-0014 - EDITOR : positions fractionnaires, version, verrou

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-10-27 |
| Décideurs | cardiox12 (auteur du commit), tbellavia (notes du logbook) |
| Sujet | V.2.3 |
| Domaine | metier |
| Services | backend, database |
| Features | EDITOR |

## Contexte

- Plusieurs personnes peuvent déplacer en même temps des musiques différentes, ou la même musique (V.2.3).
- Questions notées dans `logbook.org` (10 et 12 septembre 2026) :
  - comment stocker un ordre qui change ;
  - comment identifier les musiques (un index pose problème en cas d'accès concurrents) ;
  - comment protéger les insertions et les suppressions.

## Décision

- Chaque musique a une **position fractionnaire** (`double precision`). Un déplacement « après la musique Y » lui donne le milieu entre ses deux voisines, et les autres musiques ne bougent pas. Les positions sont renumérotées quand l'écart entre deux voisines devient trop petit.
- Chaque musique a une **version**. Le déplacement n'est écrit que si la version envoyée est toujours celle en base. Sinon, l'API répond `409 TRACK_VERSION_CONFLICT`.
- Les ajouts et les déplacements d'une même playlist passent par un **verrou en mémoire par playlist**.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Identifier les musiques par leur index | Pose problème en cas d'accès concurrents (`logbook.org`) |
| Stocker la playlist en JSON | Décrite comme une « première solution naïve » dans `logbook.org` |

> **À compléter** : pourquoi la solution JSON a été écartée.

## Conséquences

- Deux déplacements de musiques différentes s'appliquent tous les deux.
- Deux déplacements de la même musique : le premier passe, le second reçoit `409` et recharge. Rien n'est écrasé sans le savoir.
- Le verrou est en mémoire : l'API ne peut tourner qu'en une seule instance ([ADR-0015](0015-archi-temps-reel-sse.md)).
- L'app doit renvoyer la version avec chaque déplacement et gérer le `409` (ticket APP-14).

## Dans le code

- `src/playlist/domain/track-ordering.ts`, use-case `move-track`, `typeorm-track.repository.ts` (mise à jour conditionnelle sur la version), `src/playlist/infrastructure/locks/in-process-playlist-edit-lock.ts`, `logbook.org`
- Commits `49027d1` (logbook, 2026-09-12), `db45675`
