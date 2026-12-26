#!/usr/bin/env python3
"""Build dist/<skill>.skill packages and the skill table in README.md.

  python scripts/build.py          rebuild both
  python scripts/build.py --check  change nothing; exit 1 if either is out of date

Reads plugins/ and .claude-plugin/marketplace.json. Uses no network.
"""
import json
import sys
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
START, END = "<!-- skills:start -->", "<!-- skills:end -->"


def plugins():
    return json.loads((REPO / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))["plugins"]


def source_files(name):
    root = REPO / "plugins" / name / "skills" / name
    return {f"{name}/{p.relative_to(root).as_posix()}": p.read_bytes()
            for p in sorted(root.rglob("*")) if p.is_file() and p.name != ".DS_Store"}


def package_files(path):
    if not path.exists():
        return None
    with zipfile.ZipFile(path) as z:
        return {i.filename: z.read(i) for i in z.infolist()}


def write_package(path, files):
    path.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items():
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)


def table():
    groups = {}
    for p in plugins():
        groups.setdefault(p["category"], []).append(p)
    out = []
    for category, items in groups.items():
        out += [f"### {category}", "", "| Skill | What it covers | Package |", "|---|---|---|"]
        out += [f'| `{p["name"]}` | {p["description"]} | [Download](dist/{p["name"]}.skill) |' for p in items]
        out.append("")
    return "\n".join(out).rstrip()


def main():
    check, stale = "--check" in sys.argv, []
    for p in plugins():
        path, files = REPO / "dist" / f'{p["name"]}.skill', source_files(p["name"])
        if package_files(path) != files:
            stale.append(path.name)
            if not check:
                write_package(path, files)
    readme = REPO / "README.md"
    text = readme.read_text(encoding="utf-8")
    head, rest = text.split(START, 1)
    new = f"{head}{START}\n{table()}\n{END}{rest.split(END, 1)[1]}"
    if new != text:
        stale.append("README.md")
        if not check:
            readme.write_text(new, encoding="utf-8")
    print(("Out of date: " if check else "Rebuilt: ") + ", ".join(stale) if stale else "Everything is up to date")
    return 1 if check and stale else 0


if __name__ == "__main__":
    sys.exit(main())
