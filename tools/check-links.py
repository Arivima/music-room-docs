"""Vérifie les liens des fichiers Markdown de la documentation.

Pour chaque lien relatif : le fichier visé existe, et l'ancre (#…) correspond
à un titre de ce fichier, calculée comme sur GitHub. Les liens http(s) ne sont
pas vérifiés.

Usage : python3 tools/check-links.py [dossier]   (par défaut : le dossier courant)
Code de sortie : 0 si tout est bon, 1 s'il y a un lien cassé.
"""
import os
import re
import sys
from urllib.parse import unquote

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
IGNORED_DIRS = {".git", ".github", "node_modules", "_site"}
LINK = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)\)")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")


def slugify(title: str) -> str:
    """Slug d'un titre, comme GitHub : minuscules, ponctuation retirée, espaces → tirets."""
    title = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", title)
    title = title.lower()
    title = re.sub(r"[^\w\- ]", "", title)
    return title.replace(" ", "-")


def without_code(text: str) -> list[str]:
    """Les lignes du fichier, celles des blocs de code remplacées par du vide."""
    lines, inside = [], False
    for line in text.split("\n"):
        if line.lstrip().startswith("```"):
            inside = not inside
            lines.append("")
            continue
        lines.append("" if inside else line)
    return lines


def anchors(path: str) -> set[str]:
    seen: dict[str, int] = {}
    result = set()
    with open(path, encoding="utf-8") as f:
        for line in without_code(f.read()):
            match = HEADING.match(line)
            if not match:
                continue
            slug = slugify(match.group(2))
            count = seen.get(slug, 0)
            seen[slug] = count + 1
            result.add(slug if count == 0 else f"{slug}-{count}")
    return result


def main() -> int:
    cache: dict[str, set[str]] = {}
    broken: list[str] = []
    total = files = 0
    for dirpath, dirs, names in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in IGNORED_DIRS)
        for name in sorted(names):
            if not name.endswith(".md"):
                continue
            files += 1
            source = os.path.join(dirpath, name)
            with open(source, encoding="utf-8") as f:
                lines = without_code(f.read())
            for number, line in enumerate(lines, 1):
                line = re.sub(r"`[^`]*`", "", line)
                for target in LINK.findall(line):
                    if re.match(r"^[a-z]+:", target):
                        continue
                    total += 1
                    path_part, _, anchor = target.partition("#")
                    dest = source if not path_part else os.path.normpath(
                        os.path.join(dirpath, unquote(path_part)))
                    where = f"{os.path.relpath(source, ROOT)}:{number}"
                    if not os.path.exists(dest):
                        broken.append(f"{where}  fichier introuvable : {target}")
                        continue
                    if anchor and dest.endswith(".md"):
                        if dest not in cache:
                            cache[dest] = anchors(dest)
                        if unquote(anchor) not in cache[dest]:
                            broken.append(f"{where}  ancre introuvable : {target}")

    print(f"{files} fichiers, {total} liens, liens cassés : {len(broken)}")
    for item in broken:
        print("  " + item)
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
