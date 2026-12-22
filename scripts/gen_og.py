#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد صور المعاينة (Open Graph) لصفحات التطبيقات.

بيقرا data.json وبيطلّع og/<id>.jpg لكل تطبيق — كارت 1200x630 فيه:
أيقونة التطبيق، اسمه، الإصدار والحجم، اسم المطور (لو متسجل في الطلب)،
وشعار المتجر. ده اللي بيظهر على واتساب / تلجرام / فيسبوك / X لما حد يشارك
لينك صفحة التطبيق https://dshdljfs-prog.github.io/-/app/<id>/

بيشتغل من غير أي مكتبات غير Pillow. لو Pillow مش متسطّب، بيخرج بكويس
من غير ما يوقف باقي المولّدات (gen_seo.py بيكمّل بصورة الأيقونة).

التشغيل: python3 scripts/gen_og.py
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "og")
FONT_BOLD = os.path.join(ROOT, "assets", "Cairo-Bold.ttf")
FONT_BLACK = os.path.join(ROOT, "assets", "Cairo-Black.ttf")

W, H = 1200, 630

GOLD = (245, 196, 81)
WHITE = (248, 244, 234)
MUTED = (184, 174, 156)
BG_TOP = (11, 10, 9)
BG_BOT = (23, 20, 16)

# الحروف المسموح بيها في الرسم: عربي + لاتيني + أرقام ورموز عادية.
# الإيموجي بتتشال لأن الخط مفيهوش glyphs ليها وبتطلع مربعات فاضية.
KEEP = re.compile(
    "[\u0020-\u007e\u00a0-\u00ff\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff"
    "\ufb50-\ufdff\ufe70-\ufeff\u200c\u200f\u2013\u2014\u00b7]"
)


def clean(s, limit=90):
    s = "".join(KEEP.findall(str(s or "")))
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > limit:
        s = s[: limit - 1].rstrip() + "…"
    return s


# خط Cairo (OFL) — بيتحمّل مرة واحدة لو مش موجود في assets/، عشان المولّد
# يشتغل في أي مكان من غير ما نحتاج نرفع ملفات خط في الريبو.
FONT_URLS = {
    "bold": "https://fonts.gstatic.com/s/cairo/v31/SLXgc1nY6HkvangtZmpQdkhzfH5lkSs2SgRjCAGMQ1z0hAc5W1Q.ttf",
    "black": "https://fonts.gstatic.com/s/cairo/v31/SLXgc1nY6HkvangtZmpQdkhzfH5lkSs2SgRjCAGMQ1z0hEk5W1Q.ttf",
}


def font_path(kind, local):
    if os.path.exists(local):
        return local
    import tempfile

    cached = os.path.join(tempfile.gettempdir(), "_og_" + os.path.basename(local))
    if os.path.exists(cached):
        return cached
    try:
        import urllib.request

        req = urllib.request.Request(FONT_URLS[kind], headers={"User-Agent": "boda-og/1.0"})
        with urllib.request.urlopen(req, timeout=25) as r:
            data = r.read()
        if len(data) > 20000:
            open(cached, "wb").write(data)
            return cached
    except Exception:
        pass
    return None


def load_fonts():
    from PIL import ImageFont

    def one(path, size):
        try:
            return ImageFont.truetype(path, size) if path else None
        except Exception:
            return None

    bold = font_path("bold", FONT_BOLD)
    black = font_path("black", FONT_BLACK)

    return (
        one(black, 76),   # اسم التطبيق
        one(bold, 30),    # الإصدار والحجم
        one(bold, 38),    # زر التحميل
        one(bold, 28),    # شعار المتجر
        one(bold, 26),    # اسم المطور
        one(bold, 24),    # سطر الموقع
    )


def gradient_bg():
    from PIL import Image

    im = Image.new("RGB", (1, H))
    px = im.load()
    for y in range(H):
        t = y / float(H - 1)
        px[0, y] = tuple(int(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3))
    return im.resize((W, H), Image.BILINEAR)


def add_glow(im):
    """هالة ذهبية خفيفة حوالين مكان الأيقونة."""
    from PIL import Image, ImageDraw, ImageFilter

    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((760, 60, 1260, 560), fill=52)
    glow = glow.filter(ImageFilter.GaussianBlur(90)).point(lambda v: int(v * 0.55))
    gold = Image.new("RGB", (W, H), GOLD)
    return Image.composite(gold, im, glow)


def frame(im):
    from PIL import ImageDraw

    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle((18, 18, W - 19, H - 19), radius=26, outline=(226, 178, 64, 130), width=2)
    d.rounded_rectangle((30, 30, W - 31, H - 31), radius=20, outline=(226, 178, 64, 45), width=1)
    return im


def load_icon(app):
    """أيقونة التطبيق من الريبو، أو من لينك، أو أيقونة المتجر كبديل."""
    from PIL import Image

    ic = (app.get("icon") or "").strip()
    cands = []
    if ic:
        if re.match(r"^https?://", ic):
            cands.append(("url", ic))
        else:
            cands.append(("file", os.path.join(ROOT, ic.lstrip("/"))))
    cands.append(("file", os.path.join(ROOT, "icon-512.png")))
    for kind, src in cands:
        try:
            if kind == "file" and os.path.exists(src):
                return Image.open(src).convert("RGBA")
            if kind == "url":
                import urllib.request

                req = urllib.request.Request(src, headers={"User-Agent": "boda-og/1.0"})
                with urllib.request.urlopen(req, timeout=20) as r:
                    return Image.open(io.BytesIO(r.read())).convert("RGBA")
        except Exception:
            continue
    return None


def rounded(im, radius):
    from PIL import Image, ImageDraw

    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, im.size[0] - 1, im.size[1] - 1), radius=radius, fill=255
    )
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def wrap(draw, text, font, max_w, max_lines=2):
    words = text.split(" ")
    lines, cur = [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        try:
            width = draw.textlength(trial, font=font, direction="rtl")
        except Exception:
            width = draw.textlength(trial, font=font)
        if width <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines:
                break
    if cur and len(lines) < max_lines:
        lines.append(cur)
    if len(lines) == max_lines:
        last = lines[-1]
        while last and draw.textlength(last + "…", font=font, direction="rtl") > max_w:
            last = last[:-1]
        if last != lines[-1]:
            lines[-1] = last.rstrip() + "…"
    return lines[:max_lines]


def dev_label(app):
    """اسم المطور: الاسم المتسجل، وإلا الجزء اللي قبل @ — الإيميل الكامل مبيظهرش."""
    name = str(app.get("devName") or "").strip()
    if not name:
        raw = str(app.get("dev") or "").strip()
        name = raw.split("@", 1)[0] if raw else ""
    return clean(name, 46)


def card(app, fonts):
    from PIL import Image, ImageDraw

    name_font, small_font, cta_font, brand_font, dev_font, url_font = fonts
    im = gradient_bg()
    im = add_glow(im)
    im = frame(im)
    d = ImageDraw.Draw(im, "RGBA")

    # مكان الأيقونة (يمين الكارت)
    ix0, iy0, ibox = 826, 155, 320
    d.rounded_rectangle((ix0, iy0, ix0 + ibox, iy0 + ibox), radius=64, fill=(255, 255, 255, 18))
    d.rounded_rectangle((ix0, iy0, ix0 + ibox, iy0 + ibox), radius=64, outline=(245, 196, 81, 190), width=3)
    icon = load_icon(app)
    if icon is not None:
        art = icon.copy()
        art.thumbnail((ibox - 46, ibox - 46), Image.LANCZOS)
        art = rounded(art, 30)
        im.paste(art, (ix0 + (ibox - art.size[0]) // 2, iy0 + (ibox - art.size[1]) // 2), art)

    right = 776  # الحد اليمين لعمود النص (RTL)

    # شعار المتجر
    if brand_font is not None:
        d.text((right, 88), clean("متجر بوده المكسيكي", 40), font=brand_font, fill=GOLD,
               anchor="ra", direction="rtl")
        d.rounded_rectangle((right - 96, 136, right, 141), radius=3, fill=(245, 196, 81, 150))

    # اسم التطبيق
    y = 168
    name = clean(app.get("name") or "تطبيق", 70) or "تطبيق"
    if name_font is not None:
        for line in wrap(d, name, name_font, right - 64):
            d.text((right, y), line, font=name_font, fill=WHITE, anchor="ra", direction="rtl")
            y += 94

    # الإصدار والحجم
    bits = []
    if app.get("ver"):
        bits.append("v" + clean(app.get("ver"), 12))
    if app.get("size"):
        bits.append(clean(app.get("size"), 18))
    if bits and small_font is not None:
        d.text((right, y + 6), " · ".join(bits), font=small_font, fill=MUTED, anchor="ra", direction="rtl")
        y += 52

    # اسم المطور (لو الطلب فيه اسم — لو مفيش، مفيش سطر أصلاً)
    dev = dev_label(app)
    if dev and dev_font is not None:
        d.text((right, y + 8), "المطور: " + dev, font=dev_font, fill=(206, 196, 176),
               anchor="ra", direction="rtl")

    # زر التحميل
    bw, bh, bx = 340, 90, right - 340
    by = 462
    d.rounded_rectangle((bx, by, bx + bw, by + bh), radius=20, fill=GOLD)
    d.rounded_rectangle((bx, by, bx + bw, by + bh), radius=20, outline=(255, 255, 255, 60), width=2)
    if cta_font is not None:
        d.text((bx + bw // 2, by + bh // 2 - 2), clean("تحميل APK", 20), font=cta_font,
               fill=(27, 20, 7), anchor="mm", direction="rtl")

    # سطر الموقع
    if url_font is not None:
        d.text((64, H - 60), "dshdljfs-prog.github.io", font=url_font, fill=(126, 117, 103))

    return im


def main():
    try:
        from PIL import Image  # noqa: F401
    except Exception:
        print("Pillow مش متسطّب — تخطينا صور المعاينة (الصفحات هتستخدم الأيقونة)")
        return 0

    data = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))
    apps = [a for a in data.get("apps", []) if a.get("id")]
    os.makedirs(OUT_DIR, exist_ok=True)
    fonts = load_fonts()

    made, failed = 0, 0
    keep = set()
    for a in apps:
        aid = a["id"]
        keep.add(aid + ".jpg")
        try:
            im = card(a, fonts)
            im.convert("RGB").save(
                os.path.join(OUT_DIR, aid + ".jpg"), "JPEG", quality=86, optimize=True, progressive=True
            )
            made += 1
        except Exception as e:
            failed += 1
            print("فشل كارت %s: %s" % (aid, e))

    for f in os.listdir(OUT_DIR):
        if f.endswith(".jpg") and f not in keep:
            os.remove(os.path.join(OUT_DIR, f))

    print("صور معاينة: %d اتعملت، %d فشلت" % (made, failed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
