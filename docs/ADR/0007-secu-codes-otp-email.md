# ADR-0007 - Username et codes à 6 chiffres par email

| Champ | Valeur |
| --- | --- |
| Statut | Acceptée |
| Date | 2026-11-06 |
| Décideurs | cardiox12, tbellavia (auteurs des commits) |
| Sujet | V.1 |
| Domaine | secu |
| Services | backend, api |
| Features | — |

## Contexte

Une inscription par email et mot de passe doit faire valider l'email, et proposer de changer le mot de passe en cas d'oubli (V.1).

## Décision

- Nous identifions la connexion par un **username** unique, pas par l'email.
- La validation de l'email et le reset du mot de passe passent par un **code à 6 chiffres** envoyé par Gmail (nodemailer), et non par un lien.
- Règles du code : valable 15 min, 5 essais par code, un envoi par minute au plus. Le code de validation est comparé en temps constant ; le code de reset est stocké haché et comparé par la base.
- Le reset se demande avec le username. Le code part à l'email du compte, et la réponse est toujours `202`, que le compte existe ou non.

## Alternatives envisagées

> **À compléter** : pourquoi un code plutôt qu'un lien de validation. Le commit `049f0f1` est passé de l'email au username pour le reset : pourquoi ?

## Conséquences

- L'utilisateur saisit le code dans l'app : pas de lien profond ni de page web à prévoir.
- `password/forgot` ne révèle pas si un compte existe.
- Les codes de reset sont stockés hachés (SHA-256), mais le **code de validation de l'email est stocké en clair** (`accounts.otp_code`). C'est une incohérence (ticket API-15).
- L'envoi dépend de Gmail (quota, mot de passe d'application). Si l'envoi échoue, le compte est quand même créé et l'API répond `503 VERIFICATION_EMAIL_NOT_SENT`.

## Dans le code

- `src/shared/otp.ts`, `src/shared/constants.ts`, use-cases `register-account`, `verify`, `resend-verification-code`, `request-password-reset`, `reset-password`, `src/identity/infrastructure/mail/`
- Commits `b8e251d` et `89704cc` (code à l'inscription), `ca21127` (mot de passe oublié, 2026-11-11), `049f0f1` (passage au username, 2026-11-12). Connexion par username depuis `69742c8` (2026-06-13)
