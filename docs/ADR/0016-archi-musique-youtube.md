# ADR-0016 - Musique : catalogue et lecteur YouTube

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-09-04 |
| Décideurs | cardiox12, mvo-van (auteurs des commits) |
| Sujet | III, V.3 |
| Domaine | archi |
| Services | backend, app |
| Features | VOTE, EDITOR |

## Contexte

- Il faut un catalogue de musiques et un moyen de les jouer.
- Le SDK choisi ne doit pas faire le travail à notre place (III).

## Décision

- Nous utilisons **YouTube Music** comme catalogue, avec la bibliothèque non officielle `ytmusic-api` côté serveur : recherche, et métadonnées à partir d'un `videoId`, sans clé d'API.
- Le client n'envoie qu'un `videoId`. Le serveur récupère lui-même le titre, l'artiste, la vignette et la durée.
- L'app joue les musiques avec le lecteur IFrame YouTube, dans une `WKWebView`.

## Alternatives envisagées

> **À compléter** : par exemple l'API officielle YouTube Data (avec clé), Spotify, Deezer, Apple Music. Pourquoi elles ont été écartées.

## Conséquences

- Pas de clé d'API à gérer.
- Le client ne peut pas falsifier le titre ou la durée d'une musique.
- La bibliothèque n'est pas officielle : elle peut cesser de marcher si YouTube change (risque à citer dans `description-securite.md`, ticket DOC-1).
- Le client YouTube est réinitialisé à chaque appel, et une panne de YouTube donne `500` (ticket API-3).
- La lecture dépend de la disponibilité de chaque vidéo et de l'API IFrame.

## Dans le code

- `src/music/infrastructure/youtube-api.client.ts`, `src/playlist/infrastructure/music/ytmusic-catalog.ts`, dans l'app `MusicRoom/Player/YouTubeControls.swift`
- Commits `1e472b6` (API), `9095e15` (app, premier lecteur IFrame, 2026-09-26)
