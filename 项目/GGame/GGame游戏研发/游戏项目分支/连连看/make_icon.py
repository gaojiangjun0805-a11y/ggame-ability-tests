"""
公约数列 App Icon Generator
1024×1024 px — matches the game's kawaii dark-purple aesthetic
"""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SIZE = 1024
random.seed(42)

# ── helpers ───────────────────────────────────────────────
def hex2rgb(h, a=255):
    h = h.lstrip('#')
    r,g,b = int(h[0:2],16), int(h[2:4],16), int(h[4:6],16)
    return (r,g,b,a)

def lerp_color(c1, c2, t):
    return tuple(int(c1[i] + (c2[i]-c1[i])*t) for i in range(4))

def radial_gradient(size, inner, outer):
    """Create a radial gradient image."""
    img = Image.new('RGBA', (size, size))
    cx, cy = size/2, size/2
    max_r = size * 0.72
    for y in range(size):
        for x in range(size):
            d = math.sqrt((x-cx)**2 + (y-cy)**2)
            t = min(d/max_r, 1.0)
            img.putpixel((x,y), lerp_color(inner, outer, t))
    return img

def rounded_rect(draw, xy, radius, fill, border=None, border_width=0):
    x0,y0,x1,y1 = xy
    draw.rounded_rectangle([x0,y0,x1,y1], radius=radius, fill=fill,
                            outline=border, width=border_width)

def glow_layer(size, cx, cy, radius, color, alpha_max=80):
    """Soft radial glow blob."""
    layer = Image.new('RGBA', (size,size), (0,0,0,0))
    for r in range(int(radius), 0, -1):
        a = int(alpha_max * (1 - r/radius)**1.5)
        col = color[:3] + (a,)
        ImageDraw.Draw(layer).ellipse(
            [cx-r, cy-r, cx+r, cy+r], fill=col)
    return layer

# ── 1. Background gradient ────────────────────────────────
inner = hex2rgb('#2d1b69', 255)
outer = hex2rgb('#06020f', 255)
bg = radial_gradient(SIZE, inner, outer)

# Add a second offset glow (top-left pink)
g1 = glow_layer(SIZE, int(SIZE*0.25), int(SIZE*0.22), 340, hex2rgb('#7c3aed'), 55)
bg = Image.alpha_composite(bg, g1)
g2 = glow_layer(SIZE, int(SIZE*0.78), int(SIZE*0.75), 280, hex2rgb('#0e4a6e'), 45)
bg = Image.alpha_composite(bg, g2)

canvas = bg.copy()
draw   = ImageDraw.Draw(canvas, 'RGBA')

# ── 2. Floating stars / sparkles ─────────────────────────
star_positions = [
    (120,90),(980,140),(60,820),(970,900),(200,950),(850,60),
    (400,55),(700,970),(55,450),(990,520),(310,990),(740,35),
    (150,600),(900,380),(500,980),(80,300),(940,700),
]
for (sx,sy) in star_positions:
    size_s = random.choice([6,8,10,12,14])
    col = random.choice([
        hex2rgb('#fde68a',180), hex2rgb('#f0abfc',160),
        hex2rgb('#67e8f9',150), hex2rgb('#c084fc',170),
        hex2rgb('#ffffff',130),
    ])
    # 4-point star
    pts = [
        (sx,       sy-size_s),
        (sx+size_s//4, sy-size_s//4),
        (sx+size_s, sy),
        (sx+size_s//4, sy+size_s//4),
        (sx,       sy+size_s),
        (sx-size_s//4, sy+size_s//4),
        (sx-size_s, sy),
        (sx-size_s//4, sy-size_s//4),
    ]
    draw.polygon(pts, fill=col)

# ── 3. Main board: 3×3 number tiles in the center ────────
TILE_COLORS = [
    ('#1e3a5f','#3b82f6'),  # blue  (含2)
    ('#14432a','#4ade80'),  # green (含3)
    ('#4a2010','#fb923c'),  # orange(含5)
    ('#2e1a47','#c084fc'),  # purple(含7)
    ('#0e3040','#22d3ee'),  # cyan  (含11)
    ('#3a1a2e','#f472b6'),  # pink  (含13)
    ('#1e3a5f','#60a5fa'),  # blue2
    ('#14432a','#86efac'),  # green2
    ('#252535','#818cf8'),  # indigo(prime)
]
NUMBERS = ['12','35','18','21','6','28','15','4','9']

TILE_SIZE = 178
GAP       = 22
BOARD_W   = TILE_SIZE*3 + GAP*2
BOARD_H   = BOARD_W
BX        = (SIZE - BOARD_W)//2
BY        = (SIZE - BOARD_H)//2 + 20   # slightly below center
RADIUS    = 28

# Board shadow
shadow_layer = Image.new('RGBA', (SIZE,SIZE), (0,0,0,0))
sd = ImageDraw.Draw(shadow_layer)
sd.rounded_rectangle([BX-10, BY-10, BX+BOARD_W+10, BY+BOARD_H+10],
                     radius=RADIUS+6, fill=(0,0,0,90))
shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(18))
canvas = Image.alpha_composite(canvas, shadow_layer)
draw   = ImageDraw.Draw(canvas, 'RGBA')

for row in range(3):
    for col in range(3):
        i = row*3 + col
        tx = BX + col*(TILE_SIZE+GAP)
        ty = BY + row*(TILE_SIZE+GAP)
        bg_c, border_c = TILE_COLORS[i]

        # Tile background
        rounded_rect(draw, [tx,ty,tx+TILE_SIZE,ty+TILE_SIZE],
                     RADIUS, fill=hex2rgb(bg_c), border=hex2rgb(border_c,200), border_width=5)

        # Shine overlay (top highlight)
        shine = Image.new('RGBA', (SIZE,SIZE),(0,0,0,0))
        sd2 = ImageDraw.Draw(shine)
        sd2.rounded_rectangle([tx+5, ty+5, tx+TILE_SIZE-5, ty+TILE_SIZE//2],
                               radius=RADIUS-4, fill=(255,255,255,28))
        canvas = Image.alpha_composite(canvas, shine)
        draw   = ImageDraw.Draw(canvas, 'RGBA')

        # Try to load a system font, fallback to default
        font_num  = None
        font_pf   = None
        for fp in ['/System/Library/Fonts/PingFang.ttc',
                   '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
                   '/System/Library/Fonts/Helvetica.ttc']:
            try:
                font_num = ImageFont.truetype(fp, 82)
                font_pf  = ImageFont.truetype(fp, 30)
                break
            except:
                pass

        num_text = NUMBERS[i]
        cx_t = tx + TILE_SIZE//2
        cy_t = ty + TILE_SIZE//2 - 10

        # Number text shadow
        for dx,dy in [(-2,-2),(2,-2),(-2,2),(2,2)]:
            draw.text((cx_t+dx, cy_t+dy), num_text,
                      font=font_num, fill=(0,0,0,100), anchor='mm')
        draw.text((cx_t, cy_t), num_text,
                  font=font_num, fill=(255,255,255,240), anchor='mm')

        # Prime factor label
        pf_map = {'12':'2·3','35':'5·7','18':'2·3','21':'3·7',
                   '6':'2·3','28':'2·7','15':'3·5','4':'2','9':'3'}
        pf_text = pf_map.get(num_text,'')
        draw.text((cx_t, ty+TILE_SIZE-32), pf_text,
                  font=font_pf, fill=hex2rgb(border_c, 160), anchor='mm')

# ── 4. Centre glow around the board ──────────────────────
glow_c = glow_layer(SIZE, SIZE//2, SIZE//2+20, 420, hex2rgb('#7c3aed'), 35)
canvas = Image.alpha_composite(canvas, glow_c)
draw   = ImageDraw.Draw(canvas, 'RGBA')

# ── 5. Title text at top ──────────────────────────────────
title_font = None
for fp in ['/System/Library/Fonts/PingFang.ttc',
           '/System/Library/Fonts/Supplemental/PingFang.ttc',
           '/Library/Fonts/PingFang.ttc']:
    try:
        title_font = ImageFont.truetype(fp, 88)
        break
    except: pass

title    = "公约数列"
title_y  = BY - 78
# Gradient text effect via colored shadow layers
for color, offset in [
    ('#c084fc', 0), ('#f0abfc', -1), ('#67e8f9', 1)
]:
    draw.text((SIZE//2+offset, title_y+offset), title,
              font=title_font, fill=hex2rgb(color,200), anchor='mm')
draw.text((SIZE//2, title_y), title,
          font=title_font, fill=(255,255,255,245), anchor='mm')

# ── 6. Subtitle / tagline at bottom ──────────────────────
sub_font = None
for fp in ['/System/Library/Fonts/PingFang.ttc',
           '/System/Library/Fonts/Supplemental/Arial Bold.ttf']:
    try:
        sub_font = ImageFont.truetype(fp, 40)
        break
    except: pass

sub_y = BY + BOARD_H + 60
draw.text((SIZE//2, sub_y), "÷ GCD  数字消消乐",
          font=sub_font, fill=hex2rgb('#a78bfa', 200), anchor='mm')

# ── 7. Sparkle dots near tiles ───────────────────────────
sparkle_pts = [
    (BX-28, BY+60), (BX+BOARD_W+28, BY+120),
    (BX-22, BY+BOARD_H-80), (BX+BOARD_W+22, BY+BOARD_H-120),
    (BX+BOARD_W//2, BY-42), (BX+BOARD_W//2, BY+BOARD_H+42),
]
for (spx, spy) in sparkle_pts:
    col = random.choice([hex2rgb('#fde68a',220), hex2rgb('#f0abfc',200), hex2rgb('#67e8f9',200)])
    r = random.randint(5,10)
    pts = [
        (spx, spy-r*1.5),(spx+r//3,spy-r//3),(spx+r*1.5,spy),
        (spx+r//3,spy+r//3),(spx,spy+r*1.5),(spx-r//3,spy+r//3),
        (spx-r*1.5,spy),(spx-r//3,spy-r//3),
    ]
    draw.polygon(pts, fill=col)

# ── 8. Outer vignette ────────────────────────────────────
vignette = Image.new('RGBA', (SIZE,SIZE),(0,0,0,0))
vd = ImageDraw.Draw(vignette)
for i in range(120, 0, -1):
    a = int(140 * (1 - i/120)**2)
    vd.rectangle([SIZE//2-i*(SIZE//240), SIZE//2-i*(SIZE//240),
                  SIZE//2+i*(SIZE//240), SIZE//2+i*(SIZE//240)],
                 outline=(0,0,0,0))

# Simpler vignette via radial alpha
vignette2 = Image.new('RGBA', (SIZE,SIZE),(0,0,0,0))
for y in range(0, SIZE, 2):
    for x in range(0, SIZE, 2):
        dx = (x - SIZE/2)/(SIZE/2)
        dy = (y - SIZE/2)/(SIZE/2)
        d  = math.sqrt(dx*dx + dy*dy)
        a  = int(max(0, min(180, 180*(d-0.55)/0.55)))
        vignette2.putpixel((x,y),(0,0,0,a))
        if x+1 < SIZE: vignette2.putpixel((x+1,y),(0,0,0,a))
        if y+1 < SIZE: vignette2.putpixel((x,y+1),(0,0,0,a))
        if x+1 < SIZE and y+1 < SIZE: vignette2.putpixel((x+1,y+1),(0,0,0,a))
canvas = Image.alpha_composite(canvas, vignette2)

# ── 9. Final composite & save ─────────────────────────────
# Convert to RGB for PNG (flatten alpha onto dark bg)
final = Image.new('RGB', (SIZE,SIZE), (6,2,15))
final.paste(canvas, mask=canvas.split()[3])

out_path = '/Users/g/Desktop/写程序/连连看/iOS应用/公约数列/公约数列/Assets.xcassets/AppIcon.appiconset/icon_1024.png'
final.save(out_path, 'PNG', optimize=False)
print(f'✅ Icon saved → {out_path}')

# Also save a preview copy on Desktop
preview_path = '/Users/g/Desktop/写程序/连连看/icon_preview.png'
final.save(preview_path, 'PNG')
print(f'✅ Preview  → {preview_path}')
