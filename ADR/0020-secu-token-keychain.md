# ADR-0020 - Token stocké dans le Keychain

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-11-11 |
| Décideurs | fullife32 (auteur des commits) |
| Sujet | V.6 |
| Domaine | secu |
| Services | app |
| Features | — |

## Contexte

- Il faut prévoir le vol de session (V.6).
- L'app garde le JWT d'un lancement à l'autre.

## Décision

- Nous stockons le JWT dans le **Keychain** (`kSecClassGenericPassword`, accessible quand l'appareil est déverrouillé), via `KeychainManager`.
- `AuthManager` expose à l'app l'état connecté ou déconnecté.

## Alternatives envisagées

> **À compléter** : par exemple `UserDefaults`, que `docs/OAUTH.md` déconseille. Pourquoi il a été écarté.

## Conséquences

- Le token est chiffré par le système, et accessible seulement quand l'appareil est déverrouillé.
- `print(token)` dans `saveToken` écrit le token dans la console (ticket APP-8).
- Un token expiré reste stocké, et l'app se croit encore connectée (ticket APP-1).

## Dans le code

- `MusicRoom/Security/KeychainManager.swift`, `MusicRoom/Security/AuthManager.swift` (branche `front/home`)
- Commits `7d551db`, `392098e` (`AuthManager`, 2026-11-16)
