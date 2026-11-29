# ADR-0012 - VOTE : présence sur place et période imposées

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée (remise en question par [ADR-0022](0022-metier-licence-sur-place.md), proposée) |
| Date | 2026-10-22 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | V.2.1 |
| Domaine | metier |
| Services | backend, api |
| Features | VOTE |

## Contexte

- Un Track Vote réunit des gens dans un lieu (soirée, événement).
- Avec la bonne licence, seuls les présents à un lieu et à une heure donnés votent (V.2.1).

## Décision

- Nous imposons la présence pour **toute** playlist VOTE :
  - la position (latitude, longitude, adresse) est obligatoire à la création ;
  - un participant doit être à **500 m** au plus et entre `beginAt` et `endAt` pour rejoindre, ajouter, voter ou supprimer.
- L'owner agit de partout.
- Une position absente compte comme hors zone.
- L'adresse n'est qu'un libellé : seules les coordonnées comptent.

## Alternatives envisagées

> **À compléter** : faire de la présence une licence optionnelle, comme le décrit le sujet, a-t-il été envisagé ? Pourquoi une règle permanente ?

## Conséquences

- Un participant ne peut jamais voter à distance sur une VOTE.
- **Écart avec le sujet**, qui fait de cette règle une licence optionnelle (« par défaut, tout le monde peut voter »). Voir [ADR-0022](0022-metier-licence-sur-place.md).
- La position est déclarée par le client : le serveur ne peut pas la vérifier.
- L'app doit demander la localisation (ticket APP-4).

## Dans le code

- `src/playlist/domain/playlist-permissions.ts` (`throwIfOutsideOfPlaylist`, `throwIfParticipantCannotOperate`), `src/playlist/domain/geo.ts`, `src/shared/constants.ts` (`PLAYLIST_ZONE_RADIUS_METERS`), use-case `join-playlist`
- Commit `f5eaba2`
