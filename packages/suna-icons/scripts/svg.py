"""Accept static SVG geometry and normalize it without rewriting coordinates."""

import math
import re
import xml.etree.ElementTree as ET
from io import StringIO

NS = "{http://www.w3.org/2000/svg}"
ELEMENTS = {"svg", "g", "path", "circle", "ellipse", "line", "polyline", "polygon", "rect"}
NUMBER = r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?"
NUMBER_LIST = rf"{NUMBER}(?:[\s,]+{NUMBER})*"
PAINT = {"fill", "stroke"}
PRESENTATION = {
    "fill": r"none|currentColor|black|#000(?:000)?",
    "stroke": r"none|currentColor|black|#000(?:000)?",
    "stroke-width": rf"{NUMBER}(?:px)?",
    "stroke-miterlimit": NUMBER,
    "stroke-linecap": "butt|round|square",
    "stroke-linejoin": "miter|round|bevel",
    "fill-rule": "nonzero|evenodd",
    "clip-rule": "nonzero|evenodd",
    "display": "none",
}
GEOMETRY = {
    **dict.fromkeys("x y x1 x2 y1 y2 cx cy r rx ry height width".split(), NUMBER),
    "d": r"[MmZzLlHhVvCcSsQqTtAa0-9eE.,+\-\s]+",
    "points": NUMBER_LIST,
    "transform": rf"(?:(?:matrix|translate|scale|rotate|skewX|skewY)\({NUMBER_LIST}\)[\s,]*)+",
}
METADATA = {
    "id": r"[\w.:-]+",
    "data-name": r"[\w .:-]+",
    "version": r"1\.[01]",
    "{http://www.w3.org/XML/1998/namespace}space": "preserve",
}


def checked(patterns, name, value):
    value = value.strip()
    if name not in patterns or not re.fullmatch(patterns[name], value):
        raise ValueError(f"Unsupported SVG attribute or value: {name}")
    if name in PAINT and value != "none":
        return "currentColor"
    return value


def style_attributes(style, root):
    attributes = {}
    for declaration in style.split(";"):
        if not declaration.strip():
            continue
        name, separator, value = declaration.partition(":")
        name = name.strip()
        if not separator or name in attributes:
            raise ValueError("Malformed or duplicate SVG style declaration")
        if (
            root
            and name == "enable-background"
            and re.fullmatch(rf"new\s+{NUMBER_LIST}", value.strip())
        ):
            continue
        attributes[name] = checked(PRESENTATION, name, value)
    return attributes


def normalize(element, root=False, depth=0):
    if depth > 32:
        raise ValueError("SVG nesting exceeds the source depth limit")
    tag = element.tag.removeprefix(NS)
    valid_tags = {"svg"} if root else ELEMENTS - {"svg"}
    if element.tag != NS + tag or tag not in valid_tags:
        raise ValueError(f"Unsupported SVG element: {tag}")
    if (element.text or "").strip() or (element.tail or "").strip():
        raise ValueError("Unexpected SVG text")

    result = ET.Element(tag)
    for name, value in element.attrib.items():
        if name == "style":
            continue
        if name in METADATA:
            checked(METADATA, name, value)
        elif root and name in {"height", "width", "x", "y"}:
            checked({name: rf"{NUMBER}(?:px)?"}, name, value)
        elif root and name == "viewBox":
            if not re.fullmatch(rf"{NUMBER}(?:[\s,]+{NUMBER}){{3}}", value.strip()):
                raise ValueError("Invalid SVG viewBox")
            dimensions = [float(number) for number in re.split(r"[\s,]+", value.strip())]
            if not all(map(math.isfinite, dimensions)) or min(dimensions[2:]) <= 0:
                raise ValueError("Invalid SVG viewBox dimensions")
            result.set(name, value)
        else:
            allowed = PRESENTATION if root else PRESENTATION | GEOMETRY
            result.set(name, checked(allowed, name, value))
    result.attrib.update(style_attributes(element.get("style", ""), root))

    for child in element:
        result.append(normalize(child, depth=depth + 1))
    if root and ("viewBox" not in result.attrib or not len(result)):
        raise ValueError("SVG requires a viewBox and geometry")
    result.attrib = dict(sorted(result.attrib.items()))
    return result


def parse_svg(data):
    if len(data) > 256 * 1024:
        raise ValueError("SVG exceeds the source size limit")
    source = data.decode("utf-8-sig")
    source = re.sub(r"^<\?xml [^?]*\?>", "", source, count=1)
    # ElementTree otherwise discards processing instructions and may expand entities.
    if "<?" in source or re.search(r"<!\s*(?:DOCTYPE|ENTITY)", source, re.IGNORECASE):
        raise ValueError("SVG declarations and processing instructions are forbidden")
    # Check namespace declarations too, including unused prefixes.
    parsed = ET.iterparse(StringIO(source), events=("start-ns",))
    for _, namespace in parsed:
        if namespace[1] not in {NS[1:-1], "http://www.w3.org/1999/xlink"}:
            raise ValueError("Unsupported SVG namespace")
    return normalize(parsed.root, root=True)
