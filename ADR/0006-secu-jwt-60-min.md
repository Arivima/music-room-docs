# ADR-0006 - JWT de 60 minutes, routes protégées par défaut

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-06-13 |
| Décideurs | tbellavia (auteur des commits) |
| Sujet | V.6 |
| Domaine | secu |
| Services | backend, api |
| Features | — |

## Contexte

- Un utilisateur authentifié ne doit accéder qu'à ses données. Il faut prévoir le vol de session (V.6).
- Le client est une app native, pas un navigateur.

## Décision

- Nous authentifions avec un **JWT** signé (`JWT_SECRET`), valable **60 minutes**, **sans refresh token**. Le contenu du token est `{ sub, username }`.
- Le même token est délivré quelle que soit la façon de se connecter (mot de passe, code, Google).
- Un **guard global** protège toutes les routes. Une route publique doit être marquée `@Public()`.

## Alternatives envisagées

> **À compléter** : par exemple des sessions côté serveur, ou un refresh token. Pourquoi elles ont été écartées.

## Conséquences

- Pas d'état de session sur le serveur.
- Oublier `@Public()` ferme une route au lieu de l'ouvrir.
- Pas de révocation : un token volé reste valable jusqu'à 60 min, même après un reset du mot de passe.
- L'utilisateur doit se reconnecter toutes les heures, et l'app doit gérer le `401` (ticket APP-1).
- En mode dev, les tokens valent 30 jours (`dev: true`) et sont refusés hors de ce mode ([ADR-0005](0005-archi-docker-modes.md)).

## Dans le code

- `src/identity/identity.module.ts` (`expiresIn: '60m'`), `src/identity/application/access-token.ts`, `src/interface/http/guards/jwt-auth.guard.ts`, `src/interface/http/decorators/public.decorator.ts`
- Commits `69742c8`, `5f773b0` (guard, 2026-06-14)
