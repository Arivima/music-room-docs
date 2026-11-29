# Conformité au sujet

Ce document est la source de vérité sur l'avancement et la conformité avec les exigences du sujet.
- version du sujet : 6 ([en.subject.pdf](en.subject.pdf))
- dernière mise à jour : 
  - API `main` commit `d3c761b` 26/11/2026 
  - App `front/home` commit `3943101` 27/11/2026
- Les numéros de tickets renvoient au [backlog](backlog/README.md).

## Le sujet en bref

Une application mobile, un back-end qui détient toutes les données et une API documentée, pour au moins 2 des 3 services proposés :

- Music Track Vote : voter pour la prochaine musique ;
- Music Control Delegation : déléguer le contrôle de la musique ;
- Music Playlist Editor : construire une playlist à plusieurs, en temps réel.

S'y ajoutent les comptes (email et réseau social), un profil, la sécurité et les logs, une mesure de la charge, et le travail en équipe. Les bonus ne comptent que si la partie obligatoire est parfaite.

## Où on en est

- **L'API est très avancée.** Comptes (email et Google), demandes d'ami, recherche de musiques, et les deux services choisis (Track Vote et Playlist Editor) avec le temps réel. Elle a des tests unitaires, des tests de bout en bout et une documentation complète des routes.
- **L'app couvre l'authentification et une partie des deux services.** Elle n'utilise qu'une partie de l'API : pas de join, pas d'invitations, pas de temps réel, pas d'amis, pas de Google. Son travail est sur la branche `front/home`, pas encore fusionnée.
- **Le plan de l'app** (navigation, 6 parcours, 20 écrans, et la correspondance avec chaque exigence) est proposé dans [description-metier.md](description-metier.md#lapplication--navigation-parcours-et-écrans), à valider par l'équipe.
- **Manques obligatoires** :
  - le profil, et la liaison d'un compte Google à un compte existant ;
  - la connexion Google et l'adresse du serveur configurable dans l'app ;
  - les logs avec plateforme, appareil et version ;
  - la mesure de charge ;
  - la CI ;
  - les tests de l'app.

---

✅ fait 
🟡 partiel, ou écart avec le sujet
❌ manque, — sans objet.

## II. Usage de l'IA

| Exigence | État | Où | Tickets |
| --- | --- | --- | --- |
| Être transparent sur l'usage de l'IA, identifier ce qu'elle a produit | 🟡 base écrite, à compléter par l'équipe | [description-equipe.md](description-equipe.md#utilisation-de-lia) | DOC-5 |

## III. Objectifs

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Répartir les tâches entre les membres de l'équipe | ✅ | ✅ | [description-equipe.md](description-equipe.md#léquipe) | — |
| Architecture client / serveur | ✅ | ✅ | [ADR-0021](ADR/0021-archi-un-depot-par-composant.md), [architecture](description-architecture.md) | — |
| Intégrer des SDK externes, sans qu'ils fassent le travail à notre place | ✅ YouTube Music, Google | ❌ Google Sign-In pas intégré | [ADR-0008](ADR/0008-secu-google-id-token.md), [ADR-0016](ADR/0016-archi-musique-youtube.md) | APP-16 |

## IV. Instructions générales

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| IV.1 Choisir les technologies du back-end | ✅ NestJS, TypeScript, PostgreSQL | — | [ADR-0001](ADR/0001-archi-backend-nestjs.md), [ADR-0002](ADR/0002-archi-postgresql-typeorm.md), [ADR-0003](ADR/0003-archi-ports-adaptateurs.md) | — |
| IV.1 Justifier ces choix | 🟡 ADR écrites, raisons à compléter | 🟡 idem | [ADR/](ADR/README.md) | DOC-2 |
| IV.1 Ne committer aucune bibliothèque qu'on n'a pas écrite | ✅ | ✅ aucune dépendance | — | — |
| IV.1 Dépendances téléchargées automatiquement (Makefile ou équivalent) | ✅ `make start` | ✅ rien à télécharger pour l'instant | [ADR-0005](ADR/0005-archi-docker-modes.md) | — |
| IV.2 App Android ou iOS | — | ✅ iOS, SwiftUI | [ADR-0019](ADR/0019-archi-app-ios-swiftui.md) | — |
| IV.2 L'app permet toutes les actions du projet | — | 🟡 une partie seulement | [plan de l'app](description-metier.md#lapplication--navigation-parcours-et-écrans), [plan des écrans du backlog](backlog/app.md#plan-des-écrans) | APP-9 à APP-19 |

## V.1 Utilisateur

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Créer un compte avec email et mot de passe | ✅ | ✅ | [ADR-0007](ADR/0007-secu-codes-otp-email.md) | — |
| Valider l'email | ✅ code à 6 chiffres | ✅ | [ADR-0007](ADR/0007-secu-codes-otp-email.md) | API-15 (code stocké en clair) |
| Changer son mot de passe en cas d'oubli | ✅ | ✅ | [ADR-0007](ADR/0007-secu-codes-otp-email.md) | — |
| Créer un compte avec un réseau social (Facebook ou Google) | ✅ Google | ❌ | [ADR-0008](ADR/0008-secu-google-id-token.md) | APP-16 |
| Lier un compte réseau social à un compte existant | ❌ | ❌ | — | API-11, APP-19 |
| Profil modifiable : infos publiques, réservées aux amis, privées, préférences musicales | ❌ | ❌ | [ADR-0025](ADR/0025-metier-champs-profil.md) (proposée) | API-10, APP-17 |
| Amis, nécessaires aux infos réservées aux amis | 🟡 demandes seulement, sans liste d'amis | ❌ | — | API-1, API-12, APP-18 |

## V.2 Services : deux sur trois

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Deux services sur trois | ✅ Track Vote et Playlist Editor | 🟡 partiel | [ADR-0010](ADR/0010-metier-vote-et-editor.md) | APP-9, APP-11, APP-15 |
| Music Control Delegation | — non retenu | — | [backlog, hors périmètre](backlog/README.md#volontairement-hors-périmètre) | — |

### V.2.1 Music Track Vote

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Proposer une musique et voter. La plus votée passe avant | ✅ | 🟡 l'ajout n'envoie pas la position, le lecteur joue une liste en dur | [ADR-0013](ADR/0013-metier-classement-vote.md) | APP-13 |
| Public par défaut : tout le monde trouve l'événement et vote | ✅ | 🟡 visibilité inversée à la création, pas de join | [ADR-0011](ADR/0011-metier-licences-privilege.md) | APP-5, APP-9 |
| Privé : seuls les invités trouvent l'événement et votent | ✅ | ❌ pas d'invitations | [ADR-0011](ADR/0011-metier-licences-privilege.md) | APP-11 |
| Licence par défaut : tout le monde vote | 🟡 écart : la présence sur place est toujours exigée | — | [ADR-0012](ADR/0012-metier-vote-sur-place.md), [ADR-0022](ADR/0022-metier-licence-sur-place.md) (proposée) | API-9 |
| Licence : seuls les invités votent | ✅ | ❌ pas de choix de licence pour un Event | [ADR-0011](ADR/0011-metier-licences-privilege.md) | APP-6 |
| Licence : seuls les présents à un lieu et à une heure votent | ✅ toujours active | 🟡 la localisation n'est jamais demandée | [ADR-0012](ADR/0012-metier-vote-sur-place.md) | APP-4 |
| Accès concurrents : votes simultanés | ✅ | — | [ADR-0013](ADR/0013-metier-classement-vote.md) | — |

### V.2.3 Music Playlist Editor

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Construire une playlist à plusieurs, en temps réel | ✅ flux SSE | ❌ flux non utilisé | [ADR-0015](ADR/0015-archi-temps-reel-sse.md) | APP-15 |
| Public par défaut, privé réservé aux invités | ✅ | 🟡 pas de join ni d'invitations | [ADR-0011](ADR/0011-metier-licences-privilege.md) | APP-9, APP-11 |
| Licence : tout le monde édite, ou seulement les invités | ✅ | ✅ réglage à la création | [ADR-0011](ADR/0011-metier-licences-privilege.md) | — |
| Accès concurrents : déplacements simultanés | ✅ | 🟡 le conflit s'affiche « Erreur serveur : 409 » | [ADR-0014](ADR/0014-metier-ordre-editor.md) | APP-14 |

## V.3 Serveur

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Toutes les données sont dans le back-end, qui est la référence | ✅ | ✅ le Core Data du template Xcode est présent mais inutilisé | [ADR-0002](ADR/0002-archi-postgresql-typeorm.md), [ADR-0016](ADR/0016-archi-musique-youtube.md) | APP-8 |

## V.4 API

| Exigence | API | Où | Tickets |
| --- | --- | --- | --- |
| Documentation : méthodes, entrées, sorties | ✅ | [`ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md) | — |
| REST, choix justifié | ✅ justification à compléter | [ADR-0004](ADR/0004-archi-api-rest-json.md) | DOC-2 |
| JSON, choix justifié | ✅ justification à compléter | [ADR-0004](ADR/0004-archi-api-rest-json.md) | DOC-2 |

## V.5 Application mobile

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| L'app n'est qu'une télécommande du back-end | — | ✅ | [ADR-0019](ADR/0019-archi-app-ios-swiftui.md) | — |
| Adresse du back-end configurable pour les tests | — | ❌ écrite en dur dans 11 fichiers | [ADR-0023](ADR/0023-archi-adresse-back-configurable.md) (proposée) | APP-2 |
| Connexion par réseau social dans l'app | ✅ | ❌ | [ADR-0008](ADR/0008-secu-google-id-token.md) | APP-16 |

## V.6 Sécurité

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Chacun accède à ses données, pas à celles des autres | ✅ | — | [description-securite.md](description-securite.md) | — |
| Mécanismes de protection (brute-force, vol de session…) | 🟡 pas de limitation du débit | 🟡 le token est affiché dans la console | [description-securite.md](description-securite.md) | API-13, APP-8 |
| Identifier les autres risques et les parades possibles | 🟡 document écrit, à vérifier | — | [description-securite.md](description-securite.md) | DOC-1 |
| Chaque action de l'app génère un log côté back-end, avec plateforme, appareil et version | ❌ | ❌ | [ADR-0009](ADR/0009-secu-logs-sans-donnees-perso.md), [ADR-0024](ADR/0024-secu-logs-actions-app.md) (proposée) | API-14, APP-1 |

## V.7 Montée en charge

| Exigence | API | Où | Tickets |
| --- | --- | --- | --- |
| Mesurer le nombre d'utilisateurs simultanés supportés (ab, Gatling…) | ❌ | `description-charge.md`, à venir | DOC-3, DOC-4 |
| Décrire le serveur (CPU, RAM, sur site ou cloud) | ❌ | idem | DOC-4 |

## V.8 Agilité, qualité, intégration continue

| Exigence | API | App | Où | Tickets |
| --- | --- | --- | --- | --- |
| Travailler en équipe, avec agilité | 🟡 règles adoptées le 28/11/2026, à appliquer | 🟡 idem | [description-equipe.md](description-equipe.md), [CONTRIBUTING.md](CONTRIBUTING.md#règles-de-travail) | ORG-5 |
| Savoir remettre en question ses décisions | ✅ | ✅ | [ADR/](ADR/README.md#décisions-remises-en-question) | — |
| Tests ciblés pour chaque couche | ✅ | ❌ | [CONTRIBUTING.md](CONTRIBUTING.md#tester) | APP-20 |
| Intégration continue | ❌ | ❌ | [CONTRIBUTING.md](CONTRIBUTING.md#intégration-continue) | ORG-4 |
| Identifiants et clés dans un `.env` ignoré par git | ✅ | ✅ aucun pour l'instant | [description-securite.md](description-securite.md), [ADR-0026](ADR/0026-secu-ids-google-hors-git.md) (proposée) | APP-16 |

## VI. Bonus

Aucun n'est commencé. Ils ne sont évalués que si la partie obligatoire est parfaite. Analyse : [_bonus-optimisations-optionnelles.md](_bonus-optimisations-optionnelles.md).
