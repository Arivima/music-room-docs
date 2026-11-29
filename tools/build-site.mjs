// Construit le site de la documentation dans _site/, à partir de docs/.
//
// - Chaque fichier .md de docs/ devient une page .html ; README.md devient index.html.
// - Les autres fichiers de docs/ (PDF, images…) sont copiés tels quels.
// - Les ancres des titres sont calculées comme sur GitHub (github-slugger) :
//   un lien qui marche sur GitHub marche aussi sur le site.
// - Les liens relatifs vers un .md sont réécrits vers le .html.
// - Les blocs ```mermaid sont affichés par Mermaid, dans le navigateur.
//
// Usage, depuis la racine du dépôt : node tools/build-site.mjs  (ou make build)

import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import GithubSlugger from "github-slugger";

const ROOT = process.cwd();
const SRC = join(ROOT, "docs");
const OUT = join(ROOT, "_site");
const IGNORED = new Set([".DS_Store"]);
const REPO_URL = "https://github.com/Arivima/music-room-docs";

// Versions fixées des bibliothèques chargées par le navigateur.
const GITHUB_MARKDOWN_CSS = "https://cdn.jsdelivr.net/npm/github-markdown-css@5.8.1/github-markdown.min.css";
const MERMAID = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs";

// Le menu du site : chemin du fichier dans docs/, et libellé.
// Un nouveau fichier devient une page même s'il n'est pas dans le menu.
const NAV = [
  ["evaluation.md", "⭐ Évaluation"],
  ["README.md", "📦 Installer"],
  ["CONTRIBUTING.md", "🏗️ Contribuer"],
  ["description-metier.md", "📚 Description fonctionnelle (métier)"],
  ["description-architecture.md", "📚 Description architecture"],
  ["description-securite.md", "📚 Description sécurité"],
  ["description-equipe.md", "📚 Description organisationnelle"],
  ["ADR/README.md", "📚 Décisions d'architecture (ADR)"],
  ["en.subject.pdf", "📄 Sujet (PDF)"],
  ["description-sujet.md", "📌 Conformité au sujet"],
  ["backlog/README.md", "📌 Backlog transverse"],
  ["backlog/api.md", "📌 Backlog API"],
  ["backlog/app.md", "📌 Backlog app"],
  ["_bonus-optimisations-optionnelles.md", "📌 Bonus et optimisations"],
];

// Tous les fichiers de docs/, en chemins relatifs avec des « / ».
function listFiles(dir) {
  const files = [];
  for (const name of readdirSync(dir).sort()) {
    if (IGNORED.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...listFiles(path));
    else files.push(relative(SRC, path).split(sep).join("/"));
  }
  return files;
}

function htmlPath(mdPath) {
  return mdPath.replace(/(^|\/)README\.md$/, "$1index.html").replace(/\.md$/, ".html");
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Un slugger par page, remis à zéro avant chaque rendu, comme GitHub.
let slugger = new GithubSlugger();
const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
md.use(anchor, { slugify: (text) => slugger.slug(text), tabIndex: false });

const defaultFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (token.info.trim() === "mermaid") {
    return `<pre class="mermaid">${escapeHtml(token.content)}</pre>\n`;
  }
  return defaultFence(tokens, idx, options, env, self);
};

const defaultLinkOpen = md.renderer.rules.link_open
  ?? ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const href = token.attrGet("href") ?? "";
  if (!/^[a-z]+:/i.test(href) && !href.startsWith("#")) {
    const [path, hash] = href.split("#");
    if (path.endsWith(".md")) {
      token.attrSet("href", htmlPath(path) + (hash !== undefined ? `#${hash}` : ""));
    }
  } else if (/^https?:/i.test(href)) {
    token.attrSet("rel", "noopener");
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

function page({ title, body, source, depth }) {
  const up = "../".repeat(depth);
  const nav = NAV.map(([file, label]) => {
    const current = file === source ? ' aria-current="page"' : "";
    return `<li><a href="${up}${htmlPath(file)}"${current}>${escapeHtml(label)}</a></li>`;
  }).join("\n        ");
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} · Music Room</title>
  <link rel="stylesheet" href="${GITHUB_MARKDOWN_CSS}">
  <style>
    :root { --bg: #ffffff; --side: #f6f8fa; --line: #d1d9e0; --ink: #1f2328; --muted: #59636e; --accent: #0969da; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #0d1117; --side: #151b23; --line: #3d444d; --ink: #f0f6fc; --muted: #9198a1; --accent: #4493f8; }
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; }
    .layout { display: grid; grid-template-columns: 250px minmax(0, 1fr); min-height: 100vh; }
    nav { background: var(--side); border-right: 1px solid var(--line); padding: 24px 16px; font-size: 14px; }
    nav .brand { font-weight: 600; font-size: 16px; margin: 0 0 4px; }
    nav .brand a { color: var(--ink); text-decoration: none; }
    nav .tagline { color: var(--muted); margin: 0 0 16px; font-size: 13px; }
    nav ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; position: sticky; top: 16px; }
    nav li a { display: block; padding: 6px 10px; border-radius: 6px; color: var(--ink); text-decoration: none; }
    nav li a:hover { background: var(--bg); }
    nav li a[aria-current="page"] { background: var(--bg); color: var(--accent); font-weight: 600; }
    main { padding: 32px max(16px, 4vw) 64px; min-width: 0; }
    .markdown-body { max-width: 980px; margin: 0 auto; }
    .markdown-body pre.mermaid { background: transparent; text-align: center; }
    .source { max-width: 980px; margin: 32px auto 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }
    .source a { color: var(--accent); }
    @media (max-width: 860px) {
      .layout { grid-template-columns: minmax(0, 1fr); }
      nav { border-right: 0; border-bottom: 1px solid var(--line); }
      nav ul { position: static; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
    }
  </style>
</head>
<body>
  <div class="layout">
    <nav aria-label="Documentation">
      <p class="brand"><a href="${up}index.html">Music Room</a></p>
      <p class="tagline">Documentation commune</p>
      <ul>
        ${nav}
      </ul>
    </nav>
    <main>
      <article class="markdown-body">
${body}
      </article>
      <p class="source">Source : <a href="${REPO_URL}/blob/main/docs/${source}">docs/${escapeHtml(source)}</a> · généré à partir du dépôt <a href="${REPO_URL}">music-room-docs</a></p>
    </main>
  </div>
  <script type="module">
    import mermaid from "${MERMAID}";
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    mermaid.initialize({ startOnLoad: true, theme: dark ? "dark" : "default", securityLevel: "strict" });
  </script>
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
let pages = 0;
let assets = 0;
for (const file of listFiles(SRC)) {
  const target = join(OUT, file.endsWith(".md") ? htmlPath(file) : file);
  mkdirSync(dirname(target), { recursive: true });
  if (!file.endsWith(".md")) {
    copyFileSync(join(SRC, file), target);
    assets += 1;
    continue;
  }
  const text = readFileSync(join(SRC, file), "utf-8");
  slugger = new GithubSlugger();
  const body = md.render(text);
  const title = (text.match(/^#\s+(.+)$/m)?.[1] ?? file).replace(/`/g, "");
  writeFileSync(target, page({ title, body, source: file, depth: file.split("/").length - 1 }));
  pages += 1;
}
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`_site/ : ${pages} pages, ${assets} fichier(s) copié(s) tel(s) quel(s)`);
