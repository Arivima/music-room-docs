# ADR-0003 - Modules métier en ports et adaptateurs

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-04 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | IV.1, V.8 |
| Domaine | archi |
| Services | backend |
| Features | — |

## Contexte

- Beaucoup de règles métier, plusieurs services externes (base, email, Google, YouTube).
- Le sujet demande des tests ciblés pour chaque couche (V.8).

## Décision

Nous découpons `src/` en modules métier (`identity`, `social`, `music`, `playlist`, `demo`). Chacun a la même structure :

- `domain/` : entités, règles et erreurs, sans import de Nest ;
- `application/` : un dossier par use-case, et les ports (interfaces) dont il dépend ;
- `infrastructure/` : les adaptateurs, avec une version TypeORM et une version en mémoire pour chaque repository ;
- `interface/http/` : contrôleurs et DTO.

## Alternatives envisagées

> **À compléter** : par exemple la structure Nest par défaut (un service et un contrôleur par ressource). Pourquoi elle a été écartée.

## Conséquences

- Les use-cases se testent sans base ni Docker, avec les adaptateurs en mémoire ([ADR-0017](0017-qualite-tests.md)).
- Les modes dev et e2e changent d'adaptateur (email logué, faux vérificateur Google) sans toucher aux use-cases ([ADR-0005](0005-archi-docker-modes.md)).
- Une fonctionnalité demande plus de fichiers (contrats, port, deux adaptateurs). `mkctx.sh` crée l'arborescence d'un nouveau module.
- Les modules ne lisent pas directement les tables des autres : ils passent par des ports de lecture (`AccountDirectory` dans `playlist` et `social`).

## Dans le code

- `mkctx.sh`, `src/<module>/`, `src/<module>/<module>.module.ts`
- Commit `5877d86` (init, qui contient `mkctx.sh`)
