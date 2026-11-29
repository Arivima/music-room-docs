# ADR-0002 - PostgreSQL et TypeORM, sans migrations

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-06 |
| Décideurs | tbellavia (auteur du commit) |
| Sujet | V.3 |
| Domaine | archi |
| Services | database, backend |
| Features | — |

## Contexte

- Les données sont relationnelles : comptes, amitiés, playlists, participants, invitations, musiques, votes.
- Le sujet insiste sur les accès concurrents (V.2.1, V.2.3), et le back-end est la source de vérité (V.3).

## Décision

Nous stockons toutes les données dans **PostgreSQL**, avec l'ORM **TypeORM**. Le schéma est **synchronisé depuis les entités** au démarrage (`synchronize: true`), sans migrations.

## Alternatives envisagées

> **À compléter** : autres bases ou ORM envisagés (par exemple MongoDB, Prisma) et pourquoi ils ont été écartés. Pourquoi pas de migrations.

## Conséquences

- Les contraintes de la base garantissent les règles en cas d'accès simultanés : clé primaire composite des votes, index unique partiel des musiques, unicités nommées des comptes ([ADR-0013](0013-metier-classement-vote.md)). Les violations sont traduites en erreurs métier (`error-utils.ts`).
- Supprimer un compte supprime en cascade tout ce qu'il possède.
- Sans migrations, un changement de schéma peut échouer ou perdre des données sur une base existante : il faut repartir d'une base vide. Le code le signale : `// WARN: dev mode only`.

## Dans le code

- `src/infrastructure/database/database.module.ts`, `src/infrastructure/database/error-utils.ts`, entités `typeorm-*.entity.ts`
- Commit `36f57c2`
