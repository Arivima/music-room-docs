# ADR-0005 - Docker Compose, Makefile et trois modes

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-04 |
| Décideurs | cardiox12, tbellavia (auteurs des commits) |
| Sujet | IV.1 |
| Domaine | archi |
| Services | backend, database |
| Features | — |

## Contexte

- Les dépendances doivent se télécharger automatiquement depuis un clone, avec un Makefile ou équivalent (IV.1).
- Il faut pouvoir développer l'app iOS et tester de bout en bout sans recevoir de vrais emails.

## Décision

Nous lançons l'API, PostgreSQL et Adminer avec **Docker Compose**, piloté par un **Makefile**. La variable `ENVIRONMENT` définit trois modes :

| Mode | Commande | Effet |
| --- | --- | --- |
| `prod` (défaut) | `make start` | Fonctionnement normal |
| `dev` | `make dev` | Comptes `dev1` / `dev2` déjà validés, token valable 30 jours |
| `test` + `E2E_MODE` | `make test-e2e` | Les codes OTP sont écrits dans les logs au lieu d'être envoyés par email |

Garde-fous :

- l'API refuse de démarrer avec `E2E_MODE` en `prod` ;
- les tokens dev sont refusés hors du mode dev ;
- `dev1` et `dev2` sont supprimés au démarrage dans tout autre mode ;
- `make test-e2e` relance toujours l'API en mode normal à la fin.

## Alternatives envisagées

> **À compléter** : par exemple lancer Node et PostgreSQL directement sur la machine. Pourquoi des modes plutôt que des fichiers `.env` séparés.

## Conséquences

- Après un clone, un `.env` et `make start` suffisent. Pour la correction, `make start` lance le mode normal : il n'y a rien à désactiver.
- Le conteneur lance `start:dev --watch` même en `prod`.
- Les images ne sont pas épinglées et PostgreSQL n'a pas de volume nommé (ticket API-8).
- Le `.env` doit se trouver dans le dossier de l'API.

## Dans le code

- `Dockerfile`, `docker-compose.yaml`, `Makefile`, `src/infrastructure/config/config.module.ts`, `src/interface/http/guards/jwt-auth.guard.ts`
- Commits `7c2aaa7` (Docker), `434d297` (mode dev, 2026-06-16), `11fdfb0` (mode e2e, 2026-11-07)
