#!/usr/bin/env python3
"""Inline the game's CSS and JS into a single portable HTML file."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def main() -> None:
    template = read(SRC / "template.html")
    css = read(SRC / "style.css")
    js_files = sorted((SRC / "js").glob("*.js"))
    js_parts = []
    for f in js_files:
        js_parts.append(f"/* ---- {f.name} ---- */\n" + read(f))
    js = "\n\n".join(js_parts)
    wrapped = "(function () {\n'use strict';\n" + js + "\n})();\n"
    html = template.replace("/*__CSS__*/", css).replace("/*__JS__*/", wrapped)
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8", newline="\n")
    size = out.stat().st_size
    print(f"Built {out} ({size:,} bytes / {size / 1024:.1f} KB), JS modules: {len(js_files)}")


if __name__ == "__main__":
    main()
