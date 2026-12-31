"""Publish the exact Suna archives verified by main-branch CI."""

import argparse
import base64
import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

from artifacts import PACKAGES, ROOT, archive_name, package_name

REGISTRY = "https://registry.npmjs.org"
STABLE_VERSION = r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"


def version_key(version):
    if not re.fullmatch(STABLE_VERSION, version):
        raise ValueError(f"Expected a stable version, got {version}")
    return tuple(map(int, version.split(".")))


def release(tag):
    if not re.fullmatch("v" + STABLE_VERSION, tag):
        raise ValueError(f"Expected a stable release tag, got {tag}")
    version = tag[1:]
    changelog = json.loads((ROOT / "docs/changelog.json").read_text())
    entry = changelog["releases"][0]
    if entry["version"] != version or not entry["changes"]:
        raise ValueError(f"Add release notes for {tag} at the top of docs/changelog.json")
    for package in PACKAGES:
        manifest = ROOT / "packages" / f"suna-{package}" / "package.json"
        if json.loads(manifest.read_text())["version"] != version:
            raise ValueError(f"The version in {manifest.relative_to(ROOT)} must match {tag}")
    return entry


def registry_metadata(name):
    request = Request(f"{REGISTRY}/{quote(name, safe='')}", headers={"Cache-Control": "no-cache"})
    try:
        with urlopen(request, timeout=30) as response:
            return json.load(response)
    except HTTPError as error:
        if error.code == 404 and name in {"@huzstudio/suna-charts", "@huzstudio/suna"}:
            return {"versions": {}, "dist-tags": {}}
        raise


def npm(*args):
    subprocess.run(["npm", *args, "--registry", REGISTRY], check=True)


def publish(version, directory):
    # PACKAGES lists dependencies first and the CLI last.
    archives = {}
    for package in PACKAGES:
        name = package_name(package)
        archive = directory / archive_name(package, version)
        integrity = "sha512-" + base64.b64encode(hashlib.sha512(archive.read_bytes()).digest()).decode()
        metadata = registry_metadata(name)
        latest = metadata["dist-tags"].get("latest")
        if latest is not None and version_key(latest) > version_key(version):
            raise ValueError(f"{name} already has a newer latest version ({latest})")
        existing = metadata["versions"].get(version)
        if existing and existing["dist"]["integrity"] != integrity:
            raise ValueError(f"{name}@{version} is already published with different contents")
        archives[name] = (archive, existing is not None, latest)

    # A retry can reuse packages whose archive already matches the verified artifact.
    for archive, exists, _ in archives.values():
        if not exists:
            npm(
                "publish", str(archive.resolve()), "--ignore-scripts",
                "--access", "public", "--tag", f"release-{version}",
            )
    for name, (_, _, latest) in archives.items():
        if latest != version:
            npm("dist-tag", "add", f"{name}@{version}", "latest")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("notes").add_argument("tag")
    publishing = commands.add_parser("publish")
    publishing.add_argument("tag")
    publishing.add_argument("directory", type=Path)
    options = parser.parse_args()
    entry = release(options.tag)
    if options.command == "notes":
        print("\n".join(f"- {change}" for change in entry["changes"]))
    else:
        publish(entry["version"], options.directory)


if __name__ == "__main__":
    main()
