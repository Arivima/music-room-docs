# ADR-0013 - Classement calculé à la lecture, un vote garanti par la base

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-10-27 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | V.2.1 |
| Domaine | metier |
| Services | backend, database |
| Features | VOTE |

## Contexte

- Une musique qui reçoit beaucoup de votes monte dans la liste (V.2.1).
- Le sujet demande de gérer les accès concurrents : plusieurs personnes qui votent pour des musiques différentes, ou pour la même.

## Décision

- Nous ne stockons **aucun ordre** pour une VOTE. Le classement est recalculé à chaque lecture : plus de votes d'abord, puis la musique ajoutée le plus tôt.
- Un vote est une ligne de `track_votes`. Sa clé primaire `(track_id, account_id)` garantit **un vote par compte et par musique**, même en cas de votes simultanés.
- Une musique ne peut pas être deux fois en attente dans une playlist (index unique partiel `(playlist_id, video_id)` quand `played_at IS NULL`).
- Une musique est marquée jouée par son id, et seulement par l'owner.

## Alternatives envisagées

> **À compléter** : par exemple un compteur de votes ou une position stockés sur la musique. Pourquoi ils ont été écartés.

## Conséquences

- Pas d'ordre à mettre à jour en concurrence : des votes simultanés sont des insertions indépendantes.
- Les doublons sont traduits en erreurs métier (`ALREADY_VOTED`, `TRACK_ALREADY_IN_PLAYLIST`).
- Deux appareils qui marquent la même musique comme jouée n'en font pas sauter deux.
- Chaque lecture recompte les votes en mémoire. À revoir seulement si le test de charge le montre.
- Le client doit retrier sa liste avec la même règle à chaque `track.votes_changed`.

## Dans le code

- `src/playlist/domain/track-ranking.ts`, `src/playlist/infrastructure/persistence/vote/typeorm-track-vote.entity.ts`, `src/playlist/infrastructure/persistence/track/typeorm-track.entity.ts`, use-cases `vote-for-track`, `withdraw-vote`, `mark-track-played`
- Commit `7b6da02`
