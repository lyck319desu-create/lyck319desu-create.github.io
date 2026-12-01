"""宇宙から地理 長尺サムネ（オーナー決定 11/23 の型 A）を本物の衛星写真で作る。
型：NASA Blue Marble の昼の衛星写真を画面いっぱい／住まない所を真っ赤にべた塗り1か所／白ふちの太い赤い矢印1本／
下に横いっぱいの極太「なぜ誰も住まない？」（住まないだけ赤）／黒い札2行（白・赤）。右下 12%×10% と四隅に大事な物を置かない。
地図：NASA Earth Observatory Blue Marble Next Generation (2004-06)、国境・陸：Natural Earth 1:50m（パブリックドメイン）

使い方: python3 thumb.py spec.json out.png
spec.json:
{
 "bbox": [lon0, lat0, lon1, lat1],          # 切り出す範囲（経度・緯度）。画面 16:9 に合うよう自動で広げる
 "red": {"countries": ["Mongolia"], "polys": [[[lon,lat],...]], "minus_polys": [...], "shrink_px": 0},
        # 赤くする所＝(countries の和 ∪ polys) − minus_polys、そのうち陸だけ。shrink_px で海沿いのふちを残す
 "red_alpha": 1.0,                          # 1.0＝不透明（手本どおり）
 "arrow": [[x0,y0],[x1,y1]],                # 画面の割合 0〜1（例 [[0.15,0.13],[0.33,0.36]]）
 "labels": ["広さは日本の20倍", "人口は日本の4分の1以下"],   # 黒い札2行（1行目白・2行目赤）
 "label_pos": [x, y],                       # 札の左上（割合）。省略で右の中ほど
 "bottom": [["なぜ誰も","white"],["住まない","red"],["？","white"]],
 "japan": false                             # true で同じ縮尺の日本の白い形を赤の上に1つ置く（japan_at=[lon,lat] 置き場所）
}
"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = __file__.rsplit('/', 1)[0]
W, H = 1280, 720
RED = (224, 0, 0)
FB = HERE + '/NotoSansJP-Black.otf'
spec = json.load(open(sys.argv[1]))
OUT = sys.argv[2]

src = Image.open(HERE + '/bm_200406_8192.jpg').convert('RGB')
SW, SH = src.size
ppd = SW / 360.0

lon0, lat0, lon1, lat1 = spec['bbox']
# 16:9 に広げる（中心はそのまま）
cx, cy = (lon0 + lon1) / 2, (lat0 + lat1) / 2
bw, bh = lon1 - lon0, lat1 - lat0
if bw / bh > W / H:
    bh = bw * H / W
else:
    bw = bh * W / H
lon0, lon1, lat0, lat1 = cx - bw / 2, cx + bw / 2, cy - bh / 2, cy + bh / 2


def lp(lon, lat):  # 経緯度 → 画面 px
    return ((lon - lon0) / bw * W, (lat1 - lat) / bh * H)


px0, py0 = (lon0 + 180) * ppd, (90 - lat1) * ppd
px1, py1 = (lon1 + 180) * ppd, (90 - lat0) * ppd
crop = src.crop((int(px0), int(py0), int(math.ceil(px1)), int(math.ceil(py1))))
scale = W / crop.size[0]
canvas = crop.resize((W, H), Image.LANCZOS)
if scale > 1.2:
    canvas = canvas.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
# 色を少し鮮やかに（手本の明るい衛星写真に寄せる）
a = np.asarray(canvas).astype(np.float32)
mean = a.mean(axis=2, keepdims=True)
a = mean + (a - mean) * 1.18
a = a * 1.06
canvas = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def rings_of(geom):
    t = geom['type']; c = geom['coordinates']
    if t == 'Polygon':
        return [c]
    if t == 'MultiPolygon':
        return c
    return []


def draw_geo(mask_draw, polys, fill):
    for poly in polys:
        for i, ring in enumerate(poly):
            pts = [lp(x, y) for x, y in ring]
            if len(pts) > 2:
                mask_draw.polygon(pts, fill=fill if i == 0 else (255 - fill))


land = Image.new('L', (W, H), 0); ld = ImageDraw.Draw(land)
for f in json.load(open(HERE + '/land50.geojson'))['features']:
    draw_geo(ld, rings_of(f['geometry']), 255)
for f in json.load(open(HERE + '/lakes50.geojson'))['features']:
    for poly in rings_of(f['geometry']):
        ld.polygon([lp(x, y) for x, y in poly[0]], fill=0)

red = Image.new('L', (W, H), 0); rd = ImageDraw.Draw(red)
R = spec.get('red', {})
names = set(R.get('countries', []))
if names:
    for f in json.load(open(HERE + '/ne50.geojson'))['features']:
        p = f['properties']
        if p.get('NAME') in names or p.get('ADMIN') in names or p.get('NAME_EN') in names:
            draw_geo(rd, rings_of(f['geometry']), 255)
for poly in R.get('polys', []):
    rd.polygon([lp(x, y) for x, y in poly], fill=255)
for poly in R.get('minus_polys', []):
    rd.polygon([lp(x, y) for x, y in poly], fill=0)
redm = np.minimum(np.asarray(red), np.asarray(land))
redI = Image.fromarray(redm.astype(np.uint8))
sh = int(R.get('shrink_px', 0))
if sh:
    landB = Image.fromarray(np.asarray(land)).filter(ImageFilter.GaussianBlur(sh))
    keep = np.asarray(landB) > 250
    redI = Image.fromarray(np.where(keep, redm, 0).astype(np.uint8))
redI = redI.filter(ImageFilter.GaussianBlur(0.8))
alpha = float(spec.get('red_alpha', 1.0))
shadow = redI.filter(ImageFilter.GaussianBlur(6))
canvas.paste((0, 0, 0), (3, 4), Image.eval(shadow, lambda v: int(v * 0.35)))
canvas.paste(RED, (0, 0), Image.eval(redI, lambda v: int(v * alpha)))

d = ImageDraw.Draw(canvas)

if spec.get('japan'):
    # 同じ縮尺の日本（経度・緯度のずれをそのまま平行移動。cos(緯度)の差は小さいとして無視しない：横を補正）
    jx, jy = spec.get('japan_at', [cx, cy])
    jp = [f for f in json.load(open(HERE + '/ne50.geojson'))['features'] if f['properties'].get('ADMIN') == 'Japan'][0]
    jm = Image.new('L', (W, H), 0); jd = ImageDraw.Draw(jm)
    jc_lon, jc_lat = 137.5, 36.5
    k = math.cos(math.radians(jc_lat)) / math.cos(math.radians(jy))
    for poly in rings_of(jp['geometry']):
        ring = poly[0]
        pts = [lp(jx + (x - jc_lon) * k, jy + (y - jc_lat)) for x, y in ring]
        if len(pts) > 2:
            jd.polygon(pts, fill=255)
    canvas.paste((0, 0, 0), (3, 4), jm.filter(ImageFilter.GaussianBlur(4)))
    canvas.paste((255, 255, 255), (0, 0), jm)


def arrow(p0, p1, w=46, head=96, col=RED, edge=7):
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0]); ca, sa = math.cos(ang), math.sin(ang)
    hx, hy = p1[0] - ca * head, p1[1] - sa * head
    nx, ny = -sa, ca
    pts = [(p0[0] + nx * w / 2, p0[1] + ny * w / 2), (hx + nx * w / 2, hy + ny * w / 2), (hx + nx * head * 0.62, hy + ny * head * 0.62), p1,
           (hx - nx * head * 0.62, hy - ny * head * 0.62), (hx - nx * w / 2, hy - ny * w / 2), (p0[0] - nx * w / 2, p0[1] - ny * w / 2)]
    s = Image.new('L', (W, H), 0); ImageDraw.Draw(s).polygon([(x + 5, y + 6) for x, y in pts], fill=150)
    canvas.paste((0, 0, 0), (0, 0), s.filter(ImageFilter.GaussianBlur(5)))
    d.line(pts + [pts[0]], fill='white', width=edge * 2, joint='curve')
    d.polygon(pts, fill=col)


if spec.get('arrow'):
    (ax0, ay0), (ax1, ay1) = spec['arrow']
    arrow((ax0 * W, ay0 * H), (ax1 * W, ay1 * H))

# 下の問い
COL = {'white': 'white', 'red': RED, 'yellow': (255, 220, 0)}
parts = [(t, COL.get(c, c)) for t, c in spec.get('bottom', [["なぜ誰も", "white"], ["住まない", "red"], ["？", "white"]])]
size = 132
while True:
    f = ImageFont.truetype(FB, size)
    tw = sum(d.textlength(t, font=f) for t, _ in parts)
    if tw <= W * 0.86 or size < 70:
        break
    size -= 4
x = W / 2 - tw / 2 - 20; y = 622
s = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(s); cx2 = x
for t, c in parts:
    sd.text((cx2 + 6, y + 8), t, font=f, fill=200, stroke_width=20, stroke_fill=200, anchor='ls'); cx2 += d.textlength(t, font=f)
canvas.paste((0, 0, 0), (0, 0), s.filter(ImageFilter.GaussianBlur(6)))
cx2 = x
for t, c in parts:
    d.text((cx2, y), t, font=f, fill='black', stroke_width=20, stroke_fill='black', anchor='ls'); cx2 += d.textlength(t, font=f)
cx2 = x
for t, c in parts:
    d.text((cx2, y), t, font=f, fill=c, stroke_width=6, stroke_fill='white' if c != 'white' else 'black', anchor='ls'); cx2 += d.textlength(t, font=f)

# 黒い札2行
labels = spec.get('labels', [])
if labels:
    t = spec.get('label1') or labels[0]
    ls = int(spec.get('label_size', 66))
    while True:
        fs = ImageFont.truetype(FB, ls)
        tw2 = d.textlength(t, font=fs)
        if tw2 + ls * 0.7 <= W * 0.5 or ls <= 44:
            break
        ls -= 2
    pad = int(ls * 0.35); bw2 = int(tw2 + pad * 2); bh2 = int(ls * 1.45)
    if spec.get('label_pos'):
        bx, by = int(spec['label_pos'][0] * W), int(spec['label_pos'][1] * H)
    else:
        bx, by = int(W - 40 - bw2), 290
    bx = max(52, min(bx, W - 52 - bw2)); by = max(46, min(by, 500 - bh2))
    sh2 = Image.new('L', (W, H), 0); ImageDraw.Draw(sh2).rectangle([bx + 5, by + 6, bx + bw2 + 5, by + bh2 + 6], fill=150)
    canvas.paste((0, 0, 0), (0, 0), sh2.filter(ImageFilter.GaussianBlur(5)))
    d.rectangle([bx, by, bx + bw2, by + bh2], fill=(12, 12, 14))
    d.text((bx + pad, by + bh2 / 2), t, font=fs, fill='white', anchor='lm')
    print('label', t, 'size', ls, 'box', bx, by, bw2, bh2)

canvas.save(OUT)
print(OUT, 'upscale x%.2f' % scale, 'bottom size', size)
