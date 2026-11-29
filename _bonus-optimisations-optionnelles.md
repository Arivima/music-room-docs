# Bonus et optimisations

Ce document répond à deux questions :

1. Quels bonus seraient les moins coûteux sur ce code, une fois la partie obligatoire finie.
2. Quelles optimisations valent la peine.

Les actions qui en découlent sont des tickets du [backlog](backlog/README.md).

---

## 1. Bonus : du moins coûteux au plus coûteux

> Les bonus ne sont évalués que si la partie obligatoire est **parfaite** (sujet, chapitre VI). Ne pas en commencer un avant la fin de [README.md](backlog/README.md).

Les efforts sont des ordres de grandeur, estimés à partir du code actuel.

| Rang | Bonus | Effort | Pourquoi |
| --- | --- | --- | --- |
| 1 | Abonnement gratuit / payant (VI.3) | S à M | Le code s'y prête déjà (détail plus bas) |
| 2 | IoT (VI.2) | M | La variante la moins chère réutilise la position des playlists VOTE |
| 3 | Mode hors ligne (VI.4) | M en lecture seule, L avec modification | La synchronisation entre en conflit avec les règles métier |
| 4 | Web responsive (VI.1) | L | C'est un second client complet |

### 1. Abonnement gratuit / payant (VI.3) · S à M

Le sujet ne demande pas de paiement. Il demande que l'utilisateur puisse **passer d'une offre à l'autre**, et que certaines fonctions soient réservées à l'offre payante (il cite le Music Playlist Editor).

- **API** :
  - un champ `plan` (`FREE` ou `PREMIUM`) sur le compte, et une route pour en changer ;
  - une vérification dans `CreatePlaylistUseCase` : seule l'offre payante crée une playlist EDITOR ;
  - le module playlist lit déjà les comptes par un port (`src/playlist/application/ports/account-directory.ts`), et les refus passent déjà par des codes d'erreur (un nouveau code, par exemple `PREMIUM_REQUIRED`).
- **App** : l'offre affichée dans le profil avec un bouton pour en changer, et un message sur le nouveau code.
- **À décider** : ce que l'offre gratuite limite. Le plus simple et le plus fidèle au sujet est de réserver la création d'un Mix.

### 2. IoT (VI.2) · M

Le sujet : quand on approche d'un événement public, recevoir automatiquement ses informations, avec « un mécanisme comme iBeacon ».

- **La variante la moins chère** réutilise ce qui existe. Les playlists VOTE ont une position et une zone de 500 m, et `GET /playlists/events` trie déjà par distance. Une surveillance de zone iOS (`CLMonitor`) sur les événements proches peut déclencher une notification locale « Une soirée publique est à côté », qui ouvre l'écran de détail. Côté API, rien à ajouter.
- **Un vrai iBeacon** demande un émetteur (une balise, ou un second iPhone qui émet avec CoreBluetooth) et un champ qui associe une balise à une playlist. Le simulateur ne le reproduit pas.
- **Risque** : un correcteur peut juger que le géorepérage n'est pas de l'IoT. Prévoir l'argument, ou une démo avec un second iPhone qui émet.

### 3. Mode hors ligne (VI.4) · M en lecture seule, L avec modification

- **Lecture hors ligne** : garder les dernières playlists et musiques consultées, les afficher sans réseau avec un bandeau « hors ligne », et tout recharger au retour du réseau. Faisable : le template Core Data est déjà dans le projet, et les écrans rechargent déjà tout depuis l'API.
- **Modifier hors ligne** est une autre affaire. La plupart des actions dépendent d'un état serveur qui change en temps réel :
  - les votes sur place supposent d'être à 500 m maintenant ;
  - les déplacements dans l'Editor portent une version ;
  - les soirées ont une heure de fin.

  À la synchronisation, presque tout entrerait en conflit. Le sujet prévient lui-même que c'est le point dur.
- **Si ce bonus est retenu** : lecture seule. L'argument tient en soutenance : le serveur est la source de vérité (V.3), et les actions dépendent de la présence et de l'heure.

### 4. Web responsive (VI.1) · L

C'est un second client complet à écrire. L'API est prête pour l'essentiel, avec trois obstacles :

- **CORS** n'est pas activé, alors qu'un navigateur en a besoin.
- **Le flux temps réel** : l'`EventSource` d'un navigateur ne peut pas envoyer le header `Authorization`. Il faudrait lire le flux avec `fetch`, ou changer l'authentification du flux.
- **La connexion Google web** est un autre flux que celui d'iOS (autre client OAuth, redirections).

---

## 2. Optimisations

### API : peu à faire, et seulement après mesure

Le code est bien fait de ce point de vue :

- **Pas de requête en boucle.** Les listes chargent leurs données en une requête par table. Par exemple, `ListTracksUseCase` charge tous les votes d'une playlist en une requête (`findByTracks` avec `In(...)`), et les usernames des owners sont chargés en une fois (`findByIds`).
- **Les index correspondent aux requêtes** : clé primaire `(track_id, account_id)` des votes, index unique partiel `(playlist_id, video_id)` des musiques en attente, index `(owner_id, created_at)` et `begin_at` des playlists.
- **Les accès concurrents sont gérés par la base** (contraintes, mise à jour conditionnelle sur la version), plutôt que par des relectures.

Les deux vrais points sont déjà en tickets :

| Point | Effet | Ticket |
| --- | --- | --- |
| Client YouTube réinitialisé à chaque recherche et à chaque ajout | Latence sur deux actions fréquentes | [API-3](backlog/api.md#api-3--client-youtube--initialisé-à-chaque-requête-une-panne-donne-500) |
| bcrypt synchrone (`compareSync`) | Chaque connexion bloque Node pour tous les utilisateurs | [API-4](backlog/api.md#api-4--bcrypt-synchrone) |

Deux points restent possibles mais mineurs. **À ne faire que si le test de charge ([DOC-3](backlog/api.md#doc-3--test-de-charge-reproductible)) les désigne**, car avec 200 musiques maximum par playlist, l'effet sera probablement invisible :

- compter les votes en SQL (`GROUP BY track_id`) au lieu de charger toutes les lignes de vote ;
- filtrer les playlists terminées en SQL dans `findPublic`, au lieu de les filtrer en mémoire.

### App : beaucoup à factoriser, peu de performance pure

**Duplication**

| Ce qui est dupliqué | Traité par |
| --- | --- |
| 26 appels `URLSession` copiés-collés dans 11 fichiers, avec la même gestion d'erreur | [APP-1](backlog/app.md#app-1--un-client-api-unique), [APP-3](backlog/app.md#app-3--messages-derreur-à-partir-des-codes-de-lapi) |
| Trois structures pour le même objet playlist de l'API (`Playlist` et `Event` dans `HomeView`, `PlaylistType` pour l'affichage), alors que l'API renvoie le même format pour toutes ses listes | [APP-1](backlog/app.md#app-1--un-client-api-unique) |
| Deux lecteurs presque identiques, `CollectionView` et `MixCollectionView` (une centaine de lignes chacun, dans `Player/YouTubeControls.swift`) | [APP-13](backlog/app.md#app-13--event-vote--licences-position-et-lecteur) |
| La même recherche de musique (barre, résultats, ajout) dans `EventView` et `MixView` | [APP-13](backlog/app.md#app-13--event-vote--licences-position-et-lecteur), [APP-14](backlog/app.md#app-14--mix-editor--conflits-et-droits) |

**Deux problèmes de listes SwiftUI**, qui touchent l'affichage plus que la vitesse :

- **`MixView` identifie les lignes par leur position** (`ForEach($playlist.enumerated(), id: \.offset)`). Après un déplacement ou une suppression, SwiftUI associe les lignes à la mauvaise musique : animations fausses, état attaché à la mauvaise ligne. Il faut identifier par l'id de la musique ([APP-14](backlog/app.md#app-14--mix-editor--conflits-et-droits)).
- **`EventView` reconstruit toute la liste à chaque changement** : `.id(playlist)` sur la liste en change l'identité à chaque vote, ce qui fait perdre animations et position de défilement. Avec le temps réel, ça arrivera à chaque événement reçu ([APP-13](backlog/app.md#app-13--event-vote--licences-position-et-lecteur)).

**Règle** : traiter la duplication au fil des tickets qui touchent chaque écran, pas dans une passe de refactoring à part.
