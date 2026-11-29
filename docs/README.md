# Music Room

Une application iPhone pour écouter de la musique à plusieurs : en soirée, les invités votent pour la prochaine musique (Music Track Vote) ; à distance, des amis construisent une playlist ensemble (Music Playlist Editor).

Deux composants, chacun dans son dépôt git : l'API (`music-room-api`, NestJS) et l'app (`music-room-app`, SwiftUI). Cette documentation commune a son propre dépôt, `music-room-docs`, et elle est publiée à chaque push sur `main` : https://arivima.github.io/music-room-docs/.

| Section | Pour qui | Contenu |
| --- | --- | --- |
| [Évaluation](#évaluation) | Évaluateur | Lancer le projet en 4 étapes, et où trouver la réponse à chaque partie du sujet |
| [Installer et lancer](#installer-et-lancer) | Contributeur | Prérequis, configuration, lancer l'API et l'app |
| [Documentation](#documentation) | Tous | Tous les documents, classés par public |

---

# Évaluation

## Lancer le projet

Il faut une machine avec Docker et `make` (les commandes ci-dessous sont celles d'un Mac), et un iPhone sur le même Wi-Fi, sur lequel l'équipe a installé l'app.

1. Mettre le `.env` fourni par l'équipe dans `music-room-api/`.
2. Lancer l'API : `cd music-room-api && make start`. Elle répond sur `http://localhost:3000/api/v1/health`.
3. Remettre les données de démo à l'heure : `make seed`. Comptes `demo.owner` et `demo.guest`, avec le mot de passe donné par l'équipe.
4. Sur l'iPhone, ouvrir Music Room et régler l'adresse du serveur sur `http://<IP du Mac>:3000/api/v1`. Pour avoir l'IP du Mac : `ipconfig getifaddr en0`.

Les soirées de démo sont placées à 42 Paris. Ailleurs, mettre sa position dans `SEED_LATITUDE` et `SEED_LONGITUDE` du `.env` avant l'étape 3.

## Où trouver les réponses

| Partie du sujet | Où regarder |
| --- | --- |
| Le sujet | [en.subject.pdf](en.subject.pdf) (version 6) |
| Toutes les exigences, cochées ou non | [description-sujet.md](description-sujet.md) |
| À quoi sert l'app, comment elle marche | [description-metier.md](description-metier.md) |
| Architecture et choix techniques (IV, V.3, V.4) | [description-architecture.md](description-architecture.md), [ADR/](ADR/README.md) |
| Documentation de l'API (V.4) | [`music-room-api/docs/ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) |
| Sécurité (V.6) | [description-securite.md](description-securite.md) |
| Travail en équipe, usage de l'IA (V.8, II) | [description-equipe.md](description-equipe.md) |
| Tests et intégration continue (V.8) | [CONTRIBUTING.md](CONTRIBUTING.md#tester) |

---

# Installer et lancer

Tout ce qu'il faut pour installer et faire tourner l'API et l'app sur sa machine. Ensuite, pour modifier le code et le tester : [CONTRIBUTING.md](CONTRIBUTING.md).

## Organisation des dossiers

```
music-room/                ← pas un dépôt git
├── .env                   ← configuration locale de l'API (jamais versionnée)
├── en.subject.pdf
├── music-room-docs/       ← git@github.com:Arivima/music-room-docs.git    (branche main) : cette documentation, dans docs/
├── music-room-api/        ← git@github.com:tbellavia/music-room-api.git   (branche main)
└── music-room-app/        ← git@github.com:tbellavia/music-room-app.git   (travailler sur front/home)
```

Un dépôt git par composant, l'API et l'app ([ADR-0021](ADR/0021-archi-un-depot-par-composant.md)), et un dépôt pour cette documentation.

## Prérequis

| Pour | Outil |
| --- | --- |
| API | Docker avec Docker Compose, `make` |
| Tests de bout en bout | `curl`, `jq` |
| Tests unitaires et lint hors Docker | Node.js et npm |
| App | Un Mac avec Xcode 26.2 ou plus récent (le projet a été créé avec Xcode 26.2 et cible iOS 26.2) |

## Lancer l'API

### 1. Configurer le `.env`

L'API lit sa configuration dans **`music-room-api/.env`**. Le `Makefile` lance `docker compose --env-file .env` depuis ce dossier, et Nest ne lit aucun fichier lui-même (`ignoreEnvFile: true`) : il reçoit les variables de Docker Compose.

Le `.env` à la racine `music-room/` n'est donc **pas lu** tel quel. Il faut le copier dans le dossier de l'API, ou y faire un lien :

```bash
cd music-room/music-room-api
ln -s ../.env .env        # ou : cp ../.env .env
```

Variables attendues (les valeurs ne sont pas reproduites ici) :

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `BCRYPT_SALT_ROUNDS` | oui | Coût du hachage des mots de passe (ex. `10`) |
| `JWT_SECRET` | oui | Secret de signature des tokens, sans espace |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | oui | Client OAuth **Web** Google. N'importe quelle chaîne non vide suffit pour démarrer, mais la connexion Google échouera |
| `MAIL`, `MAIL_PASSWORD` | oui | Compte Gmail et son **mot de passe d'application** (pas le mot de passe du compte), pour envoyer les codes |
| `POSTGRES_HOST` | oui | `db`, le nom du service dans `docker-compose.yaml` |
| `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (8 caractères min.), `POSTGRES_DATABASE` | oui | Base PostgreSQL |
| `SEED_PASSWORD` | non | Mot de passe des comptes de démo. Sans lui, pas de données de démo |
| `SEED_LATITUDE`, `SEED_LONGITUDE` | non | Lieu des soirées de démo (42 Paris par défaut) |
| `SEED_COUNT` | non | Nombre de comptes de démo générés (50 par défaut, 200 au maximum) |

L'API **refuse de démarrer** s'il manque une variable obligatoire (`src/infrastructure/config/config.module.ts`).
Le `.env` racine contient aussi `POSTGRES_URL`, que le code n'utilise pas.
Ne jamais ajouter `E2E_MODE` au `.env` : seul `make test-e2e` doit le définir.

### 2. Démarrer

```bash
cd music-room-api
make dev      # recommandé pour développer l'app : crée dev1 / dev2 (mot de passe 123)
# ou
make start    # mode normal, celui de l'évaluation
```

Vérifier que l'API répond :

```bash
curl http://localhost:3000/api/v1/health      # → {"success":true}
```

| Service | Adresse |
| --- | --- |
| API | http://localhost:3000/api/v1 |
| Adminer (interface web de la base) | http://localhost:8080 : serveur `db`, identifiants du `.env` |

La base n'est pas exposée sur la machine hôte. On y accède par Adminer ou avec `docker compose exec db psql -U <user> <database>`.

### 3. Commandes utiles

| Commande | Effet |
| --- | --- |
| `make start` | Construit et lance l'API, la base et Adminer (`ENVIRONMENT=prod`) |
| `make dev` | Pareil, en mode dev : comptes `dev1` / `dev2` déjà validés, token valable 30 jours |
| `make stop` | Arrête et supprime les conteneurs |
| `make re` | `stop` + `build` + `start`, après un changement de dépendances ou de schéma |
| `make seed` / `make seed-clean` | Recrée ou supprime les données de démo |
| `make test-e2e` | Lance les tests de bout en bout en mode e2e, puis relance l'API en mode normal ([détails](CONTRIBUTING.md#tester)) |
| `docker compose logs -f api` | Suit les logs |

L'API tourne en mode watch : une modification dans `src/` est rechargée sans relancer les conteneurs.

### Se connecter sans email

Sans `MAIL` / `MAIL_PASSWORD` valides, `register` crée le compte mais répond `503 VERIFICATION_EMAIL_NOT_SENT`, et le compte ne peut pas être validé. Pour développer sans email :

- **`make dev`** : `POST /identity/login {"username":"dev1","password":"123"}` (ou `dev2`). Ces comptes sont supprimés au démarrage dans tout autre mode.
- **Données de démo** : `demo.owner` et `demo.guest`, avec le mot de passe `SEED_PASSWORD`. Le détail de ce qu'ils possèdent est dans le README de l'API.

## Lancer l'app iOS

### 1. Récupérer la bonne branche

```bash
cd music-room-app
git checkout front/home      # main ne contient que le squelette Xcode
```

### 2. Ouvrir et signer

1. Ouvrir `MusicRoom.xcodeproj` dans Xcode. Le projet n'a aucune dépendance Swift Package, il n'y a rien à installer.
2. Dans *Signing & Capabilities* de la cible `MusicRoom` : la signature est automatique et l'équipe (`DEVELOPMENT_TEAM`) est celle du créateur du projet. Choisir sa propre équipe et, si Xcode le demande, changer le bundle id (`bbellavi.MusicRoom`). **Ne pas committer ce changement** (`project.pbxproj`).

### 3. Lancer

- **Simulateur** : l'API doit tourner sur le même Mac. L'app appelle `http://localhost:3000/api/v1`, écrit en dur dans le code.
- **iPhone réel** : `localhost` désigne alors le téléphone. Tant que l'adresse n'est pas configurable (APP-2), il faut remplacer `localhost` par l'IP du Mac dans les 11 fichiers concernés, et autoriser le HTTP local (`NSAllowsLocalNetworking`, voir `music-room-api/docs/OAUTH.md`, section 6). Pour trouver les fichiers : `grep -rn "localhost:3000" MusicRoom`.
- **Position** : les playlists VOTE (les Events dans l'app) exigent d'être à 500 m au plus. Dans le simulateur, *Features → Location → Custom Location*, et y mettre `SEED_LATITUDE` / `SEED_LONGITUDE` pour être sur place pour les soirées de démo. Le plan de test `MusicRoom.xctestplan` simule déjà « Paris, France ».

---

# Documentation

En ligne : https://arivima.github.io/music-room-docs/, mis à jour à chaque push sur `main`. Pour modifier et publier cette documentation : le [README du dépôt](https://github.com/Arivima/music-room-docs#readme).

## Pour l'équipe

| Document | Pour |
| --- | --- |
| [Installer et lancer](#installer-et-lancer) | Prérequis, configuration, lancer l'API et l'app, sur simulateur ou sur iPhone |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Les règles de travail, ajouter une fonctionnalité, tester, la CI, quand un ticket est fini |

## Pour comprendre le projet

| Document | Pour |
| --- | --- |
| [description-metier.md](description-metier.md) | À quoi sert l'app, pour qui, comment marchent les deux services, et le plan de l'app : navigation, parcours, écrans |
| [description-architecture.md](description-architecture.md) | Comment c'est construit, en schémas |
| [description-securite.md](description-securite.md) | Les risques, les protections en place, ce qui manque |
| [description-equipe.md](description-equipe.md) | L'équipe, son organisation, la collaboration avec l'IA |
| [ADR/](ADR/README.md) | Pourquoi chaque choix, et les décisions remises en question |

## Pour piloter le projet

| Document | Pour |
| --- | --- |
| [description-sujet.md](description-sujet.md) | La conformité au sujet, exigence par exigence |
| [backlog/](backlog/README.md) | Ce qu'il reste à faire, en tickets : [commun](backlog/README.md), [API](backlog/api.md), [app](backlog/app.md) |
| [_bonus-optimisations-optionnelles.md](_bonus-optimisations-optionnelles.md) | Les bonus et les optimisations, pour après la partie obligatoire |

## Dans les dépôts

- [`music-room-api/README.md`](https://github.com/tbellavia/music-room-api/blob/main/README.md) : configuration, commandes, données de démo, conventions de logs.
- [`music-room-api/docs/ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) : le contrat de l'API (routes, bodies, erreurs, flux temps réel).
- [`music-room-api/docs/OAUTH.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/OAUTH.md) : brancher Google Sign-In dans l'app.
- [`music-room-api/logbook.org`](https://github.com/tbellavia/music-room-api/blob/main/logbook.org) : notes de conception (septembre 2026).
