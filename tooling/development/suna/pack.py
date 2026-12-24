"""Create deterministic npm release candidates after a workspace build."""

import argparse
from pathlib import Path

from artifacts import PACKAGES, ROOT, pack


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    options = parser.parse_args()
    destination = options.output.resolve()
    destination.mkdir(parents=True, exist_ok=False)
    for name in PACKAGES:
        pack(ROOT, name, destination)


if __name__ == "__main__":
    main()
