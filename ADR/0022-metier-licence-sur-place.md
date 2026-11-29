# ADR-0022 - Présence sur place en licence optionnelle

| Champ | Valeur |
| --- | --- |
| Statut | Proposée (remplacerait [ADR-0012](0012-metier-vote-sur-place.md)) |
| Date | 2026-11-28 |
| Décideurs | À compléter |
| Sujet | V.2.1 |
| Domaine | metier |
| Services | backend, api, app |
| Features | VOTE |

## Contexte

- [ADR-0012](0012-metier-vote-sur-place.md) impose la présence sur place à toute playlist VOTE.
- Le sujet dit : par défaut, tout le monde vote. La présence à un lieu et à une heure n'est imposée qu'avec la bonne licence (V.2.1).

## Décision

**Proposée** :

- Nous ajoutons une troisième licence, réservée aux VOTE (nom à choisir, par exemple `ON_SITE`). La position, l'adresse, le début et la fin y sont obligatoires, et les participants doivent respecter la règle des 500 m et la période.
- Avec `EVERYONE` et `INVITED_ONLY`, une VOTE n'impose plus la présence : la position y devient facultative.

## Alternatives envisagées

| Option | Pourquoi elle n'est pas proposée |
| --- | --- |
| Garder ADR-0012 et la justifier en soutenance | Un correcteur qui teste la licence par défaut à distance verra son vote refusé |
| Un booléen `onSite` combinable avec `INVITED_ONLY` | Le sujet présente les trois cas comme trois licences distinctes |

## Conséquences

- Conforme au sujet.
- Gros changement : domaine, création, join, listes, données de démo, tests e2e et app.
- Si elle est acceptée, ADR-0012 passe en « Remplacée par ADR-0022 ».

## Dans le code

Tickets API-9, APP-6, APP-13.
