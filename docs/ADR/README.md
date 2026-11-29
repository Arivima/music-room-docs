# ADR - Décisions d'architecture

Une ADR (Architecture Decision Record) garde la trace d'une décision : son contexte, le choix fait, les alternatives écartées et les conséquences.

## Écrire une ADR

1. Copier [template.md](template.md) en `NNNN-domaine-titre.md` : numéro suivant, minuscules, sans accent.
2. Remplir les champs de l'en-tête :

   | Champ | Valeurs possibles |
   | --- | --- |
   | Domaine | `archi`, `secu`, `metier`, `qualite`, `orga` |
   | Services | `backend`, `api`, `database`, `app` |
   | Features | `VOTE`, `EDITOR`, ou `—` |

3. Statut : `Proposée`, puis `Acceptée` une fois la décision prise en équipe. Une ADR acceptée ne se réécrit pas. Si la décision change, écrire une nouvelle ADR et passer l'ancienne en `Remplacée par ADR-NNNN`.
4. Ajouter une ligne à l'index ci-dessous.

## Compléter les ADR existantes

- **0001 à 0020** ont été écrites après coup, à partir du code et de l'historique git :
  - la date et les décideurs sont ceux du commit qui introduit la décision : à corriger si besoin ;
  - ce que le code ne dit pas (pourquoi ce choix, quelles alternatives) est signalé par `> **À compléter**`.
- **0021 à 0026** sont les décisions D1 à D6 du [backlog](../backlog/README.md#décisions-à-prendre-dabord). 0021 est acceptée. Les autres sont à trancher en équipe, puis à passer en `Acceptée` ou `Abandonnée`.
- **Pour retrouver ce qui reste à remplir** : `grep -rn "À compléter" docs/ADR`, depuis la racine de `music-room-docs`.
- La rédaction initiale a été générée par Claude à partir du code (voir le ticket DOC-5).

## Décisions remises en question

Le sujet (V.8) demande de savoir remettre en question ses décisions. Voici celles que nous avons revues :

| Sujet | Avant | Après | Trace |
| --- | --- | --- | --- |
| Mot de passe oublié | Demandé avec l'email | Demandé avec le username, et le code part à l'email du compte | API `049f0f1`, app `8aa3197` |
| Validation du compte | Rappelait la connexion en interne | Délivre directement le token | `c5332ad` |
| Ordre des musiques de l'Editor | Pistes envisagées : la playlist stockée en JSON, les musiques identifiées par leur index | Identifiants, positions fractionnaires, version par musique | `logbook.org`, [ADR-0014](0014-metier-ordre-editor.md) |
| Erreurs de validation | Messages anglais de la bibliothèque | Un code stable par champ et par règle | `63690e0`, [ADR-0004](0004-archi-api-rest-json.md) |
| Listes de playlists | Un format par liste | Un seul format pour toutes les listes | `a7a8c69` |
| Données de démo | Écrites à la main | Générées avec faker | `c732bb0` |
| Token dans l'app | Première version de l'enregistrement | `AuthManager` et Keychain | `7d551db`, puis `392098e` |
| Organisation de l'app | Fichiers à plat | Un dossier par fonctionnalité | `c2d4ff8`, `4817dcd` |
| Présence sur place (VOTE) | Toujours obligatoire | Proposé : une licence optionnelle, comme dans le sujet | [ADR-0012](0012-metier-vote-sur-place.md) → [ADR-0022](0022-metier-licence-sur-place.md), en discussion |
| Organisation des dépôts | Proposé pendant l'audit : un seul dépôt pour tout | On garde un dépôt par composant, l'API et l'app | [ADR-0021](0021-archi-un-depot-par-composant.md) |
| Méthode de travail | Poussé directement sur `main` dans l'API, travail de l'app sur une branche jamais fusionnée | Tickets, PR relues, CI, ADR | Audit de mi-parcours, [règles de travail](../CONTRIBUTING.md#règles-de-travail) |

## Index

| N° | Décision | Domaine | Features | Statut |
| --- | --- | --- | --- | --- |
| [0001](0001-archi-backend-nestjs.md) | Back-end en NestJS et TypeScript | archi | — | Acceptée |
| [0002](0002-archi-postgresql-typeorm.md) | PostgreSQL et TypeORM, sans migrations | archi | — | Acceptée |
| [0003](0003-archi-ports-adaptateurs.md) | Modules métier en ports et adaptateurs | archi | — | Acceptée |
| [0004](0004-archi-api-rest-json.md) | API REST en JSON, erreurs à code stable | archi | — | Acceptée |
| [0005](0005-archi-docker-modes.md) | Docker Compose, Makefile et trois modes | archi | — | Acceptée |
| [0006](0006-secu-jwt-60-min.md) | JWT de 60 minutes, routes protégées par défaut | secu | — | Acceptée |
| [0007](0007-secu-codes-otp-email.md) | Username et codes à 6 chiffres par email | secu | — | Acceptée |
| [0008](0008-secu-google-id-token.md) | Google par id_token, sans liaison automatique | secu | — | Acceptée |
| [0009](0009-secu-logs-sans-donnees-perso.md) | Une ligne de log par requête, sans donnée personnelle | secu | — | Acceptée |
| [0010](0010-metier-vote-et-editor.md) | Track Vote et Playlist Editor sur un modèle commun | metier | VOTE, EDITOR | Acceptée |
| [0011](0011-metier-licences-privilege.md) | Licence selon le mode d'entrée, privilège donné par l'owner | metier | VOTE, EDITOR | Acceptée |
| [0012](0012-metier-vote-sur-place.md) | VOTE : présence sur place et période imposées | metier | VOTE | Acceptée, remise en question par 0022 |
| [0013](0013-metier-classement-vote.md) | Classement calculé à la lecture, un vote garanti par la base | metier | VOTE | Acceptée |
| [0014](0014-metier-ordre-editor.md) | EDITOR : positions fractionnaires, version, verrou | metier | EDITOR | Acceptée |
| [0015](0015-archi-temps-reel-sse.md) | Temps réel par SSE, une seule instance | archi | VOTE, EDITOR | Acceptée |
| [0016](0016-archi-musique-youtube.md) | Musique : catalogue et lecteur YouTube | archi | VOTE, EDITOR | Acceptée |
| [0017](0017-qualite-tests.md) | Tests unitaires en mémoire, bout en bout en curl | qualite | — | Acceptée |
| [0018](0018-qualite-donnees-demo.md) | Données de démo générées au démarrage | qualite | VOTE, EDITOR | Acceptée |
| [0019](0019-archi-app-ios-swiftui.md) | App iOS native en SwiftUI | archi | — | Acceptée |
| [0020](0020-secu-token-keychain.md) | Token stocké dans le Keychain | secu | — | Acceptée |
| [0021](0021-archi-un-depot-par-composant.md) | Un dépôt git par composant : l'API et l'app (D1) | archi | — | Acceptée |
| [0022](0022-metier-licence-sur-place.md) | Présence sur place en licence optionnelle (D2) | metier | VOTE | Proposée |
| [0023](0023-archi-adresse-back-configurable.md) | Adresse du back réglable dans l'app (D3) | archi | — | Proposée |
| [0024](0024-secu-logs-actions-app.md) | Une action de l'app = une requête loguée (D4) | secu | — | Proposée |
| [0025](0025-metier-champs-profil.md) | Profil : champs fixes sur trois niveaux (D5) | metier | — | Proposée |
| [0026](0026-secu-ids-google-hors-git.md) | Identifiants Google de l'app hors de git (D6) | secu | — | Proposée |
