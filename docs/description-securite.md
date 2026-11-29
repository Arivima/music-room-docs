# Sécurité

Les risques de sécurité du projet, les protections en place, ce qui manque, et la conformité avec le sujet.
Légende : ✅ en place · 🟡 partiel, ou risque assumé · ❌ manque.

## Ce que demande le sujet

| Exigence | État | Détail |
| --- | --- | --- |
| Un utilisateur authentifié accède à ses données, pas à celles des autres (V.6) | ✅ | Voir [Accès aux données d'autrui](#risques-et-parades) |
| Des mécanismes contre les comportements malveillants : brute-force, vol de session… (V.6) | 🟡 | Pas encore de limitation du débit (API-13) |
| Identifier les autres risques et expliquer les parades possibles (V.6) | 🟡 | Ce document, à vérifier une fois API-13 faite (DOC-1) |
| Chaque action de l'app génère un log côté back-end, avec plateforme, appareil et version (V.6) | ❌ | Les logs existent, sans ces trois informations (API-14, APP-1, [ADR-0024](ADR/0024-secu-logs-actions-app.md)) |
| Identifiants, clés et variables d'environnement dans un `.env` ignoré par git (V.8) | ✅ | `.env` exclu par le `.gitignore` de l'API. Rien de secret dans l'app pour l'instant ([ADR-0026](ADR/0026-secu-ids-google-hors-git.md)) |

## Protections en place

### API

- **Mots de passe** hachés avec bcrypt (`BCRYPT_SALT_ROUNDS`). Mot de passe fort exigé : 12 à 72 caractères, avec minuscule, majuscule, chiffre et symbole.
- **JWT** signé avec `JWT_SECRET`, valable 60 minutes. Toutes les routes sont protégées, sauf celles marquées `@Public()` ([ADR-0006](ADR/0006-secu-jwt-60-min.md)).
- **Validation stricte des requêtes** : un champ inconnu est refusé (`UNKNOWN_FIELD`), le body est limité à 100 ko, les identifiants dans l'URL doivent être des UUID.
- **Codes à 6 chiffres** (validation de l'email, mot de passe oublié) : valables 15 minutes, 5 essais par code, un nouveau code par minute au plus. Le code de reset est à usage unique et stocké haché ([ADR-0007](ADR/0007-secu-codes-otp-email.md)).
- **Énumération de comptes limitée** : « mot de passe oublié » répond toujours de la même façon, et `login` donne la même erreur pour un username inconnu, un mauvais mot de passe ou un compte Google. Voir les limites dans [Risques et parades](#risques-et-parades).
- **Connexion Google** : l'API vérifie elle-même la signature, l'émetteur, le destinataire, l'expiration et l'email vérifié du token ([ADR-0008](ADR/0008-secu-google-id-token.md)).
- **Accès aux données** : une playlist privée est réservée à ses membres, une demande d'ami ne peut être traitée que par son destinataire ou son émetteur, et l'API calcule elle-même les droits de chacun.
- **Garde-fous de configuration** : l'API refuse de démarrer avec `E2E_MODE=true` en production, et les tokens des comptes de développement sont refusés hors du mode dev.
- **Logs sans données sensibles** : jamais de mot de passe, de code, de JWT, d'email, de body ni de query string ([ADR-0009](ADR/0009-secu-logs-sans-donnees-perso.md)).

### App

- Le token est stocké dans le **Keychain** ([ADR-0020](ADR/0020-secu-token-keychain.md)).

## Risques et parades

| Risque | Parade | État |
| --- | --- | --- |
| Brute-force sur la connexion | Limitation du débit par IP sur les routes publiques | ❌ API-13 |
| Brute-force des codes à 6 chiffres | 5 essais par code, un code par minute, expiration en 15 minutes | ✅ |
| Vol de session | Token court (60 minutes), stocké dans le Keychain, jamais écrit dans les logs | 🟡 l'app affiche le token dans la console (APP-8) |
| Token impossible à révoquer | Durée courte, rotation du secret en cas de fuite. Refresh token et révocation : hors périmètre | 🟡 assumé |
| Interception du trafic (HTTP sans TLS) | Reverse proxy TLS en production. En local, HTTP seulement | 🟡 assumé |
| Fuite de la base de données | Mots de passe hachés avec bcrypt, codes de reset hachés | 🟡 le code de validation de l'email est stocké en clair (API-15) |
| Énumération de comptes | Réponses identiques sur « mot de passe oublié » et `login` | 🟡 assumé : `register` signale un username ou un email déjà pris, `verify/resend` distingue un username inconnu d'un compte déjà actif, et `GET /identity/accounts` liste les comptes actifs à tout utilisateur connecté (pour pouvoir inviter) |
| Injection SQL | Requêtes paramétrées par l'ORM | ✅ |
| Champs inattendus dans une requête | Validation stricte, champs inconnus refusés | ✅ |
| Déni de service | Body limité à 100 ko, 200 musiques par playlist au plus, limitation du débit | 🟡 pas de limitation du débit (API-13). La recherche musicale, publique, relaie chaque requête vers YouTube (API-2) |
| Accès aux données d'autrui | Droits calculés par l'API à chaque requête | ✅ |
| Participant retiré encore connecté au flux temps réel | Les droits sont vérifiés à l'ouverture du flux : il reçoit les événements jusqu'à sa reconnexion | 🟡 assumé ([ADR-0015](ADR/0015-archi-temps-reel-sse.md)) |
| Position falsifiée par l'app | La position est déclarée par le client, le serveur ne peut pas la vérifier | 🟡 assumé ([ADR-0012](ADR/0012-metier-vote-sur-place.md)) |
| Dépendance non officielle `ytmusic-api` | Peut cesser de fonctionner si YouTube change. Une panne doit donner `503`, pas `500` | 🟡 API-3 |
| Secrets dans git | `.env` ignoré par git, identifiants Google de l'app hors de git | ✅ API, 🟡 app à faire avec APP-16 |
| Mauvaise configuration en production | Refus de démarrer en mode e2e, tokens de développement refusés | ✅ |

## Décisions liées

[ADR-0006](ADR/0006-secu-jwt-60-min.md) (JWT), [ADR-0007](ADR/0007-secu-codes-otp-email.md) (codes par email), [ADR-0008](ADR/0008-secu-google-id-token.md) (Google), [ADR-0009](ADR/0009-secu-logs-sans-donnees-perso.md) (logs), [ADR-0020](ADR/0020-secu-token-keychain.md) (Keychain), [ADR-0024](ADR/0024-secu-logs-actions-app.md) (logs par action, proposée), [ADR-0026](ADR/0026-secu-ids-google-hors-git.md) (identifiants Google, proposée).
