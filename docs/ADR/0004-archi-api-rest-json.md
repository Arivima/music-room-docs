# ADR-0004 - API REST en JSON, erreurs à code stable

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-04 |
| Décideurs | cardiox12, tbellavia (auteurs des commits) |
| Sujet | V.4 |
| Domaine | archi |
| Services | api |
| Features | — |

## Contexte

- L'API est le point d'entrée de toutes les apps, et sa documentation est essentielle : méthodes, entrées, sorties (V.4).
- REST et JSON sont conseillés, mais le choix doit être justifié et ses caractéristiques expliquées.

## Décision

- Nous exposons une API **REST en JSON**, préfixée par `/api/v1`.
- Toutes les erreurs ont la forme `{ status, error, message }`, où `error` est un **code stable** (par exemple `PLAYLIST_NOT_FOUND`).
- Une erreur de validation renvoie un code par champ et par règle, et seulement pour le premier champ invalide.
- La documentation est écrite à la main dans `docs/ROUTES.md`.

## Alternatives envisagées

> **À compléter** : autres styles envisagés (par exemple GraphQL, gRPC), et pourquoi une documentation écrite à la main plutôt que Swagger, que le sujet cite.

## Conséquences

- L'app s'appuie sur `error`, jamais sur `message` (texte anglais de class-validator).
- Un test (`dto-validation-codes.spec.ts`) empêche d'ajouter une règle de validation sans code.
- `ROUTES.md` doit être mis à jour à chaque changement de route. C'est un critère de fin des tickets.
- Un seul champ invalide est signalé par réponse : l'app ne peut pas tous les afficher en une fois.

## Dans le code

- `src/main.ts` (préfixe, pipe de validation), `src/interface/http/filters/http-exception.filter.ts`, `src/interface/http/validation/`, `docs/ROUTES.md`
- Commits `dda17ac` (préfixe), `36f57c2` (filtre d'erreurs), `63690e0` (codes de validation, 2026-11-11)
