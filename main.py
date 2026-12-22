"""Sandbox entrypoint for predicted-crypto-race-01 (Python stdlib only).

Deterministic, offline, no network, no secrets: copies PREDICTED.json from the
repository root (MAKEFUN_BOT_DIR, default /bot) into MAKEFUN_OUTPUT_DIR
(default /output). Standard library only — no third-party dependencies.
"""

from __future__ import annotations

import os
import shutil
import sys
from pathlib import Path


def resolve_dirs() -> tuple[Path, Path]:
    bot_dir = Path(os.environ.get("MAKEFUN_BOT_DIR", "/bot")).resolve()
    out_dir = Path(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")).resolve()
    return bot_dir, out_dir


def main() -> int:
    bot_dir, out_dir = resolve_dirs()
    out_dir.mkdir(parents=True, exist_ok=True)
    src = bot_dir / "PREDICTED.json"
    dst = out_dir / "PREDICTED.json"
    if not src.is_file():
        print(f"PREDICTED.json not found under {bot_dir}", file=sys.stderr)
        return 1
    try:
        shutil.copyfile(src, dst)
    except OSError as exc:
        print(f"could not copy {src} -> {dst}: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
