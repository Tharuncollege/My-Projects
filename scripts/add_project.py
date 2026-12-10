#!/usr/bin/env python3
"""Add or update a project entry in data/projects.json and validate it."""

from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path

from validate_portfolio import DATA_PATH, validate


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Add/update a project in data/projects.json")
    parser.add_argument("--json-file", help="Path to JSON file describing the project")
    parser.add_argument("--id", help="Unique project slug")
    parser.add_argument("--title", help="Display title")
    parser.add_argument("--company", help="Target startup or organization")
    parser.add_argument("--roles", nargs="+", help="Role tags")
    parser.add_argument("--summary", help="Concise project summary")
    parser.add_argument("--problem", help="Startup problem addressed")
    parser.add_argument("--improvement", help="Concrete system improvement added")
    parser.add_argument("--stack", nargs="+", help="Technologies used")
    parser.add_argument("--repo-url", help="GitHub repository URL")
    parser.add_argument("--live-url", default="", help="Optional live demo URL")
    parser.add_argument("--added-at", default=date.today().isoformat(), help="YYYY-MM-DD")
    parser.add_argument("--featured", action="store_true", help="Mark project as featured")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.json_file:
        entry = json.loads(Path(args.json_file).read_text(encoding="utf-8"))
    else:
        entry = {
            "id": args.id,
            "title": args.title,
            "company": args.company,
            "roleTags": args.roles or [],
            "summary": args.summary,
            "problemSolved": args.problem,
            "systemImprovement": args.improvement,
            "techStack": args.stack or [],
            "repoUrl": args.repo_url,
            "liveUrl": args.live_url,
            "addedAt": args.added_at,
            "featured": args.featured,
        }

    payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    projects = payload.get("projects", [])
    updated = False
    for i, existing in enumerate(projects):
        if existing.get("id") == entry.get("id"):
            projects[i] = entry
            updated = True
            break
    if not updated:
        projects.insert(0, entry)

    payload["projects"] = projects
    DATA_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    errors = validate()
    if errors:
        for err in errors:
            print(f"ERROR: {err}")
        return 1

    action = "Updated" if updated else "Added"
    print(f"{action} project '{entry['id']}' successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
