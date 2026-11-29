# Architecture

Music Room en schémas, de la vue d'ensemble au détail. Le *pourquoi* de chaque choix est dans les [ADR](ADR/README.md).

- **État décrit** : API `main` au commit `d3c761b`, app `front/home` au commit `3943101`.
- **Légende** : un trait plein existe dans le code. Un **trait pointillé** est prévu dans le [backlog](backlog/README.md), avec le numéro de son ticket.

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Déploiement](#2-déploiement)
3. [API : les modules](#3-api--les-modules)
4. [API : zoom sur un module](#4-api--zoom-sur-un-module)
5. [API : trajet d'une requête](#5-api--trajet-dune-requête)
6. [Données](#6-données)
7. [Règles métier](#7-règles-métier)
8. [Scénarios](#8-scénarios)
9. [App iOS](#9-app-ios)
10. [Où trouver quoi](#10-où-trouver-quoi)

---

## 1. Vue d'ensemble

L'app est une télécommande : toutes les données et toutes les règles sont dans l'API (sujet V.3).

```mermaid
flowchart LR
    owner(["Owner<br/>crée la playlist, diffuse"])
    member(["Participant<br/>propose, vote, édite"])

    subgraph mr["Music Room"]
        app["App iOS<br/>SwiftUI"]
        api["API<br/>NestJS"]
        db[("PostgreSQL")]
    end

    gmail["Gmail<br/>envoi des codes"]
    google["Google<br/>identité"]
    ytm["YouTube Music<br/>catalogue"]
    yt["YouTube<br/>lecteur IFrame"]

    owner --> app
    member --> app
    app -->|"REST + JSON"| api
    api -.->|"flux SSE (APP-15)"| app
    api --> db
    api -->|"codes à 6 chiffres"| gmail
    api -->|"vérifie l'id_token"| google
    api -->|"recherche, métadonnées<br/>(ytmusic-api)"| ytm
    app -->|"lecture des musiques"| yt
    app -.->|"Google Sign-In (APP-16)"| google
```

| Élément | Rôle |
| --- | --- |
| App iOS | Interface. N'envoie que des actions (par exemple un `videoId`, une position, un vote) |
| API | Comptes, amis, playlists, droits, classement, ordre, temps réel |
| PostgreSQL | Toutes les données. Ses contraintes garantissent les règles en cas d'accès simultanés |
| Gmail | Codes de validation de l'email et de reset du mot de passe |
| Google | Vérification de l'identité (connexion Google) |
| YouTube Music | Recherche, et titre, artiste et durée d'un `videoId`. Le client ne peut pas les falsifier |

---

## 2. Déploiement

```mermaid
flowchart LR
    subgraph host["Machine de développement ou du correcteur"]
        env[".env"]
        mk["Makefile<br/>start, dev, test-e2e, seed"]
        subgraph compose["Docker Compose"]
            api["api<br/>Node + NestJS<br/>port 3000, /api/v1"]
            db[("db<br/>postgres<br/>non exposé")]
            adminer["adminer<br/>port 8080"]
        end
        sim["Simulateur iOS<br/>localhost:3000"]
    end
    phone["iPhone<br/>même Wi-Fi"]

    mk --> compose
    env --> compose
    api --> db
    adminer --> db
    sim --> api
    phone -.->|"IP du Mac (APP-2)"| api
```

- Le code est monté dans le conteneur `api` et rechargé à chaque modification. Le healthcheck appelle `GET /api/v1/health`.
- PostgreSQL n'a pas de volume nommé : les données ne survivent probablement pas à un `make stop` (ticket API-8).

**Trois modes d'exécution** ([ADR-0005](ADR/0005-archi-docker-modes.md)) :

| Mode | Commande | Différence |
| --- | --- | --- |
| `prod` | `make start` | Fonctionnement normal, celui de la correction |
| `dev` | `make dev` | Comptes `dev1` / `dev2` déjà validés, token valable 30 jours |
| `test` + `E2E_MODE` | `make test-e2e` | Codes écrits dans les logs au lieu d'être envoyés, puis retour automatique au mode normal |

---

## 3. API : les modules

```mermaid
flowchart TB
    subgraph transverse["Transverse : main.ts, interface/, infrastructure/"]
        direction LR
        logger["RequestLogger<br/>une ligne par requête"]
        guard["JwtAuthGuard<br/>global"]
        pipe["ValidationPipe<br/>un code par règle"]
        filter["HttpExceptionFilter<br/>erreur métier → code"]
        config["Configuration<br/>.env validé au démarrage"]
        dbm["Database<br/>TypeORM"]
    end

    identity["identity<br/>comptes, codes, JWT, Google"]
    social["social<br/>demandes d'ami, amitiés"]
    music["music<br/>recherche de musiques"]
    playlist["playlist<br/>VOTE, EDITOR, invitations,<br/>participants, votes, temps réel"]
    demo["demo<br/>données de démonstration"]

    transverse ~~~ identity
    playlist -->|"lit la table accounts<br/>(port AccountDirectory)"| identity
    social -->|"lit la table accounts<br/>(port AccountDirectory)"| identity
    demo -->|"crée les comptes<br/>et leur contenu"| identity
    demo --> social
    demo --> playlist
```

| Module | Routes | Tables |
| --- | --- | --- |
| `identity` | `/identity/*` | `accounts`, `password_resets` |
| `social` | `/social/friends/*` | `friendships`, `friendship-request` |
| `music` | `/music/search/:name` | — |
| `playlist` | `/playlists/*`, dont le flux `/playlists/:id/events` | `playlists`, `participants`, `playlist_invitations`, `tracks`, `track_votes` |
| `demo` | aucune (`make seed`, `make seed-clean`) | celles des autres modules, pour les comptes de démo seulement |

`music` et `playlist` interrogent YouTube chacun de leur côté : `music` pour la recherche, `playlist` pour les métadonnées d'une musique ajoutée.

---

## 4. API : zoom sur un module

Chaque module suit la même structure en ports et adaptateurs ([ADR-0003](ADR/0003-archi-ports-adaptateurs.md)). Exemple avec `playlist` :

```mermaid
flowchart LR
    subgraph interface["interface/http"]
        ctrl["PlaylistController<br/>TrackController<br/>PlaylistEventsController"]
        dto["DTO<br/>class-validator"]
    end

    subgraph application["application"]
        uc["24 use-cases<br/>create-playlist, join-playlist,<br/>add-track, vote-for-track,<br/>move-track, watch-playlist-events…"]
        ports["Ports<br/>PlaylistRepository, TrackRepository,<br/>VoteRepository, ParticipantRepository,<br/>InvitationRepository, AccountDirectory,<br/>MusicCatalog, PlaylistEventBus,<br/>PlaylistEditLock"]
    end

    subgraph domain["domain : sans Nest"]
        ent["Playlist, Track, Participant,<br/>Invitation, TrackVote"]
        rules["playlist-permissions<br/>track-ranking<br/>track-ordering, geo"]
    end

    subgraph infra["infrastructure"]
        orm["Repositories TypeORM"]
        mem["Repositories en mémoire<br/>pour les tests"]
        cat["YtMusicCatalog"]
        bus["RxjsPlaylistEventBus"]
        lock["InProcessPlaylistEditLock"]
    end

    ctrl --> dto
    ctrl --> uc
    uc --> rules
    uc --> ent
    uc --> ports
    orm -->|implémente| ports
    mem -->|implémente| ports
    cat -->|implémente| ports
    bus -->|implémente| ports
    lock -->|implémente| ports
```

Changer d'adaptateur change le comportement sans toucher aux use-cases. Dans `identity`, c'est ce qui permet le mode e2e :

```mermaid
flowchart LR
    vcs["VerificationCodeSender"] -->|"E2E_MODE=false"| nm1["Email par Gmail<br/>(nodemailer)"]
    vcs -->|"E2E_MODE=true"| lg1["Code écrit dans les logs"]
    prm["PasswordResetMailer"] -->|"E2E_MODE=false"| nm2["Email par Gmail<br/>(nodemailer)"]
    prm -->|"E2E_MODE=true"| lg2["Code écrit dans les logs"]
    gtv["GoogleTokenVerifier"] -->|"E2E_MODE=false"| ga["google-auth-library"]
    gtv -->|"E2E_MODE=true"| fake["Faux vérificateur e2e"]
```

---

## 5. API : trajet d'une requête

Exemple : un vote refusé parce que le participant est trop loin.

```mermaid
sequenceDiagram
    autonumber
    participant C as App
    participant L as RequestLogger
    participant G as JwtAuthGuard
    participant V as ValidationPipe
    participant Ctl as TrackController
    participant U as VoteForTrackUseCase
    participant R as Repositories
    participant F as HttpExceptionFilter

    C->>L: POST /api/v1/playlists/P/tracks/T/vote
    Note over L: démarre le chrono, puis parser JSON (100 ko max)
    L->>G: requête
    G->>G: route @Public() ? Sinon vérifie le JWT
    G->>V: request.user = sub, username
    V->>V: DTO validé, ids de l'URL en UUID
    V->>Ctl: body typé
    Ctl->>U: execute(playlistId, trackId, accountId, position)
    U->>R: playlist, participant
    U->>U: règles du domaine (droits, licence, zone)
    U-->>F: throw OutsidePlaylistZone
    F-->>C: 403 status, error OUTSIDE_PLAYLIST_ZONE, message
    Note over L: à la fermeture, une ligne de log :<br/>POST /api/v1/playlists/P/tracks/T/vote 403 OUTSIDE_PLAYLIST_ZONE 12ms account=…
```

- Toutes les routes sont protégées sauf celles marquées `@Public()` ([ADR-0006](ADR/0006-secu-jwt-60-min.md)).
- Toutes les erreurs ont la forme `{ status, error, message }`, où `error` est un code stable ([ADR-0004](ADR/0004-archi-api-rest-json.md)).

---

## 6. Données

```mermaid
erDiagram
    accounts {
        uuid id PK
        varchar username UK
        varchar email UK
        varchar password "null pour un compte Google"
        enum auth_method "LOCAL ou GOOGLE"
        varchar google_id UK
        varchar otp_code "code de validation de l'email"
        timestamp otp_expiry
        timestamp otp_sent_at
        int otp_attempts
        bool is_active
    }
    password_resets {
        uuid account_id PK, FK
        varchar code_hash "SHA-256"
        timestamp expires_at
        timestamp sent_at
        int attempts
    }
    friendship_request {
        uuid id PK
        uuid senderId FK
        uuid receiverId FK
    }
    friendships {
        uuid id PK
        uuid user_a_id FK
        uuid user_b_id FK
    }
    playlists {
        uuid id PK
        enum type "VOTE ou EDITOR"
        uuid owner_id FK
        varchar name "unique par owner"
        text description
        bool is_private
        enum license "EVERYONE ou INVITED_ONLY"
        timestamptz begin_at
        timestamptz end_at
        double latitude "VOTE seulement"
        double longitude "VOTE seulement"
        varchar address "VOTE seulement"
        varchar cover_path "jamais rempli"
        timestamptz created_at
    }
    participants {
        uuid id PK
        uuid playlist_id FK
        uuid account_id FK
        bool has_privilege
        enum joined_via "JOIN ou INVITATION"
    }
    playlist_invitations {
        uuid id PK
        uuid playlist_id FK
        uuid inviter_id FK
        uuid invitee_id FK
    }
    tracks {
        uuid id PK
        uuid playlist_id FK
        varchar video_id
        text name
        text artist
        text thumbnail
        int duration
        uuid added_by FK
        timestamptz added_at
        timestamptz played_at "VOTE : null tant qu'elle attend"
        double position "EDITOR seulement"
        int version "verrouillage optimiste"
    }
    track_votes {
        uuid track_id PK, FK
        uuid account_id PK, FK
    }

    accounts ||--o| password_resets : "reset en cours"
    accounts ||--o{ friendship_request : "envoie, reçoit"
    accounts ||--o{ friendships : "user_a, user_b"
    accounts ||--o{ playlists : "possède"
    playlists ||--o{ participants : "a"
    accounts ||--o{ participants : "est"
    playlists ||--o{ playlist_invitations : "a"
    accounts ||--o{ playlist_invitations : "invite, est invité"
    playlists ||--o{ tracks : "contient"
    accounts ||--o{ tracks : "ajoute"
    tracks ||--o{ track_votes : "reçoit"
    accounts ||--o{ track_votes : "vote"
```

À retenir :

- **L'owner n'est pas dans `participants`.** Il est identifié par `playlists.owner_id`.
- **Ce qui n'est pas stocké** : le statut d'une playlist (calculé à partir des dates), et l'ordre d'une VOTE (calculé à partir des votes à chaque lecture).
- **Unicités qui protègent des accès simultanés** :
  - un vote par compte et par musique (clé primaire de `track_votes`) ;
  - une musique en attente une seule fois par playlist (index unique partiel `(playlist_id, video_id)` quand `played_at IS NULL`) ;
  - un participant et une invitation par compte et par playlist ;
  - username, email et `google_id` uniques.
- **Pas d'unicité sur les amitiés** : des doublons sont possibles en cas d'accès simultanés (ticket API-1).
- **Suppression en cascade** : supprimer un compte ou une playlist supprime tout ce qui en dépend.
- La table s'appelle réellement `friendship-request`, avec un tiret. Le schéma utilise `_` parce que la syntaxe Mermaid l'impose.

---

## 7. Règles métier

### 7.1 Qui peut agir sur les musiques

Ces règles valent pour l'ajout, le vote, le retrait de vote et le déplacement. Avant elles, une route réservée à un type de playlist refuse l'autre (`NOT_A_VOTE_PLAYLIST`, `NOT_AN_EDITOR_PLAYLIST`).

```mermaid
flowchart TD
    act(["Ajouter, voter, retirer son vote, déplacer"]) --> member{"Owner ou participant ?"}
    member -->|non| e1["403 NOT_PLAYLIST_MEMBER"]
    member -->|oui| lic{"Licence ?"}
    lic -->|EVERYONE| who
    lic -->|INVITED_ONLY| inv{"Owner, ou participant<br/>entré par invitation ?"}
    inv -->|non| e2["403 TRACK_ACTION_FORBIDDEN"]
    inv -->|oui| who
    who{"VOTE, et pas l'owner ?"}
    who -->|"non : owner, ou EDITOR"| ended1{"Terminée ?"}
    ended1 -->|oui| e3["410 PLAYLIST_ENDED"]
    ended1 -->|non| ok(["Autorisé"])
    who -->|oui| ended2{"Terminée ?"}
    ended2 -->|oui| e4["410 PLAYLIST_ENDED"]
    ended2 -->|non| begun{"Commencée ?"}
    begun -->|non| e5["403 PLAYLIST_NOT_STARTED"]
    begun -->|oui| zone{"Position envoyée,<br/>et à 500 m au plus ?"}
    zone -->|non| e6["403 OUTSIDE_PLAYLIST_ZONE"]
    zone -->|oui| ok
```

- **Supprimer une musique** obéit à une autre règle, sans licence : l'owner, les participants privilégiés, et dans une EDITOR l'auteur de la musique.
- **Marquer une musique jouée** est réservé à l'owner.
- Code : `src/playlist/domain/playlist-permissions.ts`. Licences : [ADR-0011](ADR/0011-metier-licences-privilege.md). Présence sur place : [ADR-0012](ADR/0012-metier-vote-sur-place.md), remise en question par [ADR-0022](ADR/0022-metier-licence-sur-place.md).

### 7.2 Entrer dans une playlist

```mermaid
flowchart LR
    subgraph join["Rejoindre : POST /join"]
        pub{"Publique ?"} -->|non| ePriv["403 PRIVATE_PLAYLIST"]
        pub -->|oui| live{"En cours ?"}
        live -->|non| eLive["403 PLAYLIST_NOT_STARTED<br/>ou 410 PLAYLIST_ENDED"]
        live -->|oui| type{"VOTE ?"}
        type -->|non| joined(["Participant<br/>joined_via = JOIN"])
        type -->|oui| zone{"À 500 m au plus ?"}
        zone -->|non| eZone["403 OUTSIDE_PLAYLIST_ZONE"]
        zone -->|oui| joined
    end

    subgraph invite["Être invité"]
        inviter(["Owner, ou participant privilégié"]) -->|"POST /invitations"| pending["Invitation en attente"]
        pending -->|"accepter, avant la fin"| invited(["Participant<br/>joined_via = INVITATION"])
        pending -->|"refuser, ou annulée"| gone["Invitation supprimée"]
    end
```

Une playlist privée ne s'ouvre que par invitation. Une invitation peut être acceptée avant le début de la playlist, et de n'importe où.

### 7.3 Cycles de vie

**Playlist** : le statut est calculé à partir de `beginAt` et `endAt`, jamais stocké.

```mermaid
stateDiagram-v2
    [*] --> UPCOMING: beginAt dans le futur
    [*] --> LIVE: pas de date, ou beginAt passé
    UPCOMING --> LIVE: beginAt atteint
    LIVE --> ENDED: endAt dépassé
    ENDED --> [*]
```

**Musique d'une VOTE** :

```mermaid
stateDiagram-v2
    state "En attente" as Waiting
    state "Jouée" as Played
    [*] --> Waiting: ajoutée, 0 vote
    Waiting --> Waiting: vote ou retrait de vote, classement recalculé
    Waiting --> Played: marquée jouée par l'owner
    Waiting --> [*]: supprimée
    Played --> [*]
```

Une musique jouée sort du classement et peut être proposée à nouveau.

**Compte** :

```mermaid
stateDiagram-v2
    state "Inactif" as Inactive
    state "Actif" as Active
    [*] --> Inactive: inscription, code envoyé par email
    Inactive --> Active: bon code (verify), ou reset du mot de passe
    [*] --> Active: première connexion Google
```

---

## 8. Scénarios

### 8.1 Inscription et validation de l'email

```mermaid
sequenceDiagram
    participant A as App
    participant API
    participant M as Gmail
    A->>API: POST /identity/register (username, email, password)
    API->>API: compte inactif, code à 6 chiffres valable 15 min
    API->>M: email avec le code
    API-->>A: 201 id
    A->>API: POST /identity/verify (username, otp_code)
    API-->>A: 201 access_token, l'utilisateur est connecté
    Note over A,API: 5 essais par code, un nouveau code au plus toutes les 60 s
```

### 8.2 Connexion Google

Côté app, à faire (APP-16). Côté API, en place ([ADR-0008](ADR/0008-secu-google-id-token.md)).

```mermaid
sequenceDiagram
    participant A as App
    participant G as Google
    participant API
    A->>G: connexion avec le SDK Google Sign-In
    G-->>A: id_token
    A->>API: POST /identity/google (id_token)
    API->>API: vérifie signature, émetteur, destinataire, expiration, email vérifié
    alt compte Google déjà connu
        API-->>A: 200 access_token
    else email déjà utilisé par un compte local
        API-->>A: 409 EMAIL_ALREADY_EXISTS
    else premier passage
        API->>API: crée le compte, username tiré de l'email
        API-->>A: 200 access_token
    end
```

### 8.3 Vote en direct

Chemins abrégés : `/tracks/T1/vote` vaut pour `/playlists/P/tracks/T1/vote`. L'app n'écoute pas encore le flux (APP-15).

```mermaid
sequenceDiagram
    participant O as App de l'owner
    participant API
    participant B as App de Bob
    O->>API: GET /playlists/P/events (ouvre le flux SSE)
    B->>API: GET /playlists/P/events (ouvre le flux SSE)
    B->>API: POST /tracks/T1/vote (latitude, longitude)
    API->>API: insère dans track_votes, un vote par compte garanti par la base
    API-->>B: 201 votes = 3
    API--)O: track.votes_changed T1, 3
    API--)B: track.votes_changed T1, 3
    Note over O,B: chaque app retrie sa liste : votes, puis date d'ajout
    O->>API: POST /tracks/T1/played (fin de la musique)
    API--)O: track.played T1
    API--)B: track.played T1
```

### 8.4 Deux déplacements simultanés dans un Editor

```mermaid
sequenceDiagram
    participant A as App d'Alice
    participant API
    participant B as App de Bob
    Note over A,B: les deux apps affichent T1 en version 4
    A->>API: PATCH /tracks/T1/position (afterTrackId T3, version 4)
    API->>API: verrou de la playlist, UPDATE … WHERE version = 4
    API-->>A: 200 version = 5
    API--)A: track.moved T1 après T3, version 5
    API--)B: track.moved T1 après T3, version 5
    B->>API: PATCH /tracks/T1/position (afterTrackId null, version 4)
    API-->>B: 409 TRACK_VERSION_CONFLICT
    B->>API: GET /tracks
    API-->>B: ordre à jour, T1 en version 5
```

Seule la musique déplacée change de position : elle prend le milieu entre ses deux voisines ([ADR-0014](ADR/0014-metier-ordre-editor.md)).

---

## 9. App iOS

État actuel de la branche `front/home`. La navigation cible, écran par écran, est dans le [plan de l'app](description-metier.md#navigation).

```mermaid
flowchart TB
    root["MusicRoomApp"] --> auth{"Token dans le Keychain ?<br/>(AuthManager)"}

    auth -->|non| welcome["WelcomeView"]
    welcome --> login["LoginView"]
    welcome --> register["RegisterView"]
    login -->|"mot de passe oublié"| reset["ResetPasswordView"]
    login -->|"compte non validé"| otp["OtpView"]
    register --> otp

    auth -->|oui| tabs["ContentView : 3 onglets"]
    tabs --> home["HomeView<br/>mes récentes, événements proches"]
    tabs --> createTab["CreateEventView"]
    tabs --> profile["ProfileView<br/>données en dur"]

    home --> event["EventView : VOTE"]
    home --> mix["MixView : EDITOR"]
    home --> createEvent["CreateEventView"]
    home --> createMix["CreateMixView"]
    event --> player["Lecteur YouTube<br/>WKWebView"]
    mix --> player
    mix -.->|"APP-12"| members["UserGestionPlaylist<br/>participants"]
    home -.->|"APP-9"| detail["Détail, rejoindre, quitter"]
    home -.->|"APP-11"| invitations["Invitations"]
    profile -.->|"APP-18"| friends["Amis"]
```

Couches de l'app, aujourd'hui et une fois le socle fait :

```mermaid
flowchart LR
    subgraph now["Aujourd'hui"]
        v1["Vues SwiftUI<br/>une requête URLSession écrite dans chaque vue<br/>localhost en dur"] --> api1["API"]
        v1 --> kc1["AuthManager + Keychain"]
    end
    subgraph target["Cible : APP-1, APP-2, APP-15"]
        v2["Vues SwiftUI"] --> client["APIClient<br/>adresse configurable,<br/>headers plateforme / appareil / version,<br/>codes d'erreur, 401 → déconnexion"]
        client --> api2["API"]
        api2 -->|"flux SSE"| client
        client --> kc2["AuthManager + Keychain"]
    end
    classDef planned stroke-dasharray: 5 5
    class v2,client,api2,kc2 planned
```

---

## 10. Où trouver quoi

Les chemins en `src/` sont dans le dépôt de l'API, ceux en `MusicRoom/` dans celui de l'app.

| Partie du sujet | Où regarder | Pourquoi |
| --- | --- | --- |
| V.1 Inscription, validation de l'email, mot de passe oublié | `src/identity/application/use-cases/`, `src/shared/otp.ts` | [ADR-0007](ADR/0007-secu-codes-otp-email.md) |
| V.1, V.5 Connexion Google | `src/identity/application/use-cases/sign-in-with-google/`, `docs/OAUTH.md` | [ADR-0008](ADR/0008-secu-google-id-token.md) |
| V.2 Deux services sur un modèle commun | `src/playlist/domain/playlist.entity.ts` | [ADR-0010](ADR/0010-metier-vote-et-editor.md) |
| V.2.1 Track Vote : droits, zone, classement | `src/playlist/domain/playlist-permissions.ts`, `track-ranking.ts` | [ADR-0012](ADR/0012-metier-vote-sur-place.md), [ADR-0013](ADR/0013-metier-classement-vote.md) |
| V.2.3 Playlist Editor : ordre et concurrence | `src/playlist/domain/track-ordering.ts`, use-case `move-track`, `in-process-playlist-edit-lock.ts` | [ADR-0014](ADR/0014-metier-ordre-editor.md) |
| Temps réel | `src/playlist/interface/http/playlist-events.controller.ts`, `rxjs-playlist-event-bus.ts` | [ADR-0015](ADR/0015-archi-temps-reel-sse.md) |
| V.4 Documentation de l'API | `docs/ROUTES.md` | [ADR-0004](ADR/0004-archi-api-rest-json.md) |
| V.6 Sécurité | `src/interface/http/guards/`, `validation/`, `filters/`, `middleware/` | [ADR-0006](ADR/0006-secu-jwt-60-min.md), [ADR-0009](ADR/0009-secu-logs-sans-donnees-perso.md) |
| V.8 Tests | `src/**/*.spec.ts`, `scripts/test-*.sh` | [ADR-0017](ADR/0017-qualite-tests.md) |
| App iOS | `MusicRoom/` (branche `front/home`) | [ADR-0019](ADR/0019-archi-app-ios-swiftui.md), [ADR-0020](ADR/0020-secu-token-keychain.md) |
