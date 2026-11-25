#!/usr/bin/env python3
"""Membuat diagram modul Sertifikat (SVG + blok Mermaid) dari satu spesifikasi.
Jalankan: python3 docs/diagram-sertifikat/generate.py
"""
import html, math, re, textwrap
from pathlib import Path

OUT = Path(__file__).parent
FONT = "font-family='Helvetica, Arial, sans-serif'"
INK, LINE, FILL = '#1D2939', '#475467', '#F5F9FE'


def text(x, y, s, size=13, width=26, weight=400, anchor='middle', color=INK):
    lines = textwrap.wrap(s, width, break_long_words=False) if width else [s]
    y0 = y - (len(lines) - 1) * (size + 3) / 2 + size * 0.35
    return ''.join(
        f"<text x='{x}' y='{y0 + i * (size + 3):.1f}' font-size='{size}' font-weight='{weight}' text-anchor='{anchor}' fill='{color}'>{html.escape(l)}</text>"
        for i, l in enumerate(lines))


def doc(w, h, body, label):
    return (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' width='{w}' height='{h}' role='img' aria-label='{html.escape(label)}' {FONT}>"
            "<defs><marker id='arr' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='9' markerHeight='9' orient='auto'><path d='M1 1 L9 5 L1 9' fill='none' stroke='#475467' stroke-width='1.6'/></marker>"
            "<marker id='gen' viewBox='0 0 12 12' refX='11' refY='6' markerWidth='13' markerHeight='13' orient='auto'><path d='M1 1 L11 6 L1 11 Z' fill='#fff' stroke='#475467' stroke-width='1.2'/></marker></defs>"
            f"<rect width='{w}' height='{h}' fill='#fff'/>{body}</svg>")


# ---------------------------------------------------------------- draw.io
D = {}


class Drawio:
    """Kumpulan sel mxGraph; koordinat sama dengan SVG."""
    def __init__(self):
        self.cells, self.n = [], 0

    def vertex(self, cid, label, style, x, y, w, h, parent='1'):
        v = html.escape(label, quote=True)
        self.cells.append(f'<mxCell id="{cid}" value="{v}" style="{style}" vertex="1" parent="{parent}"><mxGeometry x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" as="geometry"/></mxCell>')

    def edge(self, src, tgt, style, pts=(), label='', off=None):
        self.n += 1
        arr = '<Array as="points">' + ''.join(f'<mxPoint x="{x:g}" y="{y:g}"/>' for x, y in pts) + '</Array>' if pts else ''
        o = f'<mxPoint x="{off[0]:g}" y="{off[1]:g}" as="offset"/>' if off else ''
        at = ' x="-1"' if off else ''
        self.cells.append(f'<mxCell id="e{self.n}" value="{html.escape(label, quote=True)}" style="{style}" edge="1" parent="1" source="{src}" target="{tgt}"><mxGeometry{at} relative="1" as="geometry">{arr}{o}</mxGeometry></mxCell>')

    def model(self, w, h):
        return (f'<mxGraphModel dx="800" dy="600" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{w}" pageHeight="{h}" math="0" shadow="0">'
                '<root><mxCell id="0"/><mxCell id="1" parent="0"/>' + ''.join(self.cells) + '</root></mxGraphModel>')


TXT = 'whiteSpace=wrap;html=1;fontFamily=Helvetica;fontColor=#1D2939;'


def port(kind, pt, box):
    x, y, w, h = box
    return f'{kind}X={(pt[0] - x) / w:g};{kind}Y={(pt[1] - y) / h:g};{kind}Dx=0;{kind}Dy=0;'


# ---------------------------------------------------------------- Use case
def usecase(name, title, actors, cases, links, rels, W, H, box):
    """actors: id -> (nama, x, y); cases: id -> (nama, x, y); links: (aktor, uc);
    rels: (dari, ke, 'include'|'extend'|'gen')"""
    b = text(W / 2, 28, title, 18, 0, 700)
    x0, y0, x1, y1 = box
    b += f"<rect x='{x0}' y='{y0}' width='{x1 - x0}' height='{y1 - y0}' fill='#FCFCFD' stroke='{LINE}' stroke-width='1.5'/>"
    b += text((x0 + x1) / 2, y0 + 20, 'Sistem LMS: Manajemen Sertifikat', 14, 0, 700)
    rx, ry = 122, 34

    def edge(c, tx, ty):
        _, x, y = cases[c]
        dx, dy = tx - x, ty - y
        k = 1 / math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2)
        return x + dx * k, y + dy * k

    for a, c in links:
        _, ax, ay = actors[a]
        side = 1 if cases[c][1] > ax else -1
        sx = ax + side * 26
        ex, ey = cases[c][1] - side * rx, cases[c][2]
        b += f"<line x1='{sx}' y1='{ay}' x2='{ex:.1f}' y2='{ey:.1f}' stroke='{LINE}' stroke-width='1.2'/>"
    for s, t, k in rels:
        if k == 'gen':
            (_, sx, sy), (_, tx, ty) = actors[s], actors[t]
            up = sy > ty
            y1_, y2_ = (sy - 40, ty + 60) if up else (sy + 62, ty - 40)
            b += f"<line x1='{sx}' y1='{y1_}' x2='{tx}' y2='{y2_}' stroke='{LINE}' stroke-width='1.2' marker-end='url(#gen)'/>"
        else:
            p, q = edge(s, *cases[t][1:]), edge(t, *cases[s][1:])
            b += f"<line x1='{p[0]:.1f}' y1='{p[1]:.1f}' x2='{q[0]:.1f}' y2='{q[1]:.1f}' stroke='{LINE}' stroke-width='1.2' stroke-dasharray='6 4' marker-end='url(#arr)'/>"
            mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            b += f"<rect x='{mx - 36:.1f}' y='{my - 9:.1f}' width='72' height='18' fill='#FCFCFD'/>" + text(mx, my, f'«{k}»', 12, 0)
    for n, x, y in cases.values():
        b += f"<ellipse cx='{x}' cy='{y}' rx='{rx}' ry='{ry}' fill='{FILL}' stroke='#0B5FA5' stroke-width='1.4'/>" + text(x, y, n, 13, 27)
    for n, x, y in actors.values():
        b += (f"<g stroke='{INK}' stroke-width='1.6' fill='#fff'><circle cx='{x}' cy='{y - 26}' r='9'/>"
              f"<path d='M{x} {y - 17} V{y + 8} M{x - 16} {y - 8} H{x + 16} M{x} {y + 8} L{x - 13} {y + 28} M{x} {y + 8} L{x + 13} {y + 28}' fill='none'/></g>")
        b += text(x, y + 46, n, 13, 18, 700)
    (OUT / f'{name}.svg').write_text(doc(W, H, b, title))
    g = Drawio()
    g.vertex('title', title, 'text;align=center;verticalAlign=middle;fontSize=18;fontStyle=1;' + TXT, 0, 12, W, 32)
    g.vertex('sys', 'Sistem LMS: Manajemen Sertifikat', 'rounded=0;verticalAlign=top;spacingTop=8;fontSize=14;fontStyle=1;fillColor=#FCFCFD;strokeColor=#475467;' + TXT, x0, y0, x1 - x0, y1 - y0)
    for c, (n, x, y) in cases.items():
        g.vertex(f'uc_{c}', n, 'ellipse;fontSize=13;spacing=12;fillColor=#F5F9FE;strokeColor=#0B5FA5;' + TXT, x - rx, y - ry, 2 * rx, 2 * ry)
    for a, (n, x, y) in actors.items():
        g.vertex(f'a_{a}', n, 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;outlineConnect=0;fontSize=13;fontStyle=1;fillColor=#FFFFFF;strokeColor=#1D2939;html=1;fontFamily=Helvetica;fontColor=#1D2939;', x - 16, y - 35, 32, 63)
    for a, c in links:
        right = cases[c][1] > actors[a][1]
        g.edge(f'a_{a}', f'uc_{c}', f'endArrow=none;html=1;strokeColor=#475467;exitX={1 if right else 0};exitY=0.5;exitDx=0;exitDy=0;entryX={0 if right else 1};entryY=0.5;entryDx=0;entryDy=0;')
    for s_, t_, kind in rels:
        if kind == 'gen':
            g.edge(f'a_{s_}', f'a_{t_}', 'endArrow=block;endFill=0;endSize=14;html=1;strokeColor=#475467;exitX=0.5;exitY=0;exitDx=0;exitDy=0;entryX=0.5;entryY=1;entryDx=0;entryDy=26;entryPerimeter=0;')
        else:
            g.edge(f'uc_{s_}', f'uc_{t_}', 'endArrow=open;endSize=10;dashed=1;html=1;strokeColor=#475467;fontSize=12;fontFamily=Helvetica;labelBackgroundColor=#FCFCFD;', label=f'«{kind}»')
    D[name] = (title, g.model(W, H))
    # block-beta: posisi dikunci grid, jadi susunannya sama dengan gambar.
    ucx = sorted({x for _, x, _ in cases.values()})
    ys = sorted({y for _, _, y in cases.values()})
    rows = len(ys)

    def column(items):
        """items: [(id, label, y)] -> satu id per baris terdekat, sisanya space"""
        slot = {}
        for i, n, y in sorted(items, key=lambda t: t[2]):
            r = min((r for r in range(rows) if r not in slot), key=lambda r: abs(ys[r] - y))
            slot[r] = (i, n)
        return slot

    left = column([(i, n, y) for i, (n, x, y) in actors.items() if x < x0])
    right = column([(i, n, y) for i, (n, x, y) in actors.items() if x > x1])
    grid = [column([(i, n, y) for i, (n, x, y) in cases.items() if x == cx]) for cx in ucx]
    k = 2 * len(ucx) - 1
    m = ['block-beta', f'  columns {k + 4}']

    def side(name, slot):
        out = [f'  block:{name}:1', '    columns 1', '    space']
        for r in range(rows):
            out.append(f'    {slot[r][0]}["👤 {slot[r][1]}"]' if r in slot else '    space')
        return out + ['  end']

    m += side('LEFT', left) + ['  space']
    m += [f'  block:SYS:{k}', f'    columns {k}', f'    SYSTITLE["Sistem LMS: Manajemen Sertifikat"]:{k}']
    for r in range(rows):
        cells = []
        for g_i, g in enumerate(grid):
            if g_i:
                cells.append('space')
            cells.append(f'UC_{g[r][0]}(["{g[r][1]}"])' if r in g else 'space')
        m.append('    ' + ' '.join(cells))
    m += ['  end', '  space'] + side('RIGHT', right)
    m += [f'  {a} --- UC_{c}' for a, c in links]
    m += [f'  {s} --> {t}' if k_ == 'gen' else f'  UC_{s} -- "«{k_}»" --> UC_{t}' for s, t, k_ in rels]
    m += ['  classDef actor fill:#fff,stroke:#fff,color:#1D2939', '  classDef uc fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939',
          '  classDef side fill:#fff,stroke:#fff', '  classDef sys fill:#FCFCFD,stroke:#475467']
    m += [f'  class {",".join(actors)} actor', '  class ' + ','.join(f'UC_{c}' for c in cases) + ' uc', '  class LEFT,RIGHT,SYSTITLE side', '  class SYS sys']
    return '\n'.join(m)


# ---------------------------------------------------------------- Activity
CW, RH, BW, BH, DW, DH, TOP = 292, 124, 212, 62, 212, 84, 70


def activity(name, title, lanes, nodes, edges):
    """lanes: [(nama, jumlah kolom)]; nodes: id -> (kolom, baris, jenis, teks);
    jenis: start end act dec fork; edges: (a, b, label, mode)"""
    cols = sum(n for _, n in lanes)
    W, rows = cols * CW + 40, max(n[1] for n in nodes.values()) + 1
    H = int(TOP + rows * RH + 20)
    b, x = text(W / 2, 26, title, 18, 0, 700), 20
    spans = []
    for i, (n, c) in enumerate(lanes):
        b += f"<rect x='{x}' y='46' width='{c * CW}' height='{H - 60}' fill='{'#FCFCFD' if i % 2 else '#fff'}' stroke='#98A2B3'/>"
        b += f"<rect x='{x}' y='46' width='{c * CW}' height='32' fill='#E8F1FA' stroke='#98A2B3'/>" + text(x + c * CW / 2, 62, n, 14, 0, 700)
        spans.append((x, x + c * CW, n))
        x += c * CW

    def pos(i):
        c, r, *_ = nodes[i]
        return 20 + c * CW + CW / 2, TOP + r * RH + RH / 2

    def half(i):
        k = nodes[i][2]
        return {'act': (BW / 2, BH / 2), 'dec': (DW / 2, DH / 2), 'start': (11, 11), 'end': (13, 13)}[k]

    lines, labels = '', ''
    dio = Drawio()
    dio.vertex('title', title, 'text;align=center;verticalAlign=middle;fontSize=18;fontStyle=1;' + TXT, 0, 8, W, 32)
    for li, (xa, xb, n) in enumerate(spans):
        dio.vertex(f'lane{li}', n, 'swimlane;startSize=32;collapsible=0;fontSize=14;fontStyle=1;fillColor=#E8F1FA;swimlaneFillColor=#FFFFFF;strokeColor=#98A2B3;' + TXT, xa, 46, xb - xa, H - 60)
    boxes = {}
    for i, (c, rr, k, t) in nodes.items():
        (nx, ny), (hw, hh) = pos(i), half(i)
        boxes[i] = (nx - hw, ny - hh, 2 * hw, 2 * hh)
        li = next(q for q, (xa, xb, _) in enumerate(spans) if xa < nx < xb)
        style = {'act': 'rounded=1;arcSize=22;fontSize=12;fillColor=#F5F9FE;strokeColor=#0B5FA5;', 'dec': 'rhombus;fontSize=12;spacing=14;fillColor=#FFF8E6;strokeColor=#B54708;',
                 'start': 'ellipse;fillColor=#1D2939;strokeColor=#1D2939;', 'end': 'ellipse;shape=endState;fillColor=#1D2939;strokeColor=#1D2939;'}[k]
        dio.vertex(f'n_{i}', t, style + TXT, nx - hw - spans[li][0], ny - hh - 46, 2 * hw, 2 * hh, f'lane{li}')
    for a, c, label, mode in edges:
        (ax, ay), (cx, cy), (aw, ah), (cw, ch) = pos(a), pos(c), half(a), half(c)
        if mode in ('L', 'R'):  # putar lewat sisi kolom
            s = -1 if mode == 'L' else 1
            ch_x = (min if s < 0 else max)(ax, cx) + s * (CW / 2 - 8)
            pts = [(ax + s * aw, ay), (ch_x, ay), (ch_x, cy), (cx + s * cw, cy)]
            lp = (ax + s * (CW / 2 - 14), ay + 20, 'start' if s < 0 else 'end')
        elif mode == 'side':    # keluar samping lalu turun ke atas tujuan
            s = -1 if cx < ax else 1
            pts = [(ax + s * aw, ay), (cx, ay), (cx, cy - ch)]
            lp = (ax + s * (aw + 6), ay - 9, 'start' if s > 0 else 'end')
        elif mode == 'up':      # naik dari atas, lalu masuk dari samping tujuan
            s = 1 if ax > cx else -1
            pts = [(ax, ay - ah), (ax, cy), (cx + s * cw, cy)]
            lp = (ax + 8, ay - ah - 11, 'start')
        elif mode == 'under':   # lewat bawah baris, masuk dari bawah tujuan
            g = ay + RH / 2 - 2
            pts = [(ax, ay + ah), (ax, g), (cx, g), (cx, cy + ch)]
            lp = (ax + 8, ay + ah + 9, 'start')
        elif mode == 'join':    # turun lalu masuk dari samping
            s = -1 if ax < cx else 1
            pts = [(ax, ay + ah), (ax, cy), (cx + s * cw, cy)]
            lp = (ax + 8, ay + ah + 13, 'start')
        elif abs(ay - cy) < 1:
            s = -1 if cx < ax else 1
            pts = [(ax + s * aw, ay), (cx - s * cw, cy)]
            lp = (ax + s * (aw + 6), ay - 9, 'start' if s > 0 else 'end')
        elif abs(ax - cx) < 1:
            pts = [(ax, ay + ah), (cx, cy - ch)]
            lp = (ax + 8, ay + ah + 9, 'start')
        else:
            g = cy - RH / 2 + 3
            pts = [(ax, ay + ah), (ax, g), (cx, g), (cx, cy - ch)]
            lp = (ax + 8, ay + ah + 9, 'start')
        dio.edge(f'n_{a}', f'n_{c}', 'edgeStyle=none;rounded=0;endArrow=open;endSize=8;html=1;strokeColor=#475467;' + port('exit', pts[0], boxes[a]) + port('entry', pts[-1], boxes[c])
               + f"fontSize=12;fontStyle=1;fontFamily=Helvetica;fontColor=#0B5FA5;align={'left' if lp[2] == 'start' else 'right'};verticalAlign=middle;labelBackgroundColor=none;",
               pts[1:-1], label, (lp[0] - pts[0][0], lp[1] - pts[0][1]) if label else None)
        lines += f"<polyline points='{' '.join(f'{p:.1f},{q:.1f}' for p, q in pts)}' fill='none' stroke='{LINE}' stroke-width='1.4' marker-end='url(#arr)'/>"
        if label:
            w = len(label) * 6.6 + 4
            lx = {'start': lp[0] - 2, 'end': lp[0] - w + 2}[lp[2]]
            labels += f"<rect x='{lx:.1f}' y='{lp[1] - 8:.1f}' width='{w:.1f}' height='16' fill='#fff' opacity='.9'/>" + text(lp[0], lp[1], label, 12, 0, 600, lp[2], '#0B5FA5')
    D[name] = (title, dio.model(W, H))
    b += lines
    for i, (c, r, k, t) in nodes.items():
        x, y = pos(i)
        if k == 'start':
            b += f"<circle cx='{x}' cy='{y}' r='11' fill='{INK}'/>"
        elif k == 'end':
            b += f"<circle cx='{x}' cy='{y}' r='13' fill='#fff' stroke='{INK}' stroke-width='1.6'/><circle cx='{x}' cy='{y}' r='8' fill='{INK}'/>"
        elif k == 'dec':
            b += f"<polygon points='{x},{y - DH / 2} {x + DW / 2},{y} {x},{y + DH / 2} {x - DW / 2},{y}' fill='#FFF8E6' stroke='#B54708' stroke-width='1.4'/>" + text(x, y, t, 12, 19)
        else:
            b += f"<rect x='{x - BW / 2}' y='{y - BH / 2}' width='{BW}' height='{BH}' rx='14' fill='{FILL}' stroke='#0B5FA5' stroke-width='1.4'/>" + text(x, y, t, 12.5, 32)
    (OUT / f'{name}.svg').write_text(doc(W, H, b + labels, title))

    # block-beta: grid 5 satuan per kolom (kotak 3 satuan), 2 baris per langkah.
    # Titik belok = lingkaran kecil W_*, jadi garis bersiku seperti di gambar.
    way, segs = {}, []

    def wp(unit, row):
        return way.setdefault((unit, row), f'W_{unit}_{row}')

    for a, c, label, mode in edges:
        (ac, ar), (cc, cr) = nodes[a][:2], nodes[c][:2]
        au, cu, ay, cy = ac * 5 + 2, cc * 5 + 2, ar * 2, cr * 2
        if mode in ('L', 'R'):
            ch = min(ac, cc) * 5 if mode == 'L' else max(ac, cc) * 5 + 4
            mid = [(ch, ay), (ch, cy)]
        elif mode == 'side':
            mid = [(cu, ay)]
        elif mode in ('up', 'join'):
            mid = [(au, cy)]
        elif mode == 'under':
            mid = [(au, ay + 1), (cu, ay + 1)]
        elif ac == cc or ar == cr:
            mid = []
        else:
            mid = [(au, cy - 1), (cu, cy - 1)]
        path = [f'n_{a}'] + [wp(*p) for p in mid] + [f'n_{c}']
        for k, (p, q) in enumerate(zip(path, path[1:])):
            arrow = '-->' if k == len(path) - 2 else '---'
            seg = f'  {p} -- "{label}" {arrow} {q}' if label and k == (1 if len(path) == 4 else 0) else f'  {p} {arrow} {q}'
            if seg not in segs:
                segs.append(seg)

    at = {(c * 5 + 2, r * 2): (i, k, t) for i, (c, r, k, t) in nodes.items()}
    # Satu grid datar: kolom pembatas lajur (1 satuan) + 5 satuan per kolom langkah.
    # Sisi yang dilewati garis putar diberi ruang 3 satuan supaya garis tidak menembus kotak.
    padL = [3 if any(u == c * 5 for u, _ in way) else 1 for c in range(cols)]
    padR = [3 if any(u == c * 5 + 4 for u, _ in way) else 1 for c in range(cols)]
    total, last = sum(padL) + sum(padR) + cols * 3 + len(lanes) + 1, rows * 2 - 1
    starts = [sum(n for _, n in lanes[:li]) for li in range(len(lanes))]
    span = [sum(padL[c] + 3 + padR[c] for c in range(st, st + n)) for st, (_, n) in zip(starts, lanes)]
    m = ['%%{init: {"block": {"padding": 4}}}%%', 'block-beta', f'  columns {total}']
    m.append('  space ' + ' '.join(f'H{li}["{n}"]:{span[li]} space' for li, (n, cnt) in enumerate(lanes)))
    for r in range(-1, rows * 2):
        edge_row = r in (-1, last)
        cells, col = [f'F0_{r + 1}([" "])' if edge_row else 'space'], 0
        for li, (_, cnt) in enumerate(lanes):
            for c in range(col, col + cnt):
                left, mid, right = way.get((c * 5, r)), way.get((c * 5 + 2, r)), way.get((c * 5 + 4, r))
                cells.append(f'{left}([" "])' + (' space:2' if padL[c] == 3 else '') if left else f'space:{padL[c]}')
                if (c * 5 + 2, r) in at:
                    i, k, t = at[(c * 5 + 2, r)]
                    br = '<br/>'.join(textwrap.wrap(t, 17 if k == 'dec' else 25))
                    cells.append('n_' + i + {'start': '(["●"])', 'end': '(["◉"])', 'dec': '{{"%s"}}' % br, 'act': '("%s")' % br}[k] + ':3')
                else:
                    cells.append(f'{mid}([" "]):3' if mid else 'space:3')
                cells.append(('space:2 ' if padR[c] == 3 else '') + f'{right}([" "])' if right else f'space:{padR[c]}')
            cells.append(f'F{li + 1}_{r + 1}([" "])' if edge_row else 'space')
            col += cnt
        m.append('  ' + ' '.join(cells))
    n_l = len(lanes)
    m += [f'  F{i}_0 --- F{i}_{last + 1}' for i in range(n_l + 1)]
    m += [f'  F{i}_{q} --- F{i + 1}_{q}' for q in (0, last + 1) for i in range(n_l)]
    m += segs
    ids = lambda kind: ','.join(f'n_{i}' for i, n in nodes.items() if n[2] == kind)
    m += ['  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939', '  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939',
          '  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px', '  classDef way fill:#475467,stroke:#475467', '  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939',
          '  classDef frame fill:#98A2B3,stroke:#98A2B3']
    m += [f'  class {ids("act")} act', f'  class {ids("start")},{ids("end")} dot',
          '  class ' + ','.join(f'H{i}' for i in range(len(lanes))) + ' head', '  class ' + ','.join(f'F{i}_{q}' for i in range(len(lanes) + 1) for q in (0, last + 1)) + ' frame']
    if ids('dec'):
        m.append(f'  class {ids("dec")} dec')
    if way:
        m.append('  class ' + ','.join(way.values()) + ' way')
    return '\n'.join(m)


M = {}
T = {}


def add(key, fn, name, title, *args):
    T[key] = (name, title)
    M[key] = fn(name, title, *args)


# ================================================================ USE CASE
add('UC 1', usecase, 'UC-1-gambaran-umum', 'UC 1. Gambaran Umum Manajemen Sertifikat',
    {'VND': ('Vendor', 90, 200), 'ADM': ('Admin Corpu', 90, 530), 'SUPER': ('Superadmin', 90, 850),
     'SBC': ('Subcon', 790, 370), 'OWN': ('Pemilik Tanda Tangan', 790, 530), 'PST': ('Peserta', 790, 800), 'SAP': ('SAP', 790, 930)},
    {'A': ('Kelola template sertifikat', 440, 130), 'B': ('Pilih template untuk kelas', 440, 210), 'C': ('Terbitkan sertifikat manual', 440, 290),
     'D': ('Lihat dan unduh sertifikat terbit', 440, 370), 'E': ('Kelola tanda tangan', 440, 450), 'F': ('Isi tanda tangan dan PIN', 440, 530),
     'G': ('Verifikasi sertifikat luar LMS', 440, 610), 'H': ('Rekap sertifikat kadaluarsa', 440, 690),
     'I': ('Tambah sertifikat luar LMS', 440, 770), 'J': ('Lihat sertifikat saya', 440, 850), 'K': ('Sinkronisasi sertifikat dengan SAP', 440, 930)},
    [('VND', c) for c in 'ABCD'] + [('ADM', c) for c in 'ABCDEGHIJ'] + [('SUPER', 'K'), ('SAP', 'K'), ('SBC', 'D'), ('OWN', 'F'), ('PST', 'I'), ('PST', 'J')],
    [('SUPER', 'ADM', 'gen')], 880, 1000, (240, 60, 640, 985))

add('UC 2', usecase, 'UC-2-template-dan-tanda-tangan', 'UC 2. Template Sertifikat dan Tanda Tangan',
    {'VND': ('Vendor', 80, 240), 'ADM': ('Admin Corpu', 80, 580), 'OWN': ('Pemilik Tanda Tangan', 1120, 780)},
    {'A': ('Lihat daftar dan pratinjau template', 400, 130), 'B': ('Buat template', 400, 220), 'C': ('Ubah template milik sendiri', 400, 310),
     'D': ('Salin template', 400, 400), 'E': ('Aktifkan / nonaktifkan template milik sendiri', 400, 490), 'F': ('Hapus template milik sendiri', 400, 590),
     'DSN': ('Desain di kanvas', 840, 130), 'SIG': ('Pakai tanda tangan tersimpan', 840, 230), 'PIN': ('Verifikasi PIN pemilik', 840, 345),
     'S': ('Simpan versi template', 840, 470), 'CEK': ('Cek pemakaian di kelas', 840, 590),
     'T': ('Tambah atau ubah tanda tangan', 400, 690), 'U': ('Undang / undang ulang pemilik', 400, 780), 'V': ('Aktifkan / nonaktifkan tanda tangan', 400, 870),
     'W': ('Isi tanda tangan dan buat PIN', 840, 780)},
    [('VND', c) for c in 'ABCDEF'] + [('ADM', c) for c in 'ABCDEFTUV'] + [('OWN', 'W')],
    [('B', 'DSN', 'include'), ('SIG', 'B', 'extend'), ('SIG', 'PIN', 'include'), ('B', 'S', 'include'), ('C', 'S', 'include'), ('D', 'S', 'include'), ('F', 'CEK', 'include')],
    1220, 950, (220, 60, 1010, 930))

add('UC 3', usecase, 'UC-3-penerbitan-dan-pemantauan', 'UC 3. Penerbitan dan Pemantauan Sertifikat',
    {'VND': ('Vendor', 80, 200), 'ADM': ('Admin Corpu', 80, 420), 'SBC': ('Subcon', 80, 680), 'PST': ('Peserta', 1120, 170)},
    {'A': ('Pilih jenis dan template sertifikat kelas', 400, 140), 'B': ('Terbitkan sertifikat manual', 400, 260),
     'SEL': ('Selesaikan kelas', 840, 160), 'OTO': ('Terbitkan sertifikat otomatis', 840, 280), 'LOCK': ('Beri nomor dan kunci versi desain', 840, 400),
     'R': ('Lihat rekap kadaluarsa Desember', 400, 400), 'RX': ('Unduh rekap CSV', 840, 520),
     'D': ('Lihat dan filter sertifikat terbit', 400, 600), 'DT': ('Lihat detail sertifikat', 840, 620), 'F': ('Unduh sertifikat PNG', 840, 720)},
    [('VND', c) for c in 'ABD'] + [('ADM', c) for c in 'ABRD'] + [('SBC', 'D'), ('PST', 'SEL')],
    [('SEL', 'OTO', 'include'), ('OTO', 'LOCK', 'include'), ('B', 'LOCK', 'include'), ('RX', 'R', 'extend'), ('DT', 'D', 'extend'), ('F', 'D', 'extend')],
    1220, 810, (220, 60, 1010, 790))

add('UC 4', usecase, 'UC-4-luar-lms-dan-sap', 'UC 4. Sertifikat Saya, Sertifikat Luar LMS, dan SAP',
    {'PST': ('Peserta', 80, 170), 'ADM': ('Admin Corpu', 80, 410), 'SUPER': ('Superadmin', 80, 690), 'SAP': ('SAP', 1120, 620)},
    {'J': ('Lihat sertifikat saya', 400, 130), 'X': ('Unduh sertifikat PNG', 840, 130), 'I': ('Tambah sertifikat luar LMS', 400, 250), 'UP': ('Unggah berkas PDF / gambar', 840, 250),
     'G': ('Periksa sertifikat luar LMS', 400, 430), 'OK': ('Setujui (terverifikasi)', 840, 375), 'NO': ('Tolak dengan alasan', 840, 485),
     'K': ('Sinkronisasi SAP', 400, 670), 'P': ('Tarik sertifikat dari SAP', 840, 620), 'Q': ('Antrekan sertifikat Portaverse ke SAP', 840, 720), 'LG': ('Lihat riwayat sinkronisasi', 400, 790)},
    [('PST', 'J'), ('PST', 'I'), ('ADM', 'J'), ('ADM', 'I'), ('ADM', 'G'), ('SUPER', 'K'), ('SUPER', 'LG'), ('SAP', 'P')],
    [('X', 'J', 'extend'), ('I', 'UP', 'include'), ('OK', 'G', 'extend'), ('NO', 'G', 'extend'), ('K', 'P', 'include'), ('K', 'Q', 'include'), ('SUPER', 'ADM', 'gen')],
    1220, 880, (220, 60, 1010, 860))

# ================================================================ ACTIVITY
add('AD 1', activity, 'AD-1-kelola-template', 'AD 1. Membuat dan Mengubah Template Sertifikat', [('Admin Corpu / Vendor', 2), ('Sistem', 2)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Buka menu Sertifikat, tab Template'), 'b': (2, 1, 'act', 'Tampilkan template sesuai hak akses'),
    'd': (0, 2, 'dec', 'Buat baru atau ubah?'), 'n': (0, 3, 'act', 'Klik Buat template'), 'u': (1, 3, 'act', 'Pilih template, klik Ubah'),
    'h': (2, 3, 'dec', 'Template milik sendiri?'), 'x': (3, 3, 'act', 'Tidak bisa diubah; sarankan Salin template'), 'xe': (3, 4, 'end', ''),
    'i': (2, 4, 'act', 'Buka editor: desain awal PMLI atau desain tersimpan'),
    'f': (0, 5, 'act', 'Isi nama, kategori, status, dan masa aktif'), 'g': (0, 6, 'act', 'Atur komponen dan data dinamis di kanvas'),
    'q': (0, 7, 'dec', 'Pakai tanda tangan tersimpan?'), 'm': (1, 7, 'act', 'Isi penandatangan secara manual'),
    'p': (0, 8, 'act', 'Pilih penandatangan, masukkan PIN pemilik'), 'v': (2, 8, 'dec', 'PIN sesuai?'), 'w': (3, 8, 'act', 'Tampilkan pesan PIN tidak sesuai'),
    'z': (2, 9, 'act', 'Pasang nama, jabatan, dan tanda tangan'),
    'sv': (0, 10, 'act', 'Klik Simpan'), 'c': (2, 10, 'dec', 'Isian lengkap?'), 'er': (3, 10, 'act', 'Tampilkan isian yang kurang'),
    'k': (0, 11, 'act', 'Konfirmasi penyimpanan'), 'st': (2, 11, 'act', 'Simpan; buat versi baru bila tampilan berubah'), 'e': (2, 12, 'end', '')},
    [('s', 'a', '', ''), ('a', 'b', '', ''), ('b', 'd', '', ''), ('d', 'n', 'Buat baru', ''), ('d', 'u', 'Ubah', 'side'), ('u', 'h', '', ''),
     ('h', 'x', 'Tidak', ''), ('x', 'xe', '', ''), ('h', 'i', 'Ya', ''), ('n', 'i', '', 'join'), ('i', 'f', '', ''), ('f', 'g', '', ''), ('g', 'q', '', ''),
     ('q', 'm', 'Tidak', ''), ('q', 'p', 'Ya', ''), ('p', 'v', '', ''), ('v', 'w', 'Tidak', ''), ('w', 'p', '', 'under'), ('v', 'z', 'Ya', ''),
     ('z', 'sv', '', ''), ('m', 'sv', '', ''), ('sv', 'c', '', ''), ('c', 'er', 'Tidak', ''), ('er', 'f', '', 'R'), ('c', 'k', 'Ya', ''), ('k', 'st', '', ''), ('st', 'e', '', '')])

add('AD 2', activity, 'AD-2-kelola-tanda-tangan', 'AD 2. Mengelola Tanda Tangan', [('Admin Corpu', 2), ('Sistem', 2), ('Pemilik Tanda Tangan', 1)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Buka Manajemen Tanda Tangan, klik Tambah'), 'f': (0, 2, 'act', 'Isi pemilik, jabatan, dan instansi'),
    'd': (0, 3, 'dec', 'Diisi langsung atau undang?'), 'i': (1, 3, 'act', 'Pilih Undang pemilik (pegawai terdaftar)'), 'w': (2, 3, 'act', 'Status Menunggu pemilik; kirim undangan'),
    'o': (4, 3, 'act', 'Buka undangan dari beranda'), 'l': (0, 4, 'act', 'Unggah / gambar tanda tangan, buat PIN 6 angka'),
    'v': (2, 4, 'dec', 'Isian valid?'), 'er': (3, 4, 'act', 'Tampilkan isian yang perlu diperbaiki'),
    'o2': (4, 5, 'act', 'Isi tanda tangan dan buat PIN 6 angka'), 'v2': (3, 5, 'dec', 'Isian valid?'),
    'sv': (2, 6, 'act', 'Simpan, status Aktif, catat riwayat'), 't': (2, 7, 'act', 'Tanda tangan bisa dipakai di template dengan PIN'), 'e': (2, 8, 'end', '')},
    [('s', 'a', '', ''), ('a', 'f', '', ''), ('f', 'd', '', ''), ('d', 'i', 'Undang', ''), ('d', 'l', 'Langsung', ''), ('i', 'w', '', ''), ('w', 'o', '', ''), ('o', 'o2', '', ''),
     ('l', 'v', '', ''), ('v', 'er', 'Tidak', ''), ('er', 'l', '', 'under'), ('v', 'sv', 'Ya', ''), ('o2', 'v2', '', ''), ('v2', 'o2', 'Tidak', 'under'), ('v2', 'sv', 'Ya', 'side'),
     ('sv', 't', '', ''), ('t', 'e', '', '')])

add('AD 3', activity, 'AD-3-penerbitan-otomatis', 'AD 3. Penerbitan Sertifikat Otomatis dari Kelas', [('Vendor / Admin Corpu', 1), ('Peserta', 1), ('Sistem', 2)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Pilih jenis sertifikat di form kelas'), 'b': (0, 2, 'act', 'Pilih template (bawaan Corpu sudah terisi)'),
    'c': (0, 3, 'act', 'Kelas disetujui Corpu / diterbitkan'), 'k': (2, 3, 'act', 'Simpan template terpilih di kelas'),
    'l': (1, 4, 'act', 'Selesaikan semua chapter dan tes'), 'ev': (1, 5, 'act', 'Isi rating dan evaluasi'),
    'q': (2, 5, 'dec', 'Semua syarat selesai?'), 'n': (3, 5, 'act', 'Tampilkan syarat yang tersisa'), 'dn': (2, 6, 'act', 'Tandai kelas selesai'),
    'h': (2, 7, 'dec', 'Ada Sertifikat Kehadiran?'), 'h1': (3, 7, 'act', 'Terbitkan Kehadiran: nomor KH, kunci versi desain'),
    'g': (2, 8, 'dec', 'Ada Sertifikat Kelulusan?'), 'p': (2, 9, 'dec', 'Lulus semua tes berbatas nilai?'),
    'g1': (2, 10, 'act', 'Terbitkan Kelulusan: nomor KL, kunci versi desain'), 'v': (1, 11, 'act', 'Lihat dan unduh sertifikat yang terbit'), 'e': (1, 12, 'end', '')},
    [('s', 'a', '', ''), ('a', 'b', '', ''), ('b', 'c', '', ''), ('c', 'k', '', ''), ('k', 'l', '', ''), ('l', 'ev', '', ''), ('ev', 'q', '', ''), ('q', 'n', 'Tidak', ''), ('n', 'l', '', 'up'),
     ('q', 'dn', 'Ya', ''), ('dn', 'h', '', ''), ('h', 'h1', 'Ya', ''), ('h', 'g', 'Tidak', ''), ('h1', 'g', '', ''), ('g', 'p', 'Ya', ''), ('g', 'v', 'Tidak', 'side'),
     ('p', 'g1', 'Ya', ''), ('p', 'v', 'Tidak', 'side'), ('g1', 'v', '', ''), ('v', 'e', '', '')])

add('AD 4', activity, 'AD-4-penerbitan-manual', 'AD 4. Penerbitan Sertifikat Manual', [('Admin Corpu / Vendor', 1), ('Sistem', 2)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Klik Buat sertifikat'), 'o': (1, 1, 'act', 'Tampilkan template aktif yang boleh dipakai'),
    'b': (0, 2, 'act', 'Isi nama pelatihan, kelas, dan tanggal terbit'), 'c': (0, 3, 'act', 'Pilih template dan peserta'),
    'v': (1, 3, 'dec', 'Isian lengkap?'), 'er': (2, 3, 'act', 'Tampilkan isian yang kurang'),
    'k': (0, 4, 'dec', 'Yakin terbitkan?'), 'i': (1, 5, 'act', 'Beri nomor MN, hitung masa berlaku, kunci versi desain'),
    'sv': (1, 6, 'act', 'Simpan sertifikat tiap peserta'), 'e': (1, 7, 'end', '')},
    [('s', 'a', '', ''), ('a', 'o', '', ''), ('o', 'b', '', ''), ('b', 'c', '', ''), ('c', 'v', '', ''), ('v', 'er', 'Tidak', ''), ('er', 'b', '', 'up'), ('v', 'k', 'Ya', ''),
     ('k', 'c', 'Tidak', 'L'), ('k', 'i', 'Ya', ''), ('i', 'sv', '', ''), ('sv', 'e', '', '')])

add('AD 5', activity, 'AD-5-verifikasi-luar-lms', 'AD 5. Pengajuan dan Verifikasi Sertifikat Luar LMS', [('Peserta / Pegawai', 1), ('Sistem', 2), ('Admin Corpu', 2)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Klik Tambah sertifikat luar LMS'), 'b': (0, 2, 'act', 'Isi nama, penerbit, jenis, dan tanggal'),
    'u': (0, 3, 'act', 'Unggah berkas PDF / gambar'), 'v': (1, 3, 'dec', 'Isian valid?'), 'er': (2, 3, 'act', 'Tampilkan isian yang perlu diperbaiki'),
    'k': (0, 4, 'act', 'Konfirmasi pengajuan'), 'p': (1, 5, 'act', 'Simpan, status Menunggu verifikasi'), 'ad': (3, 5, 'act', 'Buka sertifikat, periksa berkas'),
    'd': (3, 6, 'dec', 'Sertifikat sesuai?'), 'ok': (3, 7, 'act', 'Klik Verifikasi'), 'rj': (4, 6, 'act', 'Tulis alasan, klik Tolak'), 'w': (4, 7, 'dec', 'Alasan diisi?'),
    'oks': (1, 7, 'act', 'Status Terverifikasi; dihitung di portofolio'), 'rjs': (1, 8, 'act', 'Status Ditolak; simpan alasan'),
    'l': (0, 9, 'act', 'Lihat status dan catatan Corpu'), 'e': (0, 10, 'end', '')},
    [('s', 'a', '', ''), ('a', 'b', '', ''), ('b', 'u', '', ''), ('u', 'v', '', ''), ('v', 'er', 'Tidak', ''), ('er', 'b', '', 'up'), ('v', 'k', 'Ya', ''), ('k', 'p', '', ''),
     ('p', 'ad', '', ''), ('ad', 'd', '', ''), ('d', 'ok', 'Ya', ''), ('d', 'rj', 'Tidak', ''), ('rj', 'w', '', ''), ('w', 'rj', 'Tidak', 'R'), ('ok', 'oks', '', ''), ('w', 'rjs', 'Ya', 'join'),
     ('oks', 'l', '', 'side'), ('rjs', 'l', '', ''), ('l', 'e', '', '')])

add('AD 6', activity, 'AD-6-sinkronisasi-sap', 'AD 6. Sinkronisasi Sertifikat dengan SAP', [('Superadmin', 1), ('Sistem', 2), ('SAP', 1)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Buka menu Sinkronisasi SAP'), 'o': (1, 1, 'act', 'Tampilkan ringkasan dan riwayat'),
    'b': (0, 2, 'act', 'Klik Sinkronisasi'), 'd': (0, 3, 'dec', 'Mulai sekarang?'), 'x': (0, 4, 'end', ''),
    'r': (1, 3, 'act', 'Minta data sertifikat'), 'sp': (3, 3, 'act', 'Kirim data sertifikat pegawai'),
    'q': (1, 4, 'dec', 'Data sudah ada?'), 'sk': (2, 4, 'act', 'Lewati, tidak digandakan'), 'i': (1, 5, 'act', 'Simpan sertifikat kanal SAP'),
    'w': (1, 6, 'act', 'Antrekan sertifikat Portaverse: Menunggu integrasi'), 'lg': (1, 7, 'act', 'Catat riwayat sinkronisasi'),
    'l': (0, 8, 'act', 'Lihat hasil sinkronisasi'), 'e': (0, 9, 'end', '')},
    [('s', 'a', '', ''), ('a', 'o', '', ''), ('o', 'b', '', ''), ('b', 'd', '', ''), ('d', 'x', 'Tidak', ''), ('d', 'r', 'Ya', ''), ('r', 'sp', '', ''), ('sp', 'q', '', ''),
     ('q', 'sk', 'Ya', ''), ('q', 'i', 'Tidak', ''), ('i', 'w', '', ''), ('sk', 'w', '', ''), ('w', 'lg', '', ''), ('lg', 'l', '', ''), ('l', 'e', '', '')])

add('AD 7', activity, 'AD-7-pemantauan-dan-rekap', 'AD 7. Pemantauan dan Rekap Kadaluarsa', [('Admin Corpu / Vendor / Subcon', 2), ('Sistem', 1)], {
    's': (0, 0, 'start', ''), 'a': (0, 1, 'act', 'Buka menu Sertifikat'), 'o': (2, 1, 'act', 'Tampilkan sertifikat sesuai cakupan dan status'),
    'f': (0, 2, 'act', 'Cari atau filter sertifikat'), 'd': (0, 3, 'dec', 'Detail atau rekap?'), 'r': (1, 3, 'act', 'Admin Corpu: buka rekap kadaluarsa Desember'),
    'x': (1, 4, 'act', 'Unduh CSV'), 'dt': (0, 4, 'act', 'Buka detail sertifikat'), 'u': (0, 5, 'act', 'Unduh PNG'),
    'g': (2, 5, 'act', 'Buat dan unduh berkas'), 'e': (2, 6, 'end', '')},
    [('s', 'a', '', ''), ('a', 'o', '', ''), ('o', 'f', '', ''), ('f', 'd', '', ''), ('d', 'r', 'Rekap', ''), ('d', 'dt', 'Detail', ''), ('r', 'x', '', ''), ('dt', 'u', '', ''),
     ('x', 'g', '', ''), ('u', 'g', '', ''), ('g', 'e', '', '')])

# ================================================================ Blok Mermaid ke README
readme = OUT / 'diagram-sertifikat.md'
if readme.exists():
    md = readme.read_text()
    for k, code in M.items():
        tag = k.replace(' ', '')
        md = re.sub(rf'(<!-- {tag} -->).*?(<!-- /{tag} -->)',
                    lambda m, k=k, code=code: f"{m[1]}\n![{T[k][1]}]({T[k][0]}.png)\n\n```mermaid\n{code}\n```\n{m[2]}", md, flags=re.S)
    readme.write_text(md)

# Berkas .mmd siap salin
for k, code in M.items():
    (OUT / f'{T[k][0]}.mmd').write_text(code + '\n')

# Satu berkas draw.io, satu halaman per diagram, plus satu berkas per diagram
pages = {n: f'<diagram id="{n}" name="{html.escape(t.split(".")[0])}">{m}</diagram>' for n, (t, m) in D.items()}
wrap = lambda body: f'<mxfile host="app.diagrams.net">{body}</mxfile>\n'
(OUT / 'diagram-sertifikat.drawio').write_text(wrap(''.join(pages.values())))
for n, body in pages.items():
    (OUT / f'{n}.drawio').write_text(wrap(body))
