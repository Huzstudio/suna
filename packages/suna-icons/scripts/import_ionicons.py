"""Restore the vendored collection from its pinned official source archive."""

import argparse
import hashlib
import io
import json
import re
import tarfile
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="Use a local copy of the official archive")
    args = parser.parse_args()
    pin = json.loads((ROOT / "providers/ionicons.json").read_text())
    if args.archive:
        archive = args.archive.read_bytes()
    else:
        with urlopen(pin["archive"], timeout=30) as response:
            archive = response.read(32 * 1024 * 1024)
    if hashlib.sha256(archive).hexdigest() != pin["archiveSha256"]:
        raise SystemExit("Ionicons archive SHA-256 mismatch")

    prefix = f"ionicons-{pin['commit']}/"
    sources = ROOT / "sources/ionicons"
    license_path = ROOT / "licenses/ionicons-MIT.txt"
    files = {}
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tar:
        for member in tar:
            name = member.name.removeprefix(prefix)
            if member.name == prefix + "LICENSE":
                target = license_path
            elif member.name.startswith(prefix) and re.fullmatch(r"src/svg/[a-z0-9-]+\.svg", name):
                target = sources / Path(name).name
            else:
                continue
            if not member.isfile() or target in files:
                raise SystemExit(f"Invalid archive entry: {member.name}")
            files[target] = tar.extractfile(member).read()

    if license_path not in files or len(files) != pin["svgCount"] + 1:
        raise SystemExit("Unexpected Ionicons archive inventory")

    sources.mkdir(parents=True, exist_ok=True)
    for path, data in files.items():
        path.write_bytes(data)
    for path in sources.glob("*.svg"):
        if path not in files:
            path.unlink()
    checksums = "\n".join(
        f"{hashlib.sha256(files[path]).hexdigest()}  {path.relative_to(ROOT).as_posix()}"
        for path in sorted(files)
    )
    (ROOT / "providers/ionicons.SHA256SUMS").write_bytes((checksums + "\n").encode())
    print(f"Imported {pin['svgCount']} original SVGs and MIT notice")


if __name__ == "__main__":
    main()
