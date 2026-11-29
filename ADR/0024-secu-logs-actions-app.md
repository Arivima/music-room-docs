# ADR-0024 - Une action de l'app = une requête loguée

| Champ | Valeur |
| --- | --- |
| Statut | Proposée |
| Date | 2026-11-28 |
| Décideurs | À compléter |
| Sujet | V.6 |
| Domaine | secu |
| Services | backend, api, app |
| Features | — |

## Contexte

- Toute action sur l'app doit générer des logs côté back-end, avec la plateforme, l'appareil et la version de l'app (V.6).
- [ADR-0009](0009-secu-logs-sans-donnees-perso.md) logue une ligne par requête, sans ces trois informations.

## Décision

**Proposée** :

- Une action = une requête.
- L'app envoie `X-Client-Platform`, `X-Client-Device` et `X-Client-Version` avec chaque requête, et la ligne de log les ajoute.
- Pas de route `/logs` pour les actions purement locales.

## Alternatives envisagées

| Option | Pourquoi elle n'est pas proposée |
| --- | --- |
| Une route `POST /logs` pour remonter aussi les actions locales (lecture, pause, navigation) | Plus de code des deux côtés, alors que toutes les actions métier passent déjà par l'API |
| Lire le `User-Agent` | Son format n'est pas maîtrisé, et il ne contient pas le modèle de l'appareil |

## Conséquences

- Une seule ligne par action, cherchable avec `grep`.
- Les actions qui n'envoient pas de requête ne sont pas loguées. Dans le [plan des écrans](../description-metier.md#à-valider-par-léquipe), ce sont : se déconnecter, enregistrer l'adresse du serveur, mettre en pause ou relancer un lecteur, passer à la musique suivante dans un Mix, et ouvrir un écran qui ne charge rien. À assumer en soutenance, ou à couvrir avec `POST /logs`.
- Les headers sont déclarés par le client : le serveur ne peut pas les vérifier.

## Dans le code

Tickets API-14, APP-1.
