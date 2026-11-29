# ADR-0015 - Temps réel par SSE, une seule instance

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-10-27 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | V.2.1, V.2.3, V.7 |
| Domaine | archi |
| Services | backend, api, app |
| Features | VOTE, EDITOR |

## Contexte

- Le vote se fait en direct, et l'édition d'une playlist est multi-utilisateur en temps réel (V.2).
- Les actions passent déjà par l'API REST : il ne reste qu'à prévenir les clients des changements.

## Décision

- Nous poussons les changements par **Server-Sent Events** : `GET /playlists/:id/events`, un flux par playlist.
- Événements : `track.added`, `track.votes_changed`, `track.moved`, `track.played`, `track.removed`, plus un heartbeat toutes les 25 s.
- Le bus d'événements (RxJS) et le verrou de l'Editor vivent **en mémoire** : nous assumons **une seule instance** de l'API.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| WebSocket | Les données ne vont que du serveur vers le client. SSE est natif dans Nest, sans dépendance de plus, passe par le même guard JWT, et se lit sur iOS avec `URLSession.bytes(for:)` (`docs/ROUTES.md`) |
| Relais partagé (Redis pub/sub) pour plusieurs instances | Cité dans le code comme ce qu'il faudrait pour plusieurs instances. Non retenu |

## Conséquences

- Le flux a les mêmes droits que `GET /tracks`. Les erreurs d'accès sont renvoyées en JSON avant l'ouverture du flux.
- Le flux ne rejoue pas le passé : le client charge l'état, applique les événements, et recharge après une coupure.
- Pas de montée en charge en ajoutant des instances (à mesurer, ticket DOC-4).
- Les droits ne sont vérifiés qu'à l'ouverture du flux : un participant retiré continue de recevoir les événements jusqu'à sa reconnexion.
- L'app n'utilise pas encore le flux (ticket APP-15).

## Dans le code

- `src/playlist/interface/http/playlist-events.controller.ts`, use-case `watch-playlist-events`, `src/playlist/infrastructure/events/rxjs-playlist-event-bus.ts`, section « Temps réel » de `docs/ROUTES.md`
- Commit `7b6da02`
