#!/usr/bin/env python3
"""Validate portfolio structure and data/projects.json schema."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "projects.json"

REQUIRED_FILES = [
    ROOT / "index.html",
    ROOT / "styles.css",
    ROOT / "app.js",
    ROOT / "embed.js",
    DATA_PATH,
]

ALLOWED_ROLES = {
    "Data Science",
    "Data Analyst",
    "AI Engineer",
    "Machine Learning Engineer",
}

REQUIRED_PROJECT_FIELDS = [
    "id",
    "title",
    "company",
    "roleTags",
    "summary",
    "problemSolved",
    "systemImprovement",
    "techStack",
    "repoUrl",
    "addedAt",
]


def validate() -> list[str]:
    errors: list[str] = []

    for fpath in REQUIRED_FILES:
        if not fpath.is_file():
            errors.append(f"Missing required file: {fpath.relative_to(ROOT)}")

    if not DATA_PATH.is_file():
        return errors

    try:
        payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        errors.append(f"Invalid JSON in data/projects.json: {exc}")
        return errors

    if not isinstance(payload, dict) or not isinstance(payload.get("projects"), list):
        errors.append("data/projects.json must be an object with a 'projects' array")
        return errors

    seen_ids: set[str] = set()
    for idx, proj in enumerate(payload["projects"]):
        if not isinstance(proj, dict):
            errors.append(f"projects[{idx}] must be an object")
            continue

        for field in REQUIRED_PROJECT_FIELDS:
            val = proj.get(field)
            if val is None or (isinstance(val, (str, list)) and len(val) == 0):
                errors.append(f"projects[{idx}] missing or empty field '{field}'")

        pid = proj.get("id", "")
        if pid in seen_ids:
            errors.append(f"Duplicate project id: '{pid}'")
        seen_ids.add(pid)

        roles = proj.get("roleTags", [])
        if isinstance(roles, list):
            invalid_roles = [r for r in roles if r not in ALLOWED_ROLES]
            if invalid_roles:
                errors.append(
                    f"projects[{idx}] ({pid}) has unsupported roleTags: {invalid_roles}"
                )

        repo_url = proj.get("repoUrl", "")
        if isinstance(repo_url, str) and not repo_url.startswith("https://github.com/"):
            errors.append(
                f"projects[{idx}] ({pid}) repoUrl must start with https://github.com/"
            )

    return errors


def main() -> int:
    errors = validate()
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    print(f"Portfolio validation passed ({len(payload['projects'])} projects).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
