from __future__ import annotations

import hashlib
import json
from pathlib import Path

PACKAGE = Path(__file__).resolve().parents[2]
SOURCE_MANIFEST = json.loads((Path(__file__).with_name("sources.json")).read_text(encoding="utf-8"))
FONT_MANIFEST = json.loads((PACKAGE / "assets" / "font-manifest.json").read_text(encoding="utf-8"))
GLYPH_REPORT = json.loads(
    (PACKAGE / "audit" / "font-glyph-coverage.json").read_text(encoding="utf-8")
)
TOKEN_MANIFEST = json.loads(
    (PACKAGE.parent / "suna-tokens" / "dist" / "tokens.dtcg.json").read_text(encoding="utf-8")
)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(f"Font verification FAIL: {message}")


require(FONT_MANIFEST.get("schemaVersion") == 1, "unsupported font manifest schema")
require(GLYPH_REPORT.get("schemaVersion") == 1, "unsupported glyph coverage report schema")
fonts = FONT_MANIFEST.get("fonts", [])
require(len(fonts) == 2, "expected one variable font subset per approved family")
glyph_families = {font["family"]: font for font in GLYPH_REPORT.get("families", [])}
require(len(glyph_families) == 2, "expected independent upstream glyph evidence for both families")
for key, source in SOURCE_MANIFEST.items():
    matches = [font for font in fonts if font.get("sourceCommit") == source["commit"]]
    require(bool(matches), f"pinned release {source['release']} is absent")
    for font in matches:
        glyph_evidence = glyph_families.get(font["family"])
        require(glyph_evidence is not None, f"missing upstream glyph evidence for {font['family']}")
        require(
            glyph_evidence["source"]["fontSha256"] == source["fontSha256"],
            f"upstream glyph evidence source hash mismatch for {font['family']}",
        )
        require(
            glyph_evidence["subset"]["sha256"] == font["outputSha256"],
            f"upstream glyph evidence subset hash mismatch for {font['family']}",
        )
        for group in ("englishAndDigits", "turkish"):
            require(
                glyph_evidence["checks"][group]["source"]["missing"] == [],
                f"upstream {group} coverage is incomplete for {font['family']}",
            )
            require(
                glyph_evidence["checks"][group]["subset"]["missing"] == [],
                f"generated {group} subset coverage is incomplete for {font['family']}",
            )
        require(
            glyph_evidence["checks"]["allSourceSupportedRequestedCodepoints"]["missingFromSubset"]
            == [],
            f"subset dropped upstream-supported required glyphs for {font['family']}",
        )
        for group in ("russianCyrillic", "systemFallbackFinancialSymbols"):
            require(
                glyph_evidence["checks"][group]["source"]["present"] == 0,
                f"upstream fallback inventory changed for {font['family']} {group}",
            )
            require(
                glyph_evidence["checks"][group]["subset"]["present"] == 0,
                f"subset fallback inventory changed for {font['family']} {group}",
            )
        require(
            font["sourceArchiveSha256"] == source["archiveSha256"],
            f"archive hash mismatch for {source['release']}",
        )
        require(
            font["sourceFontSha256"] == source["fontSha256"],
            f"source font hash mismatch for {source['release']}",
        )
        asset = PACKAGE / "assets" / "fonts" / font["outputFile"]
        require(asset.is_file(), f"missing output font {font['outputFile']}")
        require(
            asset.stat().st_size == font["outputBytes"],
            f"byte count mismatch for {font['outputFile']}",
        )
        require(sha256(asset) == font["outputSha256"], f"SHA-256 mismatch for {font['outputFile']}")
        require(font["glyphCount"] > 0, f"no glyph coverage recorded for {font['outputFile']}")
        require(
            font["verifiedRequiredText"],
            f"required language coverage was not recorded for {font['outputFile']}",
        )
        require(
            "U+20BA" in font["systemFallbackCodepoints"]
            and "U+20BD" in font["systemFallbackCodepoints"],
            "TRY and RUB fallback is not recorded",
        )
        require(
            any(codepoint.startswith("U+04") for codepoint in font["systemFallbackCodepoints"]),
            "Cyrillic system fallback is not recorded",
        )
        require(
            all(
                f"U+{ord(char):04X}" in font["systemFallbackCodepoints"]
                for char in "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя"
            ),
            "full Russian alphabet system fallback is not recorded",
        )
        require(
            any(axis["tag"] == "wght" for axis in font["axes"]),
            f"variable weight axis was removed from {font['outputFile']}",
        )

for license_path in FONT_MANIFEST["licenses"].values():
    license_file = PACKAGE / license_path["path"]
    require(license_file.is_file(), f"missing license or trademark record {license_path['path']}")
    require(
        sha256(license_file) == license_path["sha256"],
        f"license or trademark hash mismatch for {license_path['path']}",
    )

flex_bytes = sum(font["outputBytes"] for font in fonts if font["family"] == "Google Sans Flex")
code_bytes = sum(font["outputBytes"] for font in fonts if font["family"] == "Google Sans Code")
flex_font = next(font for font in fonts if font["family"] == "Google Sans Flex")
code_font = next(font for font in fonts if font["family"] == "Google Sans Code")
require(
    next(axis for axis in flex_font["axes"] if axis["tag"] == "wght")["minimum"] == 1,
    "Google Sans Flex minimum weight axis changed",
)
require(
    next(axis for axis in flex_font["axes"] if axis["tag"] == "wght")["maximum"] == 1000,
    "Google Sans Flex maximum weight axis changed",
)
require(
    next(axis for axis in code_font["axes"] if axis["tag"] == "wght")["minimum"] == 300,
    "Google Sans Code minimum weight axis changed",
)
require(
    next(axis for axis in code_font["axes"] if axis["tag"] == "wght")["maximum"] == 800,
    "Google Sans Code maximum weight axis changed",
)
weight_tokens = TOKEN_MANIFEST["primitive"]["typography"]["font"]["weight"]
canonical_weights = {token["weight"]["$value"] for token in weight_tokens.values()}
require(
    set(range(100, 1000, 100)).issubset(canonical_weights),
    "canonical 100-900 weight inventory is incomplete",
)
flex_weight_axis = next(axis for axis in flex_font["axes"] if axis["tag"] == "wght")
require(
    all(
        flex_weight_axis["minimum"] <= weight <= flex_weight_axis["maximum"]
        for weight in canonical_weights
    ),
    "Google Sans Flex no longer supports the canonical 100-900 weights",
)
require(flex_bytes <= 100_000, f"primary font budget exceeded: {flex_bytes} bytes")
require(code_bytes <= 80_000, f"code font budget exceeded: {code_bytes} bytes")
require(
    flex_bytes + code_bytes <= 180_000,
    f"combined critical font budget exceeded: {flex_bytes + code_bytes} bytes",
)

print(
    f"Font verification PASS: Google Sans Flex {flex_bytes} bytes; Google Sans Code {code_bytes} bytes; all hashes, licenses, metadata and fallback records match."
)
