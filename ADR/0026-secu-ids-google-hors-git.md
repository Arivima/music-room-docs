# ADR-0026 - Identifiants Google de l'app hors de git

| Champ | Valeur |
| --- | --- |
| Statut | Proposée |
| Date | 2026-11-28 |
| Décideurs | À compléter |
| Sujet | V.8, V.5 |
| Domaine | secu |
| Services | app |
| Features | — |

## Contexte

- Les identifiants, clés et variables d'environnement doivent être dans un fichier local ignoré par git. Sinon, le projet échoue (V.8).
- Google Sign-In sur iOS a besoin de `GIDClientID`, `GIDServerClientID` et d'un schéma d'URL dans `Info.plist`.
- Un client ID n'est pas secret (`docs/OAUTH.md`).

## Décision

**Proposée** : nous mettons ces valeurs dans un `Secrets.xcconfig` non versionné, référencé par `Info.plist`. Un `Secrets.example.xcconfig` versionné montre le format attendu.

## Alternatives envisagées

| Option | Pourquoi elle n'est pas proposée |
| --- | --- |
| Client ID en clair dans `Info.plist` | Il n'est pas secret, mais ce choix ouvre un débat en soutenance face à la règle V.8 |

## Conséquences

- Aucun identifiant dans git.
- Une étape d'installation de plus (copier l'exemple et le remplir), à ajouter à la section « Installer et lancer » du README.

## Dans le code

Ticket APP-16.
