# ADR-0021 - Un dépôt git par composant : l'API et l'app

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-05-25 |
| Décideurs | cardiox12 (auteur des deux commits initiaux) |
| Sujet | III, V.5 |
| Domaine | archi |
| Services | backend, api, app |
| Features | — |

## Contexte

- Le projet a deux composants : l'API (NestJS, lancée avec Docker) et l'app iOS (SwiftUI, avec Xcode). Les outils et les façons de lancer le code sont différents.
- L'app n'est qu'une télécommande de l'API (V.5) : les deux ne communiquent que par l'API REST.

## Décision

Nous avons **un dépôt git par composant** : `music-room-api` et `music-room-app`. Le seul lien entre les deux est le **contrat de l'API**, écrit dans le dépôt de l'API (`docs/ROUTES.md`, `docs/OAUTH.md`).

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Un seul dépôt pour tout | Proposé pendant l'audit de mi-parcours (28/11/2026), non retenu par l'équipe |

> **À compléter** : pourquoi deux dépôts dès le départ.

## Conséquences

- Chaque dépôt a ses outils, son historique, ses PR et sa CI.
- Le contrat est écrit : une PR qui le modifie est relue par les deux côtés ([CONTRIBUTING.md](../CONTRIBUTING.md#règles-de-travail)).
- Une fonctionnalité qui touche les deux composants demande deux PR, à coordonner.
- La documentation commune n'appartient à aucun des deux dépôts. Depuis le 29/11/2026, elle a son propre dépôt, `music-room-docs`, publié avec GitHub Pages à chaque push sur `main` (ticket ORG-1).

## Dans le code

- Dépôts `music-room-api` (commit `5877d86`, 2026-06-04) et `music-room-app` (commit `4ba2e4b`)
