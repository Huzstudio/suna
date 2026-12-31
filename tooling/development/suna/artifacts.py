"""Produce canonical Suna release candidates from pinned pnpm output."""

import gzip
import hashlib
import io
import json
import subprocess
import tarfile
import tempfile
from pathlib import Path

PACKAGES = ("tokens", "themes", "charts", "icons", "ui", "cli")
ROOT = Path(__file__).resolve().parents[3]


def package_name(key):
    return "@huzstudio/suna" if key == "cli" else f"@huzstudio/suna-{key}"


def archive_name(key, version):
    return f"{package_name(key)[1:].replace('/', '-')}-{version}.tgz"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def unique(pairs):
    if len(dict(pairs)) != len(pairs):
        raise ValueError("Repeated JSON key")
    return dict(pairs)


def normalize(raw, expected):
    manifest = json.loads(raw, object_pairs_hook=unique)
    if (
        manifest != expected
        or manifest["private"] is not False
        or json.dumps(manifest["exports"]) != json.dumps(expected["exports"])
    ):
        raise ValueError("Unexpected manifest or export precedence")
    # Only this unordered map has demonstrated unstable workspace key insertion.
    manifest["devDependencies"] = dict(sorted(manifest["devDependencies"].items()))
    return (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()


def canonical(raw, files, manifest):
    output = io.BytesIO()
    members = {}
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as source:
        for entry in source:
            name = entry.name
            if name not in files or name in members or not entry.isfile() or entry.issparse():
                raise ValueError(f"Invalid archive entry: {name}")
            body = source.extractfile(entry).read()
            if name == "package/package.json":
                body = normalize(body, manifest)
            elif body != files[name]:
                raise ValueError(f"Unexpected contents: {name}")
            mode = 0o755 if name in ("package/scripts/compile-theme.mjs", "package/src/cli.mjs") else 0o644
            if entry.mode != mode:
                raise ValueError(f"Unexpected file mode: {name}")
            members[name] = (body, mode)
    if members.keys() != files.keys():
        raise ValueError("Incomplete package")
    with tarfile.open(fileobj=output, mode="w", format=tarfile.PAX_FORMAT) as target:
        for name, (data, mode) in sorted(members.items()):
            info = tarfile.TarInfo(name)
            info.size = len(data)
            info.mode = mode
            target.addfile(info, io.BytesIO(data))
    compressed = io.BytesIO()
    with gzip.GzipFile(fileobj=compressed, mode="wb", compresslevel=9, mtime=0) as archive:
        archive.write(output.getvalue())
    return compressed.getvalue()


def pack(root, name, destination):
    directory = root / "packages" / ("suna-" + name)
    manifest = json.loads((directory / "package.json").read_text(), object_pairs_hook=unique)
    # pnpm omits prepack from the published scripts. Canonical packs use the existing build.
    manifest["scripts"].pop("prepack", None)
    for field in ("dependencies", "devDependencies"):
        for key, value in manifest.get(field, {}).items():
            if value == "workspace:*":
                dependency = root / "packages" / key.split("/")[-1] / "package.json"
                manifest[field][key] = json.loads(dependency.read_text())["version"]
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["pnpm", "--config.ignore-scripts=true", "pack", "--pack-destination", tmp],
            cwd=directory,
            check=True,
            stdout=subprocess.DEVNULL,
        )
        (archive,) = Path(tmp).glob("*.tgz")
        raw = archive.read_bytes()
        filename = archive.name
    files = {"package/package.json": None}
    for item in [*manifest["files"], "README.md"]:
        path = directory / item
        for f in path.rglob("*") if path.is_dir() else [path]:
            if f.is_symlink() or not f.resolve().is_relative_to(directory.resolve()):
                raise ValueError("Unsafe package path")
            if f.is_file():
                files["package/" + f.relative_to(directory).as_posix()] = f.read_bytes()
    inventory = json.loads(Path(__file__).with_name("inventory.json").read_text())
    if digest("\n".join(sorted(files)).encode()) != inventory[name]:
        raise ValueError(f"Review changed file inventory: {name}")
    data = canonical(raw, files, manifest)
    destination.mkdir(parents=True, exist_ok=True)
    with (destination / filename).open("xb") as out:
        out.write(data)
    print(
        json.dumps(
            dict(
                package=name,
                files=len(files),
                raw=digest(raw),
                tar=digest(gzip.decompress(data)),
                canonical=digest(data),
            )
        ),
        flush=True,
    )
    return digest(data)


def reproduce(samples, consumer=None):
    baseline = {}
    with tempfile.TemporaryDirectory() as tmp:
        for branch in ("A", "B"):
            tree = Path(tmp) / branch
            tree.mkdir()
            subprocess.run(
                ["git", "archive", "--output", str(tree / "source.tar"), "HEAD"],
                cwd=ROOT,
                check=True,
            )
            with tarfile.open(tree / "source.tar") as snapshot:
                snapshot.extractall(tree, filter="data")
            subprocess.run(
                ["pnpm", "install", "--offline", "--frozen-lockfile"], cwd=tree, check=True
            )
            for name in PACKAGES:
                folder = tree / "packages" / ("suna-" + name)
                subprocess.run(["pnpm", "build"], cwd=folder, check=True)
                dist = {
                    p.relative_to(folder).as_posix(): digest(p.read_bytes())
                    for p in (folder / "dist").rglob("*")
                    if p.is_file()
                }
                print(
                    branch,
                    name,
                    len(dist),
                    digest(json.dumps(dist, sort_keys=True).encode()),
                    flush=True,
                )
                for i in range(samples):
                    current = (dist, pack(tree, name, tree / "packs" / str(i)))
                    if consumer is not None and current[1] != consumer[name]:
                        raise ValueError(f"Consumer hash mismatch: {name}")
                    if baseline.setdefault(name, current) != current:
                        raise ValueError(f"Non-reproducible package: {name}")
