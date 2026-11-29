# Music Room — présentation du projet

## Sommaire

- [En une phrase](#en-une-phrase), [Le problème](#le-problème), [Pour qui](#pour-qui)
- [Les deux services](#les-deux-services) : l'Event et le Mix
- [Visibilité et droits](#visibilité-et-droits), [Comptes](#comptes), [Social](#social), [Découvrir](#découvrir), [Temps réel](#temps-réel)
- [L'application : navigation, parcours et écrans](#lapplication--navigation-parcours-et-écrans) : le plan de l'app, à valider par l'équipe
- [État d'avancement](#état-davancement), [Hors périmètre](#hors-périmètre), [Démonstration](#démonstration), [Lexique](#lexique)

## En une phrase

Music Room est une application mobile pour **écouter de la musique à plusieurs** : en soirée, les invités votent pour la prochaine musique ; à distance, des amis construisent une playlist ensemble, en temps réel.

## Le problème

Quand un groupe écoute de la musique ensemble, une seule personne choisit. Les autres doivent passer par elle, et il est difficile de savoir ce que le groupe a vraiment envie d'entendre. Music Room donne la main à tout le groupe, avec des règles :

- qui peut participer ;
- où et quand ;
- dans quel ordre les musiques passent.

## Pour qui

| Rôle | Ce qu'il fait |
| --- | --- |
| **Organisateur** | Crée une soirée ou une playlist, choisit qui peut y participer, diffuse la musique |
| **Participant** | Propose des musiques, vote, réorganise la playlist |
| **Participant privilégié** | Un participant à qui l'organisateur a donné plus de droits : il peut inviter d'autres personnes et retirer des musiques. Dans l'app, le retrait n'est proposé que dans un Mix ([E13](#e13--mix)) |
| **Ami** | Un autre utilisateur avec qui on est en relation dans l'app |

---

## Les deux services

Le sujet propose trois services et en demande deux. L'équipe a retenu **Music Track Vote** et **Music Playlist Editor**. Le troisième, Music Control Delegation (confier le contrôle de la musique à des amis), n'est pas réalisé.

### Événement : la musique votée en soirée (Music Track Vote)

Des gens sont réunis dans un même lieu. Chacun propose des musiques depuis son téléphone et vote pour celles qu'il veut entendre. **La plus votée passe en premier.**

**Comment ça marche :**

1. **L'organisateur crée l'événement** : un nom, une description, une adresse, une date et une heure de début et de fin. Il le rend public ou privé.
2. **Les invités rejoignent l'événement** sur place : il faut être à moins de 500 mètres de l'adresse, pendant l'horaire de l'événement.
3. **Chacun propose des musiques**, en les cherchant dans le catalogue de YouTube Music.
4. **Chacun vote** : un vote par musique et par personne. On peut retirer son vote, et voter pour sa propre proposition.
5. **Le classement suit les votes** : la musique la plus votée est en tête. À égalité, la musique proposée en premier passe devant.
6. **L'organisateur diffuse la musique** depuis son téléphone. Une musique jouée sort du classement. Elle peut être proposée à nouveau plus tard.

```mermaid
flowchart LR
    create["L'organisateur<br/>crée l'événement"] --> join["Les invités<br/>rejoignent sur place"]
    join --> propose["Chacun propose<br/>des musiques"]
    propose --> vote["Chacun vote"]
    vote --> rank["Le classement<br/>se met à jour"]
    rank --> play["L'organisateur diffuse<br/>la musique en tête"]
    play -->|"la musique jouée<br/>sort du classement"| rank
```

**Ce qui est garanti** : si plusieurs personnes votent en même temps, même pour la même musique, chaque vote est compté une seule fois. Une même musique ne peut pas être proposée deux fois tant qu'elle attend son tour.

### Mix : la playlist construite à plusieurs (Music Playlist Editor)

Des amis, ou des gens qui ont les mêmes goûts, construisent une playlist ensemble, **chacun de chez soi**, comme une radio à plusieurs.

**Comment ça marche :**

1. **Un utilisateur crée le Mix** : un nom, une description, public ou privé.
2. **Les participants ajoutent des musiques**. Une nouvelle musique va à la fin de la liste.
3. **Chacun peut déplacer une musique** pour changer l'ordre.
4. **Retirer une musique** : l'organisateur, les participants privilégiés et la personne qui l'a ajoutée.
5. Pas de lieu, pas d'horaire obligatoire : la collaboration se fait à distance.

**Ce qui est garanti** :

- si deux personnes déplacent **deux musiques différentes** en même temps, les deux changements sont pris en compte ;
- si deux personnes déplacent **la même musique** en même temps, le premier changement est appliqué, et le second utilisateur est prévenu et voit l'ordre à jour avant de recommencer. Personne n'écrase le travail d'un autre sans le savoir.

---

## Visibilité et droits

Chaque événement et chaque Mix se règlent avec deux choix, faits à la création.

| Réglage | Par défaut | Autre choix |
| --- | --- | --- |
| **Visibilité** : qui peut le trouver | **Public** : tout le monde le voit dans les listes et peut le rejoindre | **Privé** : invisible pour les autres, on n'y entre que sur invitation |
| **Participation** : qui peut ajouter, voter, modifier | **Tout le monde** : tous les membres | **Invités seulement** : l'organisateur et les personnes entrées par invitation. Ceux qui ont rejoint d'eux-mêmes peuvent écouter et suivre, mais pas agir |

**Entrer dans un événement ou un Mix :**

- **le rejoindre**, s'il est public et en cours (sur place pour un événement) ;
- **être invité** par l'organisateur ou par un participant privilégié. Une invitation peut être acceptée à l'avance et de n'importe où.

**L'organisateur** agit à tout moment et de n'importe où. Il peut donner ou retirer le privilège à un participant, et retirer un participant.

> **À noter** : aujourd'hui, un événement exige toujours d'être sur place pour participer. Le sujet en fait une option. Une évolution est proposée pour aligner le produit : la présence sur place deviendrait un troisième réglage de participation ([décision 0022](ADR/0022-metier-licence-sur-place.md)).

**Le cycle de vie d'un événement** suit ses dates :

| État | Quand | Ce qu'on peut faire |
| --- | --- | --- |
| À venir | Avant l'heure de début | L'organisateur prépare la playlist et invite. Les invités peuvent accepter |
| En cours | Entre le début et la fin, ou toujours si aucune date n'est fixée | Rejoindre, proposer, voter, écouter |
| Terminé | Après l'heure de fin | Consultation seulement. N'apparaît plus dans les listes publiques |

---

## Comptes

| Fonctionnalité | Comment |
| --- | --- |
| **Créer un compte** | Un pseudo, un email et un mot de passe robuste (12 caractères au moins, avec minuscule, majuscule, chiffre et symbole) |
| **Valider son email** | Un code à 6 chiffres est envoyé par email, valable 15 minutes. Une fois le code saisi, l'utilisateur est connecté |
| **Se connecter** | Avec son pseudo et son mot de passe |
| **Se connecter avec Google** | Sans mot de passe. Le compte est créé à la première connexion |
| **Mot de passe oublié** | Un code est envoyé à l'email du compte. Un email confirme ensuite le changement |
| **Session** | Valable une heure, puis il faut se reconnecter |

**Protections pour l'utilisateur :**

- 5 essais par code au maximum ;
- un nouveau code au plus par minute ;
- la page « mot de passe oublié » ne révèle jamais si un compte existe ;
- les mots de passe ne sont jamais stockés en clair.

## Social

- **Amis** : envoyer une demande d'ami, l'accepter, la refuser ou l'annuler. Voir la liste de ses amis et retirer un ami : pas encore réalisé ([API-12](backlog/api.md#api-12--amis--liste-retrait-et-usernames-des-demandes)).
- **Rechercher un utilisateur** par le début de son pseudo, par exemple pour l'inviter.
- **Profil** : informations publiques, informations visibles par les amis seulement, informations privées et goûts musicaux. Pas encore réalisé ([API-10](backlog/api.md#api-10--profil-utilisateur)).

Dans l'app : écrans [E17 à E20](#e17--mon-profil), parcours [P2](#p2--remplir-son-profil-et-lier-google) et [P3](#p3--se-faire-des-amis-et-voir-ce-que-voient-les-amis).

## Découvrir

| Liste | Contenu | Écran de l'app |
| --- | --- | --- |
| **Événements proches** | Les 10 événements publics à rejoindre, les plus proches d'abord (ou les plus proches dans le temps, sans localisation), avec la distance | [E7](#e7--accueil), « À découvrir » |
| **Catalogue public** | Tous les événements et Mix publics qui ne sont pas terminés | [E11](#e11--rechercher), Rechercher |
| **Mes playlists** | Tout ce que j'ai créé ou rejoint, avec un filtre par rôle et par état | [E7](#e7--accueil), « Mes playlists », sans filtre |
| **Mes récentes** | Mes 10 dernières créations | L'accueil l'utilise aujourd'hui. Dans le plan, « Mes playlists » la remplace, car elle montre aussi ce que j'ai rejoint |

Pour chaque élément, le serveur indique si l'utilisateur en est déjà membre, à quelle distance il se trouve, et s'il peut le rejoindre maintenant.

## Temps réel

Quand quelqu'un ajoute, vote, déplace, retire ou joue une musique, **tous les membres connectés voient le changement immédiatement**, sans recharger. Le serveur le permet déjà ; l'app ne l'utilise pas encore.

---

## L'application : navigation, parcours et écrans

> **Plan proposé le 29/11/2026, à valider par l'équipe.**
> Il décrit l'app une fois la partie obligatoire terminée. L'état actuel de chaque écran et les tickets qui le construisent sont dans [backlog/app.md](backlog/app.md#plan-des-écrans). Les points à trancher sont listés dans [À valider par l'équipe](#à-valider-par-léquipe).

### Les principes du plan

- **Chaque écran répond à une exigence du sujet.** Ce qui n'en couvre aucune est retiré, ou marqué « pas exigé » ([Ce que le plan ne fait pas](#ce-que-le-plan-ne-fait-pas)).
- **L'app est une télécommande du serveur** (V.3, V.5). Elle ne garde que le token de connexion et l'adresse du serveur. Tout le reste vient de l'API, qui fait foi.
- **L'API fixe ce qui est possible.** Presque toutes les routes existent ([`ROUTES.md`](https://github.com/tbellavia/music-room-api/blob/main/docs/ROUTES.md)). Ce qui manque côté API est signalé par son ticket.
- **Composants SwiftUI natifs**, sans design sur mesure : listes, formulaires, boutons, feuilles.
- Les écrans sont numérotés de **E1 à E20**, et les parcours de **P1 à P6**. Les tickets du backlog y renvoient.

Les maquettes ci-dessous sont des schémas : elles fixent le contenu et les actions de chaque écran, pas leur apparence. Les noms qui y figurent sont des exemples.

### Règles communes à tous les écrans

| Situation | Ce que fait l'app |
| --- | --- |
| L'API refuse une action | Un bandeau en haut de l'écran donne la raison, en français, à partir du code d'erreur de l'API. Jamais « Erreur serveur : 409 » |
| La session a expiré (60 minutes) | Retour à Bienvenue (E1), avec « Ta session a expiré, reconnecte-toi » |
| Le serveur ne répond pas | « Serveur injoignable. Vérifie l'adresse du serveur » |
| Une liste est vide | Une phrase qui dit quoi faire, par exemple « Aucune playlist. Crée un Event ou un Mix, ou cherche-en un dans Rechercher » |
| Une requête est en cours | Un indicateur de chargement. Le bouton qui l'a lancée est désactivé |
| La position | Demandée la première fois qu'un écran en a besoin : distance des Events (E7, E11) et Event sur place (E12). Si l'utilisateur refuse, l'app n'envoie pas de position et explique pourquoi une action est refusée |
| Les logs | Chaque requête envoie la plateforme, l'appareil et la version de l'app, que le serveur écrit dans ses logs (V.6). Les actions qui n'appellent pas l'API ne sont pas loguées : voir le point 5 de [À valider par l'équipe](#à-valider-par-léquipe) |

### Navigation

Sans connexion, l'app ouvre Bienvenue. Une fois connecté, elle a **trois onglets : Accueil, Rechercher et Profil**. Un Event ou un Mix s'ouvre depuis l'accueil, la recherche, une invitation, ou juste après sa création.

```mermaid
flowchart TB
    subgraph signedOut["Sans connexion"]
        E1["E1 · Bienvenue"]
        E2["E2 · Adresse du serveur"]
        E3["E3 · Créer un compte"]
        E4["E4 · Code de validation"]
        E5["E5 · Se connecter"]
        E6["E6 · Mot de passe oublié"]
    end
    subgraph signedIn["Connecté : barre d'onglets"]
        E7["E7 · Accueil"]
        E11["E11 · Rechercher"]
        E17["E17 · Mon profil"]
    end

    E1 --> E2
    E1 --> E3
    E3 --> E4
    E1 --> E5
    E5 --> E6
    E5 -->|"compte pas validé"| E4
    E4 -->|"code bon"| E7
    E5 -->|"connecté"| E7
    E1 -->|"Continuer avec Google"| E7

    E7 --> E8["E8 · Invitations reçues"]
    E7 -->|"+ Créer"| E9["E9 · Créer un Event"]
    E7 -->|"+ Créer"| E10["E10 · Créer un Mix"]

    E7 --> openPlaylist{{"Ouvrir une playlist"}}
    E11 --> openPlaylist
    E8 --> openPlaylist
    E9 --> openPlaylist
    E10 --> openPlaylist
    openPlaylist -->|"Event"| E12["E12 · Event"]
    openPlaylist -->|"Mix"| E13["E13 · Mix"]

    E12 --> E14["E14 · Ajouter une musique"]
    E13 --> E14
    E12 --> E15["E15 · Participants"]
    E13 --> E15
    E12 --> E16["E16 · Inviter"]
    E13 --> E16

    E17 --> E18["E18 · Modifier mon profil"]
    E17 --> E19["E19 · Amis"]
    E19 --> E20["E20 · Profil d'un autre"]
    E15 --> E20
    E17 -->|"Se déconnecter"| E1
```

### Les parcours

Six parcours couvrent toutes les exigences du sujet. Ils servent aussi de scénario pour la démonstration. Quand les [données de démonstration](#démonstration) le permettent, le parcours dit avec quel compte et quelle playlist le montrer.

#### P1 · Créer son compte et se connecter

**Couvre** : V.1 (compte par email ou par Google, validation de l'email, mot de passe oublié), V.5 (adresse du serveur, connexion Google).

```mermaid
flowchart TD
    first["Premier lancement"] --> E1["E1 · Bienvenue"]
    E1 -->|"Modifier le serveur"| E2["E2 · Adresse du serveur"]
    E2 -->|"Tester, puis Enregistrer"| E1
    E1 -->|"Créer un compte"| E3["E3 · Créer un compte"]
    E3 -->|"compte créé, code envoyé par email"| E4["E4 · Code de validation"]
    E4 -->|"code bon : connecté"| E7["E7 · Accueil"]
    E1 -->|"Se connecter"| E5["E5 · Se connecter"]
    E5 -->|"identifiants bons"| E7
    E5 -->|"compte pas encore validé"| E4
    E5 -->|"Mot de passe oublié ?"| E6["E6 · Mot de passe oublié"]
    E6 -->|"mot de passe changé"| E5
    E1 -->|"Continuer avec Google"| google{"Cet email a déjà<br/>un compte par email ?"}
    google -->|"non : compte créé ou retrouvé"| E7
    google -->|"oui"| E5
```

1. Au premier lancement, l'app ouvre Bienvenue (E1). Sur un iPhone, on règle d'abord l'adresse du serveur (E2).
2. **Par email** : username, email et mot de passe (E3). Un code à 6 chiffres part par email. L'utilisateur le saisit (E4) et il est connecté.
3. **Par Google** : un compte est créé à la première connexion, sans mot de passe. Si l'email Google est déjà celui d'un compte créé par email, l'app l'explique : se connecter avec son username, puis lier Google depuis son profil (P2).
4. Un compte pas encore validé qui tente de se connecter est renvoyé vers le code (E4).
5. Mot de passe oublié (E6) : le username, puis le code reçu par email et le nouveau mot de passe.

#### P2 · Remplir son profil et lier Google

**Couvre** : V.1 (profil : informations publiques, réservées aux amis, privées, préférences musicales ; lier un compte Google).

```mermaid
flowchart TD
    E7["E7 · Accueil"] -->|"onglet Profil"| E17["E17 · Mon profil"]
    E17 -->|"Modifier mon profil"| E18["E18 · Modifier mon profil"]
    E18 -->|"Enregistrer"| E17
    E17 -->|"Lier Google<br/>(compte créé par email)"| G["Connexion Google<br/>écran du SDK Google"]
    G -->|"compte Google libre"| ok["E17 : Compte Google lié"]
    G -->|"compte Google déjà lié<br/>à un autre compte"| ko["E17 : bandeau d'erreur"]
```

1. L'onglet Profil (E17) montre les trois niveaux d'informations, chacun marqué « Public », « Amis » ou « Privé », et les genres musicaux.
2. « Modifier mon profil » (E18) : un formulaire en trois sections, et le choix des genres.
3. Un compte créé par email affiche « Lier Google ». Après la liaison, il peut aussi se connecter avec Google (E1).

#### P3 · Se faire des amis, et voir ce que voient les amis

**Couvre** : V.1 (informations réservées aux amis), V.6 (chacun accède à ses données, pas à celles des autres).

**Démonstration** : `demo.guest` est déjà ami avec `demo.owner`, et a une demande d'ami en attente.

```mermaid
flowchart TD
    A19["Alice · E19 Amis"] -->|"cherche « tom »"| A20["Alice · E20 Profil de Tom<br/>partie publique seulement"]
    A20 -->|"Ajouter en ami"| T19["Tom · E19 Amis<br/>la demande apparaît"]
    T19 -->|"Accepter"| friends["Chacun voit, dans E20,<br/>la partie publique et la partie amis de l'autre"]
    T19 -->|"Refuser"| noChange["Rien ne change :<br/>partie publique seulement"]
    friends -->|"Retirer des amis"| noChange
```

1. Alice cherche Tom par son username (E19) et ouvre son profil (E20). Comme ils ne sont pas amis, elle ne voit que la partie publique.
2. « Ajouter en ami » envoie une demande. Tom la voit dans ses demandes reçues (E19).
3. Tom accepte : chacun voit maintenant la partie amis de l'autre. La partie privée n'est jamais visible par les autres.
4. Retirer un ami (E20) lui retire l'accès à la partie amis.

#### P4 · Voter ensemble dans un Event public

**Couvre** : V.2.1 (proposer et voter, la plus votée passe avant, public par défaut, tout le monde vote par défaut, votes simultanés).

**Démonstration** : « Soirée en cours » de `demo.owner`, dont `demo.guest` n'est pas encore membre.

```mermaid
sequenceDiagram
    actor L as Léa (owner)
    participant S as Serveur
    actor T as Tom
    L->>S: E9 Créer un Event, public, tout le monde vote
    Note over L: E12 s'ouvre, le lecteur est en bas
    T->>S: E11 Rechercher, la soirée apparaît
    T->>S: E12 Rejoindre
    T->>S: E14 Proposer « Africa »
    S-->>L: « Africa » apparaît dans le classement
    S-->>T: « Africa » apparaît dans le classement
    T->>S: E12 Voter pour « Africa »
    S-->>L: le classement change
    S-->>T: le classement change
    Note over L: le lecteur de Léa joue la première musique
    L->>S: musique finie, marquée jouée
    S-->>L: elle sort du classement
    S-->>T: elle sort du classement
```

1. Léa crée un Event (E9). Il est public, et tout le monde peut voter : ce sont les choix par défaut.
2. Tom le trouve dans Rechercher (E11), l'ouvre (E12) et le rejoint.
3. Tom propose une musique (E14) et vote. Les autres membres voient le classement changer sans recharger.
4. Seul le téléphone de Léa joue la musique : le lecteur joue la première du classement. Quand elle est finie, elle sort du classement et la suivante commence.
5. Si plusieurs personnes votent au même moment, chaque vote compte une fois : c'est le serveur qui classe.

#### P5 · Event privé et licences

**Couvre** : V.2.1 (privé : seuls les invités le trouvent et votent ; licences « invités seulement » et « sur place et à l'heure »).

```mermaid
flowchart TD
    create["Léa · E9 Créer un Event privé"] --> invite["Léa · E16 Inviter tom"]
    invite --> inbox["Tom · E8 Invitations reçues"]
    inbox -->|"Accepter"| member["Tom · E12 Event : il est membre"]
    inbox -->|"Refuser"| hidden1["L'Event reste invisible pour Tom"]
    stranger["Max, pas invité · E11 Rechercher"] --> hidden2["L'Event n'apparaît pas"]
```

Qui peut proposer et voter, selon la licence choisie à la création :

```mermaid
flowchart TD
    q0{"Membre de l'Event ?"} -->|"non"| join["E12 : bouton Rejoindre"]
    q0 -->|"oui"| q1{"Licence de l'Event"}
    q1 -->|"Tout le monde"| yes["Peut proposer et voter"]
    q1 -->|"Les invités seulement"| q2{"Entré par une invitation ?"}
    q2 -->|"oui"| yes
    q2 -->|"non, il a rejoint seul"| no1["Refusé : « Seuls les invités<br/>peuvent voter dans cet Event »"]
    q1 -->|"Sur place et à l'heure"| q3{"À 500 m au plus,<br/>pendant l'horaire ?"}
    q3 -->|"oui"| yes
    q3 -->|"non"| no2["Refusé : « Il faut être sur place<br/>pendant l'Event pour voter »"]
```

1. Léa crée un Event privé (E9) et invite Tom (E16).
2. Tom voit l'invitation dans Invitations reçues (E8). Il peut ouvrir l'Event pour voir son nom, sa description et son owner, puis il accepte. Les musiques d'un Event privé ne s'affichent qu'une fois l'invitation acceptée. Une invitation s'accepte à l'avance et de n'importe où.
3. Max, qui n'est pas invité, ne trouve l'Event nulle part.
4. Avec la licence « Les invités seulement », quelqu'un qui a rejoint un Event public sans invitation peut suivre le classement, mais pas voter.
5. Avec la licence « Sur place et à l'heure », il faut être à 500 m au plus du lieu, pendant l'horaire. Sinon l'action est refusée, avec un message.
6. L'owner peut toujours proposer et voter, de n'importe où.

> La licence « Sur place et à l'heure » attend l'API : [API-9](backlog/api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote). Aujourd'hui, l'API impose la présence sur place à tous les Events.

#### P6 · Construire un Mix à plusieurs

**Couvre** : V.2.3 (collaborer en temps réel, public par défaut, privé réservé aux invités, licences, déplacements simultanés).

**Démonstration** : `demo.guest` participe à « Playlist collaborative » (Mix public) et est invité à « Projet privé » (Mix privé).

```mermaid
sequenceDiagram
    actor T as Tom (owner)
    participant S as Serveur
    actor A as Alice
    T->>S: E10 Créer un Mix privé
    T->>S: E16 Inviter alice
    A->>S: E8 Accepter l'invitation
    Note over A: E13 s'ouvre
    A->>S: E14 Ajouter « Creep »
    S-->>T: « Creep » apparaît à la fin
    S-->>A: « Creep » apparaît à la fin
    T->>S: E13 Déplacer « Creep » en tête
    S-->>A: « Creep » passe en tête
    Note over T,A: Les deux déplacent « Song 2 » au même moment
    T->>S: Déplacer « Song 2 »
    A->>S: Déplacer « Song 2 »
    S-->>T: déplacement accepté
    S-->>A: refusé, la liste a changé
    Note over A: l'app recharge la liste, Alice peut refaire son déplacement
```

1. Tom crée un Mix (E10). Il le rend privé et invite Alice (E16). Un Mix public, lui, se trouve dans Rechercher (E11) et se rejoint.
2. Chacun ajoute des musiques (E14), qui vont à la fin, puis les déplace (E13). Tous les membres voient les changements sans recharger.
3. Si deux personnes déplacent deux musiques différentes en même temps, les deux changements sont gardés.
4. Si elles déplacent la même musique en même temps, la seconde reçoit « Quelqu'un a déplacé cette musique en même temps, la liste a été rechargée ». Elle voit l'ordre à jour et peut recommencer.
5. Avec la licence « Les invités seulement », quelqu'un qui a rejoint un Mix public sans invitation peut écouter, mais pas modifier.

### Les écrans

| # | Écran | Où | Exigence |
| --- | --- | --- | --- |
| E1 | [Bienvenue](#e1--bienvenue) | Sans connexion | V.1, V.5 |
| E2 | [Adresse du serveur](#e2--adresse-du-serveur) | Feuille, depuis E1 | V.5 |
| E3 | [Créer un compte](#e3--créer-un-compte) | Depuis E1 | V.1 |
| E4 | [Code de validation](#e4--code-de-validation) | Depuis E3 ou E5 | V.1 |
| E5 | [Se connecter](#e5--se-connecter) | Depuis E1 | V.1 |
| E6 | [Mot de passe oublié](#e6--mot-de-passe-oublié) | Depuis E5 | V.1 |
| E7 | [Accueil](#e7--accueil) | Onglet Accueil | V.2 |
| E8 | [Invitations reçues](#e8--invitations-reçues) | Depuis E7 | V.2.1, V.2.3 |
| E9 | [Créer un Event](#e9--créer-un-event) | Depuis E7 | V.2.1 |
| E10 | [Créer un Mix](#e10--créer-un-mix) | Depuis E7 | V.2.3 |
| E11 | [Rechercher](#e11--rechercher) | Onglet Rechercher | V.2.1, V.2.3 |
| E12 | [Event](#e12--event) | Depuis E7, E8, E9, E11 | V.2.1 |
| E13 | [Mix](#e13--mix) | Depuis E7, E8, E10, E11 | V.2.3 |
| E14 | [Ajouter une musique](#e14--ajouter-une-musique) | Feuille, depuis E12 ou E13 | V.2.1, V.2.3 |
| E15 | [Participants](#e15--participants) | Depuis E12 ou E13 | Pas exigé, à valider |
| E16 | [Inviter](#e16--inviter) | Depuis E12 ou E13 | V.2.1, V.2.3 |
| E17 | [Mon profil](#e17--mon-profil) | Onglet Profil | V.1 |
| E18 | [Modifier mon profil](#e18--modifier-mon-profil) | Depuis E17 | V.1 |
| E19 | [Amis](#e19--amis) | Depuis E17 | V.1 |
| E20 | [Profil d'un autre](#e20--profil-dun-autre) | Depuis E19 ou E15 | V.1, V.6 |

#### E1 · Bienvenue

```text
┌────────────────────────────────────┐
│              Music Room            │
│                                    │
│  Bienvenue sur Music Room          │
│  Connecte-toi ou crée un compte.   │
│                                    │
│  [         Se connecter         ]  │
│  [        Créer un compte       ]  │
│  [     Continuer avec Google    ]  │
├────────────────────────────────────┤
│  Serveur : 192.168.1.20:3000       │
│  [Modifier]                        │
└────────────────────────────────────┘
```

- **Actions** : se connecter (E5), créer un compte (E3), continuer avec Google, modifier l'adresse du serveur (E2).
- **Google** : un compte est créé à la première connexion, ou retrouvé ensuite. Si l'email Google est déjà celui d'un compte créé par email : « Un compte existe déjà avec cet email. Connecte-toi avec ton username, puis lie Google depuis ton profil ».

#### E2 · Adresse du serveur

```text
┌────────────────────────────────────┐
│  Adresse du serveur                │
├────────────────────────────────────┤
│  [http://192.168.1.20:3000/api/v1] │
│  [Tester]       Serveur joignable  │
├────────────────────────────────────┤
│  [Annuler]           [Enregistrer] │
└────────────────────────────────────┘
```

- **Par défaut** : `http://localhost:3000/api/v1`, qui marche dans le simulateur. Sur un iPhone, on met l'IP du Mac qui fait tourner l'API.
- **Tester** appelle le serveur et affiche « Serveur joignable » ou « Serveur injoignable ».
- L'adresse est gardée sur le téléphone. Elle se règle sans recompiler l'app (V.5).

#### E3 · Créer un compte

```text
┌────────────────────────────────────┐
│  < Bienvenue      Créer un compte  │
├────────────────────────────────────┤
│  Username                          │
│  [alice                         ]  │
│  3 à 20 caractères                 │
│  Email                             │
│  [alice@exemple.fr              ]  │
│  Mot de passe                      │
│  [••••••••••••                  ]  │
│  12 caractères au moins, avec une  │
│  minuscule, une majuscule, un      │
│  chiffre et un symbole             │
├────────────────────────────────────┤
│  [       Créer mon compte       ]  │
└────────────────────────────────────┘
```

- **Après la création** : un code part par email, et l'app ouvre E4.
- **Messages** : « Ce username est déjà pris », « Un compte existe déjà avec cet email », « Mot de passe trop faible ». Si l'email n'a pas pu partir, le compte est quand même créé : l'app ouvre E4 et propose de renvoyer le code.

#### E4 · Code de validation

```text
┌────────────────────────────────────┐
│  < Retour      Code de validation  │
├────────────────────────────────────┤
│  Un code à 6 chiffres a été        │
│  envoyé à ton adresse email.       │
│  Il est valable 15 minutes.        │
│                                    │
│  [   4   8   2   9   1   7   ]     │
│  [           Valider          ]    │
│  Renvoyer le code (dans 42 s)      │
└────────────────────────────────────┘
```

- **Code bon** : le compte est validé et l'utilisateur connecté, sans repasser par E5. L'app ouvre l'accueil (E7).
- **Renvoyer le code** : désactivé pendant 60 secondes après chaque envoi.
- **Messages** : « Code incorrect ou expiré ». Après 5 codes faux : « Trop d'essais. Demande un nouveau code ».

#### E5 · Se connecter

```text
┌────────────────────────────────────┐
│  < Bienvenue         Se connecter  │
├────────────────────────────────────┤
│  Username                          │
│  [alice                         ]  │
│  Mot de passe                      │
│  [••••••••••••                  ]  │
│  [         Se connecter         ]  │
│  Mot de passe oublié ?             │
└────────────────────────────────────┘
```

- **Messages** : « Username ou mot de passe incorrect », y compris pour un compte Google, qui se connecte depuis E1.
- **Compte pas encore validé** : l'app ouvre E4 pour ce username. C'est déjà le cas dans le code.

#### E6 · Mot de passe oublié

```text
┌────────────────────────────────────┐
│  < Retour     Mot de passe oublié  │
├────────────────────────────────────┤
│  1. Ton username                   │
│  [alice                         ]  │
│  [       Envoyer le code        ]  │
│  Si ce compte existe, un code      │
│  vient d'être envoyé à son email.  │
├────────────────────────────────────┤
│  2. Le code et le nouveau mot de   │
│  passe                             │
│  [482917                        ]  │
│  [••••••••••••                  ]  │
│  [   Changer le mot de passe    ]  │
└────────────────────────────────────┘
```

- **Étape 1** : la réponse est toujours la même, que le compte existe ou non. Le bouton est désactivé pendant 60 secondes.
- **Étape 2** : une fois le mot de passe changé, retour à E5 avec « Mot de passe changé. Connecte-toi ». Un email confirme le changement au titulaire du compte.

#### E7 · Accueil

```text
┌────────────────────────────────────┐
│  Accueil  [Invitations 1] [+ Créer]│
├────────────────────────────────────┤
│  À découvrir                       │
│  Soirée chez Léa        Event  >   │
│  En cours · à 120 m                │
│  Anniversaire de Max    Event  >   │
│  À venir, 06/12 · à 3,2 km         │
├────────────────────────────────────┤
│  Mes playlists                     │
│  Road trip                Mix  >   │
│  Owner · En cours · Privé          │
│  Années 80                Mix  >   │
│  Participant · En cours            │
│  Soirée du 15/11        Event  >   │
│  Owner · Terminé                   │
├────────────────────────────────────┤
│  [Accueil]   Rechercher   Profil   │
└────────────────────────────────────┘
```

- **À découvrir** : 10 playlists publiques, avec une date de début, pas terminées, que l'on n'a ni créées ni rejointes. Avec la position : seulement des Events, les plus proches d'abord, avec la distance. Sans position : les plus proches dans le temps, Events et Mix. Pas exigé, voir le point 3 de [À valider par l'équipe](#à-valider-par-léquipe).
- **Mes playlists** : tout ce que j'ai créé ou rejoint, privé et terminé compris, le plus récent d'abord. Une playlist terminée s'ouvre en consultation seulement.
- **Invitations** ouvre E8, avec le nombre d'invitations en attente. **+ Créer** propose « Créer un Event » (E9) ou « Créer un Mix » (E10).

#### E8 · Invitations reçues

```text
┌────────────────────────────────────┐
│  < Accueil     Invitations reçues  │
├────────────────────────────────────┤
│  Projet privé              Mix     │
│  Invité par demo.owner             │
│  [Accepter]  [Refuser]  [Voir]     │
├────────────────────────────────────┤
│  Anniversaire de Max     Event     │
│  Invité par max                    │
│  [Accepter]  [Refuser]  [Voir]     │
└────────────────────────────────────┘
```

- **Voir** ouvre l'Event ou le Mix (E12, E13) avant de répondre, avec « Accepter » et « Refuser » en en-tête. Pour une playlist privée, l'invité voit son nom, sa description et son owner. Il ne voit les musiques qu'une fois l'invitation acceptée.
- **Accepter** : l'utilisateur devient participant, et la playlist s'ouvre. Possible avant le début et de n'importe où.
- **Refuser** : l'invitation disparaît. Une playlist privée reste alors invisible pour lui.

#### E9 · Créer un Event

```text
┌────────────────────────────────────┐
│  < Accueil         Créer un Event  │
├────────────────────────────────────┤
│  Nom                               │
│  [Soirée chez Léa               ]  │
│  Description                       │
│  [Années 80, venez déguisés     ]  │
├────────────────────────────────────┤
│  Visibilité                        │
│  (•) Public      ( ) Privé         │
├────────────────────────────────────┤
│  Qui peut proposer et voter        │
│  (•) Tout le monde                 │
│  ( ) Les invités seulement         │
│  ( ) Sur place et à l'heure        │
├────────────────────────────────────┤
│  Si « Sur place et à l'heure » :   │
│  Adresse [12 rue Oberkampf      ]  │
│  Début   [29/11/2026  20:00     ]  │
│  Fin     [29/11/2026  22:00     ]  │
├────────────────────────────────────┤
│  [        Créer l'Event         ]  │
└────────────────────────────────────┘
```

- **Par défaut** : public, et tout le monde peut voter (V.2.1).
- **Public** : tout le monde le trouve dans Rechercher. **Privé** : seuls les invités le voient.
- **Sur place et à l'heure** : l'adresse (avec des suggestions, dont l'app tire la position), le début et la fin. La fin vaut par défaut le début plus 2 heures.
- **Après la création** : l'Event s'ouvre (E12).
- **Messages** : « Tu as déjà une playlist nommée « Soirée chez Léa » », « La fin doit être après le début, et dans le futur ».

> Tant qu'[API-9](backlog/api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote) n'est pas fait, l'API exige une adresse pour tout Event : le formulaire la demande toujours, et le choix « Sur place et à l'heure » n'existe pas encore.

#### E10 · Créer un Mix

```text
┌────────────────────────────────────┐
│  < Accueil           Créer un Mix  │
├────────────────────────────────────┤
│  Nom                               │
│  [Road trip                     ]  │
│  Description                       │
│  [Pour la route vers Biarritz   ]  │
├────────────────────────────────────┤
│  Visibilité                        │
│  (•) Public      ( ) Privé         │
├────────────────────────────────────┤
│  Qui peut modifier                 │
│  (•) Tout le monde                 │
│  ( ) Les invités seulement         │
├────────────────────────────────────┤
│  [         Créer le Mix         ]  │
└────────────────────────────────────┘
```

- **Par défaut** : public, et tout le monde peut modifier (V.2.3).
- Le formulaire ne propose ni lieu ni horaire : un Mix se construit à distance, et le sujet n'impose pas d'horaire. Sans dates, un Mix est toujours « En cours ».
- **Après la création** : le Mix s'ouvre (E13).

#### E11 · Rechercher

```text
┌────────────────────────────────────┐
│  Rechercher                        │
│  Les playlists publiques en cours  │
│  ou à venir                        │
├────────────────────────────────────┤
│  Soirée chez Léa        Event  >   │
│  par lea · En cours · à 120 m      │
│  Années 80                Mix  >   │
│  par tom · En cours                │
│  Anniversaire de Max    Event  >   │
│  par max · À venir · à 3,2 km      │
├────────────────────────────────────┤
│   Accueil   [Rechercher]  Profil   │
└────────────────────────────────────┘
```

- **Contenu** : tous les Events et Mix publics qui ne sont pas terminés, y compris les miens. Une playlist privée n'y apparaît jamais.
- La distance s'affiche pour un Event, si l'utilisateur a autorisé sa position.

#### E12 · Event

```text
┌────────────────────────────────────┐
│  < Retour         Soirée chez Léa  │
│  Event · Public · En cours         │
│  par lea · 12 rue Oberkampf        │
│  Tout le monde peut voter          │
│  [Participants]         [Inviter]  │
├────────────────────────────────────┤
│  Classement                        │
│  1. Take On Me · a-ha              │
│     12 votes            [Retirer]  │
│  2. Africa · Toto                  │
│     8 votes               [Voter]  │
│  3. Hello · Lionel Richie          │
│     8 votes               [Voter]  │
├────────────────────────────────────┤
│  [   + Proposer une musique    ]   │
├────────────────────────────────────┤
│  Lecteur (owner seulement)         │
│  En cours : Take On Me · a-ha      │
│  [Pause]              [Suivante]   │
└────────────────────────────────────┘
```

L'en-tête dépend de qui regarde :

| Qui regarde | En-tête |
| --- | --- |
| Pas membre, Event public | « Rejoindre ». Grisé avec la raison si c'est impossible maintenant : « Commence le 06/12 à 20:00 », « Terminé », ou, pour un Event sur place, « Tu es à 2,3 km. Rapproche-toi à moins de 500 m ». Il voit le classement, sans pouvoir agir |
| Invité, depuis E8 | « Accepter » et « Refuser » |
| Participant | « Participants » et « Quitter ». « Inviter » s'il en a reçu le droit |
| Owner | « Participants » et « Inviter ». Le lecteur, en bas de l'écran. L'owner ne peut pas quitter sa playlist |

- **Classement** : plus de votes d'abord. À égalité, la musique proposée le plus tôt passe devant, comme sur le serveur. Il se met à jour en direct.
- **Voter** et **Retirer** : un vote par musique et par personne. On peut voter pour sa propre proposition.
- **Lecteur** : seulement sur le téléphone de l'owner. Il joue les musiques du classement, la première d'abord. Quand une musique est finie, ou sur « Suivante », elle est marquée jouée, sort du classement, et la suivante commence.
- **Une action refusée** affiche la raison : licence « invités seulement », hors zone ou hors horaire, Event pas commencé ou terminé. L'app ne sait pas à l'avance si un participant est entré par invitation : elle tente l'action et affiche le refus.
- Pas de suppression de musique dans un Event : on propose et on vote ([Ce que le plan ne fait pas](#ce-que-le-plan-ne-fait-pas)).

#### E13 · Mix

```text
┌────────────────────────────────────┐
│  < Retour               Road trip  │
│  Mix · Privé · par tom             │
│  Les invités seulement modifient   │
│  [Participants]         [Inviter]  │
├────────────────────────────────────┤
│  1. Wonderwall · Oasis         ≡   │
│  2. Creep · Radiohead          ≡   │
│  3. Song 2 · Blur              ≡   │
│  Glisser ≡ pour déplacer.          │
│  Balayer à gauche pour supprimer.  │
├────────────────────────────────────┤
│  [    + Ajouter une musique    ]   │
├────────────────────────────────────┤
│  Lecteur                           │
│  En cours : Wonderwall · Oasis     │
│  [Pause]              [Suivante]   │
└────────────────────────────────────┘
```

- **En-tête** : comme pour l'Event (E12), sans condition de lieu ni d'horaire.
- **Ajouter** : la musique va à la fin. **Déplacer** : glisser une ligne. Les changements des autres arrivent en direct.
- **Supprimer** : proposé seulement à l'owner, aux participants qui ont le droit d'inviter et à la personne qui a ajouté la musique.
- **Conflit** : si quelqu'un a déplacé la même musique en même temps, « Quelqu'un a déplacé cette musique en même temps, la liste a été rechargée ».
- **Lecteur** : chacun écoute le Mix sur son téléphone, dans l'ordre de la liste. Il existe déjà dans l'app.

#### E14 · Ajouter une musique

```text
┌────────────────────────────────────┐
│  Ajouter une musique    [Fermer]   │
├────────────────────────────────────┤
│  [daft punk                     ]  │
├────────────────────────────────────┤
│  One More Time · Daft Punk         │
│  5:20                  [Ajouter]   │
│  Get Lucky · Daft Punk             │
│  6:09            Déjà dans la liste│
└────────────────────────────────────┘
```

- Une feuille qui s'ouvre par-dessus l'Event ou le Mix. La même pour les deux.
- **Recherche** dans le catalogue de YouTube Music, par le serveur.
- **Messages** : « Cette musique est déjà dans la liste », « La liste est pleine (200 musiques) ».

#### E15 · Participants

```text
┌────────────────────────────────────┐
│  < Retour            Participants  │
├────────────────────────────────────┤
│  Owner                             │
│  lea                               │
├────────────────────────────────────┤
│  Participants       Peut inviter   │
│  tom                        [oui]  │
│  [Retirer]                         │
│  max                        [non]  │
│  [Retirer]                         │
└────────────────────────────────────┘
```

- **Tout membre** voit la liste. Toucher un nom ouvre son profil (E20).
- **L'owner seulement** donne ou retire le droit d'inviter, et retire un participant.
- **Pas exigé par le sujet**, voir le point 2 de [À valider par l'équipe](#à-valider-par-léquipe).

#### E16 · Inviter

```text
┌────────────────────────────────────┐
│  < Retour                 Inviter  │
├────────────────────────────────────┤
│  [al                            ]  │
├────────────────────────────────────┤
│  alice                 [Inviter]   │
│  alex         Invitation envoyée   │
│  albert              Déjà membre   │
└────────────────────────────────────┘
```

- Proposé à l'owner, et aux participants qui ont le droit d'inviter.
- **Recherche** par le début du username.
- **Messages** : « Invitation envoyée », « Déjà membre », « Déjà invité », « Cette playlist est terminée ».

#### E17 · Mon profil

```text
┌────────────────────────────────────┐
│  Profil                     alice  │
├────────────────────────────────────┤
│  Public · visible par tous         │
│  Bio     Fan de jazz et de funk    │
│  Genres  Jazz, Funk, Soul          │
├────────────────────────────────────┤
│  Amis · visible par mes amis       │
│  Prénom  Alice                     │
│  Nom     Martin                    │
├────────────────────────────────────┤
│  Privé · visible par moi seul      │
│  Email   alice@exemple.fr          │
│  Né le   12/03/1999                │
├────────────────────────────────────┤
│  [     Modifier mon profil      ]  │
│  [  Mes amis (4) · 1 demande    ]  │
│  Google  [  Lier mon compte   ]    │
│  [        Se déconnecter        ]  │
├────────────────────────────────────┤
│   Accueil   Rechercher  [Profil]   │
└────────────────────────────────────┘
```

- **Les champs** sont ceux proposés par la décision D5 ([ADR-0025](ADR/0025-metier-champs-profil.md)), à valider.
- **Google** : « Lier mon compte » pour un compte créé par email. « Compte Google lié » sinon.
- **Se déconnecter** ramène à Bienvenue (E1). Le bouton est aujourd'hui sur l'accueil : il passe ici.

#### E18 · Modifier mon profil

```text
┌────────────────────────────────────┐
│  < Profil     Modifier mon profil  │
├────────────────────────────────────┤
│  Public · visible par tous         │
│  Bio                               │
│  [Fan de jazz et de funk        ]  │
│  Genres                            │
│  [x] Jazz   [x] Funk   [ ] Rock    │
│  [x] Soul   [ ] Rap    [ ] ...     │
├────────────────────────────────────┤
│  Amis · visible par mes amis       │
│  Prénom  [Alice                 ]  │
│  Nom     [Martin                ]  │
├────────────────────────────────────┤
│  Privé · visible par moi seul      │
│  Email   alice@exemple.fr          │
│          (ne se modifie pas)       │
│  Né le   [12/03/1999            ]  │
├────────────────────────────────────┤
│  [          Enregistrer         ]  │
└────────────────────────────────────┘
```

- Chaque section dit qui la verra.
- **Genres** : une liste fermée, à fixer avec D5.
- **Enregistrer** ramène à E17.

#### E19 · Amis

```text
┌────────────────────────────────────┐
│  < Profil                    Amis  │
├────────────────────────────────────┤
│  [Ajouter un ami : username     ]  │
├────────────────────────────────────┤
│  Demandes reçues                   │
│  tom          [Accepter] [Refuser] │
├────────────────────────────────────┤
│  Mes amis                          │
│  max                            >  │
│  demo.owner                     >  │
└────────────────────────────────────┘
```

- **Ajouter un ami** : la recherche par username affiche des résultats. Toucher un résultat ouvre son profil (E20), d'où l'on envoie la demande.
- **Demandes reçues** : accepter ou refuser.
- **Mes amis** : toucher un ami ouvre son profil (E20).

#### E20 · Profil d'un autre

```text
┌────────────────────────────────────┐
│  < Amis                       tom  │
├────────────────────────────────────┤
│  Public                            │
│  Bio     Batteur, fan de rock      │
│  Genres  Rock, Punk                │
├────────────────────────────────────┤
│  Amis                              │
│  Prénom  Tom                       │
│  Nom     Durand                    │
├────────────────────────────────────┤
│  [       Retirer des amis       ]  │
└────────────────────────────────────┘
```

| Qui regarde | Ce qu'il voit |
| --- | --- |
| Un ami | La partie publique et la partie amis. Bouton « Retirer des amis » |
| Quelqu'un d'autre | La partie publique seulement. À la place de la partie amis : « Visible seulement par ses amis ». Bouton « Ajouter en ami » |

- La partie privée n'est jamais affichée à quelqu'un d'autre (V.6). C'est le serveur qui filtre.
- **Ajouter en ami** affiche ensuite « Demande envoyée ». Si une demande existe déjà : « Une demande est déjà en attente ».

### Ce que le plan couvre

Chaque exigence du sujet qui concerne l'app, avec les écrans et les parcours qui la montrent.

| Exigence | Écrans | Parcours |
| --- | --- | --- |
| **V.1 Utilisateur** | | |
| Créer un compte au premier lancement, par email et mot de passe ou par Google | E1, E3 | P1 |
| Lier son compte Google à un compte existant | E17 | P2 |
| Renseigner et modifier ses informations publiques, réservées aux amis, privées, et ses préférences musicales | E17, E18 | P2 |
| Des amis, pour que les informations « réservées aux amis » aient un sens | E19, E20 | P3 |
| Valider l'email d'un compte créé par email | E4, et E5 pour un compte pas validé | P1 |
| Changer son mot de passe en cas d'oubli | E5, E6 | P1 |
| **V.2 Deux services sur trois** | E12, E13 | P4, P6 |
| **V.2.1 Music Track Vote** | | |
| N'importe qui propose une musique et vote | E12, E14 | P4 |
| Plus de votes, la musique est jouée plus tôt | E12 (classement, lecteur) | P4 |
| Public par défaut. Public : tout le monde le trouve et vote | E9, E11, E12 | P4 |
| Privé : seuls les invités le trouvent et votent | E8, E16 | P5 |
| Licence par défaut : tout le monde vote | E9 | P4 |
| Licence : seuls les invités votent | E9, E12 | P5 |
| Licence : seuls ceux qui sont sur place, à l'heure, votent | E9, E12 | P5 |
| Votes simultanés | E12 (le serveur classe, mise à jour en direct) | P4 |
| **V.2.3 Music Playlist Editor** | | |
| Construire une playlist à plusieurs, en temps réel | E13, E14 | P6 |
| « Avec ses amis ou des gens qui ont les mêmes goûts » | E16, E20 (genres publics), E11 (Mix publics) | P3, P6 |
| Public par défaut, accessible à tous. Privé : seulement les invités | E10, E11, E8, E16 | P6 |
| Licence : tout le monde modifie, ou seulement les invités | E10, E13 | P6 |
| Déplacements simultanés | E13 (message de conflit, rechargement) | P6 |
| **V.3, V.5 Application** | | |
| L'app n'est qu'une télécommande, le back-end fait foi | Toutes | — |
| Adresse du back-end configurable dans l'app | E1, E2 | P1 |
| Connexion par réseau social dans l'app | E1 | P1 |
| **V.6 Sécurité** | | |
| Chacun accède à ses données, pas à celles des autres | E20 (jamais la partie privée) | P3 |
| Chaque action génère un log avec plateforme, appareil et version | Toutes les requêtes | — |
| **IV.2** L'app permet toutes les actions nécessaires | Quitter (E12, E13), retirer un ami (E20), se déconnecter (E17) | — |

### Ce que le plan ne fait pas

| Pas dans le plan | Pourquoi |
| --- | --- |
| Music Control Delegation, connexion Facebook, bonus | [Hors périmètre](#hors-périmètre) |
| Modifier ou supprimer une playlist après sa création | Ni le sujet ni l'API ne le prévoient |
| Voir et annuler ses invitations envoyées | Pas exigé. L'API sait annuler une invitation, mais ne liste pas celles qu'on a envoyées |
| Voir et annuler ses demandes d'ami envoyées | Pas exigé |
| Supprimer une musique dans un Event | Pas exigé : dans un Event, on propose et on vote. L'API le permet à l'owner et aux participants qui ont le droit d'inviter |
| Montrer aux participants d'un Event la musique en cours de lecture | Pas exigé, et l'API ne le donne pas |
| Chercher des personnes aux goûts proches | Le sujet le décrit sans l'exiger. Les genres sont publics (E20), et un Mix public est ouvert à tous (E11) |
| Filtres et tris dans les listes | Pas exigé |
| Image de couverture d'une playlist | Pas exigé, et l'API n'a pas de route d'envoi d'image |
| Notifications push | Pas exigé |
| Changer de username | Pas exigé |

### À valider par l'équipe

1. **Le plan dans son ensemble** : trois onglets, 20 écrans, 6 parcours. Deux changements par rapport à l'app actuelle : « Se déconnecter » passe de l'accueil au profil, et l'onglet loupe ouvre Rechercher au lieu de la création d'un Event.
2. **E15 Participants** : pas exigé par le sujet. L'écran est déjà codé (`UserGestionPlaylist`), mais aucun écran n'y mène. Proposition : le garder, car le relier et le corriger est un petit ticket ([APP-12](backlog/app.md#app-12--participants)).
3. **« À découvrir » sur l'accueil (E7)** : pas exigé, et fait doublon avec Rechercher (E11). Il est déjà codé. Proposition : le garder.
4. **La licence « Sur place et à l'heure »** : décision D2 ([ADR-0022](ADR/0022-metier-licence-sur-place.md)), puis [API-9](backlog/api.md#api-9--licence--sur-place-et-à-lheure--optionnelle-vote) côté API. E9, E12 et P5 en dépendent.
5. **Les logs des actions qui n'appellent pas l'API** : décision D4 ([ADR-0024](ADR/0024-secu-logs-actions-app.md)). Dans ce plan, ce sont : se déconnecter, enregistrer l'adresse du serveur, mettre en pause ou relancer un lecteur, passer à la musique suivante dans un Mix, et ouvrir un écran qui ne charge rien (par exemple E3, E5 ou E18). Toutes les autres actions, et l'ouverture des écrans qui chargent des données, passent par l'API et sont loguées. Il faut soit assumer ce manque en soutenance, soit ajouter une route `POST /logs`.
6. **Les champs du profil** : décision D5 ([ADR-0025](ADR/0025-metier-champs-profil.md)). E17, E18 et E20 en dépendent.
7. **Deux changements demandés à l'API par ce plan** :
   - [API-10](backlog/api.md#api-10--profil-utilisateur) : le profil d'un autre indique si l'on est amis (`isFriend`), pour afficher « Ajouter en ami » ou « Retirer des amis » (E20).
   - [API-12](backlog/api.md#api-12--amis--liste-retrait-et-usernames-des-demandes) : la liste des demandes envoyées n'est plus utile, puisque l'app ne la montre pas.
8. **La répartition des écrans** entre les personnes qui travaillent sur l'app, à partir du [plan des écrans du backlog](backlog/app.md#plan-des-écrans). Le travail continue sur `front/home` : se répartir les écrans évite de modifier les mêmes fichiers en même temps.

---

## État d'avancement

Le projet a deux parties : le **serveur**, qui contient toutes les règles et les données, et l'**application iPhone**, qui les affiche. Le serveur est très avancé, l'application l'est moins.

L'état de chaque fonctionnalité, côté serveur et côté application, est tenu à jour dans [description-sujet.md](description-sujet.md).

## Hors périmètre

- **Music Control Delegation** : le sujet demande deux services sur trois.
- **Connexion Facebook** : le sujet demande Facebook ou Google, et Google est retenu.
- **Bonus** (version web, objets connectés, abonnement payant, mode hors ligne) : ils ne seront envisagés qu'une fois la partie obligatoire terminée. Leur analyse est dans [_bonus-optimisations-optionnelles.md](_bonus-optimisations-optionnelles.md).

---

## Démonstration

Des données de démonstration sont générées pour la présentation : environ 50 utilisateurs fictifs, avec leurs playlists, leurs votes et leurs amis. Deux comptes fixes servent de fil conducteur.

**`demo.owner`** est l'organisateur. Il possède une playlist de chaque sorte :

| Playlist | Ce qu'elle montre |
| --- | --- |
| Soirée en cours | Un événement en cours, que l'on peut rejoindre sur place, avec un classement et des musiques déjà jouées |
| Soirée à venir | Un événement pas encore commencé : seul l'organisateur le prépare |
| Soirée terminée | Un événement fini : il n'apparaît plus dans les listes publiques |
| Playlist collaborative | Un Mix public, ouvert à tous |
| Projet privé | Un Mix privé, réservé aux invités, avec des invitations en attente |

**`demo.guest`** est l'invité :

- il est ami avec `demo.owner` ;
- il participe à « Playlist collaborative » ;
- il est invité à « Projet privé » ;
- il a reçu une demande d'ami ;
- il n'est **pas** membre de « Soirée en cours », ce qui permet de montrer comment on rejoint un événement sur place.

Les dates sont recalculées à chaque génération : il faut relancer la génération juste avant la démonstration pour que la soirée soit bien « en cours ». Les soirées sont placées à 42 Paris, ou à l'endroit réglé dans le `.env` (voir la section Évaluation du [README](README.md#évaluation)).

---

## Lexique

| Terme | Sens |
| --- | --- |
| **Événement** | Playlist du service Music Track Vote : une soirée dans un lieu, où l'on vote |
| **Mix** | Playlist du service Music Playlist Editor : construite à plusieurs, à distance |
| **Organisateur** (owner) | La personne qui a créé l'événement ou le Mix |
| **Privilège** | Droit donné par l'organisateur à un participant : inviter et retirer des musiques (dans l'app, dans un Mix seulement) |
| **Visibilité** | Public ou privé : qui peut trouver l'événement ou le Mix |
| **Licence** | Qui peut participer (ajouter, voter, modifier) : tout le monde, ou les invités seulement |
| **Sur place** | À moins de 500 mètres de l'adresse de l'événement, pendant son horaire |
| **E1 à E20** | Les écrans de l'app, dans le [plan des écrans](#les-écrans) |
| **P1 à P6** | Les parcours utilisateur, dans le [plan](#les-parcours) |
| **Feuille** | Un écran qui s'ouvre par-dessus le précédent, et se ferme pour y revenir |
