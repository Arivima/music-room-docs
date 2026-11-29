# Évaluation

Pour l'évaluateur : lancer le projet en 4 étapes, puis trouver la réponse à chaque partie du sujet.
Pour installer le projet afin de travailler dessus, voir plutôt [Installer et lancer](README.md#installer-et-lancer).

## Lancer le projet

Il faut une machine avec Docker et `make` (les commandes ci-dessous sont celles d'un Mac), et un iPhone sur le même Wi-Fi, sur lequel l'équipe a installé l'app.

1. Mettre le `.env` fourni par l'équipe dans `music-room-api/`.
2. Lancer l'API : `cd music-room-api && make start`. Elle répond sur `http://localhost:3000/api/v1/health`.
3. Remettre les données de démo à l'heure : `make seed`. Comptes `demo.owner` et `demo.guest`, avec le mot de passe donné par l'équipe.
4. Sur l'iPhone, ouvrir Music Room et régler l'adresse du serveur sur `http://<IP du Mac>:3000/api/v1`. Pour avoir l'IP du Mac : `ipconfig getifaddr en0`.

Les soirées de démo sont placées à 42 Paris. Ailleurs, mettre sa position dans `SEED_LATITUDE` et `SEED_LONGITUDE` du `.env` avant l'étape 3.

## Où trouver les réponses

| Partie du sujet | Où regarder |
| --- | --- |
| Le sujet | [en.subject.pdf](en.subject.pdf) (version 6) |
| Toutes les exigences, cochées ou non | [description-sujet.md](description-sujet.md) |
| À quoi sert l'app, comment elle marche | [description-metier.md](description-metier.md) |
| Architecture et choix techniques (IV, V.3, V.4) | [description-architecture.md](description-architecture.md), [ADR/](ADR/README.md) |
| Documentation de l'API (V.4) | [`music-room-api/docs/ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) |
| Sécurité (V.6) | [description-securite.md](description-securite.md) |
| Travail en équipe, usage de l'IA (V.8, II) | [description-equipe.md](description-equipe.md) |
| Tests et intégration continue (V.8) | [CONTRIBUTING.md](CONTRIBUTING.md#tester) |
