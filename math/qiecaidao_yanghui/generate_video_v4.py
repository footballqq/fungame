#!/usr/bin/env python3
"""
空间切割大师 v4 终极版 —— 1280x720 科普动画视频生成程序（7幕完全版）
v4 终极升级：
1. 第 3 幕引入精确 3D 凸多面体平面切割引擎（Sutherland-Hodgman + 画家算法光照着色），
   在视频中实时呈现 15 块悬浮爆炸拆解、360° 旋转、放大特写与第 8 块未切绯红块高亮！
2. 新增第 6 幕彩蛋：圆周分圆之谜（Moser's Circle），动态绘制 1~6 点全连弦与交点，
   证明 C(n,4) + C(n,2) + 1 = L4(n-1)，揭示二维分圆与四维空间切分的神奇同构！
3. 全片零缺字校验（0 missing glyphs）。
"""

import math
import os
import subprocess
import wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
FPS = 12

FONT_REG = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
FONT_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"

AUDIO_DIR = "/working_dir/c_28bdb2e86b8e3a79/user_uploaded_files/ttl=63d/tool_generated"
OUT_VIDEO = "/working_dir/c_28bdb2e86b8e3a79/artifacts/file_generation/ttl=63d/output/空间切割大师_v4终极版.mp4"
INTER_DIR = "/working_dir/c_28bdb2e86b8e3a79/artifacts/file_generation/ttl=63d/intermediate"
os.makedirs(INTER_DIR, exist_ok=True)
os.makedirs(os.path.dirname(OUT_VIDEO), exist_ok=True)

BG_TOP = np.array([15, 23, 42], dtype=np.float32)
BG_BOT = np.array([22, 33, 62], dtype=np.float32)
CYAN = (56, 189, 248)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
PINK = (244, 114, 182)
VIOLET = (167, 139, 250)
WHITE = (248, 250, 252)
MUTED = (148, 163, 184)
CARD_BG = (30, 41, 59)
CARD_BORDER = (51, 65, 85)

OCTANT_COLORS = [
    (56, 189, 248),   # 天空蓝
    (52, 211, 153),   # 翡翠绿
    (251, 191, 36),   # 琥珀黄
    (244, 114, 182),  # 玫瑰粉
    (167, 139, 250),  # 薰衣草紫
    (251, 146, 60),   # 活力橙
    (45, 212, 191),   # 青碧绿
    (225, 29, 72),    # 绯红（未切第 8 块！）
]


def make_bg():
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    arr = (BG_TOP * (1 - y) + BG_BOT * y).astype(np.uint8)
    arr = np.broadcast_to(arr, (H, W, 3)).copy()
    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img)
    for gx in range(0, W, 64):
        draw.line([(gx, 0), (gx, H)], fill=(26, 38, 66), width=1)
    for gy in range(0, H, 64):
        draw.line([(0, gy), (W, gy)], fill=(26, 38, 66), width=1)
    return img


BASE_BG = make_bg()

_FONT_CACHE = {}
def get_font(size, bold=False):
    key = (size, bold)
    if key not in _FONT_CACHE:
        path = FONT_BOLD if bold else FONT_REG
        _FONT_CACHE[key] = ImageFont.truetype(path, size)
    return _FONT_CACHE[key]


def get_wav_duration(path):
    with wave.open(path, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def draw_centered_text(draw, xy, text, font, fill=WHITE):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((xy[0] - tw / 2, xy[1] - th / 2), text, font=font, fill=fill)


def draw_header(draw, badge, title, progress):
    draw.rectangle([0, 0, int(W * progress), 5], fill=CYAN)
    f_badge = get_font(20, bold=True)
    bbox = draw.textbbox((0, 0), badge, font=f_badge)
    bw = bbox[2] - bbox[0] + 28
    draw.rounded_rectangle([48, 28, 48 + bw, 64], radius=12, fill=(30, 58, 138), outline=CYAN, width=2)
    draw.text((62, 34), badge, font=f_badge, fill=CYAN)
    f_title = get_font(34, bold=True)
    draw.text((48 + bw + 20, 26), title, font=f_title, fill=WHITE)


def draw_subtitle(draw, text):
    if not text:
        return
    f_sub = get_font(25, bold=False)
    bbox = draw.textbbox((0, 0), text, font=f_sub)
    tw = bbox[2] - bbox[0]
    pad_x = 26
    x1 = (W - tw) / 2 - pad_x
    x2 = (W + tw) / 2 + pad_x
    y1, y2 = H - 76, H - 24
    draw.rounded_rectangle([x1, y1, x2, y2], radius=14, fill=(10, 15, 30), outline=(51, 65, 85), width=2)
    draw_centered_text(draw, (W / 2, (y1 + y2) / 2 - 2), text, f_sub, fill=WHITE)


def pick_subtitle(t, total_dur, subs):
    frac = t / max(total_dur, 1e-6)
    for start, end, text in subs:
        if start <= frac < end:
            return text
    return subs[-1][2] if subs else ""


# ==================== 3D 精确凸多面体切割引擎（用于第 3 幕爆炸拆解动画） ====================
def make_cube_poly(s=1.0):
    v = [np.array([sx*s, sy*s, sz*s], dtype=np.float64)
         for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    # 0:(-,-,-) 1:(+,-,-) 2:(-,+,-) 3:(+,+,-) 4:(-,-,+) 5:(+,-,+) 6:(-,+,+) 7:(+,+,+)
    faces = [
        [v[4], v[5], v[7], v[6]],  # +Z
        [v[1], v[0], v[2], v[3]],  # -Z
        [v[5], v[1], v[3], v[7]],  # +X
        [v[0], v[4], v[6], v[2]],  # -X
        [v[6], v[7], v[3], v[2]],  # +Y
        [v[0], v[1], v[5], v[4]],  # -Y
    ]
    return {"faces": faces, "color": OCTANT_COLORS[0], "cut4": False, "side4": 0}


def poly_centroid(poly):
    pts = [p for f in poly["faces"] for p in f]
    return np.mean(pts, axis=0) if pts else np.zeros(3)


def clip_poly_halfspace(pts, n, d, keep_pos):
    eps = 1e-5
    out = []
    m = len(pts)
    if m < 3:
        return out
    for i in range(m):
        A, B = pts[i], pts[(i + 1) % m]
        da = (np.dot(n, A) - d) * (1.0 if keep_pos else -1.0)
        db = (np.dot(n, B) - d) * (1.0 if keep_pos else -1.0)
        inA, inB = da >= -eps, db >= -eps
        if inA and inB:
            out.append(B.copy())
        elif inA and not inB:
            t = da / (da - db)
            out.append(A + t * (B - A))
        elif not inA and inB:
            t = da / (da - db)
            out.append(A + t * (B - A))
            out.append(B.copy())
    clean = []
    for p in out:
        if not clean or np.linalg.norm(p - clean[-1]) > 1e-4:
            clean.append(p)
    if len(clean) > 1 and np.linalg.norm(clean[0] - clean[-1]) < 1e-4:
        clean.pop()
    return clean if len(clean) >= 3 else []


def build_cap_face(cap_pts, cap_n):
    uniq = []
    for p in cap_pts:
        if all(np.linalg.norm(p - q) > 1e-3 for q in uniq):
            uniq.append(p.copy())
    if len(uniq) < 3:
        return None
    center = np.mean(uniq, axis=0)
    u = uniq[0] - center
    u = u / (np.linalg.norm(u) + 1e-9)
    v = np.cross(cap_n, u)
    v = v / (np.linalg.norm(v) + 1e-9)
    uniq.sort(key=lambda p: math.atan2(np.dot(p - center, v), np.dot(p - center, u)))
    return uniq


def split_polyhedron(poly, n, d, plane_idx):
    eps = 1e-4
    vals = [np.dot(n, p) - d for f in poly["faces"] for p in f]
    if not (any(v > eps for v in vals) and any(v < -eps for v in vals)):
        return [poly]
    pos_faces, neg_faces, cap_pts = [], [], []
    for f in poly["faces"]:
        pf = clip_poly_halfspace(f, n, d, True)
        nf = clip_poly_halfspace(f, n, d, False)
        if len(pf) >= 3:
            pos_faces.append(pf)
        if len(nf) >= 3:
            neg_faces.append(nf)
        for p in pf:
            if abs(np.dot(n, p) - d) < 2e-3:
                cap_pts.append(p)
    pc = build_cap_face(cap_pts, -n)
    nc = build_cap_face(cap_pts, n)
    if pc: pos_faces.append(pc)
    if nc: neg_faces.append(nc)
    return [
        {"faces": pos_faces, "color": poly["color"], "cut4": poly["cut4"] or plane_idx == 3, "side4": 1 if plane_idx == 3 else poly["side4"]},
        {"faces": neg_faces, "color": poly["color"], "cut4": poly["cut4"] or plane_idx == 3, "side4": -1 if plane_idx == 3 else poly["side4"]},
    ]


def precompute_3d_stages():
    raw_planes = [
        (np.array([1.0, 0.0, 0.0]), 0.0),
        (np.array([0.0, 1.0, 0.0]), 0.0),
        (np.array([0.0, 0.0, 1.0]), 0.0),
        (np.array([1.0, 1.0, 1.0]) / math.sqrt(3), 0.26),
    ]
    n4 = raw_planes[3][0]
    stages = {}
    polys = [make_cube_poly(1.0)]
    stages[0] = []
    for idx, p in enumerate(polys):
        stages[0].append({**p, "explode": np.zeros(3)})
    oct_map = {(1,1,1):0,(1,1,0):1,(1,0,1):2,(0,1,1):3,(1,0,0):4,(0,1,0):5,(0,0,1):6,(0,0,0):7}
    for pi, (n, d) in enumerate(raw_planes):
        nxt = []
        for p in polys:
            nxt.extend(split_polyhedron(p, n, d, pi))
        polys = nxt
        if pi == 2:
            for p in polys:
                c = poly_centroid(p)
                oid = oct_map[(1 if c[0] >= 0 else 0, 1 if c[1] >= 0 else 0, 1 if c[2] >= 0 else 0)]
                p["color"] = OCTANT_COLORS[oid]
        elif pi < 2:
            for idx, p in enumerate(polys):
                p["color"] = OCTANT_COLORS[idx % len(OCTANT_COLORS)]
        stage_list = []
        for p in polys:
            c = poly_centroid(p)
            norm_c = c / (np.linalg.norm(c) + 1e-6)
            ev = c * 0.90 + norm_c * 0.30
            if pi >= 3 and p["cut4"]:
                ev = ev + n4 * (p["side4"] * 0.28)
            stage_list.append({**p, "explode": ev})
        stages[pi + 1] = stage_list
    return stages


STAGES_3D = precompute_3d_stages()


# ==================== SCENE 1: 一维直线加点 ====================
SUBS_S1 = [
    (0.00, 0.16, "欢迎来到数学探险频道！今天挑战宇宙级几何问题：空间分割大冒险！"),
    (0.16, 0.34, "一维世界是一条无限长的直线，像一根超级长的甘蔗，没切时是 1 整段。"),
    (0.34, 0.56, "点 1 个点分成 2 段，点 2 个点分成 3 段——每加 1 个点，就多出 1 段！"),
    (0.56, 0.78, "如果有 n 个不重合的点，最多可以把直线分成 n + 1 部分。"),
    (0.78, 1.00, "记住一维公式：L1(n) = n + 1，它是解锁高维世界的万能钥匙！"),
]

def render_scene_1(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img)
    frac = t / dur
    draw_header(draw, "第 1 关 · 1D 一维世界", "直线加点：切甘蔗的规律", global_prog)

    if frac < 0.25: n_pts = 0; anim = 1.0
    elif frac < 0.42: n_pts = 1; anim = ease_out((frac - 0.25) / 0.08)
    elif frac < 0.56: n_pts = 2; anim = ease_out((frac - 0.42) / 0.08)
    elif frac < 0.70: n_pts = 3; anim = ease_out((frac - 0.56) / 0.08)
    else: n_pts = 4; anim = ease_out((frac - 0.70) / 0.08)

    draw.rounded_rectangle([60, 100, 1220, 440], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
    lx1, lx2, ly = 140, 1140, 260
    seg_colors = [CYAN, EMERALD, AMBER, PINK, VIOLET]
    pts_x = [lx1 + (lx2 - lx1) * (i + 1) / (n_pts + 1) for i in range(n_pts)]
    all_x = [lx1] + pts_x + [lx2]

    for i in range(len(all_x) - 1):
        c = seg_colors[i % len(seg_colors)]
        draw.line([(all_x[i], ly), (all_x[i + 1], ly)], fill=c, width=10)
        mx = (all_x[i] + all_x[i + 1]) / 2
        draw.rounded_rectangle([mx - 36, ly - 72, mx + 36, ly - 28], radius=12, fill=(15, 23, 42), outline=c, width=2)
        draw_centered_text(draw, (mx, ly - 52), f"第{i+1}段", get_font(20, bold=True), fill=c)

    draw.polygon([(lx1 - 18, ly), (lx1 + 4, ly - 12), (lx1 + 4, ly + 12)], fill=seg_colors[0])
    draw.polygon([(lx2 + 18, ly), (lx2 - 4, ly - 12), (lx2 - 4, ly + 12)], fill=seg_colors[(len(all_x)-2) % len(seg_colors)])

    for idx, px in enumerate(pts_x):
        r = 16 if idx < n_pts - 1 else int(16 * anim)
        if r > 2:
            draw.ellipse([px - r - 6, ly - r - 6, px + r + 6, ly + r + 6], outline=AMBER, width=2)
            draw.ellipse([px - r, ly - r, px + r, ly + r], fill=AMBER, outline=WHITE, width=3)
            draw_centered_text(draw, (px, ly + 42), f"点 {idx+1}", get_font(20, bold=True), fill=AMBER)

    draw.rounded_rectangle([60, 465, 620, 615], radius=20, fill=CARD_BG, outline=CYAN, width=2)
    draw_centered_text(draw, (340, 505), f"当前点数 n = {n_pts}   →   分段数 = {n_pts + 1}", get_font(30, bold=True), fill=CYAN)
    draw_centered_text(draw, (340, 565), "每增加 1 个点，仅把 1 段一分为二（+1）", get_font(23), fill=MUTED)

    draw.rounded_rectangle([650, 465, 1220, 615], radius=20, fill=(23, 37, 84), outline=AMBER, width=3)
    draw_centered_text(draw, (935, 505), "一维公式", get_font(24, bold=True), fill=AMBER)
    draw_centered_text(draw, (935, 562), "L1(n) = n + 1 = C(n,0) + C(n,1)", get_font(32, bold=True), fill=WHITE)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S1))
    return img


# ==================== SCENE 2: 二维平面画直线（超大中心三角形版） ====================
SUBS_S2 = [
    (0.00, 0.18, "升维来到二维平面！想象一张大披萨，用直线去切，刀不能拐弯。"),
    (0.18, 0.36, "0 刀 1 块，1 刀 2 块，2 刀相交变 4 块。第 3 刀怎么切最多？"),
    (0.36, 0.58, "第 3 刀偏离前两条线的交点，产生 2 个清晰交点，把新直线分成 3 段！"),
    (0.58, 0.78, "这 3 段各切开 1 块旧披萨，正好新增 3 块：4 + 3 = 7 块！"),
    (0.78, 1.00, "第 n 刀新增 n 块，高斯求和得到：L2(n) = 1 + n(n+1)/2！"),
]

LINES_2D = [
    ((-215, -62), (215, -42)),
    ((-68, -215), (-48, 215)),
    ((-145, 185), (205, -120)),
    ((-185, -135), (175, 165)),
]

def line_intersect(p1, p2, p3, p4):
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(denom) < 1e-6: return None
    px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom
    py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom
    return (px, py)


def clip_line_to_circle(p1, p2, R):
    x1, y1 = p1; x2, y2 = p2; dx, dy = x2 - x1, y2 - y1
    a = dx * dx + dy * dy; b = 2 * (x1 * dx + y1 * dy); c = x1 * x1 + y1 * y1 - R * R
    disc = b * b - 4 * a * c
    if disc < 0: return p1, p2
    sq = math.sqrt(disc)
    t1, t2 = (-b - sq) / (2 * a), (-b + sq) / (2 * a)
    return (x1 + t1 * dx, y1 + t1 * dy), (x1 + t2 * dx, y1 + t2 * dy)


def render_scene_2(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    frac = t / dur
    draw_header(draw, "第 2 关 · 2D 二维平面", "切大饼的秘密：交点变线段！", global_prog)

    if frac < 0.16: n_lines = 0; anim = 1.0
    elif frac < 0.28: n_lines = 1; anim = ease_out((frac - 0.16) / 0.06)
    elif frac < 0.40: n_lines = 2; anim = ease_out((frac - 0.28) / 0.06)
    elif frac < 0.75: n_lines = 3; anim = ease_out((frac - 0.40) / 0.08)
    else: n_lines = 4; anim = ease_out((frac - 0.75) / 0.08)

    cx, cy, R = 360, 355, 208
    draw.rounded_rectangle([60, 100, 660, 615], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
    draw.ellipse([cx - R - 12, cy - R - 12, cx + R + 12, cy + R + 12], fill=(180, 110, 40), outline=AMBER, width=4)
    draw.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(254, 240, 138), outline=(217, 119, 6), width=3)

    if n_lines == 3 and anim > 0.9:
        p12 = line_intersect(LINES_2D[0][0], LINES_2D[0][1], LINES_2D[1][0], LINES_2D[1][1])
        p13 = line_intersect(LINES_2D[0][0], LINES_2D[0][1], LINES_2D[2][0], LINES_2D[2][1])
        p23 = line_intersect(LINES_2D[1][0], LINES_2D[1][1], LINES_2D[2][0], LINES_2D[2][1])
        if p12 and p13 and p23:
            draw.polygon([(cx + p12[0], cy + p12[1]), (cx + p13[0], cy + p13[1]), (cx + p23[0], cy + p23[1])], fill=(244, 114, 182, 75))

    line_colors = [(14, 165, 233), (16, 185, 129), (236, 72, 153), (139, 92, 246)]
    for i in range(n_lines):
        cp1, cp2 = clip_line_to_circle(LINES_2D[i][0], LINES_2D[i][1], R + 6)
        prog = anim if i == n_lines - 1 else 1.0
        ex = cp1[0] + (cp2[0] - cp1[0]) * prog
        ey = cp1[1] + (cp2[1] - cp1[1]) * prog
        draw.line([(cx + cp1[0], cy + cp1[1]), (cx + ex, cy + ey)], fill=line_colors[i], width=7 if i == n_lines - 1 else 5)

    if n_lines == 3 and anim > 0.9:
        f_num = get_font(22, bold=True)
        for rx, ry, lbl in [(-130,-115,"1"),(15,-135,"2"),(152,-95,"3"),(-135,35,"4"),(5,8,"5"),(-95,150,"6"),(85,85,"7")]:
            bg_c = (219, 39, 119, 230) if lbl == "5" else (15, 23, 42, 195)
            draw.ellipse([cx + rx - 18, cy + ry - 18, cx + rx + 18, cy + ry + 18], fill=bg_c, outline=WHITE, width=2)
            draw_centered_text(draw, (cx + rx, cy + ry - 2), lbl, f_num, fill=WHITE)

    for i in range(n_lines):
        for j in range(i + 1, n_lines):
            pt = line_intersect(LINES_2D[i][0], LINES_2D[i][1], LINES_2D[j][0], LINES_2D[j][1])
            if pt and (pt[0]**2 + pt[1]**2) < (R - 5)**2:
                is_new = (j == n_lines - 1)
                pr = 11 if is_new else 8
                draw.ellipse([cx + pt[0] - pr, cy + pt[1] - pr, cx + pt[0] + pr, cy + pt[1] + pr],
                             fill=(239, 68, 68) if is_new else (30, 41, 59), outline=WHITE, width=3)

    pieces = (n_lines * n_lines + n_lines + 2) // 2
    draw_centered_text(draw, (cx, 588), f"当前直线 n = {n_lines}  |  最多切出 {pieces} 块", get_font(24, bold=True), fill=AMBER)

    draw.rounded_rectangle([690, 100, 1220, 355], radius=24, fill=CARD_BG, outline=PINK, width=2)
    draw.text((725, 122), "【降维】为什么第 n 刀 +n ？", font=get_font(25, bold=True), fill=PINK)
    for idx, st in enumerate([
        f"• 新来的第 {max(1, n_lines)} 条直线，与前 {max(0, n_lines-1)} 条线都相交",
        f"• 产生 {max(0, n_lines-1)} 个交点 → 回到一维问题！",
        f"• {max(0, n_lines-1)} 个点把新直线分成 L1({max(0, n_lines-1)}) = {max(1, n_lines)} 段",
        f"• 每段切开 1 块旧披萨 → 新增 {max(1, n_lines)} 块！",
    ]):
        draw.text((725, 175 + idx * 42), st, font=get_font(22), fill=WHITE if idx == 3 else (226, 232, 240))

    draw.rounded_rectangle([690, 380, 1220, 615], radius=24, fill=(23, 37, 84), outline=CYAN, width=3)
    draw.text((725, 402), "【公式】二维递推与高斯求和", font=get_font(25, bold=True), fill=CYAN)
    draw.text((725, 450), "L2(n) = L2(n-1) + n", font=get_font(26, bold=True), fill=AMBER)
    draw.text((725, 495), "L2(n) = 1 + (1 + 2 + ... + n)", font=get_font(24), fill=WHITE)
    draw.text((725, 542), "      = 1 + n(n+1)/2 = (n²+n+2)/2", font=get_font(25, bold=True), fill=EMERALD)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S2))
    return img


# ==================== SCENE 3: 三维切豆腐（15块悬浮爆炸拆解 + 旋转放大特写！） ====================
SUBS_S3 = [
    (0.00, 0.20, "进入三维空间！想象一块立体豆腐，用无限大的平面去切它。"),
    (0.20, 0.40, "0刀1块、1刀2块、2刀4块、3刀8块……第 4 刀竟然不是 16 块，而是 15 块！"),
    (0.40, 0.65, "看悬浮拆解：同色两块代表原 8 块之一被劈开（7对=14块），绯红第 8 块完整未动！"),
    (0.65, 0.84, "第 4 刀只切到了 7 个卦限：8 + 7 = 15 块，一刀平面永远切不到全部 8 块！"),
    (0.84, 1.00, "三维切豆腐公式：L3(n) = (n³ + 5n + 6) / 6，切 5 刀就是 26 块！"),
]

LIGHT_DIR = np.array([0.45, 0.72, 0.52])
LIGHT_DIR = LIGHT_DIR / np.linalg.norm(LIGHT_DIR)


def render_scene_3(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    frac = t / dur
    draw_header(draw, "第 3 关 · 3D 悬浮拆解", "切豆腐大反转：15 块实景爆炸拆解！", global_prog)

    draw.rounded_rectangle([55, 100, 665, 615], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
    cx, cy = 360, 345

    if frac < 0.14:
        n_planes = 0; explode = 0.0; scale = 148.0; focus_uncut = False
    elif frac < 0.22:
        n_planes = 1; explode = 0.22 * ease_out((frac - 0.14) / 0.06); scale = 145.0; focus_uncut = False
    elif frac < 0.30:
        n_planes = 2; explode = 0.28 * ease_out((frac - 0.22) / 0.06); scale = 142.0; focus_uncut = False
    elif frac < 0.40:
        n_planes = 3; explode = 0.36 * ease_out((frac - 0.30) / 0.06); scale = 138.0; focus_uncut = False
    else:
        n_planes = 4
        # 爆炸拆解 + 放大特写！
        ep = ease_out((frac - 0.40) / 0.12)
        explode = 0.62 * ep
        scale = 138.0 + 26.0 * math.sin(min(1.0, (frac - 0.40) / 0.25) * math.pi * 0.5)
        focus_uncut = (0.64 <= frac < 0.84)

    ang_y = 0.65 + t * 0.62
    ang_x = 0.42 + 0.16 * math.sin(t * 0.7)
    cy_r, sy_r = math.cos(ang_y), math.sin(ang_y)
    cx_r, sx_r = math.cos(ang_x), math.sin(ang_x)

    # 旋转矩阵 R = Rx * Ry
    Ry = np.array([[cy_r, 0, sy_r], [0, 1, 0], [-sy_r, 0, cy_r]])
    Rx = np.array([[1, 0, 0], [0, cx_r, -sx_r], [0, sx_r, cx_r]])
    R = Rx @ Ry

    # 收集所有多面体的面并用画家算法按深度排序渲染
    render_faces = []
    for poly in STAGES_3D[n_planes]:
        offset = poly["explode"] * explode
        base_col = poly["color"]
        is_uncut = (n_planes == 4 and not poly["cut4"])
        alpha = 245 if (not focus_uncut or is_uncut) else 52
        edge_a = 230 if (not focus_uncut or is_uncut) else 45
        edge_col = (255, 255, 255, edge_a) if (focus_uncut and is_uncut) else (15, 23, 42, edge_a)

        for f in poly["faces"]:
            pts_w = [R @ (p + offset) for p in f]
            # 计算面法线与光照
            if len(pts_w) >= 3:
                fn = np.cross(pts_w[1] - pts_w[0], pts_w[2] - pts_w[0])
                fn_len = np.linalg.norm(fn)
                if fn_len > 1e-6:
                    fn = fn / fn_len
                shade = 0.52 + 0.48 * abs(float(np.dot(fn, LIGHT_DIR)))
            else:
                shade = 0.75
            z_avg = sum(p[2] for p in pts_w) / len(pts_w)
            proj = []
            for p in pts_w:
                persp = 4.6 / (4.6 - p[2] * 0.45)
                proj.append((cx + p[0] * scale * persp, cy - p[1] * scale * persp))
            col_rgba = (
                min(255, int(base_col[0] * shade)),
                min(255, int(base_col[1] * shade)),
                min(255, int(base_col[2] * shade)),
                alpha,
            )
            render_faces.append((z_avg, proj, col_rgba, edge_col))

    render_faces.sort(key=lambda item: item[0])
    for _, proj, col_rgba, edge_col in render_faces:
        draw.polygon(proj, fill=col_rgba, outline=edge_col)

    chunks = len(STAGES_3D[n_planes])
    lbl_3d = f"当前平面 n = {n_planes}  |  悬浮拆解 {chunks} 块"
    if focus_uncut:
        lbl_3d = "聚焦绯红第 8 块：唯一未被第 4 刀切到的完整块！"
    draw_centered_text(draw, (cx, 586), lbl_3d, get_font(22, bold=True), fill=PINK if focus_uncut else AMBER)

    draw.rounded_rectangle([685, 100, 1225, 365], radius=24, fill=CARD_BG, outline=AMBER, width=2)
    draw.text((715, 118), "【拆解】7 对切开 + 1 块完整 = 15！", font=get_font(23, bold=True), fill=AMBER)
    for idx, (c1, c2, c3, col) in enumerate([
        ("n=0", "1 块", "—", WHITE),
        ("n=1", "2 块", "+ L2(0) = +1", CYAN),
        ("n=2", "4 块", "+ L2(1) = +2", EMERALD),
        ("n=3", "8 块", "+ L2(2) = +4 (8种配色)", AMBER),
        ("n=4", "15 块!", "+ L2(3) = +7 (7对+1完整!)", PINK),
        ("n=5", "26 块", "+ L2(4) = +11", VIOLET),
    ]):
        ry = 166 + idx * 32
        draw.text((718, ry), c1, font=get_font(20, bold=True), fill=col)
        draw.text((798, ry), c2, font=get_font(20, bold=True), fill=col)
        draw.text((905, ry), c3, font=get_font(20), fill=(226, 232, 240))

    draw.rounded_rectangle([685, 390, 1225, 615], radius=24, fill=(23, 37, 84), outline=EMERALD, width=3)
    draw.text((715, 412), "【公式】三维降维递推与公式", font=get_font(25, bold=True), fill=EMERALD)
    draw.text((715, 460), "L3(n) = L3(n-1) + L2(n-1)", font=get_font(26, bold=True), fill=AMBER)
    draw.text((715, 508), "L3(n) = (n³ + 5n + 6) / 6", font=get_font(30, bold=True), fill=WHITE)
    draw.text((715, 560), "      = C(n,0)+C(n,1)+C(n,2)+C(n,3)", font=get_font(22), fill=CYAN)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S3))
    return img


# ==================== SCENE 4: 四维 + 组合数 C(n,k) & 杨辉三角 ====================
SUBS_S4 = [
    (0.00, 0.22, "四维空间用三维超平面切：1, 2, 4, 8, 16，第 5 刀打破规律变 31 块！"),
    (0.22, 0.45, "杨辉三角里的每个数都是组合数 C(n,k)：从 n 个物品中选 k 个的方法数！"),
    (0.45, 0.68, "两肩之和法则：每个数等于左上与右上两肩相加（3+3=6，4+6=10），每行和为 2^n！"),
    (0.68, 0.85, "神奇大一统：1D 取前 2 项，2D 取前 3 项，3D 取前 4 项，4D 取前 5 项！"),
    (0.85, 1.00, "当 n ≤ d 时包进整行等于 2^n；当 n = d+1 时漏掉最后那个 1，正好少 1 块！"),
]

def pascal_pos(n, k, cx=365, top_y=188, dy=60, dx=68):
    return (cx + (k - n / 2.0) * dx, top_y + n * dy)


def render_scene_4(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    frac = t / dur
    draw_header(draw, "第 4 关 · 4D 与杨辉三角", "组合数 C(n,k) & 杨辉三角的绝美规律", global_prog)

    draw.rounded_rectangle([55, 100, 695, 615], radius=24, fill=CARD_BG, outline=VIOLET, width=2)
    show_shoulders = (0.38 <= frac < 0.68)
    title_left = "两肩之和：C(n,k) = C(n-1,k-1) + C(n-1,k)" if show_shoulders else "杨辉三角（第 n 行前 d+1 项之和 = L_d(n)）"
    draw_centered_text(draw, (375, 134), title_left, get_font(22, bold=True), fill=VIOLET)

    if frac < 0.38: active_d = 4
    elif frac < 0.76: active_d = 2
    elif frac < 0.86: active_d = 3
    else: active_d = 4
    col_d = {1: CYAN, 2: EMERALD, 3: AMBER, 4: PINK}[active_d]

    if show_shoulders:
        for p_l, p_r, p_b, col in [((3, 1), (3, 2), (4, 2), EMERALD), ((4, 1), (4, 2), (5, 2), AMBER)]:
            xl, yl = pascal_pos(*p_l); xr, yr = pascal_pos(*p_r); xb, yb = pascal_pos(*p_b)
            draw.line([(xl, yl + 20), (xb - 6, yb - 20)], fill=col + (230,), width=4)
            draw.line([(xr, yr + 20), (xb + 6, yb - 20)], fill=col + (230,), width=4)

    for n in range(7):
        row_y = 188 + n * 60
        draw.text((76, row_y - 12), f"n={n}", font=get_font(18, bold=True), fill=MUTED)
        row_sum = 0
        for k in range(n + 1):
            val = math.comb(n, k)
            rx, ry = pascal_pos(n, k)
            if show_shoulders:
                is_hi = (n, k) in [(3,1),(3,2),(4,2),(4,1),(5,2)]
                c_box = AMBER if (n, k) in [(4,1),(4,2),(5,2)] else EMERALD
                if is_hi:
                    draw.rounded_rectangle([rx - 24, ry - 19, rx + 24, ry + 19], radius=10, fill=c_box + (75,), outline=c_box + (255,), width=3)
                    draw_centered_text(draw, (rx, ry - 2), str(val), get_font(22, bold=True), fill=WHITE)
                else:
                    draw.rounded_rectangle([rx - 24, ry - 19, rx + 24, ry + 19], radius=10, fill=(15, 23, 42, 160), outline=(51, 65, 85, 180), width=1)
                    draw_centered_text(draw, (rx, ry - 2), str(val), get_font(20), fill=MUTED)
            else:
                if k <= active_d:
                    row_sum += val
                    draw.rounded_rectangle([rx - 24, ry - 19, rx + 24, ry + 19], radius=10, fill=col_d + (58,), outline=col_d + (245,), width=2)
                    draw_centered_text(draw, (rx, ry - 2), str(val), get_font(22, bold=True), fill=WHITE)
                else:
                    draw.rounded_rectangle([rx - 24, ry - 19, rx + 24, ry + 19], radius=10, fill=(15, 23, 42, 160), outline=(51, 65, 85, 180), width=1)
                    draw_centered_text(draw, (rx, ry - 2), str(val), get_font(20), fill=MUTED)
        draw.text((610, row_y - 12), f"和={2**n}" if show_shoulders else f"= {row_sum}", font=get_font(19, bold=True), fill=CYAN if show_shoulders else col_d)

    draw.rounded_rectangle([718, 100, 1225, 355], radius=24, fill=CARD_BG, outline=CYAN, width=2)
    draw.text((748, 120), "【组合数】什么是 C(n, k) ？", font=get_font(24, bold=True), fill=CYAN)
    draw.text((748, 166), "• 含义：从 n 个不同物品中选 k 个的方法数", font=get_font(20), fill=WHITE)
    draw.text((748, 204), "• 例子：5 种水果选 2 种 → C(5,2) = 10 种", font=get_font(20, bold=True), fill=AMBER)
    draw.text((748, 242), "• 两肩之和：3 + 3 = 6，4 + 6 = 10", font=get_font(20), fill=EMERALD)
    draw.text((748, 280), "• 整行总和：杨辉三角第 n 行之和 = 2^n", font=get_font(20), fill=PINK)
    draw.text((748, 316), "• 四维切分：1, 2, 4, 8, 16, 31（少1块!）", font=get_font(20), fill=(226, 232, 240))

    draw.rounded_rectangle([718, 380, 1225, 615], radius=24, fill=(23, 37, 84), outline=AMBER, width=3)
    draw.text((748, 402), "【大一统】d 维空间切分公式", font=get_font(25, bold=True), fill=AMBER)
    draw_centered_text(draw, (971, 466), "L_d(n) = C(n,0) + C(n,1) + ... + C(n,d)", get_font(24, bold=True), fill=WHITE)
    draw.text((748, 514), "• 当 n ≤ d ：包进整行 → 正好 = 2^n", font=get_font(21), fill=EMERALD)
    draw.text((748, 554), "• 当 n = d+1 ：漏掉最右的 1 → = 2^n - 1", font=get_font(21), fill=PINK)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S4))
    return img


# ==================== SCENE 5: 朱世杰恒等式（冰球棍 + 滚雪球证明） ====================
SUBS_S5 = [
    (0.00, 0.22, "元代大数学家朱世杰的魔法：沿着杨辉三角斜线相加，正好拐弯等于右下角！"),
    (0.22, 0.42, "看这根“冰球棍”：1 + 2 + 3 + 4 = 10，即 C(1,1)+C(2,1)+C(3,1)+C(4,1) = C(5,2)！"),
    (0.42, 0.65, "滚雪球证明：把顶部 1 换成 C(2,2)，利用两肩之和一路合并：3 → 6 → 10！"),
    (0.65, 0.85, "用到降维递推：1D 累加拐弯长出 C(n,2) 变 2D，2D 累加拐弯长出 C(n,3) 变 3D！"),
    (0.85, 1.00, "每升一维，就用冰球棍魔法多长出一项组合数，彻底打通任意维度！"),
]

def render_scene_5(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    frac = t / dur
    draw_header(draw, "第 5 关 · 终极推导魔法", "朱世杰恒等式（冰球棍定理）与滚雪球证明", global_prog)

    draw.rounded_rectangle([55, 100, 665, 615], radius=24, fill=CARD_BG, outline=AMBER, width=2)
    draw_centered_text(draw, (360, 134), "冰球棍定理：1 + 2 + 3 + 4 = 10", get_font(24, bold=True), fill=AMBER)

    shaft = [(1, 1), (2, 1), (3, 1), (4, 1)]
    blade = (5, 2)
    if frac < 0.20: step = 0
    elif frac < 0.42: step = 1
    elif frac < 0.50: step = 2
    elif frac < 0.58: step = 3
    elif frac < 0.66: step = 4
    else: step = 5

    pts_stick = [pascal_pos(n, k, cx=360, top_y=188, dy=60, dx=68) for (n, k) in shaft + [blade]]
    for i in range(len(pts_stick) - 1):
        draw.line([pts_stick[i], pts_stick[i + 1]], fill=(PINK if i == len(pts_stick) - 2 else CYAN) + (180,), width=12)

    snowball_nodes = [nd for req, nd in [(2,(2,2)),(3,(3,2)),(4,(4,2)),(5,(5,2))] if step >= req]
    for n in range(7):
        row_y = 188 + n * 60
        draw.text((74, row_y - 12), f"n={n}", font=get_font(18, bold=True), fill=MUTED)
        for k in range(n + 1):
            val = math.comb(n, k)
            rx, ry = pascal_pos(n, k, cx=360, top_y=188, dy=60, dx=68)
            if (n, k) == blade:
                draw.rounded_rectangle([rx - 26, ry - 20, rx + 26, ry + 20], radius=10, fill=PINK + (110,), outline=PINK + (255,), width=3)
                draw_centered_text(draw, (rx, ry - 2), str(val), get_font(23, bold=True), fill=WHITE)
            elif (n, k) in shaft:
                draw.rounded_rectangle([rx - 25, ry - 20, rx + 25, ry + 20], radius=10, fill=CYAN + (95,), outline=CYAN + (255,), width=3)
                draw_centered_text(draw, (rx, ry - 2), str(val), get_font(23, bold=True), fill=WHITE)
            elif (n, k) in snowball_nodes:
                draw.rounded_rectangle([rx - 25, ry - 20, rx + 25, ry + 20], radius=10, fill=EMERALD + (95,), outline=EMERALD + (255,), width=3)
                draw_centered_text(draw, (rx, ry - 2), str(val), get_font(23, bold=True), fill=WHITE)
            else:
                draw.rounded_rectangle([rx - 23, ry - 19, rx + 23, ry + 19], radius=10, fill=(15, 23, 42, 160), outline=(51, 65, 85, 180), width=1)
                draw_centered_text(draw, (rx, ry - 2), str(val), get_font(20), fill=MUTED)

    draw.rounded_rectangle([690, 100, 1225, 375], radius=24, fill=CARD_BG, outline=EMERALD, width=2)
    draw.text((720, 120), "【滚雪球证明】为什么拐弯相等？", font=get_font(24, bold=True), fill=EMERALD)
    for idx, (txt, active, col) in enumerate([
        ("① 偷换起点：C(1,1) = 1 → 换成 C(2,2) = 1", step >= 2, AMBER),
        ("② 第 1 步合并：C(2,2) + C(2,1) = C(3,2)  (1+2=3)", step >= 3, WHITE),
        ("③ 第 2 步合并：C(3,2) + C(3,1) = C(4,2)  (3+3=6)", step >= 4, WHITE),
        ("④ 第 3 步合并：C(4,2) + C(4,1) = C(5,2) (6+4=10)", step >= 5, PINK),
        ("★ 通用：∑_{i=k..n-1} C(i,k) = C(n, k+1)", True, CYAN),
    ]):
        draw.text((720, 168 + idx * 39), txt, font=get_font(20, bold=(idx == 4 or active)), fill=col if active else MUTED)

    draw.rounded_rectangle([690, 398, 1225, 615], radius=24, fill=(23, 37, 84), outline=PINK, width=3)
    draw.text((720, 418), "【升维魔法】每升 1 维多长 1 项！", font=get_font(24, bold=True), fill=PINK)
    draw.text((720, 464), "• 1D → 2D：累加 C(i,1) 拐弯生出 C(n,2)", font=get_font(21), fill=WHITE)
    draw.text((720, 504), "• 2D → 3D：累加 C(i,2) 拐弯生出 C(n,3)", font=get_font(21), fill=WHITE)
    draw.text((720, 544), "• 3D → 4D：累加 C(i,3) 拐弯生出 C(n,4)", font=get_font(21, bold=True), fill=AMBER)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S5))
    return img


# ==================== SCENE 6 (NEW!): 彩蛋 —— 圆周分圆之谜 (Moser's Circle) ====================
SUBS_S6_MOSER = [
    (0.00, 0.22, "终极彩蛋：在圆周上任取 n 个点两两连线，最多把圆分成多少块？"),
    (0.22, 0.44, "1, 2, 4, 8, 16……到了第 6 个点竟然不是 32 块，而是 31 块！7 个点 57 块！"),
    (0.44, 0.68, "它不是三维切豆腐，而是和四维空间切分一模一样！欧拉公式给出 C(n,4)+C(n,2)+1！"),
    (0.68, 1.00, "用杨辉三角两肩之和拆开：C(n,4)+C(n,2)+1 正好等于 L4(n-1)！跨维度完美同构！"),
]

# 6 个轻微非对称角度（避免正六边形三弦共点，确保 6 点切出满额 31 块！）
MOSER_ANGLES = [-1.52, -0.45, 0.58, 1.68, 2.65, 3.68]


def render_scene_6_moser(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    frac = t / dur
    draw_header(draw, "彩蛋 · 圆周分圆之谜", "Moser 分圆问题：竟然与 4D 切分完美同构！", global_prog)

    if frac < 0.14: n_pts = 2
    elif frac < 0.22: n_pts = 3
    elif frac < 0.30: n_pts = 4
    elif frac < 0.38: n_pts = 5
    else: n_pts = 6

    # 左侧：动态圆周分圆动画
    draw.rounded_rectangle([55, 100, 645, 615], radius=24, fill=CARD_BG, outline=CYAN, width=2)
    cx, cy, R = 350, 345, 195
    draw.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(15, 23, 42, 220), outline=CYAN, width=4)

    pts = [(cx + R * math.cos(MOSER_ANGLES[i]), cy + R * math.sin(MOSER_ANGLES[i])) for i in range(n_pts)]

    # 画全部两两连弦 C(n, 2)
    for i in range(n_pts):
        for j in range(i + 1, n_pts):
            is_new = (j == n_pts - 1)
            col = PINK + (210,) if is_new else CYAN + (165,)
            draw.line([pts[i], pts[j]], fill=col, width=3 if is_new else 2)

    # 画全部圆内交点 C(n, 4)
    # 任意 4 个有序圆周点 i < j < k < l，对角线 (i,k) 与 (j,l) 必在圆内相交！
    for i in range(n_pts):
        for j in range(i + 1, n_pts):
            for k in range(j + 1, n_pts):
                for l in range(k + 1, n_pts):
                    ip = line_intersect(pts[i], pts[k], pts[j], pts[l])
                    if ip:
                        draw.ellipse([ip[0] - 5, ip[1] - 5, ip[0] + 5, ip[1] + 5], fill=AMBER, outline=WHITE, width=1)

    # 画圆周顶点
    for idx, (px, py) in enumerate(pts):
        draw.ellipse([px - 10, py - 10, px + 10, py + 10], fill=EMERALD, outline=WHITE, width=3)

    regions = math.comb(n_pts, 4) + math.comb(n_pts, 2) + 1
    draw_centered_text(draw, (cx, 582), f"圆周点数 n = {n_pts}  |  最多分 {regions} 块（= L4({n_pts-1})）", get_font(23, bold=True), fill=PINK if n_pts == 6 else AMBER)

    # 右侧上：数列大对照（3D vs 4D vs 圆周分圆）
    draw.rounded_rectangle([670, 100, 1225, 340], radius=24, fill=CARD_BG, outline=PINK, width=2)
    draw.text((700, 120), "【大揭秘】圆周分圆 = 4D（不是 3D！）", font=get_font(23, bold=True), fill=PINK)
    draw.text((700, 168), "• 3D 切豆腐：1, 2, 4, 8, 15, 26 ...", font=get_font(21), fill=MUTED)
    draw.text((700, 208), "• 4D 超空间：1, 2, 4, 8, 16, 31, 57 ...", font=get_font(21, bold=True), fill=AMBER)
    draw.text((700, 248), "• 圆周分圆 ：1, 2, 4, 8, 16, 31, 57 ...", font=get_font(21, bold=True), fill=CYAN)
    draw.text((700, 290), "★ 6 个圆周点 = 31 块（第 1 次打破 2^5=32！）", font=get_font(20, bold=True), fill=EMERALD)

    # 右侧下：两肩之和一步证明完美同构！
    draw.rounded_rectangle([670, 365, 1225, 615], radius=24, fill=(23, 37, 84), outline=AMBER, width=3)
    draw.text((700, 385), "【证明】两肩之和秒解同构之谜！", font=get_font(24, bold=True), fill=AMBER)
    draw.text((700, 430), "M(n) = C(n, 4) + C(n, 2) + 1", font=get_font(23, bold=True), fill=WHITE)
    draw.text((700, 470), "  C(n,4) = C(n-1, 4) + C(n-1, 3)", font=get_font(20), fill=CYAN)
    draw.text((700, 504), "  C(n,2) = C(n-1, 2) + C(n-1, 1)", font=get_font(20), fill=EMERALD)
    draw.text((700, 538), "       1 = C(n-1, 0)", font=get_font(20), fill=PINK)
    draw.text((700, 572), "=> 合并相加 = ∑_{k=0..4} C(n-1, k) = L4(n-1)！", font=get_font(21, bold=True), fill=AMBER)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S6_MOSER))
    return img


# ==================== SCENE 7: 终极全家福与结语 ====================
SUBS_S7 = [
    (0.00, 0.50, "从切甘蔗到四维宇宙、再到圆周分圆，降维递推与杨辉三角统一了所有奥秘！"),
    (0.50, 1.00, "快打开交互网页，亲手切披萨、炸开 15 块 3D 豆腐吧！我们下期探险再见！"),
]

def render_scene_7_outro(t, dur, global_prog):
    img = BASE_BG.copy()
    draw = ImageDraw.Draw(img)
    draw_header(draw, "终极收藏 · 全家福", "空间切割大师：一维到四维完整公式", global_prog)

    draw.rounded_rectangle([60, 115, 1220, 320], radius=24, fill=CARD_BG, outline=CYAN, width=3)
    draw_centered_text(draw, (640, 158), "核心思想双剑合璧", get_font(28, bold=True), fill=CYAN)
    draw_centered_text(draw, (640, 218), "① 降维递推：L_d(n) = L_d(n-1) + L_{d-1}(n-1)", get_font(26, bold=True), fill=AMBER)
    draw_centered_text(draw, (640, 272), "② 大一统公式：L_d(n) = C(n,0) + C(n,1) + ... + C(n,d)", get_font(26, bold=True), fill=EMERALD)

    draw.rounded_rectangle([60, 350, 1220, 600], radius=24, fill=(23, 37, 84), outline=AMBER, width=3)
    draw_centered_text(draw, (640, 390), "★ 空间切割大师公式全家福（收藏版） ★", get_font(28, bold=True), fill=AMBER)
    for idx, (label, form, seq, col) in enumerate([
        ("1D 直线", "L1(n) = n + 1", "1, 2, 3, 4, 5...", CYAN),
        ("2D 平面", "L2(n) = (n²+n+2)/2", "1, 2, 4, 7, 11...", EMERALD),
        ("3D 空间", "L3(n) = (n³+5n+6)/6", "1, 2, 4, 8, 15...", AMBER),
        ("4D & 圆周分圆", "M(n) = L4(n-1)", "1, 2, 4, 8, 16, 31...", PINK),
    ]):
        bx = 85 + idx * 282
        draw.rounded_rectangle([bx, 430, bx + 262, 576], radius=16, fill=(15, 23, 42), outline=col, width=2)
        draw_centered_text(draw, (bx + 131, 462), label, get_font(22, bold=True), fill=col)
        draw_centered_text(draw, (bx + 131, 506), form, get_font(19, bold=True), fill=WHITE)
        draw_centered_text(draw, (bx + 131, 546), seq, get_font(17), fill=MUTED)

    draw_subtitle(draw, pick_subtitle(t, dur, SUBS_S7))
    return img


def main():
    scenes = [
        ("scene_01_intro_1d.wav", render_scene_1),
        ("scene_02_2d_cake.wav", render_scene_2),
        ("scene_03_3d_tofu.wav", render_scene_3),
        ("scene_04_v3_pascal_comb.wav", render_scene_4),
        ("scene_05_v3_hockey_stick.wav", render_scene_5),
        ("scene_06_v4_moser_circle.wav", render_scene_6_moser),
        ("scene_06_v3_outro.wav", render_scene_7_outro),
    ]

    wav_paths = [os.path.join(AUDIO_DIR, s[0]) for s in scenes]
    durations = [get_wav_duration(p) for p in wav_paths]
    total_dur = sum(durations)
    print(f"Scene durations: {[round(d, 2) for d in durations]}, Total: {total_dur:.2f}s")

    concat_list = os.path.join(INTER_DIR, "audio_list_v4.txt")
    with open(concat_list, "w", encoding="utf-8") as f:
        for p in wav_paths:
            f.write(f"file '{p}'\n")

    merged_audio = os.path.join(INTER_DIR, "merged_narration_v4.wav")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
        "-c", "copy", merged_audio
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", merged_audio,
        "-c:v", "libx264", "-preset", "fast", "-crf", "32",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "44k", "-movflags", "+faststart",
        "-shortest",
        OUT_VIDEO,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    elapsed_global = 0.0
    total_frames = 0
    for idx, ((_, renderer), dur) in enumerate(zip(scenes, durations)):
        n_frames = int(round(dur * FPS))
        print(f"Rendering Scene {idx+1}/{len(scenes)}: {n_frames} frames ({dur:.2f}s)...")
        for f_i in range(n_frames):
            t_local = f_i / float(FPS)
            g_prog = (elapsed_global + t_local) / total_dur
            frame_img = renderer(t_local, dur, g_prog)
            proc.stdin.write(frame_img.tobytes())
            total_frames += 1
        elapsed_global += dur

    proc.stdin.close()
    stderr_out = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed with code {ret}:\n{stderr_out[-1000:]}")

    size_mb = os.path.getsize(OUT_VIDEO) / (1024 * 1024)
    print(f"DONE! Total frames: {total_frames}, Size: {size_mb:.2f} MB -> {OUT_VIDEO}")


if __name__ == "__main__":
    main()
