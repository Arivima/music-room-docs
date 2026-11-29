# Contribuer

Tout ce qu'il faut pour travailler sur le projet sans avoir à demander à quelqu'un : les règles de l'équipe, comment ajouter une fonctionnalité, comment tester, ce que vérifie la CI, et quand un ticket est fini. Pour installer et lancer le projet, voir d'abord [README](README.md#installer-et-lancer).

## Sommaire

1. [Règles de travail](#règles-de-travail) : tickets, branches, PR, relecture, décisions, secrets.
2. [Ajouter une fonctionnalité](#ajouter-une-fonctionnalité) : [côté API](#côté-api), [côté app](#côté-app).
3. [Tester](#tester) : [lancer les tests](#lancer-les-tests), [ce que teste chaque couche](#ce-que-teste-chaque-couche), [les tests de bout en bout](#les-tests-de-bout-en-bout), [écrire un test](#écrire-un-test), [tests de l'app](#tests-de-lapp).
4. [Intégration continue](#intégration-continue) : ce qui tourne à chaque PR, et pourquoi.
5. [Modifier la documentation](#modifier-la-documentation) : le dépôt, la vérification des liens, la publication.
6. [Quand un ticket est-il fini](#quand-un-ticket-est-il-fini) : la liste à vérifier avant de demander une relecture.
7. [Par où commencer](#par-où-commencer).

---

## Règles de travail

Adoptées le 28/11/2026.

- **Les tickets sont dans GitHub Projects**, avec quatre colonnes : à faire, en cours, en revue, fait. Leur contenu vient du [backlog](backlog/README.md).
- **Un ticket = une branche = une pull request.** La branche porte le nom du ticket, par exemple `fix/app-5-visibilite`. Les messages de commit commencent par `feat:`, `fix:`, `refacto:`, `docs:` ou `chore:`.
- **Un relecteur obligatoire par PR.** Plus de fusion directe dans `main`. Une protection de branche sur GitHub imposera la règle : PR obligatoire, une approbation, CI au vert (ticket ORG-5).
- **Relecture croisée API / app quand une PR touche le contrat** : une route, un champ, un code d'erreur, un événement temps réel ou un header. Le contrat est écrit dans [`ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) et [`OAUTH.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/OAUTH.md). On le met à jour dans la même PR que le code.
- **Une décision importante = une ADR**, à partir du [modèle](ADR/template.md). Elle est d'abord « Proposée », puis « Acceptée » une fois décidée en équipe ([ADR/](ADR/README.md)).
- **Jamais de secret dans git** : le `.env` reste local. Côté app, ne committer ni `.DS_Store`, ni `xcuserdata/`, ni un changement d'équipe de signature dans `project.pbxproj`.

```mermaid
flowchart LR
    ticket["Ticket<br/>GitHub Projects"] --> branch["Branche"]
    branch --> pr["Pull request"]
    pr --> ci{"CI au vert ?"}
    pr --> review{"Relue et approuvée ?"}
    pr -->|"touche le contrat"| cross["Relecture croisée<br/>API et app"]
    cross --> review
    ci -->|oui| merge["Fusion dans main"]
    review -->|oui| merge
```

---

## Ajouter une fonctionnalité

### Côté API

Les conventions de logs (niveaux, ce qu'on ne logue jamais) sont dans [`music-room-api/README.md`](https://github.com/tbellavia/music-room-api/blob/main/README.md). Pour une nouvelle action :

1. **Nouveau module** seulement : `./mkctx.sh <nom>` crée `domain/`, `application/{ports,use-cases}/`, `infrastructure/` et `interface/http/`, avec le module et le contrôleur Nest.
2. **Domaine** : les règles vont dans `domain/`, sans import de Nest. Chaque erreur métier est une classe vide (`export class PlaylistNotFound extends Error {}`) dans `domain/errors/`.
3. **Statut HTTP de l'erreur** : l'ajouter à la liste de `src/interface/http/filters/http-exception.filter.ts`, sous la forme `[MonErreur, { status, error: 'MON_ERREUR', message }]`.
4. **Use-case** : un dossier `application/use-cases/<action>/` avec `<action>.usecase.ts`, `<action>.contracts.ts` (types d'entrée et de sortie) et `<action>.usecase.spec.ts`. On logue une fois l'écriture réussie, jamais avant.
5. **Ports et adaptateurs** : l'interface et son token d'injection dans `application/ports/`, une implémentation TypeORM et une en mémoire dans `infrastructure/`, déclarées dans le `*.module.ts` (`{ provide: TOKEN, useClass: ... }`).
6. **HTTP** :
   - les DTO sont validés avec class-validator, et chaque règle doit avoir un code d'erreur ;
   - dans le contrôleur, les routes sont protégées par défaut et `@Public()` les ouvre ;
   - `@UserIdParam()` donne l'id du compte appelant, et `uuidParam('X_ID_INVALID')` valide un id dans l'URL.
7. **Contrat** : ajouter la route, son body et ses erreurs dans `docs/ROUTES.md`.
8. **Tests** : le spec du use-case, et un script de bout en bout. Voir [Écrire un test](#écrire-un-test).

### Côté app

**Un dossier par fonctionnalité** (branche `front/home`). Dans l'app, un **Event** est une playlist VOTE et un **Mix** une playlist EDITOR.

| Dossier | Contenu |
| --- | --- |
| `Login/` | Accueil, inscription avec saisie du code, validation et renvoi du code, connexion, mot de passe oublié et reset |
| `Security/` | Token stocké dans le Keychain (`KeychainManager`). `AuthManager` porte l'état connecté : l'app affiche l'accueil ou les onglets selon cet état |
| `Home/` | Mes playlists récentes, événements proches (avec la position), déconnexion, liens vers la création d'un Event ou d'un Mix |
| `Event/` | Création d'une playlist VOTE (adresse cherchée avec MapKit), liste des musiques, ajout, vote et retrait de vote |
| `Mix/` | Création d'une playlist EDITOR, liste des musiques, ajout, déplacement, suppression, gestion des participants |
| `Player/` | Lecteur YouTube dans une `WKWebView` (API IFrame) : lecture, pause, vidéo suivante |
| `Helper/` | Position (`CLLocationManager`), recherche d'adresse (`MKLocalSearch`), recherche de musique |
| `Profile/` | Écrans présents, pas encore branchés à l'API (APP-17) |

Les conventions actuelles :

- **Les appels HTTP sont écrits dans les vues**, avec `URLSession`, et les modèles `Codable` sont déclarés en haut du fichier de la vue. Le ticket APP-1 les regroupe dans un client API unique : une fois fait, tout nouvel appel passe par lui.
- **Le token** se récupère avec `authManager.getToken()`, l'`AuthManager` étant injecté par l'environnement SwiftUI. On l'envoie dans `Authorization: Bearer …`.
- **Les erreurs de l'API** ont toujours la forme `{ status, error, message }`. Il faut s'appuyer sur `error` (le code stable), jamais sur `message`. Les codes de chaque route sont dans `ROUTES.md`.

Des fichiers `.DS_Store` et `xcuserdata/` sont encore versionnés : ils sont à retirer avec `git rm --cached` (ORG-2).

---

## Tester

L'API a deux niveaux de tests : des **tests unitaires** pour chaque couche (fichiers `*.spec.ts` à côté du code, dans `src/`), et des **tests de bout en bout** sur l'API qui tourne (dans `scripts/`). L'app n'a pas encore de tests.

### Lancer les tests

```bash
cd music-room-api
npm install          # une fois
npm test             # tests unitaires : ni base ni Docker
make test-e2e        # tests de bout en bout : l'API tourne dans Docker
```

- **Tests de bout en bout** : il faut Docker, `curl`, `jq`, et un accès à YouTube.
- **Un seul script** : `./scripts/test-friendship.sh`, à condition que l'API soit déjà en mode e2e. Sinon, le script s'arrête et demande de passer par `make test-e2e`.
- **Ne pas utiliser `npm run test:e2e`** : il pointe vers un fichier qui n'existe pas (API-7).

### Ce que teste chaque couche

| Couche | Ce qu'on vérifie | Où | Nombre |
| --- | --- | --- | --- |
| Domaine | Les règles métier seules : droits, classement, ordre, distances, codes | `src/*/domain/*.spec.ts`, `src/shared/otp.spec.ts` | 12 |
| Use-cases | Chaque action, avec des repositories en mémoire, sans base ni Docker | `src/*/application/use-cases/*/*.spec.ts` | 41 |
| HTTP | Guard JWT, filtre d'erreurs, validation, middlewares, un code d'erreur pour chaque règle | `src/interface/http/**/*.spec.ts` | 7 |
| Infrastructure | Les adaptateurs isolés : verrou, erreurs PostgreSQL, vérificateur Google, emails en mode e2e | `src/**/infrastructure/**/*.spec.ts` | 6 |
| Bout en bout | La vraie API, la vraie base, de vraies requêtes HTTP | `scripts/test-*.sh` | 12 scripts |
| App | Aucun test pour l'instant (APP-20) | — | 0 |

Les logs sont coupés pendant `npm test` (`src/test-setup.ts`). On teste le comportement, pas le contenu des logs, sauf pour le middleware qui écrit la ligne de log de chaque requête.

### Les tests de bout en bout

**Comment ils marchent :**

1. `make test-e2e` relance l'API en **mode e2e** : les codes de validation sont écrits dans les logs au lieu d'être envoyés par email.
2. Chaque script crée **ses propres comptes**, avec un suffixe aléatoire. Les scripts ne dépendent ni les uns des autres, ni des données existantes.
3. Pour valider un compte, le script **lit le code dans les logs** du conteneur (`docker logs`).
4. Chaque requête est vérifiée sur son **statut HTTP et son code d'erreur**, ou sur le contenu de sa réponse.
5. Les scripts couvrent les cas normaux **et** les erreurs documentées dans [`ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) : hors zone, double vote, conflit de version `409`, flux temps réel…
6. À la fin, même en cas d'échec ou d'interruption, l'API est **relancée en mode normal**. Le code de sortie vaut `1` si un script échoue.

**Les 12 scripts :**

| Script | Ce qu'il couvre |
| --- | --- |
| `test-account-verification.sh` | Validation d'un compte par code |
| `test-password-reset.sh` | Mot de passe oublié |
| `test-google-sign-in.sh` | Connexion Google (vérificateur de test) |
| `test-list-accounts.sh` | Recherche de comptes |
| `test-friendship.sh` | Demandes d'ami |
| `test-request-errors.sh` | Erreurs communes : codes de validation, champ inconnu, JSON invalide, body trop gros |
| `test-playlist-listings.sh` | Listes de playlists |
| `test-get-playlist.sh` | Détail d'une playlist |
| `test-playlist-join.sh` | Rejoindre et quitter |
| `test-playlist-participants.sh` | Participants et privilèges |
| `test-vote-tracks.sh` | Musiques d'une playlist VOTE, avec le flux temps réel |
| `test-editor-tracks.sh` | Musiques d'une playlist EDITOR |

### Écrire un test

- **Use-case** : un fichier `<action>.usecase.spec.ts` à côté du use-case, qui utilise les adaptateurs en mémoire (`infrastructure/persistence/**/in-memory-*.ts`). Il ne faut ni base ni Docker.
- **Règle du domaine** : un `*.spec.ts` à côté de l'entité ou de la règle (par exemple `playlist-permissions.spec.ts`).
- **Validation HTTP** : chaque règle d'un DTO doit avoir son code d'erreur. `src/interface/http/validation/dto-validation-codes.spec.ts` échoue sinon.
- **Bout en bout** : un script `scripts/test-<fonctionnalité>.sh` qui charge `scripts/lib.sh`. Si le test couvre une nouvelle erreur, l'ajouter au tableau de la route dans `ROUTES.md`.

Les helpers principaux de `scripts/lib.sh` :

| Helper | Rôle |
| --- | --- |
| `request MÉTHODE CHEMIN [TOKEN] [JSON]` | Envoie la requête, et remplit `STATUS` et `BODY` |
| `expect DESCRIPTION STATUT [CODE_ERREUR]` | Vérifie le statut HTTP et, si donné, le champ `error` |
| `expect_json DESCRIPTION FILTRE_JQ` | Vérifie le contenu de la réponse avec un filtre `jq` |
| `register`, `login`, `verification_code` | Créent, valident et connectent un compte de test |
| `section`, `summary` | Titres de section et bilan final |

### Tests de l'app

Pas encore de tests. La cible prévue (APP-20) est une cible XCTest qui teste :

- le décodage des modèles, à partir des JSON de `ROUTES.md` ;
- le décodage des erreurs et la table des messages ;
- le décodage des événements temps réel ;
- la construction des requêtes du client API.

En attendant, avant d'ouvrir une PR : build dans Xcode, puis test à la main sur simulateur ou sur iPhone contre `make dev`, avec deux comptes quand le ticket touche le multi-utilisateur.

---

## Intégration continue

Proposition, à mettre en place avec le ticket ORG-4. La CI tourne dans le dépôt de l'API : chaque composant a son propre dépôt ([ADR-0021](ADR/0021-archi-un-depot-par-composant.md)).

| Quand | Ce qui tourne | Bloque la fusion |
| --- | --- | --- |
| Chaque PR vers `main`, et chaque push sur `main` | **API** : installation (`npm ci`), lint sans correction automatique (`lint:check`), tests unitaires (`npm test`), compilation (`npm run build`) | Oui |
| Plus tard, si le temps le permet | **API** : `make test-e2e` dans Docker, avec un `.env` de CI aux valeurs factices | Non |
| — | **App** : pas de CI. Avant d'ouvrir une PR : build dans Xcode, et tests XCTest quand ils existeront (APP-20) | — |

**Pourquoi ce découpage :**

- **Les tests unitaires** n'ont besoin ni de base ni de secret : ils sont rapides et fiables. Ils servent de barrière à chaque PR.
- **Les tests de bout en bout** demandent Docker et un accès à YouTube : ils sont plus lents et plus fragiles. Ils ne sont pas prévus en CI pour l'instant (voir « hors périmètre » du [backlog API](backlog/api.md#volontairement-hors-périmètre)).
- **Une CI pour l'app** demanderait un runner macOS avec Xcode 26.2 : c'est coûteux, et sa disponibilité n'est pas garantie.
- **Aucun secret n'est nécessaire en CI.**

**Le lint** : ESLint et Prettier côté API. `npm run lint` corrige ce qu'il peut, ce qui ne convient pas à une vérification : la CI utilisera `lint:check`, sans correction. Pas de linter côté app.

Ébauche du workflow (`.github/workflows/api.yml` dans le dépôt de l'API). Le script `lint:check` reste à créer (ORG-4) :

```yaml
name: API
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint:check
      - run: npm test
      - run: npm run build
```

---

## Modifier la documentation

La documentation commune, c'est-à-dire ce guide, les descriptions, les ADR et le backlog, est dans le dépôt `music-room-docs`. Elle suit les mêmes règles que le code : une branche, une PR, une relecture.

- **Les liens** : un lien vers un autre fichier de la documentation est relatif, par exemple `[ADR-0021](ADR/0021-archi-un-depot-par-composant.md)`. Un lien vers le code de l'API ou de l'app est un lien GitHub absolu, car les dépôts sont séparés.
- **Les schémas** : en Mermaid, dans un bloc ` ```mermaid `. GitHub et le site les affichent.
- **Vérifier avant la PR** : `npm run check`. Le script vérifie que chaque lien relatif mène à un fichier qui existe, et que chaque ancre `#…` correspond à un titre de ce fichier. Il demande Python 3.
- **Voir le site en local** : `npm ci`, puis `npm run build`, puis ouvrir `_site/index.html`. Il demande Node.js.
- **Publication** : à chaque push sur `main`, le workflow GitHub Actions `pages.yml` vérifie les liens, construit le site et le publie : https://arivima.github.io/music-room-docs/. Si un lien est cassé, rien n'est publié, et l'ancienne version reste en ligne.

Le site est construit par `tools/build-site.mjs` : chaque fichier `.md` devient une page `.html`, et `README.md` devient `index.html`. Les ancres sont calculées comme sur GitHub, donc un lien qui marche sur GitHub marche aussi sur le site.

## Quand un ticket est-il fini

À vérifier avant de demander une relecture.

**API :**

- un use-case avec son `*.spec.ts` ;
- chaque nouvelle erreur métier a son statut et son code dans `http-exception.filter.ts` ;
- `docs/ROUTES.md` est à jour ;
- le script `scripts/test-*.sh` concerné est complété ;
- `npm run lint`, `npm test`, `npm run build` et `make test-e2e` passent.

**App :**

- les appels passent par le client API (APP-1) ;
- les erreurs s'affichent à partir de leur code ;
- aucun `print` ajouté ;
- testé sur simulateur ou sur iPhone contre `make dev`, avec deux comptes quand le ticket touche le multi-utilisateur.

---

## Par où commencer

Le reste à faire est dans le [backlog](backlog/README.md). Les points qui débloquent le plus de choses :

1. Fusionner `front/home` dans `main` (ORG-2).
2. Rendre l'adresse de l'API réglable dans l'app (APP-1, APP-2). C'est obligatoire, et nécessaire pour la démo sur iPhone.
3. Corriger l'inversion latitude / longitude dans `Home/HomeView.swift:183` (APP-4).
4. Connexion Google dans l'app (APP-16) : suivre `music-room-api/docs/OAUTH.md`.
5. Profil utilisateur, côté API puis côté app (API-10, APP-17).
6. Logs avec plateforme, appareil et version (API-14, APP-1).
