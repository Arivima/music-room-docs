# Backlog API

Tickets de l'API (`music-room-api`). Le backlog de l'app est dans [app.md](app.md).
Les tailles, les phases et les décisions D1 à D6 sont expliquées dans le [backlog commun](README.md). Chaque décision a son ADR « Proposée » dans [ADR/](../ADR/README.md) (D1 → 0021 … D6 → 0026).
Un ticket est fini quand il remplit les critères de [CONTRIBUTING.md](../CONTRIBUTING.md#quand-un-ticket-est-il-fini).

## Sommaire

| ID | Ticket | Taille | Dépend de | Phase |
| --- | --- | --- | --- | --- |
| **Organisation** | | | | |
| [ORG-3](#org-3--supprimer-les-branches-obsolètes-de-lapi) | Supprimer les branches obsolètes de l'API | S | — | 0 |
| [ORG-4](#org-4--intégration-continue-de-lapi) | Intégration continue de l'API | S | — | 0 |
| **Corrections** | | | | |
| [API-1](#api-1--amitiés--doublons-possibles-en-concurrence) | Amitiés : doublons possibles en concurrence | M | — | 1 |
| [API-2](#api-2--recherche-musicale--route-publique-et-sans-limite) | Recherche musicale : route publique et sans limite | S | — | 1 |
| [API-3](#api-3--client-youtube--initialisé-à-chaque-requête-une-panne-donne-500) | Client YouTube : initialisé à chaque requête, une panne donne 500 | S | — | 1 |
| [API-4](#api-4--bcrypt-synchrone) | bcrypt synchrone | S | — | 1 |
| [API-5](#api-5--supprimer-la-route-de-test-get-music) | Supprimer la route de test `GET /music` | S | — | 1 |
| [API-6](#api-6--google_client_secret-exigé-mais-jamais-lu) | `GOOGLE_CLIENT_SECRET` exigé mais jamais lu | S | — | 1 |
| [API-7](#api-7--script-npm-run-teste2e-cassé) | Script `npm run test:e2e` cassé | S | — | 1 |
| [API-8](#api-8--docker--versions-non-épinglées-base-non-persistante) | Docker : versions non épinglées, base non persistante | S | — | 1 |
| [API-15](#api-15--code-de-validation-de-lemail-stocké-en-clair) | Code de validation de l'email stocké en clair | S | — | 1 |
| [API-16](#api-16--modèle-de-env-pour-lancer-le-projet) | Modèle de `.env` pour lancer le projet | S | — | 1 |
| **Obligatoire manquant** | | | | |
| [API-9](#api-9--licence--sur-place-et-à-lheure--optionnelle-vote) | Licence « sur place et à l'heure » optionnelle (VOTE) | L | D2 | 2 |
| [API-10](#api-10--profil-utilisateur) | Profil utilisateur | L | D5, API-12 | 2 |
| [API-11](#api-11--lier-un-compte-google-à-un-compte-existant) | Lier un compte Google à un compte existant | M | — | 2 |
| [API-12](#api-12--amis--liste-retrait-et-usernames-des-demandes) | Amis : liste, retrait et usernames des demandes | M | API-1 | 2 |
| [API-13](#api-13--limitation-du-débit-anti-brute-force) | Limitation du débit (anti brute-force) | S | — | 2 |
| [API-14](#api-14--logs--plateforme-appareil-version) | Logs : plateforme, appareil, version | S | D4 | 2 |
| **Preuves pour la soutenance** | | | | |
| [DOC-1](#doc-1--sécurité--risques-et-parades) | Sécurité : risques et parades | S | API-13 | 3 |
| [DOC-3](#doc-3--test-de-charge-reproductible) | Test de charge reproductible | M | API-3, API-4, API-13 | 3 |
| [DOC-4](#doc-4--rapport-de-charge) | Rapport de charge | S | DOC-3 | 3 |

## Organisation

### ORG-3 · Supprimer les branches obsolètes de l'API
**S**
- **Constat** : `origin/feat/playlist` et `origin/feat/social` sont déjà dans `main`, sauf le commit `add claude guidelines` (`84002ac`).
- **À faire** : regarder ce commit et garder son contenu s'il est utile, puis supprimer les deux branches.

### ORG-4 · Intégration continue de l'API
**S**
- **Constat** : pas de CI. `npm run lint` lance ESLint avec `--fix`, ce qui ne convient pas à une vérification.
- **À faire** : ajouter un script `lint:check` (ESLint sans `--fix`). Ajouter un workflow GitHub Actions sur les push et les pull requests : `npm ci`, `lint:check`, `npm test`, `npm run build`. La logique et une ébauche du workflow sont dans [CONTRIBUTING.md](../CONTRIBUTING.md#intégration-continue).
- **Fini quand** : une PR qui casse un test ou le lint est marquée en échec.
- Hors ticket : les e2e en CI et la CI de l'app (runner macOS avec Xcode 26.2).

---

## Corrections

### API-1 · Amitiés : doublons possibles en concurrence
**M**
- **Constat** :
  - `friendships` n'a aucune contrainte d'unicité sur `(user_a_id, user_b_id)`, et `friendship-request` n'en a aucune sur `(senderId, receiverId)` (`src/social/infrastructure/persistence/`).
  - `AcceptFriendshipUseCase` lit la demande, la supprime, puis crée l'amitié, sans vérifier que la suppression a bien retiré une ligne.
  - Deux acceptations simultanées, ou deux demandes croisées A→B et B→A acceptées, créent donc deux amitiés. Le sujet insiste sur les accès concurrents.
- **À faire** :
  - Contrainte unique sur `(user_a_id, user_b_id)`. Le domaine ordonne déjà la paire (`Friendship.create`). Traduire la violation en `FRIENDSHIP_ALREADY_EXISTS`, comme `isUniqueViolation` le fait pour les votes.
  - Contrainte unique sur `(senderId, receiverId)`.
  - À l'acceptation : si la suppression ne retire aucune ligne, répondre `FRIENDSHIP_REQUEST_NOT_FOUND`. Faire la suppression et la création dans une même transaction.
- **Fini quand** : un test du use-case couvre la double acceptation, et un test e2e envoie deux acceptations en parallèle et vérifie qu'il n'y a qu'une amitié.

### API-2 · Recherche musicale : route publique et sans limite
**S**
- **Constat** : `GET /music/search/:name` est `@Public()` (`src/music/interface/http/music.controller.ts`). N'importe qui peut donc faire faire à l'API des requêtes vers YouTube, sans token et sans limite de longueur.
- **À faire** : retirer `@Public()` (l'app est toujours connectée quand elle cherche). Limiter `name` à 100 caractères, avec un code de validation. Mettre à jour `ROUTES.md`.

### API-3 · Client YouTube : initialisé à chaque requête, une panne donne 500
**S**
- **Constat** :
  - `YoutubeApiClient` et `YtMusicCatalog` font `new YTMusic()` puis `await api.initialize()` à chaque appel. Chaque recherche et chaque ajout de musique paient donc l'initialisation.
  - Une panne de YouTube remonte en `500 INTERNAL_SERVER_ERROR`.
- **À faire** : une instance initialisée une seule fois et partagée (fournisseur Nest), réinitialisée en cas d'échec. Traduire les erreurs du service en `503 MUSIC_SERVICE_UNAVAILABLE`.
- **Fini quand** : deux recherches de suite ne réinitialisent pas le client, et le code `503` est documenté.

### API-4 · bcrypt synchrone
**S**
- **Constat** : `BcryptPasswordService.compare` utilise `compareSync` et bloque la boucle d'événements de Node pendant tout le calcul. Chaque connexion fige l'API pour tous les autres utilisateurs, ce qui se verra au test de charge.
- **À faire** : utiliser `compare` (asynchrone), passer le port `PasswordHasher.compare` en `Promise<boolean>`, et adapter les use-cases, le faux hasher et les tests.

### API-5 · Supprimer la route de test `GET /music`
**S**
- **Constat** : route publique dans `src/app.controller.ts`, qui cherche « Versace on the floor » en dur.
- **À faire** : la supprimer, ainsi que l'import de `ytmusic-api` dans ce fichier.

### API-6 · `GOOGLE_CLIENT_SECRET` exigé mais jamais lu
**S**
- **Constat** : la variable est obligatoire dans `config.module.ts`, mais aucun code ne la lit. Le flux `id_token` n'en a pas besoin.
- **À faire** : la retirer de la validation, de `docker-compose.yaml` et du README. `docs/OAUTH.md` peut continuer d'en parler pour l'OAuth Playground, qui est un test manuel.

### API-7 · Script `npm run test:e2e` cassé
**S**
- **Constat** : il pointe vers `./test/jest-e2e.json`, qui n'existe pas. Les e2e passent par `make test-e2e`.
- **À faire** : supprimer le script de `package.json`.

### API-8 · Docker : versions non épinglées, base non persistante
**S**
- **Constat** :
  - Le `Dockerfile` part de `node:latest` et `docker-compose.yaml` utilise `postgres` sans version : une nouvelle version majeure peut casser le build du jour au lendemain.
  - Postgres n'a pas de volume nommé. `make stop` (`docker compose down`) supprime le conteneur `db`, et le `make start` suivant démarre sur un volume neuf, donc une base vide. Je ne l'ai pas testé : à confirmer en créant un compte avant et après.
- **À faire** :
  - Épingler les versions majeures (par exemple `node:22` et `postgres:17`).
  - Ajouter un volume nommé pour `/var/lib/postgresql/data`.
  - Ajouter `make clean` (`docker compose down -v`) pour repartir d'une base vide après un changement de schéma, et mettre à jour la section du README qui recommande `make re` pour ça.

### API-15 · Code de validation de l'email stocké en clair
**S**
- **Constat** :
  - `register-account.usecase.ts` enregistre le code de validation tel quel dans `accounts.otp_code` (6 caractères).
  - Les codes de reset, eux, sont stockés hachés (`hashOtpCode`, SHA-256, colonne `code_hash` de `typeorm-password-reset.entity.ts`).
  - Une fuite de la base donnerait donc des codes de validation utilisables pendant 15 min. Voir [ADR-0007](../ADR/0007-secu-codes-otp-email.md).
- **À faire** : stocker `hashOtpCode(code)` (64 caractères) et comparer le hash du code reçu en temps constant, comme pour le reset. Adapter l'inscription, le renvoi, la validation et leurs tests.

### API-16 · Modèle de `.env` pour lancer le projet
**S**
- **Constat** : le modèle du `.env` n'existe que dans le README de l'API. Pour lancer le projet en peu d'étapes (section Évaluation du [README](../README.md#évaluation)), il doit être simple à fournir et à vérifier.
- **À faire** : ajouter `music-room-api/.env.example`, versionné, avec toutes les variables, des valeurs factices et un commentaire par variable. Jamais de vrai secret. Le README de l'API et [README](../README.md#installer-et-lancer) y renvoient.
- **Fini quand** : copier `.env.example` en `.env` et remplir les secrets suffit pour lancer `make start`.

---

## Obligatoire manquant

### API-9 · Licence « sur place et à l'heure » optionnelle (VOTE)
**L · dépend de D2**
- **Constat** :
  - `PlaylistLicense` n'a que `EVERYONE` et `INVITED_ONLY`.
  - La règle des 500 m et de la période s'applique à tout participant d'une playlist VOTE (`throwIfOutsideOfPlaylist` dans `src/playlist/domain/playlist-permissions.ts`).
  - La position est obligatoire pour créer une VOTE.
  - Sujet V.2.1 : par défaut tout le monde vote, et la présence sur place n'est imposée qu'avec la bonne licence.
- **À faire** :
  - Ajouter une troisième valeur à la licence (nom à choisir, par exemple `ON_SITE`), valable seulement pour une VOTE. Une EDITOR qui la demande reçoit un 400.
  - Avec `ON_SITE` : `latitude`, `longitude`, `address`, `beginAt` et `endAt` sont obligatoires, et un participant doit être à 500 m au plus et dans la période. C'est la règle actuelle.
  - Avec `EVERYONE` et `INVITED_ONLY` : la position devient facultative, et les participants agissent à distance, comme sur une EDITOR.
  - Répercuter la règle sur le join, les actions sur les musiques, `canJoinHere` et `distanceMeters`, et le tri par distance de `/playlists/events` (seulement les playlists qui ont une position).
  - Données de démo : les soirées existantes passent en `ON_SITE`. Ajouter une VOTE `EVERYONE`.
- **Fini quand** : `playlist-permissions.spec.ts`, les scripts `test-vote-tracks.sh` et `test-playlist-join.sh` et `ROUTES.md` couvrent les trois licences.
- **Côté app** : choix de la licence à la création ([APP-6](app.md#app-6--création-dun-event-ou-dun-mix--retour-et-erreurs), écran E9), et position envoyée seulement quand elle est utile ([APP-13](app.md#app-13--event-vote--licences-position-et-lecteur), écran E12).

### API-10 · Profil utilisateur
**L · dépend de D5, API-12**
- **Constat** :
  - `GET /identity/profile` renvoie `{ success: true }` en dur.
  - Le compte ne stocke que les champs d'authentification.
  - Les constantes `FIRST_NAME_*` et `LAST_NAME_*` existent déjà dans `src/shared/constants.ts`.
  - Sujet V.1 : le profil a des infos publiques, réservées aux amis, privées, et des préférences musicales.
- **Proposition de champs** (à valider, l'important est d'avoir au moins un champ par niveau) :

  | Niveau | Champs |
  | --- | --- |
  | Public | `bio` (texte court), `musicPreferences` (liste fermée d'une quinzaine de genres) |
  | Amis | `firstName`, `lastName` |
  | Privé | `email` (existant, en lecture seule ici), `birthDate` |

- **Routes** :
  - `GET /identity/me` : son profil complet, avec `googleLinked` (voir [API-11](#api-11--lier-un-compte-google-à-un-compte-existant)). Remplace `/identity/profile`.
  - `PATCH /identity/me` : champs facultatifs, `null` pour effacer.
  - `GET /identity/accounts/:id` : le profil d'un autre. Le public toujours, la partie amis seulement entre amis, le privé jamais. La réponse indique aussi si l'appelant et ce compte sont amis (`isFriend`), pour que l'app affiche « Ajouter en ami » ou « Retirer des amis » ([E20](../description-metier.md#e20--profil-dun-autre), ajout du plan des écrans, à valider).
- **Où le mettre** : les champs dans `identity`. Le use-case « voir le profil d'un autre » dans `social`, qui connaît les amitiés, avec un port de lecture des profils (sur le modèle d'`AccountDirectory`).
- **Fini quand** : les tests couvrent les trois cas de visibilité (soi, ami, inconnu).

### API-11 · Lier un compte Google à un compte existant
**M**
- **Constat** :
  - Sujet V.1 : un utilisateur qui a déjà un compte doit pouvoir y lier son compte Google.
  - Aujourd'hui, un email Google déjà utilisé donne `409 EMAIL_ALREADY_EXISTS`, sans solution.
  - `SignInWithGoogleUseCase` cherche d'abord par `google_id`, sans filtrer sur `auth_method`. Une liaison suffit donc pour que la connexion Google retrouve le compte.
- **À faire** :
  - `POST /identity/google/link` (connecté), body `{ id_token }`. Vérifier le token avec le vérificateur existant.
  - `409` si ce compte Google est déjà lié à un autre compte, ou si le compte a déjà un `google_id`.
  - `google_id` est `readonly` dans `Account` : ajouter une méthode de domaine `linkGoogle(googleId)`. Le compte garde sa connexion par mot de passe.
  - Adapter le message du `409` de `POST /identity/google` dans `OAUTH.md` : « connecte-toi, puis lie Google depuis ton profil ».
- **Fini quand** : un script e2e (le vérificateur e2e existe déjà) vérifie qu'après la liaison, `POST /identity/google` renvoie un token pour le même compte.

### API-12 · Amis : liste, retrait et usernames des demandes
**M · dépend de API-1**
- **Constat** :
  - Pas de route pour lister ses amis ni pour retirer un ami.
  - Les demandes reçues ne donnent que des ids, sans username.
- **À faire** :
  - `GET /social/friends` → `{ friends: { id, username }[] }`.
  - `DELETE /social/friends/:accountId`, avec un `404` si les deux comptes ne sont pas amis.
  - Ajouter `senderUsername` aux demandes reçues, comme `inviterUsername` dans les invitations.
- **Retiré par le [plan des écrans](../description-metier.md#à-valider-par-léquipe)** (29/11/2026, à valider) : `GET /social/friends/request/sent` et `receiverUsername`. L'app ne montre pas les demandes envoyées, et le sujet ne l'exige pas.

### API-13 · Limitation du débit (anti brute-force)
**S**
- **Constat** : aucun rate limiting. Sujet V.6 : prévoir le brute-force. Seuls les codes OTP sont limités.
- **À faire** :
  - `@nestjs/throttler`, par IP : une limite stricte sur les routes publiques d'`identity` (`login`, `register`, `verify`, `verify/resend`, `password/*`, `google`), et une limite large partout ailleurs. Les valeurs sont à régler.
  - Répondre `429 TOO_MANY_REQUESTS` au format d'erreur commun, avec `Retry-After`.
  - Désactiver la limite en mode e2e, sinon les scripts qui créent des dizaines de comptes échouent.
- **Fini quand** : un test e2e vérifie le `429` sur `login`, et `ROUTES.md` le liste dans les erreurs transverses.

### API-14 · Logs : plateforme, appareil, version
**S · dépend de D4**
- **Constat** : la ligne de log par requête (`request-logger.middleware.ts`) n'a ni plateforme, ni appareil, ni version d'app. Sujet V.6 : ces trois informations sont exigées.
- **À faire** :
  - Lire les headers `X-Client-Platform`, `X-Client-Device` et `X-Client-Version` (noms à figer avec l'app), et les ajouter à la ligne de log (`platform=… device=… version=…`), avec `-` si un header manque.
  - Tronquer chaque valeur à 64 caractères et remplacer les caractères de contrôle (une valeur qui contient un retour à la ligne pourrait fabriquer de fausses lignes de log).
  - Ne pas rendre les headers obligatoires : les scripts curl doivent continuer de marcher.
- **Fini quand** : le spec du middleware couvre les headers présents, absents et malformés, et le README (partie logs) et `ROUTES.md` (headers transverses) sont à jour.

---

## Preuves pour la soutenance

### DOC-1 · Sécurité : risques et parades
**S · dépend de API-13**
- **Constat** : sujet V.6, « identifier les autres risques et expliquer les protections praticables ».
- **À faire** : la base est écrite dans [description-securite.md](../description-securite.md) : protections en place, risques et parades, conformité. Une fois API-13 faite, vérifier chaque ligne et mettre à jour son état.
- **Fini quand** : l'état de chaque risque est vérifié dans le code.

### DOC-3 · Test de charge reproductible
**M · dépend de API-3, API-4, API-13**
- **Constat** : sujet V.7, mesurer combien d'utilisateurs simultanés les services supportent. Rien n'existe.
- **À faire** : un dossier `scripts/load/` et une commande `make load`.
  - **Outil** : k6, lancé par son image Docker, donc rien à installer. Pour garder N flux SSE ouverts pendant le test, un petit script Node suffit.
  - **Scénarios** :
    - Track Vote : lister les musiques, voter, retirer son vote, sur un événement de démo en cours.
    - Editor : lister les musiques, déplacer une musique avec sa version (les `409` sont attendus et ne comptent pas comme des erreurs).
    - Temps réel : N flux ouverts pendant les deux scénarios précédents.
  - **À exclure ou à mesurer à part, à faible débit** : la recherche et l'ajout de musique, qui dépendent de YouTube.
  - **Données** : `make seed` avec `SEED_COUNT=200`, et des tokens récupérés avant le test (pour ne pas déclencher la limitation du débit).

### DOC-4 · Rapport de charge
**S · dépend de DOC-3**
- **À faire** : `description-charge.md`, dans ce dépôt, avec :
  - la machine (CPU, RAM, OS, ressources allouées à Docker, sur site ou cloud), comme le sujet le demande ;
  - la méthode ;
  - un tableau par palier d'utilisateurs simultanés : requêtes par seconde, latence p95, taux d'erreur ;
  - le seuil retenu, et donc le nombre d'utilisateurs simultanés annoncé ;
  - les goulots identifiés : Node mono-thread, pool Postgres (10 connexions par défaut avec `pg`), une seule instance pour le bus temps réel et le verrou.

---

## Volontairement hors périmètre

Ces points ne sont pas demandés par le sujet, ou ont une parade plus simple. Ne pas les ajouter sans en reparler.

| Écarté | Pourquoi |
| --- | --- |
| --- | --- |
| Swagger | `ROUTES.md` documente méthodes, entrées et sorties. Le sujet ne cite Swagger qu'en exemple |
| Migrations TypeORM | Une base, un projet d'école : on garde `synchronize` et on l'assume dans [ADR-0002](../ADR/0002-archi-postgresql-typeorm.md) |
| Plusieurs instances de l'API (Redis pour le bus et le verrou) | La limite d'une seule instance est assumée et mesurée dans `description-charge.md` |
| Refresh token, révocation | Durée de 60 min et déconnexion sur `401` dans l'app. Le risque est expliqué dans `description-securite.md` |
| HTTPS en local | La parade est expliquée dans `description-securite.md` (reverse proxy TLS) |
| Pagination des listes | Les volumes sont faibles (200 comptes max en démo) |
| Optimisations SQL de l'API (compter les votes en SQL, filtrer en SQL les playlists terminées) | Seulement si le test de charge les désigne. Voir [_bonus-optimisations-optionnelles.md](../_bonus-optimisations-optionnelles.md#2-optimisations) |
| Changer d'email, supprimer son compte, changer son mot de passe une fois connecté | Pas demandé. Le mot de passe oublié suffit au sujet |
| Visibilité réglable champ par champ | Trois niveaux fixes répondent au sujet |
| Tests e2e en CI | Coût élevé, peu de valeur pour l'évaluation |
| Helmet, CORS | Client natif, pas de navigateur |
