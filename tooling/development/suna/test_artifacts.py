import io
import json
import tarfile
import unittest

from artifacts import canonical, normalize


class ArtifactTests(unittest.TestCase):
    def test_only_development_order_is_immaterial(self):
        manifest = {
            "private": False,
            "exports": {"types": "a", "default": "b"},
            "devDependencies": {"z": "1", "a": "2"},
        }
        raw = json.dumps(manifest)
        reordered = dict(manifest, devDependencies={"a": "2", "z": "1"})
        self.assertEqual(normalize(raw, manifest), normalize(json.dumps(reordered), manifest))
        for mutation in (
            dict(manifest, private=True),
            dict(manifest, exports={"default": "b", "types": "a"}),
        ):
            with self.assertRaises(ValueError):
                normalize(json.dumps(mutation), manifest)

    def test_archive_boundaries(self):
        for name, kind in [
            ("package/file", tarfile.REGTYPE),
            ("package/extra", tarfile.REGTYPE),
            ("../file", tarfile.REGTYPE),
            ("/file", tarfile.REGTYPE),
            ("package/file", tarfile.SYMTYPE),
            ("package/file", tarfile.LNKTYPE),
        ]:
            with self.subTest(name=name, kind=kind):
                data = io.BytesIO()
                with tarfile.open(fileobj=data, mode="w:gz") as archive:
                    info = tarfile.TarInfo(name)
                    info.type = kind
                    archive.addfile(info)
                    if name == "package/file" and kind == tarfile.REGTYPE:
                        archive.addfile(info)
                with self.assertRaisesRegex(ValueError, "Invalid archive entry"):
                    canonical(data.getvalue(), {"package/file": b""}, {})

    def test_valid_and_missing_file(self):
        data = io.BytesIO()
        with tarfile.open(fileobj=data, mode="w:gz") as archive:
            archive.addfile(tarfile.TarInfo("package/file"))
        expected = {"package/file": b""}
        first = canonical(data.getvalue(), expected, {})
        self.assertEqual(first, canonical(data.getvalue(), expected, {}))
        self.assertEqual(first[9], 255)  # The canonical gzip header uses no platform OS code.
        with self.assertRaisesRegex(ValueError, "Incomplete"):
            canonical(data.getvalue(), {**expected, "package/other": b""}, {})


class ReleaseTests(unittest.TestCase):
    def test_only_new_chart_package_may_start_without_registry_metadata(self):
        from unittest.mock import patch
        from urllib.error import HTTPError
        import release

        missing = HTTPError(release.REGISTRY, 404, "missing", {}, None)
        with patch.object(release, "urlopen", side_effect=missing):
            result = release.registry_metadata("@huzstudio/suna-charts")
            self.assertEqual(result, {"versions": {}, "dist-tags": {}})
            with self.assertRaises(HTTPError):
                release.registry_metadata("@huzstudio/suna-ui")

    def test_publish_all_archives_before_promoting_latest(self):
        import tempfile
        from pathlib import Path
        from unittest.mock import patch
        import release

        version = "0.3.0"
        fresh = {"dist-tags": {}, "versions": {}}
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for package in release.PACKAGES:
                (root / release.archive_name(package, version)).write_bytes(b"sample")
            with patch.object(release, "registry_metadata", return_value=fresh), patch.object(
                release, "npm"
            ) as npm:
                release.publish(version, root)
                calls = [c.args for c in npm.call_args_list]
                self.assertEqual([c[0] for c in calls], ["publish"] * 6 + ["dist-tag"] * 6)
                self.assertIn("@huzstudio/suna-charts@0.3.0", calls[8])
                self.assertIn("@huzstudio/suna-ui@0.3.0", calls[-2])
                self.assertIn("@huzstudio/suna@0.3.0", calls[-1])
                self.assertTrue(calls[5][1].endswith("huzstudio-suna-0.3.0.tgz"))
