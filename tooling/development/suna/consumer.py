"""Exercise canonical packages with real Next and Vite hosts."""

import argparse
import json
import os
import shutil
import socket
import subprocess
import tarfile
import tempfile
import time
import urllib.request
from contextlib import ExitStack, contextmanager
from pathlib import Path

from artifacts import PACKAGES, ROOT, archive_name, digest, pack


@contextmanager
def server(directory, command):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = str(sock.getsockname()[1])
    url = "http://127.0.0.1:" + port
    with subprocess.Popen(
        [str(directory / "node_modules/.bin" / command[0]), *command[1:], "--port", port],
        cwd=directory,
    ) as process:
        try:
            deadline = time.monotonic() + 60
            while process.poll() is None and time.monotonic() < deadline:
                try:
                    with urllib.request.urlopen(url, timeout=5):
                        break
                except OSError:
                    time.sleep(0.2)
            else:
                raise RuntimeError("Server failed to start")
            yield url
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


def verify(evidence_dir=None, archive_dir=None):
    tests = ROOT / "packages/suna-ui/test"
    with tempfile.TemporaryDirectory() as tmp, ExitStack() as stack:
        client = Path(tmp) / "consumer"
        shutil.copytree(tests / "consumer", client)
        dependencies = {"vite": "8.4.5", "react": "19.3.1", "react-dom": "19.3.1", "next": "16.5.3"}
        host = json.loads((ROOT / "packages/suna-themes/package.json").read_text())
        dependencies.update(
            {
                key: host["devDependencies"][key]
                for key in ("@types/react", "@types/react-dom", "typescript")
            }
        )
        if archive_dir is None:
            hashes = {name: pack(ROOT, name, Path(tmp)) for name in PACKAGES}
        else:
            hashes = {}
            for name in PACKAGES:
                manifest = json.loads((ROOT / "packages" / f"suna-{name}" / "package.json").read_text())
                source = archive_dir / archive_name(name, manifest["version"])
                staged = shutil.copyfile(source, Path(tmp) / source.name)
                hashes[name] = digest(staged.read_bytes())
        archives = {}
        bare = Path(tmp) / "bare"
        (bare / "node_modules/@huzstudio").mkdir(parents=True)
        for archive in sorted(Path(tmp).glob("*.tgz")):
            with tarfile.open(archive) as tar:
                name = json.load(tar.extractfile("package/package.json"))["name"]
                archives[name] = "file:../" + archive.name
                tar.extractall(bare, filter="data")
            (bare / "package").rename(bare / "node_modules" / name)
        # Resolve inter-package dependencies from the same candidate tarballs.
        (client / "package.json").write_text(
            json.dumps(
                {
                    "private": True,
                    "dependencies": {**dependencies, **archives},
                    "pnpm": {"overrides": archives},
                }
            )
        )
        subprocess.run(
            ["pnpm", "install", "--prefer-offline", "--ignore-scripts", "--strict-peer-dependencies"],
            cwd=client,
            check=True,
        )
        subprocess.run(["pnpm", "exec", "suna", "list"], cwd=client, check=True)
        # Probe isolated entries before supplying either framework peer.
        probe = ["node", "--input-type=module", "-e"]
        subprocess.run(
            [*probe, 'import "@huzstudio/suna-themes/core";import "@huzstudio/suna-themes/server"'],
            cwd=bare,
            check=True,
        )
        (bare / "node_modules/react").symlink_to(
            client / "node_modules/react", target_is_directory=True
        )
        subprocess.run(
            [
                *probe,
                """import assert from 'node:assert/strict';
          await assert.rejects(import("@huzstudio/suna-themes/react"),error=>
            error.code==="ERR_MODULE_NOT_FOUND" && error.message.includes("'react-dom'"));""",
            ],
            cwd=bare,
            check=True,
        )
        subprocess.run(
            [
                "node",
                "--input-type=module",
                "-e",
                """
          import assert from "node:assert/strict";
          import fs from "node:fs";
          import { createRequire } from "node:module";
          const host=createRequire(import.meta.url);
          const names=fs.readdirSync("node_modules/@huzstudio");
          assert.deepEqual(names.sort(),["suna","suna-charts","suna-icons","suna-themes","suna-tokens","suna-ui"]);
          for(const name of names){
            const pkg="@huzstudio/"+name;
            const manifest=JSON.parse(fs.readFileSync("node_modules/"+pkg+"/package.json"));
            if(name==="suna"){
              assert.equal(manifest.bin.suna.replace("./",""),"src/cli.mjs");
              continue;
            }
            const local=createRequire(import.meta.resolve(pkg));
            for(const peer of Object.keys(manifest.peerDependencies??{})){
              assert.equal(local.resolve(peer),host.resolve(peer));
            }
            for(const entry in manifest.exports){
              const id=pkg+entry.slice(1);
              const path=new URL(import.meta.resolve(id));
              assert(fs.existsSync(path));
              if(path.pathname.endsWith(".js"))await import(id);
            }
            await assert.rejects(import(pkg+"/dist/index.js"),{code:"ERR_PACKAGE_PATH_NOT_EXPORTED"});
          }
        """,
            ],
            cwd=client,
            check=True,
        )
        declarations = client / "declarations.tsx"
        declarations.write_text(
            (tests / "types.tsx").read_text()
            + """
import { ThemeProvider, ThemeScope } from "@huzstudio/suna-themes/react";
import { AddIcon } from "@huzstudio/suna-icons";
import { tokenVariable } from "@huzstudio/suna-tokens";
import { AreaChart, type ChartSeries } from "@huzstudio/suna-charts";
const series: ChartSeries[] = [{label:"Sales", values:[1,null,4]}];
export const plot=<AreaChart title="Sales" labels={["A","B","C"]} series={series} stacked />;
export const example=<ThemeProvider><ThemeScope><AddIcon color={tokenVariable("color-white")} /></ThemeScope></ThemeProvider>;
"""
        )
        subprocess.run(
            [
                "pnpm",
                "exec",
                "tsc",
                "--noEmit",
                "--strict",
                "--jsx",
                "react-jsx",
                "--module",
                "esnext",
                "--target",
                "es2022",
                "--moduleResolution",
                "bundler",
                declarations.name,
            ],
            cwd=client,
            check=True,
        )
        declarations.unlink()
        for command in (["next", "build", "--webpack"], ["vite", "build"]):
            subprocess.run(["pnpm", "exec", *command], check=True, cwd=client)
        env = os.environ.copy()
        if evidence_dir is not None:
            destination = Path(evidence_dir)
            destination.mkdir(parents=True, exist_ok=True)
            env["SUNA_UI_VISUAL_MATRIX_PATH"] = str(destination / "visual-matrix.json")
        for key, directory, command in [
            ("NEXT", client, ["next", "start", "--hostname", "127.0.0.1"]),
            ("VITE", client, ["vite", "preview", "--host", "127.0.0.1", "--strictPort"]),
        ]:
            env["SUNA_UI_" + key + "_URL"] = stack.enter_context(server(directory, command))
        subprocess.run(
            ["node", "--test", tests / "browser.mjs"], cwd=ROOT, env=env, timeout=240, check=True
        )

        return hashes


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archives", type=Path, help="Use these canonical archives verbatim")
    parser.add_argument("--evidence", type=Path, help="Write browser evidence to this directory")
    options = parser.parse_args()
    print(json.dumps(verify(options.evidence, options.archives), sort_keys=True))
