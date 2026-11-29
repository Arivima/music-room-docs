# ADR-0010 - Track Vote et Playlist Editor sur un modèle commun

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-09-12 |
| Décideurs | tbellavia, cardiox12 (auteurs des commits) |
| Sujet | V.2 |
| Domaine | metier |
| Services | backend, database |
| Features | VOTE, EDITOR |

## Contexte

- Il faut au moins 2 services sur 3 : Music Track Vote, Music Control Delegation, Music Playlist Editor (V.2).
- Track Vote et Editor ont en commun la visibilité, la licence et les invitations.

## Décision

- Nous implémentons **Music Track Vote** et **Music Playlist Editor**, pas Music Control Delegation.
- Les deux reposent sur un seul modèle `Playlist`, avec un champ `type` (`VOTE` ou `EDITOR`). Ils partagent les participants, les invitations, la visibilité, les licences et les routes.
- Les règles propres à chaque type sont dans le domaine (`playlist-permissions.ts`).

## Alternatives envisagées

> **À compléter** : pourquoi pas Music Control Delegation. Deux modèles séparés ont-ils été envisagés ?

## Conséquences

- L'app n'a qu'un jeu de routes et qu'un format de liste à gérer.
- Les mêmes use-cases appliquent des règles différentes selon le type (`isVotePlaylist()`, `isEditorPlaylist()`).
- Certaines routes sont réservées à un type (`NOT_A_VOTE_PLAYLIST`, `NOT_AN_EDITOR_PLAYLIST`).

## Dans le code

- `src/playlist/domain/playlist.entity.ts`, `src/playlist/domain/playlist-type.enum.ts`, `src/playlist/domain/playlist-permissions.ts`
- Commits `49027d1` (première entité playlist), `7b6da02` (VOTE, 2026-10-27), `db45675` (EDITOR, 2026-10-27)
