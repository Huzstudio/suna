import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from generate import ROOT, outputs, synchronize, unique_object, validate_mapping, verify_ionicons
from svg import parse_svg


def svg(content):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 2 32 24">{content}</svg>'.encode()


class SvgTests(unittest.TestCase):
    def test_preserves_geometry_and_normalizes_paint(self):
        path = '<path d="M0 0h10v10" style="fill:none;stroke:#000;stroke-width:2px"/>'
        result = parse_svg(svg(f"<!-- source metadata -->{path}"))
        self.assertEqual(result.attrib, {"viewBox": "1 2 32 24"})
        self.assertEqual(
            result[0].attrib,
            {"d": "M0 0h10v10", "fill": "none", "stroke": "currentColor", "stroke-width": "2px"},
        )

    def test_rejects_elements_and_values_outside_the_static_profile(self):
        for content in (
            '<path d="M0 0" onload="ignored"/>',
            "<script/>",
            "<foreignObject/>",
            '<image href="https://example.invalid/image.svg"/>',
            '<path d="M0 0" fill="url(#paint)"/>',
            '<path d="M0 0" style="opacity:1"/>',
            '<?xml-stylesheet href="example.css"?>',
        ):
            with self.subTest(content=content), self.assertRaises(ValueError):
                parse_svg(svg(content))
        with self.assertRaisesRegex(ValueError, "declarations"):
            parse_svg(b"<!DOCTYPE svg []>" + svg('<path d="M0 0"/>'))


class MappingTests(unittest.TestCase):
    def test_requires_every_variant_and_an_explicit_reason_for_reuse(self):
        sources = {"custom/check.svg": parse_svg(svg('<path d="M0 0"/>'))}
        entry = dict.fromkeys(("outline", "filled", "sharp"), "custom/check.svg")
        with self.assertRaisesRegex(ValueError, "require a reason"):
            validate_mapping({"check": entry}, sources)
        entry["sharedGeometry"] = "Single source drawing."
        validate_mapping({"check": entry}, sources)
        del entry["sharp"]
        with self.assertRaisesRegex(ValueError, "check/sharp"):
            validate_mapping({"check": entry}, sources)

    def test_rejects_duplicate_names_and_component_collisions(self):
        with self.assertRaisesRegex(ValueError, "Duplicate JSON key"):
            json.loads('{"check": {}, "check": {}}', object_pairs_hook=unique_object)
        entry = dict.fromkeys(("outline", "filled", "sharp"), "custom/check.svg")
        entry["sharedGeometry"] = "Single source drawing."
        with self.assertRaisesRegex(ValueError, "Duplicate component"):
            validate_mapping({"a1": entry, "a-1": entry}, {"custom/check.svg": None})

    def test_detects_changed_vendor_bytes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            paths = ("licenses/ionicons-MIT.txt", "sources/ionicons/check.svg")
            for name in paths:
                path = root / name
                path.parent.mkdir(parents=True)
                path.write_bytes(b"original")
            (root / "providers").mkdir()
            (root / "providers/ionicons.json").write_text('{"svgCount": 1}')
            digest = hashlib.sha256(b"original").hexdigest()
            (root / "providers/ionicons.SHA256SUMS").write_text(
                "".join(f"{digest}  {name}\n" for name in paths)
            )
            sources = {"ionicons/check.svg": None}
            verify_ionicons(root, sources)
            (root / paths[1]).write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                verify_ionicons(root, sources)

    def test_full_generation_is_byte_deterministic_and_verify_detects_drift(self):
        first = outputs(ROOT)
        self.assertEqual(first, outputs(ROOT))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            selected = {"src/generated/types.ts": first["src/generated/types.ts"]}
            synchronize(root, selected, check=False)
            synchronize(root, selected, check=True)
            (root / "src/generated/types.ts").write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "stale"):
                synchronize(root, selected, check=True)
