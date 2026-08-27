#!/usr/bin/env python3
from __future__ import annotations

import math
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "ui-png"
W, H = 1280, 720

EXAMPLE = [
    14, 17, 10, 13, 3,
    18, 4, 5, 15, 21, 9, 16,
    22, 8, 20, 1, 11, 6, 19,
    2, 12, 7, 0, 0,
]

VARIANTS = [
    ("ui-01-walnut-table", "黑胡桃桌面", "#241006", "#6b3618", "#c9853d", "#e8b65f"),
    ("ui-02-maple-brass", "枫木黄铜", "#3a1a09", "#93592a", "#d69a4e", "#f0c66c"),
    ("ui-03-bamboo-light", "浅竹木", "#4a260f", "#b87836", "#e0b46a", "#f5d58a"),
    ("ui-04-mahogany-arcade", "红木街机", "#2b0d08", "#803019", "#bf5e2b", "#efb85d"),
    ("ui-05-smoked-oak", "烟熏橡木", "#17110b", "#5b4530", "#9a7547", "#d5ae66"),
    ("ui-06-classic-board", "传统棋盘", "#2a1307", "#7b451e", "#bd7a37", "#edc16c"),
    ("ui-07-low-profile", "低矮控制台", "#1f0e05", "#76411c", "#b77331", "#e5ae53"),
    ("ui-08-gallery-display", "展柜版本", "#2d1608", "#8a5228", "#d08b42", "#f3ca73"),
    ("ui-09-night-wood", "夜间木盘", "#110805", "#4b2814", "#9b5d29", "#dca455"),
    ("ui-10-start-screen", "开始界面", "#271005", "#7f451f", "#c87c35", "#efbd62"),
]


def esc(text: object) -> str:
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def points_to_str(points: list[tuple[float, float]]) -> str:
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in points)


def build_cells(cx: float = 640, cy: float = 318, u: float = 82):
    h = u * math.sqrt(3) / 2
    ox = cx - 3.4 * u
    oy = cy - 2 * h

    def make_line(start: float, segments: int, y: float):
        return [(ox + (start + i) * u, oy + y) for i in range(segments + 1)]

    lines = [
        make_line(2, 2, 0),
        make_line(1.5, 3, h),
        make_line(1, 4, h * 2),
        make_line(1.5, 3, h * 3),
        make_line(2, 2, h * 4),
    ]

    def meta(points, orient):
        sx = sum(p[0] for p in points) / 3
        sy = sum(p[1] for p in points) / 3
        return {"points": points, "center": (sx, sy), "orient": orient}

    def expand(top, bottom):
        out = []
        for i in range(len(top)):
            out.append(meta([bottom[i], bottom[i + 1], top[i]], "up"))
            if i < len(top) - 1:
                out.append(meta([top[i], top[i + 1], bottom[i + 1]], "down"))
        return out

    def contract(top, bottom):
        out = []
        for i in range(len(bottom)):
            out.append(meta([top[i], top[i + 1], bottom[i]], "down"))
            if i < len(bottom) - 1:
                out.append(meta([bottom[i], bottom[i + 1], top[i + 1]], "up"))
        return out

    return expand(lines[0], lines[1]) + expand(lines[1], lines[2]) + contract(lines[2], lines[3]) + contract(lines[3], lines[4])


def poly_scaled(cell, scale=0.88):
    cx, cy = cell["center"]
    return [(cx + (x - cx) * scale, cy + (y - cy) * scale) for x, y in cell["points"]]


def hex_points(cx: float, cy: float, r: float):
    return [
        (cx + r * math.cos(math.radians(60 * i)), cy + r * math.sin(math.radians(60 * i)))
        for i in range(6)
    ]


def draw_board(cells, variant_index: int, slug: str):
    correct_slots = {15, 18} if variant_index != 9 else {0, 1, 2, 3, 4}
    parts = []
    parts.append('<g class="board">')
    parts.append(f'<polygon class="outer" points="{points_to_str(hex_points(640, 318, 238))}"/>')
    for idx, cell in enumerate(cells):
        cls = "slot empty-slot" if EXAMPLE[idx] == 0 else "slot"
        parts.append(f'<polygon class="{cls}" points="{points_to_str(cell["points"])}"/>')
    for idx, cell in enumerate(cells):
        n = EXAMPLE[idx]
        if not n:
            continue
        fill = "url(#goldTile)" if idx in correct_slots else "url(#woodTile)"
        stroke = "#ffe1a1" if idx in correct_slots else "#5d2b12"
        text_fill = "#6d2c08" if idx in correct_slots else "#c72d24"
        parts.append(f'<polygon class="tile" fill="{fill}" stroke="{stroke}" points="{points_to_str(poly_scaled(cell))}"/>')
        x, y = cell["center"]
        parts.append(f'<text class="tile-num" x="{x:.1f}" y="{y + 7:.1f}" fill="{text_fill}">{n}</text>')
    parts.append("</g>")
    return "\n".join(parts)


def draw_target():
    cells = build_cells(1062, 560, 24)
    parts = ['<g class="target-mini">']
    parts.append(f'<polygon class="target-outer" points="{points_to_str(hex_points(1062, 560, 70))}"/>')
    for idx, cell in enumerate(cells):
        parts.append(f'<polygon class="target-slot" points="{points_to_str(cell["points"])}"/>')
        if idx < 22:
            x, y = cell["center"]
            parts.append(f'<text class="target-num" x="{x:.1f}" y="{y + 2.5:.1f}">{idx + 1}</text>')
    parts.append("</g>")
    return "\n".join(parts)


def svg_for_variant(index: int, slug: str, title: str, bg: str, wood_dark: str, wood_mid: str, brass: str):
    cells = build_cells()
    is_start = index == 9
    screen_label = "开始界面" if is_start else "游戏中界面"
    overlay = ""
    if is_start:
        overlay = f"""
  <g>
    <rect x="420" y="96" width="440" height="500" rx="8" class="start-card"/>
    <text x="640" y="154" class="small-title" text-anchor="middle">GAME START</text>
    <rect x="542" y="176" width="196" height="58" rx="8" class="game-logo-box"/>
    <text x="640" y="217" class="game-logo-text" text-anchor="middle">G-Game</text>
    <text x="640" y="286" class="start-title" text-anchor="middle">六边速滑</text>
    <polygon points="{points_to_str(hex_points(640, 386, 72))}" class="start-hex"/>
    <line x1="568" y1="386" x2="712" y2="386" class="start-line"/>
    <line x1="604" y1="324" x2="676" y2="448" class="start-line"/>
    <line x1="676" y1="324" x2="604" y2="448" class="start-line"/>
    <text x="640" y="494" class="start-sub" text-anchor="middle">实木盘面 · 物理滑道 · 数字归位</text>
    <rect x="532" y="522" width="216" height="48" rx="8" class="start-button"/>
    <text x="640" y="554" class="button-text dark" text-anchor="middle">开始游戏</text>
  </g>"""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
  <defs>
    <linearGradient id="bg" x1="0" x2="1">
      <stop offset="0" stop-color="{bg}"/>
      <stop offset=".46" stop-color="{wood_mid}"/>
      <stop offset="1" stop-color="{wood_dark}"/>
    </linearGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{wood_mid}"/>
      <stop offset="1" stop-color="{wood_dark}"/>
    </linearGradient>
    <linearGradient id="woodTile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff0cb"/>
      <stop offset=".48" stop-color="#d99a55"/>
      <stop offset="1" stop-color="#8e4c21"/>
    </linearGradient>
    <linearGradient id="goldTile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff6c7"/>
      <stop offset=".5" stop-color="{brass}"/>
      <stop offset="1" stop-color="#b66d1f"/>
    </linearGradient>
    <pattern id="grain" width="42" height="720" patternUnits="userSpaceOnUse">
      <rect width="42" height="720" fill="transparent"/>
      <path d="M5 0 C16 150, 3 280, 15 430 S9 620, 18 720" stroke="#ffe4a8" stroke-opacity=".09" fill="none" stroke-width="2"/>
      <path d="M28 0 C36 130, 22 260, 34 420 S27 620, 36 720" stroke="#120704" stroke-opacity=".16" fill="none" stroke-width="3"/>
    </pattern>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#120704" flood-opacity=".38"/>
    </filter>
  </defs>
  <style>
    text {{ font-family: "Hiragino Sans GB", "PingFang SC", "Arial Unicode MS", sans-serif; }}
    .grain-bg {{ fill: url(#bg); }}
    .wood-grain {{ fill: url(#grain); opacity: .9; }}
    .top, .console, .start-card {{ fill: url(#panel); stroke: #e6b66a; stroke-opacity: .58; stroke-width: 2; filter: url(#softShadow); }}
    .screen-label {{ fill: #d9b982; font-size: 14px; font-weight: 800; }}
    .title {{ fill: #ffe3a9; font-size: 42px; font-weight: 900; text-shadow: 0 2px 0 #311307; }}
    .sub {{ fill: #d7b681; font-size: 14px; font-weight: 700; }}
    .board-base {{ fill: url(#panel); stroke: #2b1006; stroke-width: 10; filter: url(#softShadow); }}
    .board-grain {{ fill: transparent; stroke: #ffe7ad; stroke-opacity: .12; stroke-width: 2; }}
    .outer {{ fill: #5f2c13; stroke: #291006; stroke-width: 3; }}
    .slot {{ fill: rgba(42,18,7,.22); stroke: #e8b76b; stroke-width: 2; }}
    .empty-slot {{ fill: rgba(25,10,4,.34); stroke-dasharray: 6 5; }}
    .tile {{ stroke-width: 2.7; filter: drop-shadow(0 5px 0 rgba(80,34,10,.34)) drop-shadow(0 10px 10px rgba(20,7,2,.35)); }}
    .tile-num {{ font-size: 29px; font-weight: 900; text-anchor: middle; stroke: #fff1ce; stroke-width: 4; paint-order: stroke; }}
    .metric-box, .button, .target-box {{ fill: rgba(32,12,4,.34); stroke: #dfab56; stroke-opacity: .46; stroke-width: 1.4; }}
    .metric-label {{ fill: #d2ad75; font-size: 12px; font-weight: 700; }}
    .metric-value {{ fill: #fff0c9; font-size: 24px; font-weight: 900; }}
    .button-text {{ fill: #ffe9bf; font-size: 16px; font-weight: 900; }}
    .button.primary {{ fill: #d7963a; stroke: #ffe0a0; }}
    .dark {{ fill: #2a1105; }}
    .target-label {{ fill: #ffe3a9; font-size: 15px; font-weight: 900; }}
    .target-outer {{ fill: #53250f; stroke: #ddb06b; stroke-width: 1.5; }}
    .target-slot {{ fill: transparent; stroke: #ddb06b; stroke-width: .8; }}
    .target-num {{ fill: #d84031; font-size: 8px; font-weight: 800; text-anchor: middle; }}
    .small-title {{ fill: #d8b478; font-size: 13px; font-weight: 900; }}
    .game-logo-box, .start-button {{ fill: url(#goldTile); stroke: #ffe1a1; stroke-width: 2; filter: drop-shadow(0 7px 0 rgba(38,14,4,.36)); }}
    .game-logo-text {{ fill: #2a1105; font-size: 38px; font-weight: 1000; }}
    .start-title {{ fill: #ffe3a9; font-size: 58px; font-weight: 900; }}
    .start-sub {{ fill: #d9b982; font-size: 17px; font-weight: 800; }}
    .start-hex {{ fill: #7d401c; stroke: #f0bf66; stroke-width: 3; }}
    .start-line {{ stroke: #f0bf66; stroke-width: 3; opacity: .9; }}
  </style>
  <rect width="{W}" height="{H}" class="grain-bg"/>
  <rect width="{W}" height="{H}" class="wood-grain"/>
  <rect x="150" y="18" width="980" height="70" rx="8" class="top"/>
  <text x="190" y="48" class="screen-label">G-GAME · {esc(screen_label)}</text>
  <text x="640" y="64" class="title" text-anchor="middle">六边速滑</text>
  <text x="1090" y="56" class="sub" text-anchor="end">{esc(title)}</text>
  <rect x="310" y="106" width="660" height="420" rx="8" class="board-base"/>
  <path d="M340 130 C410 190, 330 265, 422 344 S485 486, 560 508" class="board-grain" fill="none"/>
  <path d="M732 118 C678 210, 780 280, 708 380 S748 470, 850 510" class="board-grain" fill="none"/>
  {draw_board(cells, index, slug)}
  <rect x="120" y="548" width="1040" height="132" rx="8" class="console"/>
  <g>
    <rect x="146" y="574" width="92" height="72" rx="7" class="metric-box"/><text x="164" y="598" class="metric-label">步数</text><text x="164" y="628" class="metric-value">0</text>
    <rect x="248" y="574" width="92" height="72" rx="7" class="metric-box"/><text x="266" y="598" class="metric-label">用时</text><text x="266" y="628" class="metric-value">00:00</text>
    <rect x="350" y="574" width="92" height="72" rx="7" class="metric-box"/><text x="368" y="598" class="metric-label">可滑</text><text x="368" y="628" class="metric-value">6</text>
    <rect x="452" y="574" width="92" height="72" rx="7" class="metric-box"/><text x="470" y="598" class="metric-label">最佳</text><text x="470" y="628" class="metric-value">--</text>
  </g>
  <g>
    <rect x="570" y="574" width="94" height="32" rx="7" class="button primary"/><text x="617" y="596" class="button-text dark" text-anchor="middle">新局</text>
    <rect x="676" y="574" width="94" height="32" rx="7" class="button"/><text x="723" y="596" class="button-text" text-anchor="middle">撤销</text>
    <rect x="782" y="574" width="94" height="32" rx="7" class="button"/><text x="829" y="596" class="button-text" text-anchor="middle">复位</text>
    <rect x="570" y="616" width="94" height="32" rx="7" class="button"/><text x="617" y="638" class="button-text" text-anchor="middle">提示</text>
    <rect x="676" y="616" width="94" height="32" rx="7" class="button"/><text x="723" y="638" class="button-text" text-anchor="middle">音乐</text>
    <rect x="782" y="616" width="94" height="32" rx="7" class="button"/><text x="829" y="638" class="button-text" text-anchor="middle">目标</text>
  </g>
  <rect x="910" y="566" width="214" height="96" rx="8" class="target-box"/>
  <text x="928" y="592" class="target-label">目标</text>
  {draw_target()}
  {overlay}
</svg>
"""


def convert_svg(svg_path: Path, png_path: Path) -> bool:
    if shutil.which("sips"):
        result = subprocess.run(
            ["sips", "-s", "format", "png", str(svg_path), "--out", str(png_path)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        if result.returncode == 0 and png_path.exists() and png_path.stat().st_size > 0:
            return True

    if shutil.which("qlmanage"):
        ql_dir = png_path.parent / "_ql"
        ql_dir.mkdir(exist_ok=True)
        subprocess.run(
            ["qlmanage", "-t", "-s", "1280", "-o", str(ql_dir), str(svg_path)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        candidates = list(ql_dir.glob(svg_path.name + ".png")) + list(ql_dir.glob("*.png"))
        if candidates:
            candidates[0].replace(png_path)
            try:
                ql_dir.rmdir()
            except OSError:
                pass
            return png_path.exists() and png_path.stat().st_size > 0
    return False


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    for i, variant in enumerate(VARIANTS):
        slug, title, bg, wood_dark, wood_mid, brass = variant
        svg_path = OUT / f"{slug}.svg"
        png_path = OUT / f"{slug}.png"
        svg_path.write_text(svg_for_variant(i, slug, title, bg, wood_dark, wood_mid, brass), encoding="utf-8")
        if not convert_svg(svg_path, png_path):
            raise RuntimeError(f"Failed to convert {svg_path} to PNG")
        made.append(png_path)
    print("\n".join(str(path) for path in made))


if __name__ == "__main__":
    main()
