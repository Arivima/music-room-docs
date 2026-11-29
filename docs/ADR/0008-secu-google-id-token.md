# ADR-0008 - Google par id_token, sans liaison automatique

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-11-12 |
| Décideurs | Tony Bellavia (auteur du commit) |
| Sujet | V.1, V.5 |
| Domaine | secu |
| Services | backend, api, app |
| Features | — |

## Contexte

L'inscription et la connexion par Facebook ou Google sont obligatoires, et doivent être implémentées dans l'app mobile (V.1, V.5).

## Décision

- Nous prenons en charge **Google seulement**.
- L'app obtient un `id_token` avec le SDK Google Sign-In et l'envoie à `POST /identity/google`.
- L'API vérifie le token (signature, émetteur, expiration, destinataire, email vérifié) et renvoie son propre JWT.
- La première connexion crée le compte, avec un username tiré de l'email.
- Le compte est retrouvé ensuite par l'identifiant Google (`sub`), pas par l'email.
- Pas de liaison automatique avec un compte local qui a le même email : l'API répond `409`.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Lier automatiquement par email | Un compte local a pu être créé avec cet email par quelqu'un qui ne le possède pas (commentaire dans `sign-in-with-google.usecase.ts`) |
| Flux OAuth par redirection géré par l'API | L'app n'ouvre aucune page de l'API, et le client secret n'est jamais dans l'app (`docs/OAUTH.md`) |

> **À compléter** : pourquoi pas Facebook.

## Conséquences

- Aucun secret dans l'app, et un seul type de JWT pour toute la suite.
- Un compte Google n'a pas de mot de passe : `login`, `verify` et `password/forgot` ne le concernent pas.
- Un utilisateur déjà inscrit par email ne peut pas utiliser Google tant que la liaison n'existe pas (V.1, ticket API-11).
- Rien n'est encore branché dans l'app (ticket APP-16).

## Dans le code

- `src/identity/application/use-cases/sign-in-with-google/`, `src/identity/infrastructure/google/`, `docs/OAUTH.md`
- Commit `8397299` (PR #1)
