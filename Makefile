# Documentation de Music Room : vérifier, construire et voir le site en local.
# La publication est automatique à chaque push sur main (.github/workflows/pages.yml).

PORT ?= 8000

.DEFAULT_GOAL := help
.PHONY: help install check build serve preview clean

help: ## Liste les commandes
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-8s %s\n", $$1, $$2}'

install: node_modules ## Installe les dépendances du site (npm ci)

node_modules: package.json package-lock.json
	npm ci
	@touch node_modules

check: ## Vérifie les liens et les ancres de toute la documentation
	python3 tools/check-links.py .

build: install ## Construit le site dans _site/
	node tools/build-site.mjs

serve: ## Sert _site/ sur http://localhost:8000, ou sur PORT=… (Ctrl+C pour arrêter)
	python3 -m http.server $(PORT) --directory _site

preview: check build serve ## Vérifie, construit, puis sert le site en local

clean: ## Supprime _site/ et node_modules/
	rm -rf _site node_modules
