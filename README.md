# Music Room · documentation

La documentation commune du projet Music Room : description du produit, architecture, sécurité, décisions (ADR) et backlog. Elle couvre les deux composants du projet, chacun dans son dépôt : l'API ([`tbellavia/music-room-api`](https://github.com/tbellavia/music-room-api)) et l'app iPhone (`tbellavia/music-room-app`).

**Le site : https://arivima.github.io/music-room-docs/**

Il est republié automatiquement à chaque push sur `main`.

- **Évaluateur** : commencer par [Évaluation](docs/evaluation.md), en ligne sur https://arivima.github.io/music-room-docs/evaluation.html.
- **Membre de l'équipe** : ce fichier explique comment modifier la documentation et la publier. Pour travailler sur le code, voir [CONTRIBUTING.md](docs/CONTRIBUTING.md).

## Sommaire

1. [Le contenu du dépôt](#le-contenu-du-dépôt)
2. [Les prérequis](#les-prérequis)
3. [Les commandes](#les-commandes)
4. [Mettre à jour la documentation](#mettre-à-jour-la-documentation)
5. [Publier](#publier)
6. [Les versions fixées](#les-versions-fixées)

## Le contenu du dépôt

```
music-room-docs/
├── README.md                    ← ce fichier
├── Makefile                     ← les commandes
├── docs/                        ← la documentation : chaque fichier .md devient une page du site
│   ├── README.md                ← page d'accueil du site : présentation, installation, sommaire
│   ├── evaluation.md            ← pour l'évaluateur : lancer le projet, où trouver les réponses
│   ├── CONTRIBUTING.md
│   ├── description-*.md
│   ├── _bonus-optimisations-optionnelles.md
│   ├── en.subject.pdf           ← le sujet, copié tel quel sur le site
│   ├── ADR/                     ← les décisions
│   └── backlog/                 ← les tickets
├── tools/
│   ├── check-links.py           ← vérifie les liens et les ancres
│   └── build-site.mjs           ← construit le site dans _site/
├── .github/workflows/pages.yml  ← vérifie, construit et publie le site
└── package.json, package-lock.json  ← les dépendances du site
```

Seul `docs/` est publié. Les dossiers `_site/` et `node_modules/` sont générés, et ignorés par git.

## Les prérequis

| Outil | Pour | Version de la CI |
| --- | --- | --- |
| `make` | Lancer les commandes | celle d'Ubuntu 24.04 |
| Python 3 | Vérifier les liens (`make check`), servir le site en local (`make serve`) | 3.14.9 |
| Node.js et npm | Construire le site (`make build`) | Node.js 24.22.3 |

Sur un Mac, `make` et Python 3 sont fournis avec les outils de développement d'Xcode. Node.js s'installe avec `brew install node` ou depuis [nodejs.org](https://nodejs.org).

## Les commandes

À lancer depuis la racine du dépôt.

| Commande | Effet |
| --- | --- |
| `make` ou `make help` | Liste les commandes |
| `make install` | Installe les dépendances du site, aux versions de `package-lock.json` (`npm ci`) |
| `make check` | Vérifie que chaque lien relatif mène à un fichier qui existe, et que chaque ancre `#…` correspond à un titre de ce fichier. Échoue s'il y a un lien cassé |
| `make build` | Construit le site dans `_site/`. Lance `make install` si besoin |
| `make serve` | Sert `_site/` sur http://localhost:8000. Un autre port : `make serve PORT=8080` |
| `make preview` | `check`, puis `build`, puis `serve` : la vérification complète avant une PR |
| `make clean` | Supprime `_site/` et `node_modules/` |

## Mettre à jour la documentation

La documentation suit les mêmes règles que le code ([CONTRIBUTING.md](docs/CONTRIBUTING.md#règles-de-travail)) : une branche, une pull request, une relecture.

1. **Créer une branche** : `git switch -c docs/<sujet>`, par exemple `docs/plan-ecrans`.
2. **Modifier les fichiers `.md` de `docs/`**, ou en ajouter.
   - **Un lien vers un autre document** est relatif au fichier qui le contient : `[ADR-0021](ADR/0021-archi-un-depot-par-composant.md)`, ou `[backlog](../backlog/README.md)` depuis un ADR.
   - **Une ancre** reprend le titre comme GitHub : en minuscules, sans ponctuation, les espaces remplacés par des tirets. `## À valider par l'équipe` donne `#à-valider-par-léquipe`, et `#### E1 · Bienvenue` donne `#e1--bienvenue`.
   - **Un lien vers le code** de l'API ou de l'app est un lien GitHub absolu, car les dépôts sont séparés.
   - **Un schéma** s'écrit en Mermaid, dans un bloc ` ```mermaid `. GitHub et le site l'affichent.
   - **Un PDF ou une image** se met dans `docs/` et se lie en relatif. Il est copié tel quel sur le site.
   - **Un nouveau fichier `.md`** devient une page du site. Pour qu'il apparaisse dans le menu de gauche, l'ajouter à la liste `NAV` de `tools/build-site.mjs`. Sinon, le lier depuis une autre page.
3. **Vérifier en local** : `make preview`, puis relire les pages modifiées sur http://localhost:8000, schémas compris.
4. **Committer et pousser** : un message qui commence par `docs:`, puis `git push -u origin docs/<sujet>`.
5. **Ouvrir une pull request vers `main`.** La CI vérifie les liens et construit le site, sans le publier. Une PR qui casse un lien est marquée en échec.
6. **Faire relire, puis fusionner.** La fusion dans `main` publie le site.

## Publier

La publication est automatique : il n'y a rien à lancer.

À chaque push sur `main`, y compris la fusion d'une pull request, le workflow **« Publier la documentation »** ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) :

1. vérifie les liens (`make check`) ;
2. construit le site (`make build`) ;
3. le publie sur GitHub Pages : https://arivima.github.io/music-room-docs/

Le site est à jour une minute ou deux après le push. On suit le déroulement dans l'onglet **Actions** du dépôt.

- **Si une étape échoue**, rien n'est publié, et la version précédente reste en ligne. Le journal de l'étape, dans l'onglet Actions, donne le fichier et la ligne du lien cassé. On corrige, puis on pousse à nouveau.
- **Pour republier sans rien changer** : onglet Actions → « Publier la documentation » → **Run workflow**, sur `main`.
- **La configuration GitHub**, déjà faite : le dépôt est public, et *Settings → Pages → Build and deployment → Source* vaut « GitHub Actions ».

## Les versions fixées

Rien n'est en « latest » : la même version du dépôt donne toujours le même site.

| Quoi | Version | Où la changer |
| --- | --- | --- |
| Runner de la CI | `ubuntu-24.04` | `.github/workflows/pages.yml` |
| `actions/checkout` | v7.0.1 | `.github/workflows/pages.yml` |
| `actions/setup-python` | v7.1.0 | idem |
| `actions/setup-node` | v7.1.0 | idem |
| `actions/upload-pages-artifact` | v5.0.0 | idem |
| `actions/deploy-pages` | v5.0.1 | idem |
| Python | 3.14.9 | idem |
| Node.js | 24.22.3 | idem |
| `markdown-it`, `markdown-it-anchor`, `github-slugger` | 14.1.0, 9.2.0, 2.0.0 | `package.json` et `package-lock.json` |
| `github-markdown-css` et `mermaid`, chargés par le navigateur | 5.8.1, 11.4.1 | `tools/build-site.mjs` |

Les actions sont fixées par **l'identifiant de leur commit**, avec la version en commentaire. Un tag peut être déplacé vers un autre code, un commit non.

**Pour monter une version**, dans une PR :

- **Une action** : trouver le commit du tag, puis remplacer l'identifiant et le commentaire dans `pages.yml`. Pour un tag annoté, l'identifiant à prendre est celui de la ligne qui finit par `^{}` :

  ```bash
  git ls-remote https://github.com/actions/checkout 'refs/tags/v7.0.1*'
  ```

- **Une dépendance npm** : `npm install --save-exact <paquet>@<version>`, qui met à jour `package.json` et `package-lock.json`.
- **Une bibliothèque du navigateur** : changer l'URL en tête de `tools/build-site.mjs`.

Puis `make preview`, pour vérifier que le site s'affiche comme avant.
