"""Regression tests for the protected Suna specification inventory."""

from __future__ import annotations

import hashlib
import json
import shutil
import tempfile
import unittest
from pathlib import Path

from tooling.development.quality import verify_specifications as quality

REPOSITORY_ROOT = Path(__file__).resolve().parents[4]
MANIFEST_PATH = "tooling/development/quality/suna-specifications.json"
DECISIONS_PATH = "packages/suna-tokens/specifications/SPECIFICATION_DECISIONS.md"


class SunaSpecificationIntegrityTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temporary_directory = tempfile.TemporaryDirectory(prefix="suna-specifications-")
        self.root = Path(self.temporary_directory.name)

        shutil.copy2(REPOSITORY_ROOT / ".prettierignore", self.root / ".prettierignore")
        registry = Path("packages/suna-ui/registry/components.json")
        (self.root / registry).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPOSITORY_ROOT / registry, self.root / registry)
        edits = Path("packages/suna-ui/audit/specification-edits.json")
        (self.root / edits).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPOSITORY_ROOT / edits, self.root / edits)
        manifest_source = REPOSITORY_ROOT / MANIFEST_PATH
        manifest_target = self.root / MANIFEST_PATH
        manifest_target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(manifest_source, manifest_target)

        manifest = json.loads(manifest_source.read_text(encoding="utf-8"))
        for name in (*manifest, DECISIONS_PATH):
            source = REPOSITORY_ROOT / name
            target = self.root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)

    def tearDown(self) -> None:
        self.temporary_directory.cleanup()

    def test_clean_checkout_matches_manifest_and_exact_exemptions(self) -> None:
        quality.verify_suna_specifications(self.root)

    def test_revised_component_and_record_cannot_be_changed_together(self) -> None:
        path = self.root / "packages/suna-ui/specifications/components/advanced/combobox.md"
        record = self.root / "packages/suna-ui/audit/specification-edits.json"
        before = hashlib.sha256(path.read_bytes()).hexdigest()
        path.write_bytes(path.read_bytes() + b"changed")
        after = hashlib.sha256(path.read_bytes()).hexdigest()
        self.assertIn(before, record.read_text())
        record.write_text(record.read_text().replace(before, after))
        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_missing_protected_specification_is_rejected(self) -> None:
        (self.root / "packages/suna-ui/specifications/suna-ui-foundation.md").unlink()

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_modified_protected_specification_is_rejected(self) -> None:
        path = self.root / "packages/suna-ui/specifications/suna-ui-foundation.md"
        path.write_bytes(path.read_bytes() + b"\nchanged\n")

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_unmanifested_specification_is_rejected(self) -> None:
        path = self.root / "packages/suna-ui/specifications/suna-ui-future.md"
        path.write_text("unapproved specification\n", encoding="utf-8")

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_extra_or_broad_formatting_exemption_is_rejected(self) -> None:
        path = self.root / ".prettierignore"
        path.write_text(
            path.read_text(encoding="utf-8") + "\n/packages/suna-ui/specifications/\n",
            encoding="utf-8",
        )

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_unanchored_formatting_exemption_is_rejected(self) -> None:
        path = self.root / ".prettierignore"
        path.write_text(
            path.read_text(encoding="utf-8") + "\npackages/suna-ui/specifications\n",
            encoding="utf-8",
        )

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_glob_formatting_exemption_is_rejected(self) -> None:
        path = self.root / ".prettierignore"
        path.write_text(
            path.read_text(encoding="utf-8") + "\n**/specifications/**/*.md\n",
            encoding="utf-8",
        )

        with self.assertRaises(SystemExit):
            quality.verify_suna_specifications(self.root)

    def test_duplicate_keys(self) -> None:
        path = self.root / MANIFEST_PATH
        text = path.read_text()
        name, digest = next(iter(json.loads(text).items()))
        for value in (digest, "0" * 64):
            path.write_text("{" + json.dumps(name) + ":" + json.dumps(value) + "," + text[1:])
            with self.assertRaisesRegex(SystemExit, "Duplicate"):
                quality.verify_suna_specifications(self.root)

    def test_path_aliases(self) -> None:
        path = self.root / MANIFEST_PATH
        data = json.loads(path.read_text())
        name = next(iter(data))
        value = data.pop(name)
        for alias in (
            "./" + name,
            name.upper(),
            name.replace("/", "//", 1),
            "packages/../" + name,
            "/" + name,
        ):
            path.write_text(json.dumps({**data, alias: value}))
            with self.assertRaises(SystemExit):
                quality.verify_suna_specifications(self.root)

    def test_linked_files_and_parent(self) -> None:
        path = self.root / next(iter(json.loads((self.root / MANIFEST_PATH).read_text())))
        backup = self.root / "original"
        path.rename(backup)
        path.symlink_to(backup)
        for content in (backup.read_bytes(), b"different"):
            backup.write_bytes(content)
            with self.assertRaisesRegex(SystemExit, "Linked"):
                quality.verify_suna_specifications(self.root)
        path.unlink()
        backup.rename(path)
        parent = path.parent
        parent.rename(backup)
        parent.symlink_to(backup, target_is_directory=True)
        with self.assertRaisesRegex(SystemExit, "Linked"):
            quality.verify_suna_specifications(self.root)


if __name__ == "__main__":
    unittest.main()
