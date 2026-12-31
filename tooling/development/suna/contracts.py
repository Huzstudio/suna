"""Deterministic package contract and coverage checks."""

import argparse
import json
import os
import subprocess
from graphlib import TopologicalSorter
from pathlib import Path

from artifacts import PACKAGES, ROOT, package_name


def architecture(built=PACKAGES):
    packages = ROOT / "packages"
    graph = {}
    approved = json.loads(Path(__file__).with_name("contracts.json").read_text())
    for name in PACKAGES:
        directory = packages / ("suna-" + name)
        manifest = json.loads((directory / "package.json").read_text())
        if (
            manifest.get("private") is not False
            or manifest["type"] != "module"
            or manifest.get("license") != "Apache-2.0"
            or manifest["name"] != package_name(name)
        ):
            raise ValueError(f"Unexpected package identity: {name}")
        for field, expected in approved[name].items():
            actual = manifest.get(field)
            if json.dumps(actual) != json.dumps(expected):
                raise ValueError(f"Unreviewed {field} change in {name}")
        graph[name] = [n.removeprefix("@huzstudio/suna-") for n in manifest.get("dependencies", {})]
        for target in manifest["exports"].values():
            for path in [target] if isinstance(target, str) else target.values():
                if name in built and not (directory / path).is_file():
                    raise ValueError(f"Missing {name} export {path}")
    print("Runtime graph", graph, list(TopologicalSorter(graph).static_order()))
    subprocess.run(
        [
            "node",
            "--input-type=module",
            "-e",
            """
        import {readRegistry,validateRegistry,registrySummary,graphDigest} from "./packages/suna-ui/scripts/registry.mjs";
        import assert from "node:assert/strict";
        const registry=readRegistry();
        validateRegistry(registry);
        console.log(JSON.stringify({summary:registrySummary(registry),graphDigest:graphDigest(registry)}));
        for(const [key,total] of Object.entries({dependencies:44,foundation:14,primitives:52})){
          const edges=registry.components.flatMap(c=>c[key].map(id=>c.id+":"+id));
          assert.equal(new Set(edges).size,total);
        }
    """,
        ],
        check=True,
    )
    if "ui" in built:
        subprocess.run(["pnpm", "--filter", "@huzstudio/suna-ui", "verify:dist"], check=True)


def coverage(output, names=("themes", "ui")):
    critical = {
        "resolver.js",
        "validation.js",
        "browser-storage.js",
        "cookie.js",
        "bootstrap.js",
        "define-theme.js",
    }
    for name in names:
        directory = ROOT / "packages" / ("suna-" + name)
        tests = sorted(
            (directory / ("test/unit" if name == "themes" else "test")).glob("*.test.mjs")
        )
        if name == "ui":
            tests.extend(sorted((directory / "test/primitives").rglob("*.test.mjs")))
        cov = output / (name + "-v8")
        result = subprocess.run(
            ["node", "--experimental-test-coverage", "--test-reporter=lcov", "--test", *tests],
            cwd=directory,
            text=True,
            stdout=subprocess.PIPE,
            env={**os.environ, "NODE_V8_COVERAGE": str(cov)},
        )
        if result.returncode:
            print(result.stdout, flush=True)
            result.check_returncode()
        data = result.stdout
        (output / f"{name}.lcov").write_text(data)
        expected = {p.relative_to(directory).as_posix() for p in (directory / "dist").rglob("*.js")}
        if name == "ui":
            registry = json.loads((directory / "registry/components.json").read_text())
            candidates = {
                (Path(".candidate-dist") / Path(source).relative_to("src"))
                .with_suffix(".js")
                .as_posix()
                for item in registry["components"] + registry["primitives"]
                if (
                    item.get("implementation") == "implemented"
                    and item["acceptance"] != "accepted"
                    or item.get("lifecycle", {}).get("implementation") == "implemented"
                    and item["lifecycle"]["acceptance"] != "accepted"
                )
                for source in item["sourceFiles"]
            }
            expected.update(candidates)
        if name == "themes":
            expected.add("scripts/compile-theme.mjs")
        rows = {}
        for section in data.split("end_of_record"):
            fields = dict(line.split(":", 1) for line in section.splitlines() if ":" in line)
            path = fields.get("SF", "").replace("\\", "/")
            if path not in expected:
                continue
            rows[path] = {k: int(fields[k]) for k in ("LF", "LH", "FNF", "FNH", "BRF", "BRH")}
        # Type-only modules emitted as empty ESM have no executable regions in LCOV.
        for path in expected - rows.keys():
            if (directory / path).read_text().strip() == "export {};":
                rows[path] = dict.fromkeys(("LF", "LH", "FNF", "FNH", "BRF", "BRH"), 0)
        if rows.keys() != expected:
            raise ValueError(f"Missing coverage for {expected - rows.keys()}")
        totals = {k: sum(row[k] for row in rows.values()) for k in next(iter(rows.values()))}
        if name == "themes":
            module = Path(__file__).with_name("statement-coverage.mjs").as_uri()
            probe = f"""
                import {{pathToFileURL}} from "node:url";
                import {{measureStatements}} from {json.dumps(module)};
                const rows=await measureStatements(pathToFileURL(process.cwd()+"/"),
                    process.argv[1], JSON.parse(process.argv[2]));
                const totals={{covered:0,statements:0}};
                for (const count of Object.values(rows)) {{
                    totals.covered+=count.covered;
                    totals.statements+=count.total;
                }}
                console.log(JSON.stringify(totals));
            """
            command = ["node", "--input-type=module", "-e", probe, str(cov), json.dumps(sorted(expected))]
        else:
            command = ["node", "test/measure.mjs", str(cov)]
        report = json.loads(subprocess.check_output(command, cwd=directory))
        results = dict(files=rows, totals=totals, statements=report)
        (output / (name + "-coverage.json")).write_text(json.dumps(results, indent=2) + "\n")
        print(name, totals)
        if name == "themes" and report["covered"] * 100 < 95 * report["statements"]:
            raise ValueError("Statement floor")
        if name == "ui":
            for file, count in report["statements"].items():
                if count["covered"] * 100 < count["total"] * 95:
                    raise ValueError(f"UI statement floor: {file}")
            for path, row in rows.items():
                if (
                    Path(path).name
                    in {"action.js", "button.js", "icon-button.js", "text.js", "separator.js"}
                    and row["BRF"] != row["BRH"]
                ):
                    raise ValueError(f"Action critical branch gap: {path}")
        for prefix, target in (("L", 95), ("FN", 95), ("BR", 90)):
            if (
                not totals[prefix + "F"]
                or totals[prefix + "H"] * 100 < totals[prefix + "F"] * target
            ):
                raise ValueError(f"Coverage floor {name}: {prefix}")
        for path, row in rows.items():
            if Path(path).name in critical and row["BRF"] != row["BRH"]:
                raise ValueError(f"Critical branch gap {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--coverage", metavar="OUTPUT", type=Path)
    parser.add_argument("--package", choices=("themes", "ui"), action="append")
    args = parser.parse_args()
    if args.coverage:
        output = args.coverage.resolve()
        output.mkdir(parents=True, exist_ok=False)
        coverage(output, args.package or ("themes", "ui"))
    else:
        architecture()
