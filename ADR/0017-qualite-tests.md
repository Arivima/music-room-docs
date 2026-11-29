# ADR-0017 - Tests unitaires en mémoire, bout en bout en curl

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-09-12 |
| Décideurs | tbellavia, cardiox12 (auteurs des commits) |
| Sujet | V.8 |
| Domaine | qualite |
| Services | backend, api |
| Features | — |

## Contexte

- Le sujet demande des tests ciblés pour chaque couche (V.8).
- Un compte doit valider un code reçu par email avant de se connecter. Un test automatique ne peut pas lire ces emails.

## Décision

Nous testons sur deux niveaux :

1. **Tests unitaires Jest** du domaine, des use-cases (avec les adaptateurs en mémoire, sans base ni Docker) et de la couche HTTP (guard, filtre, validation, middlewares).
2. **Tests de bout en bout** en scripts bash, `curl` et `jq`, contre l'API qui tourne. En mode e2e, les codes OTP sont lus dans les logs du conteneur ([ADR-0005](0005-archi-docker-modes.md)).

## Alternatives envisagées

> **À compléter** : par exemple les tests e2e Jest et supertest fournis par Nest (encore dans `package.json`). Pourquoi des scripts curl.

## Conséquences

- `npm test` est rapide et ne demande aucune infrastructure.
- Les tests de bout en bout utilisent la vraie API, la vraie base et ses vraies contraintes.
- Les tests de bout en bout demandent Docker, `curl` et `jq`, et ne tournent pas en CI (ticket ORG-4).
- Le script `npm run test:e2e` est un reste cassé (ticket API-7).
- L'app n'a aucun test (ticket APP-20).

## Dans le code

- `src/**/*.spec.ts`, `src/test-setup.ts`, `scripts/test-*.sh`, `scripts/lib.sh`, cible `test-e2e` du `Makefile`
- Commits `49027d1` (premiers tests), `03f5d1d` (scripts e2e, 2026-10-22), `11fdfb0` (mode e2e, 2026-11-07)
