from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

from fontTools.ttLib import TTFont

PACKAGE = Path(__file__).resolve().parents[2]
SOURCE_MANIFEST = json.loads((Path(__file__).with_name("sources.json")).read_text(encoding="utf-8"))
FONT_MANIFEST = json.loads((PACKAGE / "assets" / "font-manifest.json").read_text(encoding="utf-8"))
OUTPUT_PATH = PACKAGE / "audit" / "font-glyph-coverage.json"

LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
TURKISH = "ÇçĞğIıİiÖöŞşÜü"
RUSSIAN = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя"
NATIVE_FINANCIAL = "$€£¥−+%"
FALLBACK_FINANCIAL = "₺₽"
REQUIRED_COMBINING = "\u0301"
REQUESTED_RANGES = (
    (0x0020, 0x007E),
    (0x00A0, 0x00FF),
    (0x011E, 0x011F),
    (0x0130, 0x0131),
    (0x015E, 0x015F),
    (0x0300, 0x036F),
    (0x2000, 0x206F),
    (0x20A0, 0x20CF),
    (0x2100, 0x214F),
    (0x2190, 0x21FF),
    (0x2212, 0x2212),
)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def codepoints(text: str) -> set[int]:
    return {ord(character) for character in text}


def coverage(text: str, cmap: dict[int, str]) -> dict:
    required = codepoints(text)
    present = required.intersection(cmap)
    missing = sorted(required - present)
    return {
        "required": len(required),
        "present": len(present),
        "missing": [f"U+{point:04X}" for point in missing],
    }


def features(font: TTFont) -> list[str]:
    return sorted(
        {
            record.FeatureTag
            for table_name in ("GSUB", "GPOS")
            if table_name in font
            for record in font[table_name].table.FeatureList.FeatureRecord
        }
    )


def axes(font: TTFont) -> list[dict]:
    if "fvar" not in font:
        return []
    return [
        {
            "tag": axis.axisTag,
            "minimum": axis.minValue,
            "default": axis.defaultValue,
            "maximum": axis.maxValue,
        }
        for axis in font["fvar"].axes
    ]


def inspect_family(
    family_key: str,
    family: str,
    source_path: Path,
    output_name: str,
) -> dict:
    source_record = SOURCE_MANIFEST[family_key]
    source_hash = sha256(source_path)
    if source_hash != source_record["fontSha256"]:
        raise ValueError(f"Pinned source TTF hash mismatch for {family}.")

    output_path = PACKAGE / "assets" / "fonts" / output_name
    source_font = TTFont(source_path)
    output_font = TTFont(output_path)
    source_cmap = source_font.getBestCmap()
    output_cmap = output_font.getBestCmap()

    requested = {point for first, last in REQUESTED_RANGES for point in range(first, last + 1)}
    source_requested = requested.intersection(source_cmap)
    subset_missing = sorted(source_requested - set(output_cmap))
    if subset_missing:
        raise ValueError(
            f"Generated {family} subset dropped {len(subset_missing)} upstream-supported requested codepoints."
        )

    checks = {
        "englishAndDigits": {
            "source": coverage(LATIN, source_cmap),
            "subset": coverage(LATIN, output_cmap),
        },
        "turkish": {
            "source": coverage(TURKISH, source_cmap),
            "subset": coverage(TURKISH, output_cmap),
        },
        "combiningMarks": {
            "range": "U+0300-U+036F",
            "sourceSupported": sum(point in source_cmap for point in range(0x0300, 0x0370)),
            "subsetSupported": sum(point in output_cmap for point in range(0x0300, 0x0370)),
            "requiredAcute": {
                "source": coverage(REQUIRED_COMBINING, source_cmap),
                "subset": coverage(REQUIRED_COMBINING, output_cmap),
            },
        },
        "russianCyrillic": {
            "source": coverage(RUSSIAN, source_cmap),
            "subset": coverage(RUSSIAN, output_cmap),
        },
        "nativeFinancialSymbols": {
            "source": coverage(NATIVE_FINANCIAL, source_cmap),
            "subset": coverage(NATIVE_FINANCIAL, output_cmap),
        },
        "systemFallbackFinancialSymbols": {
            "source": coverage(FALLBACK_FINANCIAL, source_cmap),
            "subset": coverage(FALLBACK_FINANCIAL, output_cmap),
        },
        "allSourceSupportedRequestedCodepoints": {
            "sourceSupported": len(source_requested),
            "subsetPreserved": len(source_requested) - len(subset_missing),
            "missingFromSubset": [f"U+{point:04X}" for point in subset_missing],
        },
    }

    for label in ("englishAndDigits", "turkish"):
        for version in ("source", "subset"):
            if checks[label][version]["missing"]:
                raise ValueError(f"{family} {label} glyphs are incomplete in {version}.")
    for version in ("source", "subset"):
        if checks["combiningMarks"]["requiredAcute"][version]["missing"]:
            raise ValueError(f"{family} is missing the required combining acute in {version}.")
        if checks["nativeFinancialSymbols"][version]["missing"]:
            raise ValueError(f"{family} is missing required native financial symbols in {version}.")
        if checks["systemFallbackFinancialSymbols"][version]["missing"] != ["U+20BA", "U+20BD"]:
            raise ValueError(
                f"{family} TRY/RUB upstream or subset coverage changed; review fallback contract."
            )
        if checks["russianCyrillic"][version]["present"] != 0:
            raise ValueError(f"{family} Russian Cyrillic fallback contract changed.")

    source_axes = axes(source_font)
    output_axes = axes(output_font)
    source_weight = next((axis for axis in source_axes if axis["tag"] == "wght"), None)
    output_weight = next((axis for axis in output_axes if axis["tag"] == "wght"), None)
    if source_weight != output_weight:
        raise ValueError(f"{family} subset changed the native weight axis.")

    return {
        "family": family,
        "source": {
            "release": source_record["release"],
            "commit": source_record["commit"],
            "archiveSha256": source_record["archiveSha256"],
            "fontSha256": source_hash,
            "glyphCount": len(source_cmap),
            "axes": source_axes,
            "features": features(source_font),
        },
        "subset": {
            "file": output_path.name,
            "sha256": sha256(output_path),
            "bytes": output_path.stat().st_size,
            "glyphCount": len(output_cmap),
            "axes": output_axes,
            "features": features(output_font),
        },
        "checks": checks,
        "fallback": "Unsupported Cyrillic, TRY and RUB characters are delegated to the CSS system-family fallback.",
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--flex", type=Path, required=True)
    parser.add_argument("--code", type=Path, required=True)
    arguments = parser.parse_args()

    font_manifest = {font["family"]: font for font in FONT_MANIFEST["fonts"]}
    families = [
        inspect_family(
            "googleSansFlex",
            "Google Sans Flex",
            arguments.flex.resolve(),
            font_manifest["Google Sans Flex"]["outputFile"],
        ),
        inspect_family(
            "googleSansCode",
            "Google Sans Code",
            arguments.code.resolve(),
            font_manifest["Google Sans Code"]["outputFile"],
        ),
    ]
    report = {
        "schemaVersion": 1,
        "method": "Independent cmap, fvar and GSUB/GPOS inspection of the SHA-256-pinned upstream TTF and generated WOFF2 subset with FontTools TTFont.",
        "tooling": {"fonttools": __import__("fontTools").__version__},
        "families": families,
    }
    OUTPUT_PATH.write_text(json.dumps(report, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    for font in families:
        latin = font["checks"]["englishAndDigits"]["source"]["present"]
        turkish = font["checks"]["turkish"]["source"]["present"]
        russian = font["checks"]["russianCyrillic"]["source"]["present"]
        fallback = font["checks"]["systemFallbackFinancialSymbols"]["source"]["present"]
        print(
            f"{font['family']}: source English/digits {latin}/62, Turkish {turkish}/14, "
            f"Russian Cyrillic {russian}/66, TRY/RUB {fallback}/2; all supported subset glyphs preserved."
        )


if __name__ == "__main__":
    main()
