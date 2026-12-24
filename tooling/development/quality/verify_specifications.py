"""Verify protected Suna specification sources and formatter exclusions."""


from __future__ import annotations
import hashlib
import json
import os
from fnmatch import fnmatchcase
from pathlib import Path

REPOSITORY_ROOT = Path(__file__).resolve().parents[3]

def fail(message: str) -> None:
    raise SystemExit(message)

def _prettier_rule_matches_protected_specification(rule: str, path: str) -> bool:
    anchored = rule.startswith("/")
    directory_only = rule.endswith("/")
    pattern = rule.lstrip("/").rstrip("/")
    patterns = {pattern}
    pending = [pattern]
    while pending:
        candidate = pending.pop()
        wildcard = candidate.find("**/")
        if wildcard >= 0:
            optional_directory = candidate[:wildcard] + candidate[wildcard + 3 :]
            if optional_directory not in patterns:
                patterns.add(optional_directory)
                pending.append(optional_directory)
    path_parts = path.split("/")
    prefixes = ["/".join(path_parts[:index]) for index in range(1, len(path_parts) + 1)]
    candidates = prefixes[:-1] if directory_only else prefixes

    if not anchored:
        candidates = [
            "/".join(prefix.split("/")[index:])
            for prefix in candidates
            for index in range(len(prefix.split("/")))
        ]

    return any(
        fnmatchcase(candidate, pattern_variant)
        for candidate in candidates
        for pattern_variant in patterns
    )


def unique_entries(pairs: list[tuple[str, str]]) -> dict[str, str]:
    result = dict(pairs)
    if len(result) != len(pairs):
        fail("Duplicate specification manifest key")
    return result


def checked_path(root: Path, name: str) -> Path:
    current = root
    for part in name.split("/"):
        if (
            part in ("", ".", "..")
            or "\\" in part
            or not current.is_dir()
            or part not in os.listdir(current)
        ):
            fail(f"Invalid or noncanonical protected path: {name}")
        current = current / part
        if current.is_symlink():
            fail(f"Linked protected path: {name}")
    if not current.is_file():
        fail(f"Expected regular file: {name}")
    return current


def verify_suna_specifications(repository_root: Path | None = None) -> None:
    root = repository_root or REPOSITORY_ROOT
    manifest_path = checked_path(root, "tooling/development/quality/suna-specifications.json")
    expected = json.loads(
        manifest_path.read_text(encoding="utf-8"), object_pairs_hook=unique_entries
    )
    batch_paths = {
        "packages/suna-ui/specifications/suna-ui-button.md",
        "packages/suna-ui/specifications/suna-ui-icon-button.md",
        "packages/suna-ui/specifications/suna-ui-text.md",
        "packages/suna-ui/specifications/suna-ui-separator.md",
    }
    if not isinstance(expected, dict) or len(expected) < 36 or not batch_paths.issubset(expected):
        fail(
            "Suna specification integrity manifest must include the 32 originals and both component paths from Batches 01A and 01B"
        )

    registry = json.loads(
        (root / "packages/suna-ui/registry/components.json").read_text(encoding="utf-8")
    )
    approved = {
        f"packages/suna-ui/{row['specification']['path']}": row["specification"]["sha256"]
        for row in registry["components"]
        if row.get("designApproval", {}).get("status") == "approved"
    }
    baseline = {
        name: digest
        for name, digest in expected.items()
        if not name.startswith("packages/suna-ui/specifications/components/")
    }
    baseline_sha256 = hashlib.sha256(
        json.dumps(baseline, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()
    if baseline_sha256 != "1d475efc67190f643369ec1d57974ee0d5b5fdb4ed3dc6e2f098079fb51072d7":
        fail("Immutable Suna specification baseline was changed")
    for name, digest in approved.items():
        if expected.get(name) != digest:
            fail(f"Registered specification does not match the protected manifest: {name}")

    specification_roots = (
        "packages/suna-themes/specifications",
        "packages/suna-tokens/specifications",
        "packages/suna-ui/specifications",
    )
    for name in expected:
        checked_path(root, name)
    discovered = set()
    for directory in specification_roots:
        for path in (root / directory).rglob("*"):
            if path.is_symlink():
                fail("Links are forbidden in specification directories")
            if path.is_dir():
                continue
            name = path.relative_to(root).as_posix()
            if name != "packages/suna-tokens/specifications/SPECIFICATION_DECISIONS.md":
                discovered.add(name)
    if discovered != set(expected):
        fail("Suna specification manifest does not match all specification Markdown files")

    ignore = (root / ".prettierignore").read_text(encoding="utf-8").splitlines()
    protected: set[str] = set()
    for raw_rule in ignore:
        rule = raw_rule.strip()
        if not rule or rule.startswith("#"):
            continue
        if rule.startswith("/") and rule[1:] in expected:
            if rule[1:] in protected:
                fail("Repeated specification exemption")
            protected.add(rule[1:])
            continue
        if any(_prettier_rule_matches_protected_specification(rule, name) for name in expected):
            fail("Suna specification formatting exemptions must use exact anchored paths")
    if set(expected) != protected:
        fail("Suna specification integrity manifest and exact formatting exceptions differ")
    # Keep the original approval receipts intact. Each editorial revision binds
    # one original digest to exactly one current file, including its whitespace.
    edits_path = checked_path(root, "packages/suna-ui/audit/specification-edits.json")
    data = edits_path.read_bytes()
    if hashlib.sha256(data).hexdigest() != "3f8068426e9f88789ea172cdb949f7a55f91cc921743f5908f1c5154f2d9305b":
        fail("Specification revision record changed")
    edits = json.loads(data, object_pairs_hook=unique_entries)
    if not set(edits).issubset(expected.values()):
        fail("Unknown original specification in revision record")
    for name, original in expected.items():
        digest = edits.get(original, original)
        source = root / name
        if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest() != digest:
            fail(f"immutable Suna specification is missing or changed: {name}")
    print(
        f"+ SHA-256 integrity verified for {len(expected)} immutable Suna specifications",
        flush=True,
    )



if __name__ == "__main__":
    verify_suna_specifications()
