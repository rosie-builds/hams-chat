#!/usr/bin/env python3
"""همس — باقة ستيكرات أصلية: شخصية «همسة» الكرتونية (رسم من الصفر)."""
import math, os
from PIL import Image, ImageDraw

S = 512
CX = 256
INK = (44, 40, 58, 255)
WHITE = (255, 255, 255, 255)
PINK = (255, 138, 168, 255)
RED = (238, 78, 92, 255)
BLUE = (92, 152, 255, 255)
GOLD = (255, 198, 72, 255)
GREEN = (72, 196, 132, 255)
PURPLE = (156, 126, 255, 255)
GREY = (150, 158, 180, 255)

BODY = {
    'cream': (255, 240, 220, 255),
    'lav': (231, 226, 255, 255),
    'mint': (222, 246, 232, 255),
    'sky': (224, 238, 255, 255),
    'peach': (255, 228, 219, 255),
    'lemon': (255, 247, 203, 255),
    'rose': (255, 226, 237, 255),
    'sand': (247, 235, 214, 255),
}

def new():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)

def blob(d, fill, cy=296, rx=172, ry=162, w=12):
    d.ellipse([CX - rx, cy - ry, CX + rx, cy + ry], fill=fill, outline=INK, width=w)

def sprout(d, color=None):
    """خصلة صغيرة على القمة."""
    d.arc([CX - 26, 96, CX + 30, 150], start=200, end=20, fill=INK, width=12)
    d.arc([CX - 6, 100, CX + 34, 142], start=210, end=340, fill=INK, width=12)

def cheeks(d, color=(255, 160, 180, 120)):
    for x in (CX - 108, CX + 108):
        d.ellipse([x - 30, 336, x + 30, 372], fill=color)

def eye(d, x, y, style='open', r=27, fill=INK):
    if style == 'open':
        d.ellipse([x - r, y - r, x + r, y + r], fill=fill)
        d.ellipse([x - r * .52, y - r * .78, x - r * .06, y - r * .28], fill=WHITE)
        d.ellipse([x + r * .18, y + r * .22, x + r * .48, y + r * .5], fill=(255, 255, 255, 150))
    elif style == 'wide':
        d.ellipse([x - r - 4, y - r - 4, x + r + 4, y + r + 4], fill=WHITE, outline=INK, width=8)
        d.ellipse([x - r * .45, y - r * .45, x + r * .45, y + r * .45], fill=fill)
        d.ellipse([x - r * .22, y - r * .32, x + r * .02, y - r * .08], fill=WHITE)
    elif style == 'happy':      # ^
        d.arc([x - r, y - r * .55, x + r, y + r * .95], start=200, end=340, fill=fill, width=11)
    elif style == 'closed':     # ─
        d.arc([x - r, y - r * .8, x + r, y + r * .55], start=20, end=160, fill=fill, width=11)
    elif style == 'sleep':      # ⌣
        d.arc([x - r, y - r * .5, x + r, y + r * .9], start=20, end=160, fill=fill, width=11)
    elif style == 'sad':
        d.arc([x - r, y - r * .2, x + r, y + r * .8], start=200, end=340, fill=fill, width=11)
    elif style == 'heart':
        heart(d, x, y - 4, 26, RED, outline=INK, ow=7)
    elif style == 'star':
        star(d, x, y, 28, GOLD, outline=INK, ow=7)

def brows(d, kind='flat'):
    y = 206
    if kind == 'flat':
        for x in (CX - 66, CX + 66):
            d.line([x - 26, y, x + 26, y], fill=INK, width=10)
    elif kind == 'angry':
        d.line([CX - 96, y - 12, CX - 40, y + 14], fill=INK, width=12)
        d.line([CX + 96, y - 12, CX + 40, y + 14], fill=INK, width=12)
    elif kind == 'worried':
        d.line([CX - 96, y + 12, CX - 40, y - 12], fill=INK, width=12)
        d.line([CX + 96, y + 12, CX + 40, y - 12], fill=INK, width=12)

def mouth(d, kind='smile'):
    my = 372
    if kind == 'smile':
        d.arc([CX - 54, my - 46, CX + 54, my + 34], start=20, end=160, fill=INK, width=11)
    elif kind == 'small':
        d.arc([CX - 34, my - 30, CX + 34, my + 22], start=25, end=155, fill=INK, width=10)
    elif kind == 'frown':
        d.arc([CX - 50, my + 6, CX + 50, my + 78], start=200, end=340, fill=INK, width=11)
    elif kind == 'flat':
        d.line([CX - 32, my + 4, CX + 32, my + 4], fill=INK, width=10)
    elif kind == 'grin':
        d.ellipse([CX - 58, my - 34, CX + 58, my + 62], fill=INK)
        d.ellipse([CX - 38, my + 18, CX + 38, my + 66], fill=(255, 122, 148, 255))
        d.ellipse([CX - 40, my + 30, CX + 40, my + 72], fill=(255, 122, 148, 255))
    elif kind == 'open':
        d.ellipse([CX - 40, my - 26, CX + 40, my + 54], fill=INK)
        d.ellipse([CX - 24, my + 16, CX + 24, my + 52], fill=(255, 122, 148, 255))
    elif kind == 'smirk':
        d.arc([CX - 50, my - 40, CX + 60, my + 30], start=10, end=120, fill=INK, width=11)
    elif kind == 'wavy':
        d.arc([CX - 46, my - 20, CX - 2, my + 24], start=20, end=160, fill=INK, width=9)
        d.arc([CX + 2, my - 20, CX + 46, my + 24], start=20, end=160, fill=INK, width=9)
    elif kind == 'o':
        d.ellipse([CX - 26, my - 22, CX + 26, my + 34], fill=INK)
    elif kind == 'tongue':
        d.arc([CX - 48, my - 40, CX + 48, my + 40], start=20, end=160, fill=INK, width=11)
        d.ellipse([CX - 20, my + 6, CX + 20, my + 44], fill=(255, 122, 148, 255), outline=INK, width=6)

def heart(d, x, y, s, fill, outline=None, ow=0):
    pts = []
    for i in range(120):
        t = math.pi * 2 * i / 120
        hx = 16 * math.sin(t) ** 3
        hy = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((x + hx * s / 17, y - hy * s / 17))
    d.polygon(pts, fill=fill, outline=outline, width=ow)

def star(d, x, y, s, fill, outline=None, ow=0, points=5):
    pts = []
    for i in range(points * 2):
        ang = -math.pi / 2 + i * math.pi / points
        r = s if i % 2 == 0 else s * .45
        pts.append((x + r * math.cos(ang), y + r * math.sin(ang)))
    d.polygon(pts, fill=fill, outline=outline, width=ow)

def tear(d, x, y, s=1.0):
    d.ellipse([x - 14 * s, y - 12 * s, x + 14 * s, y + 18 * s], fill=BLUE, outline=INK, width=6)
    d.polygon([(x, y - 34 * s), (x - 13 * s, y - 2 * s), (x + 13 * s, y - 2 * s)], fill=BLUE, outline=INK)
    d.ellipse([x - 14 * s, y - 12 * s, x + 14 * s, y + 18 * s], fill=BLUE)
    d.polygon([(x, y - 30 * s), (x - 11 * s, y - 2 * s), (x + 11 * s, y - 2 * s)], fill=BLUE)

def sweat(d, x, y, s=1.0):
    d.ellipse([x - 15 * s, y - 10 * s, x + 15 * s, y + 22 * s], fill=(126, 196, 255, 255))
    d.polygon([(x, y - 40 * s), (x - 14 * s, y), (x + 14 * s, y)], fill=(126, 196, 255, 255))
    d.ellipse([x - 15 * s, y - 10 * s, x + 15 * s, y + 22 * s], fill=(126, 196, 255, 255), outline=INK, width=5)

def sparkle(d, x, y, s, fill=GOLD):
    for ang in range(0, 360, 45):
        a = math.radians(ang)
        r = s if ang % 90 == 0 else s * .42
        d.line([x, y, x + r * math.cos(a), y + r * math.sin(a)], fill=fill, width=9)

def zzz(d, x, y, n=3, s=1.0):
    for i in range(n):
        xx = x + i * 34 * s
        yy = y - i * 34 * s
        w = (26 - i * 4) * s
        d.line([(xx - w / 2, yy - w / 2), (xx + w / 2, yy - w / 2)], fill=PURPLE, width=9)
        d.line([(xx + w / 2, yy - w / 2), (xx - w / 2, yy + w / 2)], fill=PURPLE, width=9)
        d.line([(xx - w / 2, yy + w / 2), (xx + w / 2, yy + w / 2)], fill=PURPLE, width=9)

def dots(d, x, y, s=1.0, color=INK):
    for i in range(3):
        d.ellipse([x + i * 34 * s - 11 * s, y - 11 * s, x + i * 34 * s + 11 * s, y + 11 * s], fill=color)

def confetti(d):
    import random
    random.seed(7)
    cols = [PINK, GOLD, BLUE, GREEN, PURPLE, RED]
    for _ in range(30):
        x = random.randint(26, 486)
        y = random.randint(14, 220)
        c = random.choice(cols)
        if random.random() < .5:
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=c)
        else:
            d.line([x - 9, y - 9, x + 9, y + 9], fill=c, width=7)

def party_hat(d):
    d.polygon([(CX, 42), (CX - 74, 150), (CX + 74, 150)], fill=(255, 122, 148, 255), outline=INK)
    d.polygon([(CX, 42), (CX - 74, 150), (CX + 74, 150)], fill=(255, 122, 148, 255), outline=INK, width=10)
    d.ellipse([CX - 14, 30, CX + 14, 58], fill=GOLD, outline=INK, width=7)

def glasses(d):
    for x in (CX - 66, CX + 66):
        d.rounded_rectangle([x - 44, 236, x + 44, 300], radius=18, fill=(48, 48, 66, 255), outline=INK, width=8)
        d.line([x - 26, 252, x + 4, 282], fill=(255, 255, 255, 120), width=7)
    d.line([CX - 22, 262, CX + 22, 262], fill=INK, width=9)

def badge_check(d, x=392, y=140, r=54):
    d.ellipse([x - r, y - r, x + r, y + r], fill=GREEN, outline=INK, width=10)
    d.line([x - 24, y + 2, x - 6, y + 22], fill=WHITE, width=13)
    d.line([x - 6, y + 22, x + 26, y - 20], fill=WHITE, width=13)


def stub(d, p0, p1, w=36, fill=None):
    fill = fill or BODY['cream']
    d.line([p0, p1], fill=INK, width=w + 16)
    for p in (p0, p1):
        d.ellipse([p[0] - (w + 16) / 2, p[1] - (w + 16) / 2, p[0] + (w + 16) / 2, p[1] + (w + 16) / 2], fill=INK)
    d.line([p0, p1], fill=fill, width=w)
    for p in (p0, p1):
        d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=fill)

def hand(d, x, y, r=40, fill=None, fingers=0):
    fill = fill or BODY['cream']
    d.ellipse([x - r, y - r, x + r, y + r], fill=fill, outline=INK, width=10)
    for i in range(fingers):
        fx = x - (fingers - 1) * 15 + i * 30
        fy = y - r + 2
        d.rounded_rectangle([fx - 11, fy - 34, fx + 11, fy + 6], radius=11, fill=fill, outline=INK, width=8)

def cup(d, x, y):
    d.rounded_rectangle([x - 60, y - 54, x + 44, y + 56], radius=18, fill=(255, 255, 255, 255), outline=INK, width=10)
    d.rounded_rectangle([x - 46, y - 8, x + 30, y + 44], radius=10, fill=(196, 142, 96, 255))
    d.arc([x + 34, y - 34, x + 96, y + 22], start=280, end=90, fill=INK, width=12)
    d.line([x - 74, y + 66, x + 58, y + 66], fill=INK, width=12)
    for k in range(2):
        sx = x - 30 + k * 44
        d.arc([sx - 20, y - 118, sx + 20, y - 74], start=200, end=340, fill=(176, 186, 208, 255), width=8)

def motion(d, x, y, s=1.0, color=INK):
    for i in range(3):
        d.arc([x - 40 * s - i * 16, y - 40 * s - i * 16, x + 40 * s + i * 16, y + 40 * s + i * 16],
              start=120, end=240, fill=color, width=7)

# ─────────── الستيكرات ───────────
def st_hello():
    im, d = new()
    blob(d, BODY['cream'])
    sprout(d)
    cheeks(d)
    eye(d, CX - 66, 292, 'open'); eye(d, CX + 66, 292, 'open')
    mouth(d, 'smile')
    for i in range(3):
        d.arc([CX + 150 + i * 32, 176 - i * 22, CX + 236 + i * 32, 288 - i * 22], start=110, end=250, fill=(120, 130, 158, 255), width=8)
    return im

def st_laugh():
    im, d = new()
    blob(d, BODY['lemon'])
    cheeks(d)
    eye(d, CX - 66, 286, 'happy'); eye(d, CX + 66, 286, 'happy')
    mouth(d, 'grin')
    for (x, y, s) in ((112, 176, .7), (404, 200, .55), (150, 420, .5)):
        star(d, x, y, 26 * s * 2, GOLD)
    return im

def st_love():
    im, d = new()
    blob(d, BODY['rose'])
    cheeks(d, (255, 140, 170, 150))
    eye(d, CX - 66, 292, 'heart'); eye(d, CX + 66, 292, 'heart')
    mouth(d, 'smile')
    heart(d, 96, 150, 34, PINK, outline=INK, ow=8)
    heart(d, 420, 130, 26, PINK, outline=INK, ow=8)
    return im

def st_sad():
    im, d = new()
    blob(d, BODY['sky'])
    brows(d, 'worried')
    eye(d, CX - 66, 300, 'open'); eye(d, CX + 66, 300, 'open')
    mouth(d, 'frown')
    tear(d, CX - 84, 372, 1.0)
    return im

def st_angry():
    im, d = new()
    blob(d, BODY['peach'])
    brows(d, 'angry')
    eye(d, CX - 66, 300, 'open', r=24); eye(d, CX + 66, 300, 'open', r=24)
    mouth(d, 'frown')
    # بخار
    for (x, y) in ((86, 140), (426, 140)):
        for k in range(2):
            d.arc([x - 40 + k * 8, y - 30 - k * 24, x + 40 - k * 8, y + 30 - k * 24], start=200, end=340, fill=RED, width=9)
    return im

def st_cool():
    im, d = new()
    blob(d, BODY['mint'])
    glasses(d)
    mouth(d, 'smirk')
    return im

def st_sleep():
    im, d = new()
    blob(d, BODY['lav'])
    eye(d, CX - 66, 300, 'sleep'); eye(d, CX + 66, 300, 'sleep')
    mouth(d, 'small')
    zzz(d, 372, 180, 3, 1.0)
    return im

def st_wow():
    im, d = new()
    blob(d, BODY['cream'])
    brows(d, 'flat')
    eye(d, CX - 66, 288, 'wide', r=26); eye(d, CX + 66, 288, 'wide', r=26)
    mouth(d, 'open')
    d.line([CX - 116, 214, CX - 60, 200], fill=INK, width=10)
    return im

def st_think():
    im, d = new()
    blob(d, BODY['sand'])
    eye(d, CX - 66, 296, 'open'); eye(d, CX + 66, 296, 'open')
    mouth(d, 'flat')
    dots(d, CX - 34, 176, 1.1, GREY)
    d.arc([CX - 40, 372, CX + 40, 424], start=20, end=160, fill=INK, width=10)
    return im

def st_party():
    im, d = new()
    confetti(d)
    blob(d, BODY['lemon'], cy=310, ry=150)
    party_hat(d)
    cheeks(d)
    eye(d, CX - 66, 296, 'happy'); eye(d, CX + 66, 296, 'happy')
    mouth(d, 'grin')
    return im

def st_ok():
    im, d = new()
    blob(d, BODY['mint'])
    cheeks(d)
    eye(d, CX - 66, 292, 'happy'); eye(d, CX + 66, 292, 'happy')
    mouth(d, 'smile')
    badge_check(d)
    return im

def st_bravo():
    im, d = new()
    blob(d, BODY['lav'])
    cheeks(d)
    eye(d, CX - 66, 292, 'star'); eye(d, CX + 66, 292, 'star')
    mouth(d, 'grin')
    for (x, y, s) in ((96, 150, 30), (420, 168, 24), (108, 424, 22), (416, 420, 26)):
        sparkle(d, x, y, s)
    return im

def st_blush():
    im, d = new()
    blob(d, BODY['rose'])
    cheeks(d, (255, 128, 160, 170))
    eye(d, CX - 66, 296, 'closed'); eye(d, CX + 66, 296, 'closed')
    mouth(d, 'small')
    for x in (CX - 150, CX + 150):
        d.line([x - 10, 336, x + 10, 356], fill=PINK, width=8)
        d.line([x - 10, 366, x + 10, 386], fill=PINK, width=8)
    return im

def st_cry():
    im, d = new()
    blob(d, BODY['sky'])
    eye(d, CX - 66, 296, 'closed'); eye(d, CX + 66, 296, 'closed')
    mouth(d, 'frown')
    for x in (CX - 74, CX + 74):
        d.rounded_rectangle([x - 12, 330, x + 12, 400], radius=12, fill=(126, 196, 255, 255))
    tear(d, CX - 74, 412, .8); tear(d, CX + 74, 404, .8)
    return im

def st_wink():
    im, d = new()
    blob(d, BODY['cream'])
    cheeks(d)
    eye(d, CX - 66, 292, 'open'); eye(d, CX + 66, 292, 'closed')
    mouth(d, 'smirk')
    sparkle(d, 412, 168, 24)
    return im

def st_thanks():
    im, d = new()
    blob(d, BODY['peach'])
    cheeks(d)
    eye(d, CX - 66, 296, 'sleep'); eye(d, CX + 66, 296, 'sleep')
    mouth(d, 'smile')
    heart(d, CX - 120, 140, 26, PINK, outline=INK, ow=7)
    heart(d, CX, 104, 32, RED, outline=INK, ow=7)
    heart(d, CX + 122, 142, 24, PINK, outline=INK, ow=7)
    return im

def st_sick():
    im, d = new()
    blob(d, (226, 240, 214, 255))
    brows(d, 'worried')
    eye(d, CX - 66, 300, 'sad'); eye(d, CX + 66, 300, 'sad')
    mouth(d, 'wavy')
    sweat(d, CX + 150, 210, 1.0)
    return im

def st_strong():
    im, d = new()
    blob(d, BODY['cream'])
    brows(d, 'angry')
    eye(d, CX - 66, 300, 'open'); eye(d, CX + 66, 300, 'open')
    mouth(d, 'grin')
    for sgn in (-1, 1):
        stub(d, (CX + sgn * 150, 336), (CX + sgn * 198, 268), 34, BODY['cream'])
        d.ellipse([CX + sgn * 198 - 40, 198, CX + sgn * 198 + 40, 278], fill=BODY['cream'], outline=INK, width=10)
        d.arc([CX + sgn * 198 - 30, 218, CX + sgn * 198 + 30, 262], start=20, end=160, fill=INK, width=8)
    sparkle(d, 96, 170, 26)
    return im

def st_confused():
    im, d = new()
    blob(d, BODY['sand'])
    brows(d, 'worried')
    eye(d, CX - 66, 296, 'open'); eye(d, CX + 66, 296, 'wide', r=24)
    mouth(d, 'flat')
    d.arc([356, 88, 460, 186], start=185, end=25, fill=PURPLE, width=13)
    d.line([408, 172, 408, 200], fill=PURPLE, width=13)
    d.ellipse([397, 214, 419, 236], fill=PURPLE)
    return im

def st_coffee():
    im, d = new()
    blob(d, BODY['sand'])
    cheeks(d)
    eye(d, CX - 66, 292, 'sleep'); eye(d, CX + 66, 292, 'sleep')
    mouth(d, 'smile')
    cup(d, CX + 136, 392)
    return im

PACK = [
    ('hello', 'هلا', ['هلا', 'اهلا', 'مرحبا', 'hi', 'hello', 'سلام'], st_hello),
    ('laugh', 'ضحك', ['ضحك', 'هههه', 'فرفشة', 'laugh', 'haha'], st_laugh),
    ('love', 'حب', ['حب', 'قلب', 'love', 'heart'], st_love),
    ('sad', 'زعل', ['زعل', 'حزين', 'sad'], st_sad),
    ('angry', 'عصبي', ['عصبي', 'غضب', 'angry', 'mad'], st_angry),
    ('cool', 'كول', ['كول', 'نظارة', 'cool'], st_cool),
    ('sleep', 'نعسان', ['نعسان', 'نوم', 'sleep', 'tired'], st_sleep),
    ('wow', 'واو', ['واو', 'متفاجئ', 'wow', 'omg'], st_wow),
    ('think', 'مفكر', ['مفكر', 'تفكير', 'think', 'hmm'], st_think),
    ('party', 'حفلة', ['حفلة', 'احتفال', 'party', 'yay'], st_party),
    ('ok', 'تمام', ['تمام', 'ماشي', 'ok', 'done'], st_ok),
    ('bravo', 'برافو', ['برافو', 'جامد', 'bravo', 'great'], st_bravo),
    ('blush', 'خجل', ['خجل', 'كسوف', 'blush', 'shy'], st_blush),
    ('cry', 'عياط', ['عياط', 'بكاء', 'cry'], st_cry),
    ('wink', 'غمزة', ['غمزة', 'wink'], st_wink),
    ('thanks', 'شكراً', ['شكرا', 'تسلم', 'thanks', 'thank you'], st_thanks),
    ('sick', 'تعبان', ['تعبان', 'مريض', 'sick', 'ill'], st_sick),
    ('strong', 'قوي', ['قوي', 'جامد', 'strong', 'power'], st_strong),
    ('confused', 'مش فاهم', ['مش فاهم', 'استغراب', 'confused', 'what'], st_confused),
    ('coffee', 'صباح الخير', ['صباح', 'قهوة', 'coffee', 'morning'], st_coffee),
]

if __name__ == '__main__':
    # الافتراضي: public/stickers جوه الريبو نفسه (تقدر تمرر مسار تاني كأول أرغيومنت)
    import sys
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'public', 'stickers')
    os.makedirs(out, exist_ok=True)
    for slug, label, keys, fn in PACK:
        im = fn()
        im.save(os.path.join(out, f'{slug}.png'))
    print('wrote', len(PACK), 'stickers to', out)
