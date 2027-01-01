#!/usr/bin/env python3
"""Gera os WOFF2 reduzidos servidos pelo site.

Parte dos arquivos latin oficiais em assets/brand/fonts/web/sources/ (as mesmas
famílias, pesos e eixos variáveis que o Google Fonts entregava) e grava os
subconjuntos em assets/brand/fonts/web/.

O subconjunto cobre:
- todo caractere usado no conteúdo PT/EN, nos fixtures de teste e nos plugins;
- a faixa latin segura do Google Fonts (Latin, Latin-1 e pontuação), para um
  post futuro com acentos comuns não cair na fonte substituta.

Uso:
  python3 scripts/subset-fonts.py

Dependências: fonttools e brotli (`pip install fonttools brotli`).
O CI não executa este script: o build copia os WOFF2 já commitados.
Rode de novo quando um texto novo usar um caractere fora da faixa latin.
"""

from __future__ import annotations

import json
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "assets" / "brand" / "fonts" / "web"
SOURCES = WEB / "sources"

# Faixa latin do Google Fonts, a mesma que o site já baixava.
LATIN_RANGES = [
    (0x0000, 0x00FF),
    (0x0131, 0x0131),
    (0x0152, 0x0153),
    (0x02BB, 0x02BC),
    (0x02C6, 0x02C6),
    (0x02DA, 0x02DA),
    (0x02DC, 0x02DC),
    (0x0304, 0x0304),
    (0x0308, 0x0308),
    (0x0329, 0x0329),
    (0x2000, 0x206F),
    (0x20AC, 0x20AC),
    (0x2122, 0x2122),
    (0x2191, 0x2191),
    (0x2193, 0x2193),
    (0x2212, 0x2212),
    (0x2215, 0x2215),
    (0xFEFF, 0xFEFF),
    (0xFFFD, 0xFFFD),
]

FACES = [
    "newsreader-latin.woff2",
    "source-serif-4-latin.woff2",
    "source-serif-4-italic-latin.woff2",
    "ibm-plex-sans-latin.woff2",
    "ibm-plex-mono-400-latin.woff2",
    "ibm-plex-mono-500-latin.woff2",
    "ibm-plex-mono-600-latin.woff2",
]

SCAN_ROOTS = [
    ROOT / "content",
    ROOT / "tests" / "fixtures" / "content",
    ROOT / "plugins",
]
SCAN_SUFFIXES = {".md", ".html", ".txt", ".json", ".ts", ".tsx", ".js", ".mjs"}


def latin_codepoints() -> set[int]:
    points: set[int] = set()
    for start, end in LATIN_RANGES:
        points.update(range(start, end + 1))
    return points


def collect_text_codepoints() -> set[int]:
    points: set[int] = set()
    for root in SCAN_ROOTS:
        if not root.exists():
            continue
        for path in root.rglob("*"):
            if path.is_file() and path.suffix.lower() in SCAN_SUFFIXES:
                text = path.read_text(encoding="utf-8", errors="ignore")
                points.update(ord(ch) for ch in text if ord(ch) >= 32)
    return points


def subset_font(source: pathlib.Path, dest: pathlib.Path, codepoints: set[int]) -> dict:
    font = TTFont(source)
    available = set(font.getBestCmap() or {})
    chosen = sorted(cp for cp in codepoints if cp in available)
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_legacy = True
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.recommended_glyphs = True
    options.flavor = "woff2"
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=chosen)
    subsetter.subset(font)
    # Os @font-face do site declaram 400 a 600; o resto do eixo nunca é usado.
    if "fvar" in font:
        font = instantiateVariableFont(font, {"wght": (400, 400, 600)})
    dest.parent.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(dest)
    saved = TTFont(dest)
    axes = []
    if "fvar" in saved:
        axes = [
            {
                "tag": axis.axisTag,
                "min": axis.minValue,
                "default": axis.defaultValue,
                "max": axis.maxValue,
            }
            for axis in saved["fvar"].axes
        ]
    return {
        "file": dest.name,
        "bytes": dest.stat().st_size,
        "sourceBytes": source.stat().st_size,
        "glyphs": len(saved.getGlyphOrder()),
        "chars": len(saved.getBestCmap() or {}),
        "axes": axes,
    }


def main() -> int:
    if not SOURCES.is_dir():
        print(f"missing {SOURCES}", file=sys.stderr)
        return 1
    codepoints = latin_codepoints() | collect_text_codepoints()
    report = []
    for name in FACES:
        source = SOURCES / name
        if not source.is_file():
            print(f"missing source {source}", file=sys.stderr)
            return 1
        info = subset_font(source, WEB / name, codepoints)
        report.append(info)
        print(
            f"{name}: {info['sourceBytes']} -> {info['bytes']} B, "
            f"{info['chars']} chars, axes={info['axes'] or 'static'}"
        )
    manifest = {
        "unicodeRange": (
            "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, "
            "U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, "
            "U+2212, U+2215, U+FEFF, U+FFFD"
        ),
        "faces": report,
        "codepoints": sorted(codepoints),
    }
    (WEB / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
