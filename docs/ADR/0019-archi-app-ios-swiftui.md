# ADR-0019 - App iOS native en SwiftUI

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-05-25 |
| Décideurs | cardiox12 (auteur du commit) |
| Sujet | IV.2, V.5 |
| Domaine | archi |
| Services | app |
| Features | — |

## Contexte

- L'app peut être faite pour Android ou iOS, avec la technologie de son choix (IV.2).
- L'app n'est qu'une télécommande du back-end (V.5).

## Décision

Nous développons une **app iOS native en SwiftUI** (cible iOS 26.2), sans dépendance externe pour l'instant.

## Alternatives envisagées

> **À compléter** : par exemple Android, React Native, Flutter, UIKit. Pourquoi elles ont été écartées.

## Conséquences

- Accès direct aux API du système : CoreLocation, Keychain, MapKit, WebKit.
- Un Mac avec Xcode 26.2 est nécessaire pour contribuer, et l'app ne tourne que sur iOS 26.2 ou plus récent.
- Le bonus web responsive demanderait un second client complet (voir `_bonus-optimisations-optionnelles.md`).

## Dans le code

- Dépôt `music-room-app`, `MusicRoom.xcodeproj` (`IPHONEOS_DEPLOYMENT_TARGET = 26.2`)
- Commit `4ba2e4b` (Initial Commit)
