# ADR-0018 - Données de démo générées au démarrage

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-11-23 |
| Décideurs | cardiox12 (auteur des commits) |
| Sujet | hors sujet (soutenance, tests iOS) |
| Domaine | qualite |
| Services | backend, database |
| Features | VOTE, EDITOR |

## Contexte

Il faut montrer l'app avec du contenu en soutenance et pour les tests iOS, sans créer les comptes à la main (chacun demande une validation par email).

## Décision

- Nous générons des données de démo au démarrage si `SEED_PASSWORD` est défini :
  - deux comptes fixes, `demo.owner` et `demo.guest` ;
  - `SEED_COUNT` comptes générés avec faker (locale française) ;
  - leurs playlists, musiques (52 vrais titres YouTube figés), votes, amis et invitations.
- `make seed` recrée les données, `make seed-clean` les supprime.
- Les comptes de démo ont des identifiants réservés et des emails `@demo.music-room.local` : seules leurs données sont touchées.

## Alternatives envisagées

> **À compléter** : par exemple un jeu de données fixe (fichier SQL). Pourquoi des données générées.

## Conséquences

- Une démo prête en une commande. Les dates sont relatives au moment du seed.
- Il faut relancer `make seed` juste avant la soutenance, sinon les soirées « en cours » seront terminées. Les données changent à chaque seed.
- `SEED_COUNT` est limité à 200 pour que l'API démarre dans le délai du healthcheck Docker.

## Dans le code

- `src/demo/`, cibles `seed` et `seed-clean` du `Makefile`, section « Données de démo » du README
- Commits `431c06a`, `c732bb0` (faker, 2026-11-24)
