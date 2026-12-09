#!/usr/bin/env python3
"""Regenerate docs/data/manifest.json.

The service worker uses this manifest to update only the data files whose
contents changed. Run this script after editing any file under docs/data.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "docs" / "data"
MANIFEST = DATA_DIR / "manifest.json"


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    files: dict[str, str] = {}
    for path in sorted(DATA_DIR.rglob("*.json")):
        if path == MANIFEST:
            continue
        relative = path.relative_to(DATA_DIR).as_posix()
        files[relative] = digest(path)

    version = hashlib.sha256(
        "\n".join(f"{name}:{value}" for name, value in files.items()).encode()
    ).hexdigest()

    payload = {"version": version, "files": files}
    MANIFEST.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"wrote {MANIFEST} ({len(files)} files, version {version[:12]})")


if __name__ == "__main__":
    main()
