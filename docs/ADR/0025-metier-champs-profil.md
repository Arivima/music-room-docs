# ADR-0025 - Profil : champs fixes sur trois niveaux

| Champ | Valeur |
| --- | --- |
| Statut | Proposée |
| Date | 2026-11-28 |
| Décideurs | À compléter |
| Sujet | V.1 |
| Domaine | metier |
| Services | backend, api, database, app |
| Features | — |

## Contexte

- Le profil doit avoir des informations publiques, des informations réservées aux amis, des informations privées et des préférences musicales, toutes modifiables (V.1).
- Aujourd'hui, le compte n'a aucun de ces champs, et `GET /identity/profile` est un bouchon.
- Les constantes `FIRST_NAME_*` et `LAST_NAME_*` existent déjà dans `src/shared/constants.ts`.

## Décision

**Proposée** : des champs fixes par niveau. L'API filtre ce qu'elle renvoie selon l'amitié entre les deux comptes.

| Niveau | Champs |
| --- | --- |
| Public | `bio`, `musicPreferences` (liste fermée de genres) |
| Amis | `firstName`, `lastName` |
| Privé | `email` (en lecture seule), `birthDate` |

> **À compléter** : valider les champs et la liste des genres.

## Alternatives envisagées

| Option | Pourquoi elle n'est pas proposée |
| --- | --- |
| Visibilité réglable champ par champ | Plus complexe, et non demandé par le sujet |
| Préférences musicales en texte libre | Ne permet pas de retrouver les goûts communs, et se saisit moins vite qu'une liste |

## Conséquences

- Les trois niveaux et les préférences musicales couvrent le sujet.
- La liste des genres doit être figée et partagée entre l'API et l'app.
- Voir le profil d'un autre compte dépend des amitiés, qui sont dans le module `social`.

## Dans le code

Tickets API-10, APP-17.
