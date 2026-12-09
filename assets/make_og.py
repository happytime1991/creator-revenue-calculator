"""Generates assets/og-image.png (1200x630) for CreatorCalc.
Run: python3 assets/make_og.py   (from the project root)"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
img = Image.new("RGB", (W, H), (7, 10, 18))
d = ImageDraw.Draw(img)

# soft glows
glow = Image.new("RGB", (W, H), (0, 0, 0))
g = ImageDraw.Draw(glow)
g.ellipse([-260, -380, 620, 300], fill=(22, 92, 60))
g.ellipse([640, -340, 1560, 280], fill=(44, 32, 104))
g.ellipse([260, 420, 1000, 940], fill=(12, 22, 40))
glow = glow.filter(ImageFilter.GaussianBlur(150))
img = Image.blend(img, glow, 0.55)
d = ImageDraw.Draw(img)

BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
f_logo = ImageFont.truetype(BOLD, 32)
f_big = ImageFont.truetype(BOLD, 66)
f_mid = ImageFont.truetype(BOLD, 34)
f_sub = ImageFont.truetype(REG, 25)
f_pill = ImageFont.truetype(BOLD, 22)
f_small = ImageFont.truetype(REG, 20)

MINT = (124, 245, 168)
VIOLET = (182, 166, 255)
AMBER = (255, 196, 107)
TEXT = (233, 238, 249)
MUTED = (150, 163, 187)

# logo mark
d.rounded_rectangle([72, 58, 122, 108], radius=14, fill=(16, 28, 26), outline=(46, 92, 70), width=2)
d.text((88, 68), "C", font=f_logo, fill=MINT)
d.text((136, 68), "Creator", font=f_logo, fill=TEXT)
w_creator = d.textlength("Creator", font=f_logo)
d.text((136 + w_creator, 68), "Calc", font=f_logo, fill=MINT)

# headline
d.text((72, 150), "What do your views", font=f_big, fill=TEXT)
d.text((72, 226), "actually pay?", font=f_big, fill=MINT)
d.text((74, 316), "1,000,000 views · US audience · 2026 RPM benchmarks", font=f_sub, fill=MUTED)

# stat rows
rows = [
    ("YouTube Shorts", "$330", MINT),
    ("TikTok Creator Rewards", "$595", VIOLET),
    ("YouTube long-form", "$4,500", (143, 179, 255)),
]
y = 372
for label, value, color in rows:
    d.rounded_rectangle([72, y, 668, y + 54], radius=12, fill=(18, 25, 40), outline=(40, 50, 72), width=1)
    d.text((92, y + 11), label, font=f_mid, fill=TEXT)
    vw = d.textlength(value, font=f_mid)
    d.text((648 - vw, y + 11), value, font=f_mid, fill=color)
    y += 62

# right card: sponsorship
cx0, cy0, cx1, cy1 = 716, 150, 1128, 500
d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=18, fill=(15, 21, 34), outline=(52, 64, 88), width=2)
d.text((cx0 + 26, cy0 + 24), "BRAND DEAL", font=f_pill, fill=VIOLET)
d.text((cx0 + 26, cy0 + 54), "What should", font=f_mid, fill=TEXT)
d.text((cx0 + 26, cy0 + 90), "you charge?", font=f_mid, fill=TEXT)
d.text((cx0 + 26, cy0 + 146), "Median realized CPM", font=f_small, fill=MUTED)
for i, (name, val) in enumerate([("TikTok", "$6.73"), ("Instagram", "$17.96"), ("YouTube", "$74.24")]):
    yy = cy0 + 176 + i * 46
    d.text((cx0 + 26, yy), name, font=f_small, fill=TEXT)
    vw = d.textlength(val, font=f_small)
    d.text((cx1 - 26 - vw, yy), val, font=f_small, fill=MINT)

# bottom line
d.text((72, 582), "Shorts 45% share · TikTok qualified views · Reels invite-only", font=f_small, fill=(108, 122, 148))
d.text((1004, 582), "creatorcalc", font=f_small, fill=(90, 104, 130))

img.save("assets/og-image.png", "PNG", optimize=True)
print("saved assets/og-image.png", img.size)
