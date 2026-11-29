# ADR-0009 - Une ligne de log par requête, sans donnée personnelle

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-11-07 |
| Décideurs | tbellavia (auteur du commit) |
| Sujet | V.6 |
| Domaine | secu |
| Services | backend |
| Features | — |

## Contexte

- Toute action sur l'app doit générer des logs côté back-end (V.6).
- Les logs ne doivent pas exposer de secrets ni de données personnelles.

## Décision

Nous loguons avec le seul `Logger` de NestJS :

- une ligne par requête : méthode, chemin, statut, code d'erreur, durée, compte ;
- un événement par écriture réussie, dans les use-cases ;
- les erreurs 500, avec leur stack.

Jamais de mot de passe, d'OTP, de JWT, d'email, de body ni de query string : on logue des ids.

## Alternatives envisagées

> **À compléter** : par exemple une bibliothèque de logs (pino, winston) ou des logs structurés en JSON. Pourquoi elles ont été écartées.

## Conséquences

- Chaque erreur métier apparaît une seule fois : le filtre d'erreurs transmet son code à la ligne de requête par `res.locals`.
- Le format `clé=valeur` se cherche avec `grep`.
- La plateforme, l'appareil et la version d'app manquent (ticket API-14, [ADR-0024](0024-secu-logs-actions-app.md)).
- Les logs ne sont ni stockés ni agrégés : ils restent dans la sortie du conteneur.

## Dans le code

- `src/interface/http/middleware/request-logger.middleware.ts`, `src/interface/http/filters/http-exception.filter.ts`, `src/main.ts` (niveaux selon le mode), section « Logging » du README
- Commit `11fdfb0`
