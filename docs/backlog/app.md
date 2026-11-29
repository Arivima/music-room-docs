# Backlog app

Tickets de l'app iOS (`music-room-app`). Le backlog de l'API est dans [api.md](api.md).
Les tailles, les phases et les décisions D1 à D6 sont expliquées dans le [backlog commun](README.md). Chaque décision a son ADR « Proposée » dans [ADR/](../ADR/README.md) (D1 → 0021 … D6 → 0026).
Un ticket est fini quand il remplit les critères de [CONTRIBUTING.md](../CONTRIBUTING.md#quand-un-ticket-est-il-fini).

## Sommaire

| ID | Ticket | Taille | Dépend de | Phase |
| --- | --- | --- | --- | --- |
| **Organisation** | | | | |
| [ORG-2](#org-2--fusionner-fronthome-dans-main) | Fusionner `front/home` dans `main` (app) | S | — | 0 |
| **Socle** | | | | |
| [APP-1](#app-1--un-client-api-unique) | Un client API unique | M | ORG-2 | 1 |
| [APP-2](#app-2--adresse-du-back-configurable) | Adresse du back configurable | S | APP-1, D3 | 1 |
| [APP-3](#app-3--messages-derreur-à-partir-des-codes-de-lapi) | Messages d'erreur à partir des codes de l'API | S | APP-1 | 1 |
| [APP-4](#app-4--localisation) | Localisation | S | — | 1 |
| **Corrections** | | | | |
| [APP-5](#app-5--visibilité-inversée-à-la-création-dun-event) | Visibilité inversée à la création d'un Event | S | — | 1 |
| [APP-6](#app-6--création-dun-event-ou-dun-mix--retour-et-erreurs) | Création d'un Event ou d'un Mix : retour et erreurs | S | APP-3 | 1 |
| [APP-7](#app-7--erreurs-ignorées-et-vote-optimiste) | Erreurs ignorées et vote optimiste | S | APP-3 | 1 |
| [APP-8](#app-8--nettoyage) | Nettoyage | S | — | 1 |
| **Obligatoire manquant** | | | | |
| [APP-9](#app-9--en-tête-de-levent-et-du-mix--rejoindre-quitter-accepter) | En-tête de l'Event et du Mix : rejoindre, quitter, accepter | M | APP-1 | 2 |
| [APP-10](#app-10--accueil-rechercher-et-barre-donglets) | Accueil, Rechercher et barre d'onglets | S | APP-9 | 2 |
| [APP-11](#app-11--invitations) | Invitations | M | APP-9 | 2 |
| [APP-12](#app-12--participants) | Participants | S | APP-9 | 2 |
| [APP-13](#app-13--event-vote--licences-position-et-lecteur) | Event (VOTE) : licences, position et lecteur | M | APP-4, API-9 | 2 |
| [APP-14](#app-14--mix-editor--conflits-et-droits) | Mix (EDITOR) : conflits et droits | S | APP-3 | 2 |
| [APP-15](#app-15--temps-réel-sse) | Temps réel (SSE) | L | APP-13, APP-14 | 2 |
| [APP-16](#app-16--connexion-google) | Connexion Google | M | APP-1, D6 | 2 |
| [APP-17](#app-17--profil) | Profil | M | API-10 | 2 |
| [APP-18](#app-18--amis) | Amis | M | API-12 | 2 |
| [APP-19](#app-19--lier-google-depuis-le-profil) | Lier Google depuis le profil | S | API-11, APP-16, APP-17 | 2 |
| [APP-20](#app-20--tests-unitaires) | Tests unitaires | M | APP-1 | 3 |

## Plan des écrans

Le plan de l'app, avec ses 20 écrans (E1 à E20), sa navigation et ses 6 parcours, est dans [description-metier.md](../description-metier.md#lapplication--navigation-parcours-et-écrans). Il est **à valider par l'équipe** ([points à trancher](../description-metier.md#à-valider-par-léquipe)).

Ce tableau relie chaque écran à ses tickets. L'état est celui de la branche `front/home` au 29/11/2026 (commit `674c270`).
La colonne « Attend » liste ce qui doit être fait ailleurs avant que l'écran soit fini : un ticket de l'API ou une décision d'équipe.

| Écran | État aujourd'hui | Tickets app | Attend |
| --- | --- | --- | --- |
| [E1 Bienvenue](../description-metier.md#e1--bienvenue) | 🟡 Existe, sans Google ni adresse du serveur | APP-2, APP-16 | D3, D6 |
| [E2 Adresse du serveur](../description-metier.md#e2--adresse-du-serveur) | ❌ | APP-2 | D3 |
| [E3 Créer un compte](../description-metier.md#e3--créer-un-compte) | ✅ Messages d'erreur à refaire | APP-1, APP-3 | — |
| [E4 Code de validation](../description-metier.md#e4--code-de-validation) | ✅ Messages d'erreur à refaire | APP-1, APP-3 | — |
| [E5 Se connecter](../description-metier.md#e5--se-connecter) | ✅ Ouvre déjà E4 pour un compte pas validé. Messages d'erreur à refaire | APP-1, APP-3 | — |
| [E6 Mot de passe oublié](../description-metier.md#e6--mot-de-passe-oublié) | ✅ Messages d'erreur à refaire | APP-1, APP-3 | — |
| [E7 Accueil](../description-metier.md#e7--accueil) | 🟡 N'affiche que mes créations. « Tout voir » ouvre la création d'un Event, la cloche ne fait rien, latitude et longitude inversées | APP-10, APP-4 | — |
| [E8 Invitations reçues](../description-metier.md#e8--invitations-reçues) | ❌ | APP-11 | — |
| [E9 Créer un Event](../description-metier.md#e9--créer-un-event) | 🟡 Visibilité inversée, pas de licence, reste sur le formulaire après la création | APP-5, APP-6 | API-9 (D2), pour « Sur place et à l'heure » |
| [E10 Créer un Mix](../description-metier.md#e10--créer-un-mix) | 🟡 Se ferme avant la réponse | APP-6 | — |
| [E11 Rechercher](../description-metier.md#e11--rechercher) | ❌ L'onglet loupe ouvre la création d'un Event | APP-10 | — |
| [E12 Event](../description-metier.md#e12--event) | 🟡 Classement, vote, ajout. Pas d'en-tête, position jamais envoyée, lecteur qui joue une liste en dur, pas de temps réel | APP-9, APP-13, APP-7, APP-15 | API-9 (D2) |
| [E13 Mix](../description-metier.md#e13--mix) | 🟡 Liste, déplacement, suppression, ajout, lecteur. Pas d'en-tête, conflit mal affiché, pas de temps réel | APP-9, APP-14, APP-15 | — |
| [E14 Ajouter une musique](../description-metier.md#e14--ajouter-une-musique) | 🟡 Existe, écrite deux fois (Event et Mix) | APP-13 | — |
| [E15 Participants](../description-metier.md#e15--participants) | 🟡 Codé, mais aucun écran n'y mène. Pas exigé | APP-12 | Point 2 du plan à valider |
| [E16 Inviter](../description-metier.md#e16--inviter) | ❌ | APP-11 | — |
| [E17 Mon profil](../description-metier.md#e17--mon-profil) | ❌ Données écrites en dur | APP-17, APP-19 | API-10 (D5), API-11 |
| [E18 Modifier mon profil](../description-metier.md#e18--modifier-mon-profil) | ❌ « Hello, World! » | APP-17 | API-10 (D5) |
| [E19 Amis](../description-metier.md#e19--amis) | ❌ Liste écrite en dur | APP-18 | API-12 |
| [E20 Profil d'un autre](../description-metier.md#e20--profil-dun-autre) | ❌ | APP-17, APP-18 | API-10, API-12 |
| Tous les écrans | Le socle : fusion de la branche, client API, nettoyage, tests | ORG-2, APP-1, APP-3, APP-8, APP-20 | API-14 et D4 (logs) |

## Routes de l'API utilisées par l'app

Chaque route de l'API, l'écran du [plan](../description-metier.md#les-écrans) qui l'utilise, et son état dans l'app (branche `front/home` au 29/11/2026).
Les chemins des playlists sont abrégés : `/:id/join` veut dire `/playlists/:playlistId/join`.

| Route | Écrans | État dans l'app |
| --- | --- | --- |
| **Comptes** | | |
| `POST /identity/register`, `verify`, `verify/resend`, `login`, `password/forgot`, `password/reset` | E3 à E6 | ✅ Utilisées |
| `GET /health` | E2 | ❌ À intégrer sur le bouton « Tester » ([APP-2](#app-2--adresse-du-back-configurable)). Aujourd'hui, seulement dans `httpRequest()`, du code mort que retire [APP-8](#app-8--nettoyage) |
| `POST /identity/google` | E1 | ❌ À intégrer ([APP-16](#app-16--connexion-google)) |
| `GET /identity/accounts?prefix=` | E16, E19 | ❌ À intégrer ([APP-11](#app-11--invitations), [APP-18](#app-18--amis)) |
| `GET` et `PATCH /identity/me`, `GET /identity/accounts/:id` | E17, E18, E20 | ❌ Attend [API-10](api.md#api-10--profil-utilisateur) |
| `POST /identity/google/link` | E17 | ❌ Attend [API-11](api.md#api-11--lier-un-compte-google-à-un-compte-existant) |
| **Playlists** | | |
| `POST /playlists` | E9, E10 | ✅ Utilisée |
| `GET /playlists/events` | E7, « À découvrir » | ✅ Utilisée |
| `GET /playlists/me` | E7, « Mes playlists » | ❌ À intégrer ([APP-10](#app-10--accueil-rechercher-et-barre-donglets)) |
| `GET /playlists/public` | E11 | ❌ À intégrer ([APP-10](#app-10--accueil-rechercher-et-barre-donglets)) |
| `GET /playlists/:id`, `POST /:id/join`, `POST /:id/leave` | En-tête de E12 et E13 | ❌ À intégrer ([APP-9](#app-9--en-tête-de-levent-et-du-mix--rejoindre-quitter-accepter)) |
| `POST /:id/invitations` | E16 | ❌ À intégrer ([APP-11](#app-11--invitations)) |
| `GET /playlists/invitations`, `accept`, `decline` | E7, E8, en-tête de E12 et E13 | ❌ À intégrer ([APP-11](#app-11--invitations)) |
| `GET /:id/participants`, `PATCH` et `DELETE /:id/participants/:participantId` | E15 | 🟡 Utilisées par un écran que rien n'ouvre ([APP-12](#app-12--participants)) |
| **Musiques** | | |
| `GET` et `POST /:id/tracks` | E12, E13, E14 | ✅ Utilisées |
| `POST` et `DELETE /:id/tracks/:trackId/vote` | E12 | ✅ Utilisées |
| `PATCH /:id/tracks/:trackId/position` | E13 | ✅ Utilisée |
| `DELETE /:id/tracks/:trackId` | E13 | ✅ Utilisée dans le Mix |
| `POST /:id/tracks/:trackId/played` | E12, lecteur de l'owner | ❌ À intégrer ([APP-13](#app-13--event-vote--licences-position-et-lecteur)) |
| `GET /:id/events` (flux temps réel) | E12, E13 | ❌ À intégrer ([APP-15](#app-15--temps-réel-sse)) |
| `GET /music/search/:name` | E14 | ✅ Utilisée |
| **Amis** | | |
| `POST /social/friends/request/:receiverId` | E20 | ❌ À intégrer ([APP-18](#app-18--amis)) |
| `GET /social/friends/request/pending`, `accept`, `reject` | E17, E19 | ❌ À intégrer ([APP-18](#app-18--amis)). Les usernames attendent [API-12](api.md#api-12--amis--liste-retrait-et-usernames-des-demandes) |
| `GET /social/friends`, `DELETE /social/friends/:accountId` | E17, E19, E20 | ❌ Attend [API-12](api.md#api-12--amis--liste-retrait-et-usernames-des-demandes) |
| **Pas utilisées par le plan** | | |
| `GET /playlists/me/recent` | — | Utilisée aujourd'hui par l'accueil. « Mes playlists » (`/me`) la remplace, car elle montre aussi ce que l'on a rejoint |
| `DELETE /:id/tracks/:trackId` dans un Event | — | Pas de suppression dans un Event |
| `DELETE /playlists/invitations/:invitationId/cancel` | — | Pas de liste des invitations envoyées |
| `DELETE /social/friends/request/:requestId/cancel` | — | Pas de liste des demandes envoyées |
| `GET /identity/profile` | — | Remplacée par `GET /identity/me` ([API-10](api.md#api-10--profil-utilisateur)) |
| `GET /music` | — | Route de test, à supprimer ([API-5](api.md#api-5--supprimer-la-route-de-test-get-music)) |

---

## Organisation

### ORG-2 · Fusionner `front/home` dans `main`
**S**
- **Constat** : tout le code de l'app est sur `front/home`. `main` ne contient que le squelette Xcode.
- **À faire** : retirer de l'index les fichiers que le `.gitignore` exclut déjà (`git rm --cached` sur les `.DS_Store` et les `xcuserdata/`), puis fusionner. Ensuite, une branche par ticket.
- **Fini quand** : `main` compile et lance l'app, et `front/home` est supprimée.

---

## Socle

À faire avant les fonctionnalités. Chaque écran est migré vers ce socle au moment où son ticket le touche : pas de réécriture d'un bloc.

### APP-1 · Un client API unique
**M · dépend de ORG-2**
- **Écrans** : tous
- **Constat** :
  - 26 appels `URLSession` copiés-collés dans les vues, répartis dans 11 fichiers, avec `localhost` en dur à chaque fois.
  - Plusieurs mises à jour d'état SwiftUI faites hors du thread principal, par exemple `self.playlist = …` dans `EventView.httpPlaylistSong`, `playlist.append` dans les deux `httpAddTrack`, `self.participants = …` dans `UserGestionPlaylist`, et `authManager.saveToken` dans le callback de `LoginView`.
  - Un token expiré (60 min) laisse l'app « connectée », et tous les appels échouent.
- **À faire** : un `APIClient` en async/await, qui :
  - construit les URL à partir de l'adresse configurée ([APP-2](#app-2--adresse-du-back-configurable)) ;
  - ajoute `Authorization` et les headers client de [API-14](api.md#api-14--logs--plateforme-appareil-version) (`UIDevice` pour la plateforme et sa version, l'identifiant du modèle d'appareil, `CFBundleShortVersionString` et le numéro de build) ;
  - décode les réponses, et les erreurs `{ status, error, message }` en un type `APIError` ;
  - sur un `401` d'une route protégée, déconnecte l'utilisateur (`AuthManager.logout()`) et ramène à Bienvenue (E1), avec « Ta session a expiré, reconnecte-toi ».

  Les vues appliquent les résultats sur le `MainActor`.
- **Fini quand** : le client est en place et les écrans de connexion l'utilisent. Les autres écrans migrent dans leurs tickets.

### APP-2 · Adresse du back configurable
**S · dépend de APP-1, D3**
- **Écrans** : E1, E2
- **Constat** : `http://localhost:3000/api/v1` en dur. Sujet V.5 : l'adresse doit être configurable pour les tests.
- **À faire** :
  - Un réglage « Adresse du serveur » sur Bienvenue (E1), avant connexion, qui ouvre une feuille (E2). L'adresse est enregistrée dans `UserDefaults`, avec `localhost` par défaut, et un bouton « Tester » appelle `/health`.
  - Ajouter `NSAllowsLocalNetworking` dans `Info.plist` pour joindre un Mac du réseau local en HTTP (voir `OAUTH.md`, section 6).
- **Fini quand** : l'app tourne sur un iPhone réel contre l'API d'un Mac, sans recompiler. L'étape 4 de la section Évaluation du [README](../README.md#évaluation) fonctionne telle qu'elle est écrite.

### APP-3 · Messages d'erreur à partir des codes de l'API
**S · dépend de APP-1**
- **Écrans** : tous
- **Constat** :
  - Les vues comparent le champ `error` à des messages anglais de class-validator que l'API ne renvoie plus, par exemple `"username must be longer than or equal to 3 characters"` dans `HomeView`, `EventView` et `LoginView`. L'API renvoie des codes.
  - Ailleurs, l'app affiche « Erreur serveur : 409 ».
  - `responseLogin` attend `statusCode`, alors que l'API renvoie `status`.
  - Depuis le 28/11/2026 (`674c270`), un `AlertManager` affiche des bandeaux d'erreur et de succès en haut de l'écran. La création d'un Event et d'un Mix l'utilise déjà, avec ses propres comparaisons de codes.
- **À faire** : une seule table `code → message en français`, à partir des codes de `ROUTES.md`, avec un message générique pour un code inconnu. Les messages s'affichent avec l'`AlertManager`. Supprimer les comparaisons de messages et les structures d'erreur ad hoc (`responseLogin`, `responseForgotPassword`).
  Les messages attendus, écran par écran, sont dans le [plan des écrans](../description-metier.md#les-écrans).

### APP-4 · Localisation
**S**
- **Écrans** : E7, E11, E12
- **Constat** :
  - `requestWhenInUseAuthorization` n'est appelé que depuis `LocationView`, un écran de démo (« How Far Am I? », Golden Gate Bridge) qu'aucun écran de l'app n'ouvre. L'autorisation n'est donc jamais demandée.
  - En cas d'erreur, `LocationManager` fixe une **fausse position** en dur (`48.905297, 2.323495`).
  - `EventView` envoie `(0, 0)` quand la position manque.
  - `HomeView.swift:183` **inverse** la latitude et la longitude dans la query de `/playlists/events`.
- **À faire** :
  - Demander l'autorisation la première fois qu'un écran en a besoin : l'accueil et Rechercher, pour la distance des Events (E7, E11), et un Event sur place (E12).
  - Supprimer la fausse position et `LocationView`.
  - Sans position, ne pas envoyer de coordonnées et afficher « Active la localisation pour participer ».
  - Corriger l'inversion.

---

## Corrections

### APP-5 · Visibilité inversée à la création d'un Event
**S**
- **Écrans** : E9
- **Constat** : dans `CreateEventView`, « Privée » a le tag `0` et « Public » le tag `1`, mais la requête envoie `isPrivate: visibility == 0 ? false : true`. Choisir « Privée » crée donc un événement public, et la valeur par défaut affichée est « Privée ». `CreateMixView` est correct.
- **À faire** : aligner les tags sur `CreateMixView` (Public = 0 par défaut, comme le sujet).

### APP-6 · Création d'un Event ou d'un Mix : retour et erreurs
**S · dépend de APP-3**
- **Écrans** : E9, E10
- **Constat** :
  - `CreateMixView` appelle `dismiss()` juste après `task.resume()`, avant la réponse. Une erreur s'affiche dans un bandeau, mais le formulaire est déjà fermé et la saisie perdue.
  - La navigation vers le mix créé est commentée (commit `c19a12d`).
  - `CreateEventView` affiche un bandeau de succès, mais reste sur le formulaire. Il n'envoie pas de licence.
  - Ses dates de début et de fin valent toutes les deux « maintenant » par défaut : sans modification, l'API refuse (`PLAYLIST_END_IN_PAST` ou `INVALID_PLAYLIST_PERIOD`).
  - Les dates sont formatées avec un `DateFormatter` en locale `fr_FR`.
- **À faire** :
  - Attendre la réponse, afficher l'erreur ou ouvrir la playlist créée.
  - Fin par défaut à début + 2 h.
  - `ISO8601DateFormatter`.
  - Choix de la licence pour un Event, comme dans [E9](../description-metier.md#e9--créer-un-event) : « Tout le monde » par défaut, « Les invités seulement », et « Sur place et à l'heure » avec [API-9](api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote). L'adresse, le début et la fin ne s'affichent que pour cette dernière licence. Tant qu'API-9 n'est pas fait, l'adresse reste obligatoire.

### APP-7 · Erreurs ignorées et vote optimiste
**S · dépend de APP-3**
- **Écrans** : E12
- **Constat** :
  - Dans `EventView`, un ajout ou un vote refusé tombe sur un `print` ou un `return`, sans rien afficher.
  - Le compteur de votes est modifié avant la réponse et n'est pas rétabli en cas d'échec.
  - Le tri local ne départage pas les ex-æquo, alors que l'API classe par votes puis par date d'ajout.
- **À faire** : afficher l'erreur et rétablir le compteur en cas d'échec. Trier comme l'API.

### APP-8 · Nettoyage
**S**
- **Écrans** : tous
- `print(token)` dans `KeychainManager.saveToken` (le JWT dans la console), et les autres `print` de debug.
- Code mort :
  - `httpRequest()` dans `EventView` ;
  - `httpAddMusic` commenté ;
  - les utilisateurs fictifs `User(id: 12, name: "Pseudo")` et la liste d'amis en dur (remplacée par [APP-17](#app-17--profil) et [APP-18](#app-18--amis)) ;
  - le template Core Data (`PersistenceController`, entité `Item`) s'il ne sert à rien.
- Le sélecteur d'image de couverture (`PhotosPicker`) dans les deux écrans de création : l'API n'a pas de route d'upload. Le retirer.
- L'image de remplacement chargée depuis `img.magnific.com` : la remplacer par un symbole système.
- La durée mal formatée dans `EventView` (`3:5` au lieu de `3:05`).
- Les en-têtes de fichier faux (`EventView.swift` s'appelle « EditProfileView.swift » dans son en-tête).

---

## Obligatoire manquant

### APP-9 · En-tête de l'Event et du Mix : rejoindre, quitter, accepter
**M · dépend de APP-1**
- **Écrans** : E12, E13 (en-tête), E8 (« Voir »)
- **Constat** :
  - Aucune route de join n'est appelée : un utilisateur ne peut pas entrer dans la playlist de quelqu'un d'autre. Les deux services sont donc inutilisables à plusieurs.
  - Les titres sont en dur (`"My Title"`, `"My Title Mix"`).
- **À faire** :
  - En tête des écrans Event et Mix : `GET /playlists/:id` avec la position, pour le nom, le statut, l'adresse, la distance, le rôle et `canJoinHere`.
  - Un bouton « Rejoindre » (`POST /join`), avec un message pour `OUTSIDE_PLAYLIST_ZONE`, `PLAYLIST_NOT_STARTED`, `PRIVATE_PLAYLIST` et `PLAYLIST_ENDED`.
  - Un bouton « Quitter » pour les participants (l'owner ne peut pas quitter).
  - « Participants » pour tous les membres, « Inviter » si `hasPrivilege` vaut `true`.
  - Ouvert depuis une invitation (E8) : « Accepter » et « Refuser » à la place de « Rejoindre ». L'API ne dit pas qu'un compte est invité : l'app le sait parce qu'elle vient de E8, et garde l'id de l'invitation.
  - Un non-membre d'une playlist publique voit les musiques sans pouvoir agir. Un invité qui n'a pas encore accepté une playlist privée voit l'en-tête, pas les musiques (`GET /tracks` répond `403`).
  - Le détail de l'en-tête, selon qui regarde, est dans [E12](../description-metier.md#e12--event).

### APP-10 · Accueil, Rechercher et barre d'onglets
**S · dépend de APP-9**
- **Écrans** : E7, E11, barre d'onglets
- **Constat** :
  - Les deux liens « Tout voir » de `HomeView` ouvrent `CreateEventView`, comme l'onglet loupe de `ContentView`.
  - `GET /playlists/public` et `GET /playlists/me` ne sont jamais appelées. L'accueil n'affiche que mes créations (`/me/recent`) : une playlist rejointe n'apparaît nulle part.
  - La cloche n'a pas d'action, et « Se déconnecter » est sur l'accueil.
- **À faire** :
  - Onglet « Rechercher » (E11) : `GET /playlists/public`, avec la position si elle est autorisée.
  - Accueil (E7) : garder « À découvrir » (`/playlists/events`), et remplacer `/me/recent` par « Mes playlists » (`/playlists/me`, sans filtre). Retirer les liens « Tout voir ».
  - Remplacer la cloche par un bouton « Invitations », avec le nombre d'invitations en attente, qui ouvre E8 ([APP-11](#app-11--invitations)).
  - Retirer « Se déconnecter » de l'accueil : il passe dans le profil ([APP-17](#app-17--profil)).

### APP-11 · Invitations
**M · dépend de APP-9**
- **Écrans** : E8, E16
- **Constat** : aucune route d'invitation n'est appelée. La cloche de `HomeView` n'a pas d'action. Une playlist privée ou `INVITED_ONLY` est donc inutilisable.
- **À faire** :
  - « Inviter » (E16, owner et participants privilégiés) : chercher un compte par le début de son username (`GET /identity/accounts?prefix=`), puis `POST /invitations`. Messages pour `ALREADY_PARTICIPANT`, `INVITATION_ALREADY_EXISTS` et `PLAYLIST_ENDED`.
  - Le bouton « Invitations » de l'accueil ouvre les invitations reçues (E8, `GET /playlists/invitations`), avec « Accepter », « Refuser » et « Voir ». Après « Accepter », ouvrir la playlist.

### APP-12 · Participants
**S · dépend de APP-9**
- **Écrans** : E15
- **Constat** : `UserGestionPlaylist` (liste, privilège, retrait) existe mais n'est ouvert nulle part, sauf dans son aperçu Xcode. L'owner n'est pas affiché.
- **Pas exigé par le sujet** : on le garde ou on le retire selon le point 2 du [plan à valider](../description-metier.md#à-valider-par-léquipe).
- **À faire** : l'ouvrir depuis l'en-tête de l'Event et du Mix, pour tous les membres. Afficher l'owner. N'afficher le privilège et le retrait qu'à l'owner (sinon l'API répond `403`). Toucher un nom ouvre son profil (E20, [APP-17](#app-17--profil)).

### APP-13 · Event (VOTE) : licences, position et lecteur
**M · dépend de APP-4, API-9**
- **Écrans** : E12, E14
- **Constat** :
  - `httpAddTrack` envoie seulement `videoId`, sans position : un participant reçoit `OUTSIDE_PLAYLIST_ZONE`.
  - Le lecteur (`CollectionView` dans `Player/YouTubeControls.swift`) joue **10 vidéos YouTube écrites en dur**, pas le classement de l'événement.
  - `POST /tracks/:id/played` n'est jamais appelé, donc le classement ne se vide jamais.
- **À faire** :
  - Envoyer la position sur l'ajout, le vote et le retrait de vote quand la licence l'exige : toujours aujourd'hui, seulement pour « Sur place et à l'heure » une fois [API-9](api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote) fait.
  - Lecteur affiché pour l'owner seulement (son appareil diffuse) : il joue la première musique du classement et, à la fin ou sur « Suivante », appelle `played` puis passe à la suivante.
  - Pas de suppression de musique dans un Event, ni d'affichage de la musique en cours pour les autres membres : le sujet ne les demande pas (voir le plan, [Ce que le plan ne fait pas](../description-metier.md#ce-que-le-plan-ne-fait-pas)).
  - Fusionner `CollectionView` et `MixCollectionView`, presque identiques, en un seul lecteur qui reçoit sa liste de musiques.
  - Retirer `.id(playlist)` de la liste : il reconstruit toute la liste à chaque vote, et le fera à chaque événement temps réel ([APP-15](#app-15--temps-réel-sse)).
  - Partager avec `MixView` la recherche de musique (barre, résultats, ajout), aujourd'hui écrite deux fois.

### APP-14 · Mix (EDITOR) : conflits et droits
**S · dépend de APP-3**
- **Écrans** : E13
- **Constat** :
  - Un conflit de déplacement s'affiche « Erreur serveur : 409 ». Le rechargement après chaque déplacement est déjà là.
  - La suppression est proposée à tout le monde.
- **À faire** :
  - Message explicite pour `TRACK_VERSION_CONFLICT` : « Quelqu'un a déplacé cette musique en même temps, la liste a été rechargée ».
  - Ne proposer la suppression qu'à l'owner, aux participants privilégiés et à l'auteur de la musique.
  - Identifier les lignes par l'id de la musique et non par leur position (`ForEach($playlist.enumerated(), id: \.offset)`). Sinon, après un déplacement ou une suppression, SwiftUI associe les lignes à la mauvaise musique.

### APP-15 · Temps réel (SSE)
**L · dépend de APP-13, APP-14**
- **Écrans** : E12, E13
- **Constat** : l'app n'ouvre jamais `GET /playlists/:id/events`, alors que le sujet décrit les deux services en temps réel.
- **À faire** :
  - Lire le flux avec `URLSession.bytes(for:)` et décoder les lignes `data:`.
  - Appliquer `track.added`, `track.votes_changed`, `track.moved`, `track.played` et `track.removed`.
  - Recharger `GET /tracks` puis rouvrir le flux au retour au premier plan, et après plus de 25 s sans heartbeat.
  - La marche à suivre est dans `ROUTES.md`, section « Temps réel ».
- **Fini quand** : sur deux simulateurs, un vote ou un déplacement apparaît sur l'autre sans action de sa part.

### APP-16 · Connexion Google
**M · dépend de APP-1, D6**
- **Écrans** : E1
- **Constat** : aucun SDK. Sujet V.5 : la connexion par réseau social est obligatoire dans l'app.
- **À faire** :
  - Suivre `music-room-api/docs/OAUTH.md` : SDK GoogleSignIn en Swift Package, clés `GIDClientID` et `GIDServerClientID`, schéma d'URL, bouton, puis `POST /identity/google`.
  - Mettre les client ID dans un `.xcconfig` non versionné et ajouter `Secrets.example.xcconfig` (D6).
  - Gérer `409 EMAIL_ALREADY_EXISTS` avec le message de [API-11](api.md#api-11--lier-un-compte-google-à-un-compte-existant).
  - « Mot de passe oublié ? » reste proposé à tous : avant la connexion, l'app ne sait pas si un username est celui d'un compte Google. Pour un compte Google, l'API répond comme pour les autres, sans envoyer de code.

### APP-17 · Profil
**M · dépend de API-10**
- **Écrans** : E17, E18, E20
- **Constat** : `ProfileView` affiche un pseudo et des amis en dur. `EditProfileView` affiche « Hello, World! ».
- **À faire** :
  - Afficher et modifier son profil (les trois niveaux et les préférences musicales).
  - Afficher le profil d'un autre compte (E20), filtré par l'API, depuis la recherche et la liste d'amis (E19), et depuis les participants (E15) si l'écran est gardé.
  - Sur E20 : « Ajouter en ami » ou « Retirer des amis », selon `isFriend` ([API-10](api.md#api-10--profil-utilisateur)).
  - « Se déconnecter » dans E17, retiré de l'accueil.

### APP-18 · Amis
**M · dépend de API-12**
- **Écrans** : E19, E20
- **À faire** :
  - Chercher un compte par son username. Toucher un résultat ouvre son profil (E20), d'où part la demande.
  - Voir les demandes reçues, avec le username de l'émetteur : accepter ou refuser.
  - Voir la liste d'amis. Retirer un ami depuis son profil (E20).
  - Pas de liste des demandes envoyées : le sujet ne la demande pas (plan, point 7 de [À valider](../description-metier.md#à-valider-par-léquipe)).
  - Le bouton « Ajouter un ami » de `ProfileView` existe déjà, sans action.

### APP-19 · Lier Google depuis le profil
**S · dépend de API-11, APP-16, APP-17**
- **Écrans** : E17
- **À faire** : un bouton « Lier mon compte Google » dans le profil, si `googleLinked` vaut `false` (connexion Google puis `POST /identity/google/link`). Afficher « Compte Google lié » sinon.

### APP-20 · Tests unitaires
**M · dépend de APP-1**
- **Écrans** : —
- **Constat** : `MusicRoom.xctestplan` n'a aucune cible de test. Sujet V.8 : des tests pour chaque couche.
- **À faire** : une cible XCTest qui teste :
  - le décodage des modèles, à partir de JSON tirés de `ROUTES.md` ;
  - le décodage des erreurs et la table des messages ;
  - le décodage des événements SSE ;
  - la construction des requêtes du client (URL, headers).

  Pas de tests d'interface.

---

## Volontairement hors périmètre

Ces points ne sont pas demandés par le sujet, ou ont une parade plus simple. Ne pas les ajouter sans en reparler.

| Écarté | Pourquoi |
| --- | --- |
| Upload d'image de couverture | Pas dans le sujet : on retire le sélecteur |
| Passe de refactoring de l'app à part | La duplication se traite dans les tickets qui touchent chaque écran |
| Réécriture de l'app (MVVM, etc.) | On migre écran par écran vers le client API |
| Tests d'interface iOS, CI de l'app | Coût élevé (runner macOS avec Xcode 26.2), peu de valeur pour l'évaluation |
| Ce que le plan des écrans ne fait pas : supprimer une musique dans un Event, lister les invitations et les demandes d'ami envoyées, montrer la musique en cours, modifier une playlist, filtres, notifications… | Pas exigé par le sujet. La liste complète et les raisons sont dans [Ce que le plan ne fait pas](../description-metier.md#ce-que-le-plan-ne-fait-pas) |
