# ADR-0001 - Back-end en NestJS et TypeScript

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-04 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | IV.1, V.3 |
| Domaine | archi |
| Services | backend |
| Features | — |

## Contexte

- Le sujet laisse libres le langage et le framework du back-end, mais demande de justifier le choix (IV.1).
- Le back-end porte toutes les données et toutes les règles. L'app n'est qu'une télécommande (V.3, V.5).

> **À compléter** : contraintes de l'équipe au moment du choix (langages maîtrisés, temps disponible).

## Décision

Nous écrivons le back-end en **TypeScript avec NestJS 11**.

## Alternatives envisagées

> **À compléter** : options envisagées (par exemple Express seul, Go, Django, Firebase cité par le sujet) et pourquoi elles ont été écartées.

## Conséquences

- Les modules et l'injection de dépendances de Nest portent l'architecture en ports et adaptateurs ([ADR-0003](0003-archi-ports-adaptateurs.md)).
- Validation, JWT et SSE sont fournis par l'écosystème Nest : class-validator, `@nestjs/jwt`, `@Sse`.
- Node exécute le code sur un seul thread : un calcul bloquant fige toute l'API (exemple : `compareSync` de bcrypt, ticket API-4).

## Dans le code

- `package.json`, `nest-cli.json`
- Commit `5877d86` (init)
