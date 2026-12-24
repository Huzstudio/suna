from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

from fontTools import __version__ as fonttools_version
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

PACKAGE = Path(__file__).resolve().parents[2]
SOURCE_MANIFEST = json.loads((Path(__file__).with_name("sources.json")).read_text(encoding="utf-8"))
OUTPUT_DIR = PACKAGE / "assets" / "fonts"
MANIFEST_PATH = PACKAGE / "assets" / "font-manifest.json"
# OpenType timestamps are seconds since 1904-01-01. Fix them to 2026-01-01 UTC.
FIXED_OPEN_TYPE_TIMESTAMP = 3_850_070_400
TEXT_RANGES = [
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
]
REQUIRED_TEXT = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ıİşŞğĞçÇöÖüÜ e\u0301,.;:!?/\\()[]{}<>'\"–—−+%$€£¥"
REQUIRED_CURRENCY_FALLBACK = "₺₽"
RUSSIAN_FALLBACK = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя"


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def codepoint_ranges(codepoints: set[int]) -> list[str]:
    if not codepoints:
        return []
    ordered = sorted(codepoints)
    ranges = []
    first = previous = ordered[0]
    for point in ordered[1:]:
        if point == previous + 1:
            previous = point
            continue
        ranges.append(f"U+{first:04X}" if first == previous else f"U+{first:04X}-{previous:04X}")
        first = previous = point
    ranges.append(f"U+{first:04X}" if first == previous else f"U+{first:04X}-{previous:04X}")
    return ranges


def inspect_font(
    source: Path,
    family_key: str,
    output_name: str,
    weights: str,
    stretch: str | None,
    retained_axes: tuple[str, ...],
) -> dict:
    source_info = SOURCE_MANIFEST[family_key]
    if sha256(source) != source_info["fontSha256"]:
        raise ValueError(f"Source font SHA-256 mismatch: {source}")
    font = TTFont(source)
    source_axes = []
    if "fvar" in font:
        source_axes = [
            {
                "tag": axis.axisTag,
                "minimum": axis.minValue,
                "default": axis.defaultValue,
                "maximum": axis.maxValue,
            }
            for axis in font["fvar"].axes
        ]
    cmap = font.getBestCmap()
    requested = {point for first, last in TEXT_RANGES for point in range(first, last + 1)}
    supported = requested.intersection(cmap)
    missing_text = sorted({f"U+{ord(char):04X}" for char in REQUIRED_TEXT if ord(char) not in cmap})
    if missing_text:
        raise ValueError(
            f"{source.name} is missing required English/Turkish/combining/punctuation glyphs: {missing_text}"
        )

    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_glyph = True
    options.notdef_outline = True
    options.recommended_glyphs = True
    options.glyph_names = True
    options.legacy_cmap = True
    options.symbol_cmap = True
    options.drop_tables += ["DSIG"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=supported)
    subsetter.subset(font)
    pinned_axes = {}
    if "fvar" in font:
        axis_limits = {
            axis.axisTag: axis.defaultValue
            for axis in font["fvar"].axes
            if axis.axisTag not in retained_axes
        }
        pinned_axes = axis_limits.copy()
        if axis_limits:
            font = instantiateVariableFont(font, axis_limits, inplace=False, optimize=True)
    font.recalcTimestamp = False
    if "head" in font:
        font["head"].created = FIXED_OPEN_TYPE_TIMESTAMP
        font["head"].modified = FIXED_OPEN_TYPE_TIMESTAMP
    font.flavor = "woff2"
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output = OUTPUT_DIR / output_name
    font.save(output)

    output_font = TTFont(output)
    output_cmap = output_font.getBestCmap()
    actual_features = sorted(
        {
            record.FeatureTag
            for table_name in ("GSUB", "GPOS")
            if table_name in output_font
            for record in output_font[table_name].table.FeatureList.FeatureRecord
        }
    )
    axes = []
    if "fvar" in output_font:
        axes = [
            {
                "tag": axis.axisTag,
                "minimum": axis.minValue,
                "default": axis.defaultValue,
                "maximum": axis.maxValue,
            }
            for axis in output_font["fvar"].axes
        ]
    missing_currency = sorted(
        {
            f"U+{ord(char):04X}"
            for char in REQUIRED_CURRENCY_FALLBACK
            if ord(char) not in output_cmap
        }
    )
    missing_russian = sorted(
        {f"U+{ord(char):04X}" for char in RUSSIAN_FALLBACK if ord(char) not in output_cmap}
    )
    return {
        "family": "Google Sans Flex" if family_key == "googleSansFlex" else "Google Sans Code",
        "sourceRepository": source_info["repository"],
        "sourceRelease": source_info["release"],
        "sourceCommit": source_info["commit"],
        "sourceArchive": source_info["archive"],
        "sourceArchiveSha256": source_info["archiveSha256"],
        "sourceFont": source_info["fontFile"],
        "sourceFontSha256": source_info["fontSha256"],
        "outputFile": output.name,
        "outputSha256": sha256(output),
        "outputBytes": output.stat().st_size,
        "weightRange": weights,
        "stretchRange": stretch,
        "axes": axes,
        "sourceAxes": source_axes,
        "pinnedAxes": pinned_axes,
        "openTypeFeatures": actual_features,
        "glyphCount": len(output_cmap),
        "unicodeRanges": codepoint_ranges(set(output_cmap)),
        "verifiedRequiredText": REQUIRED_TEXT,
        "systemFallbackCodepoints": sorted(set(missing_currency + missing_russian)),
        "fallbackNotes": {
            "russian": "Cyrillic glyphs fall through to the system font stack.",
            "currency": "U+20BA (TRY lira sign) and U+20BD (RUB rouble sign) fall through to the system font stack.",
        },
    }


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build.py <GoogleSansFlex.ttf> <GoogleSansCode.ttf>")
    flex_source, code_source = (Path(argument).resolve() for argument in sys.argv[1:])
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for stale_output in OUTPUT_DIR.glob("*.woff2"):
        stale_output.unlink()
    flex = inspect_font(
        flex_source,
        "googleSansFlex",
        "google-sans-flex-latin-variable.woff2",
        "1 1000",
        "100%",
        ("wght",),
    )
    code = inspect_font(
        code_source,
        "googleSansCode",
        "google-sans-code-latin-variable.woff2",
        "300 800",
        None,
        ("wght",),
    )
    if flex["outputBytes"] > 100_000:
        raise ValueError(
            "Primary Google Sans Flex WOFF2 transfer exceeds the approved 100,000 byte budget."
        )
    if code["outputBytes"] > 80_000:
        raise ValueError("Google Sans Code WOFF2 transfer exceeds the approved 80,000 byte budget.")
    manifest = {
        "schemaVersion": 1,
        "tooling": {"fonttools": fonttools_version, "brotli": __import__("brotli").__version__},
        "subset": {
            "unicodeRangesRequested": [f"U+{first:04X}-{last:04X}" for first, last in TEXT_RANGES],
            "layoutFeatures": "all retained features supported by source fonts",
            "glyphNames": "preserved",
            "notdefGlyphAndOutline": "preserved",
            "weightAxis": "wght retained at the exact upstream range; all other axes pinned to official defaults",
        },
        "licenses": {
            path.name: {"path": str(path.relative_to(PACKAGE)), "sha256": sha256(path)}
            for path in sorted((PACKAGE / "LICENSES").iterdir())
            if path.is_file()
        },
        "fonts": [flex, code],
    }
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(
        json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8"
    )
    print("Generated verified Suna Themes WOFF2 subsets:")
    for font in manifest["fonts"]:
        print(f"  {font['outputFile']}: {font['outputBytes']} bytes sha256={font['outputSha256']}")


if __name__ == "__main__":
    main()
