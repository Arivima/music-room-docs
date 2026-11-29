# ADR-0023 - Adresse du back réglable dans l'app

| Champ | Valeur |
| --- | --- |
| Statut | Proposée |
| Date | 2026-11-28 |
| Décideurs | À compléter |
| Sujet | V.5 |
| Domaine | archi |
| Services | app |
| Features | — |

## Contexte

- L'adresse du back-end doit être configurable dans l'app, pour les tests (V.5).
- Aujourd'hui, `http://localhost:3000/api/v1` est écrit en dur dans 11 fichiers Swift.

## Décision

**Proposée** :

- L'adresse se modifie **dans l'app**, avec un champ accessible depuis l'écran d'accueil. Elle est enregistrée dans `UserDefaults`, vaut `localhost` par défaut, et un bouton la teste avec `/health`.
- Le HTTP vers le réseau local est autorisé (`NSAllowsLocalNetworking`).

## Alternatives envisagées

| Option | Pourquoi elle n'est pas proposée |
| --- | --- |
| Configuration de build (`.xcconfig`, schémas Xcode) | Changer d'adresse demande de recompiler. Le sujet dit « configurable sur l'application » |

## Conséquences

- Le correcteur peut pointer l'app vers sa propre machine sans ouvrir Xcode.
- L'app doit afficher un message clair si l'adresse ne répond pas.

## Dans le code

Tickets APP-1, APP-2.
