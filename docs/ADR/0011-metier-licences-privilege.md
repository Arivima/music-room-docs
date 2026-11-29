# ADR-0011 - Licence selon le mode d'entrée, privilège donné par l'owner

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-10-22 |
| Décideurs | cardiox12 (auteur des commits) |
| Sujet | V.2.1, V.2.3 |
| Domaine | metier |
| Services | backend, database |
| Features | VOTE, EDITOR |

## Contexte

- Le sujet demande une licence : par défaut tout le monde vote ou édite, et avec la bonne licence seuls les invités le peuvent (V.2.1, V.2.3).
- Le sujet ne dit pas qui peut inviter.

## Décision

- Nous avons deux licences :
  - `EVERYONE` (par défaut) : tous les membres ;
  - `INVITED_ONLY` : l'owner et les participants **entrés par invitation**. Ceux entrés par `join` sont exclus.
- La façon dont un participant est entré est stockée sur sa ligne (`JoinMethod`).
- L'owner peut donner un **privilège** à un participant, qui lui permet d'inviter et de supprimer des musiques.

## Alternatives envisagées

> **À compléter** : par exemple une liste d'invités tenue à part, ou seul l'owner qui invite. Pourquoi elles ont été écartées.

## Conséquences

- La licence se vérifie à partir d'une donnée stockée, sans liste à maintenir.
- L'owner peut déléguer les invitations sans céder la playlist.
- Le privilège est une notion en plus du sujet, à expliquer en soutenance.
- La licence ne s'applique pas à la suppression. La règle de suppression est à part : l'owner et les privilégiés, plus l'auteur de la musique dans un Editor.

## Dans le code

- `src/playlist/domain/playlist-license.enum.ts`, `src/playlist/domain/join-method.enum.ts`, `src/playlist/domain/playlist-permissions.ts` (`canActOnTracks`, `canInvite`, `canDeleteTrack`), use-case `update-participant-privilege`
- Commits `f5eaba2` (privilège), `7b6da02` (licences, 2026-10-27)
