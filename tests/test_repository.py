"""Checks that the marketplace, plugins, packages and README agree and are safe to install."""
import importlib.util
import json
import re
import zipfile
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parent.parent
MARKET = json.loads((REPO / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))
NAMES = [p["name"] for p in MARKET["plugins"]]
spec = importlib.util.spec_from_file_location("build", REPO / "scripts/build.py")
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


def skill_dir(name):
    return REPO / "plugins" / name / "skills" / name


def test_inventory_matches():
    assert len(NAMES) == len(set(NAMES))
    assert set(NAMES) == {p.name for p in (REPO / "plugins").iterdir() if p.is_dir()}
    assert set(NAMES) == {p.stem for p in (REPO / "dist").glob("*.skill")}


@pytest.mark.parametrize("entry", MARKET["plugins"], ids=NAMES)
def test_plugin_manifest_matches_marketplace(entry):
    m = json.loads((REPO / entry["source"] / ".claude-plugin/plugin.json").read_text(encoding="utf-8"))
    for key in ("name", "description", "version", "license"):
        assert m[key] == entry[key]


@pytest.mark.parametrize("name", NAMES)
def test_skill_header(name):
    text = (skill_dir(name) / "SKILL.md").read_text(encoding="utf-8")
    header = yaml.safe_load(text.split("---", 2)[1])
    assert set(header) == {"name", "description"}, "skills must not request tools or hooks"
    assert header["name"] == name
    assert 0 < len(header["description"]) <= 1024
    assert "<" not in header["description"] and ">" not in header["description"]


@pytest.mark.parametrize("name", NAMES)
def test_only_text_files(name):
    files = [p for p in (REPO / "plugins" / name).rglob("*") if p.is_file()]
    assert {p.suffix for p in files} <= {".md", ".txt", ".json"}
    assert not any(p.is_symlink() for p in files)


@pytest.mark.parametrize("name", NAMES)
def test_no_hidden_characters(name):
    bad = re.compile("[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\U000e0000-\U000e007f]")
    for p in (REPO / "plugins" / name).rglob("*.md"):
        assert not bad.search(p.read_text(encoding="utf-8")), p


@pytest.mark.parametrize("name", NAMES)
def test_reference_files_exist(name):
    root = skill_dir(name)
    for ref in set(re.findall(r"`(references/[\w.-]+\.md)`", (root / "SKILL.md").read_text(encoding="utf-8"))):
        assert (root / ref).is_file(), ref


@pytest.mark.parametrize("name", NAMES)
def test_package(name):
    with zipfile.ZipFile(REPO / "dist" / f"{name}.skill") as z:
        entries = z.namelist()
    assert f"{name}/SKILL.md" in entries and f"{name}/LICENSE.txt" in entries
    assert all(e.startswith(f"{name}/") and ".." not in e for e in entries)


@pytest.mark.parametrize("name", NAMES)
def test_license_notice_kept(name):
    assert (skill_dir(name) / "LICENSE.txt").read_text() == (REPO / "LICENSE").read_text()
    assert "Copyright (c) 2026 Hemant Naik" in (REPO / "LICENSE").read_text()


def test_generated_files_are_current(monkeypatch):
    monkeypatch.setattr("sys.argv", ["build.py", "--check"])
    assert build.main() == 0


def test_cmmc_does_not_map_clause_numbers_to_levels():
    text = "".join(p.read_text(encoding="utf-8") for p in skill_dir("cmmc").rglob("*.md"))
    assert "7019 = Level" not in text and "7020 = Level" not in text
    assert "252.240-7997" in text and "252.204-7025" in text
