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
