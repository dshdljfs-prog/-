#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد صفحات البحث لمتجر بوده المكسيكي.

بيقرا data.json ويطلّع:
  - app/<id>/index.html  صفحة ثابتة لكل تطبيق (عنوان، وصف، صور، بيانات منظمة، رابط تحميل)
  - sitemap.xml          خريطة الموقع
  - تحديث قسم التطبيقات في index.html بين العلامات SEO:APPS-LIST / SEO:APPS-LD

التطبيقات اللي في seo-noindex.txt أو اسمها فيه "مهكر/مود" بتتعمل بصفحة noindex
وبتتشال من الخريطة ومن قايمة الرئيسية.

بيشتغل من غير أي مكتبات خارجية. التشغيل: python3 scripts/gen_seo.py
"""
import json
import os
import re
import html
import datetime
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://dshdljfs-prog.github.io/-/"
SITE_NAME = "متجر بوده المكسيكي"
AUTHOR = "بوده المكسيكي"
MOD_RE = re.compile(r"مهكر|مود|modded|mod apk", re.I)

def load_sizes():
    try:
        with io_open(os.path.join(ROOT, "sizes.json")) as f:
            return json.load(f).get("sizes") or {}
    except Exception:
        return {}


def io_open(path):
    return open(path, encoding="utf-8")


SIZES = load_sizes()


ABOUT_IMAGES = [
    ("photos/boda-street.jpg", "بوده المكسيكي — الصورة الرسمية",
     "بوده المكسيكي مطوّر تطبيقات أندرويد وصاحب متجر بوده المكسيكي"),
    ("photos/boda-face.jpg", "بوده المكسيكي — صورة قريبة",
     "بوده المكسيكي مطوّر تطبيقات أندرويد وصاحب متجر بوده المكسيكي"),
    ("photos/boda-brand.jpg", "بوده المكسيكي — الشعار",
     "بوده المكسيكي بشعار بوده المكسيكي وعلم المكسيك"),
]


def about_images_xml():
    """صور صفحة about.html لخريطة الموقع (image sitemap)."""
    out = []
    for path, title, caption in ABOUT_IMAGES:
        out.append(
            "<image:image><image:loc>%s%s</image:loc><image:title>%s</image:title>"
            "<image:caption>%s</image:caption></image:image>"
            % (BASE, path, html.escape(title), html.escape(caption))
        )
    return "".join(out)


def human_size(b):
    try:
        n = int(b)
    except Exception:
        return ""
    if n <= 0:
        return ""
    if n >= 1048576:
        return ("%.1f" % (n / 1048576.0)).rstrip("0").rstrip(".") + " ميجابايت"
    if n >= 1024:
        return str(int(round(n / 1024.0))) + " كيلوبايت"
    return str(n) + " بايت"


def size_of(aid):
    e = SIZES.get(aid)
    if isinstance(e, dict):
        e = e.get("b")
    return human_size(e)



def esc(s):
    return html.escape(str(s or ""), quote=True)


def txt(s):
    return html.escape(str(s or ""), quote=False)


def absu(u):
    u = (u or "").strip()
    if not u:
        return ""
    if re.match(r"^https?://", u):
        return u
    return BASE + u.lstrip("/")


def is_http(u):
    return bool(re.match(r"^https?://", (u or "").strip()))


def plain(desc):
    s = re.sub(r"[ \t]+", " ", str(desc or ""))
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def clip(s, n):
    s = plain(s)
    if len(s) <= n:
        return s
    cut = s[:n]
    if " " in cut:
        cut = cut[: cut.rfind(" ")]
    return cut + "…"


def iso_date(ms):
    try:
        return datetime.datetime.utcfromtimestamp(int(ms) / 1000).strftime("%Y-%m-%d")
    except Exception:
        return datetime.date.today().strftime("%Y-%m-%d")


def paras(desc):
    out = []
    for block in re.split(r"\n\s*\n|\n", str(desc or "")):
        b = block.strip()
        if b:
            out.append("<p>%s</p>" % txt(b))
    return "\n".join(out)


CAT_MAP = {
    "تطبيقات": "UtilitiesApplication",
    "ألعاب": "GameApplication",
    "أدوات": "UtilitiesApplication",
    "شروحات": "EducationalApplication",
    "مدفوعة": "BusinessApplication",
}

STYLE = """
:root{--bg:#fff;--card:#fff;--tx:#161616;--mut:#6b7280;--bd:#e5e7eb;--soft:#f5f5f7;--a:#9b3fc4;--g:linear-gradient(90deg,#9b3fc4,#e0506a);--top:#121214}
@media (prefers-color-scheme:dark){:root{--bg:#0e0e12;--card:#17171d;--tx:#f1f1f4;--mut:#a0a3b1;--bd:#2a2a33;--soft:#22222b}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--tx);font-family:"Segoe UI",Tahoma,Arial,sans-serif;line-height:1.8}
a{color:var(--a)}
.top{background:var(--top);border-bottom:3px solid var(--a);padding:10px 16px}
.top .in{max-width:900px;margin:0 auto;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
.top a.brand{color:#fff;text-decoration:none;font-weight:700;font-size:1.05rem}
.top a.brand img{height:32px;vertical-align:middle;border-radius:8px;background:#0b0d0b;padding:2px;margin-inline-end:8px}
.top .lnk a{color:#e9d5ff;text-decoration:none;margin-inline-start:14px;font-size:.95rem}
main{max-width:900px;margin:0 auto;padding:18px 16px 40px}
.crumb{font-size:.9rem;color:var(--mut);margin:6px 0 14px}
.crumb a{color:var(--mut);text-decoration:none}
.hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:1px solid var(--bd);background:var(--card);border-radius:18px;padding:16px;margin-bottom:18px}
.hero img.ic{width:96px;height:96px;object-fit:contain;border-radius:18px;background:var(--soft);padding:6px;flex:0 0 auto}
.hero h1{margin:0 0 6px;font-size:1.5rem;line-height:1.4}
.hero .sub{margin:0;color:var(--mut);font-size:.95rem}.hero .dev{margin:0 0 6px;color:var(--a);font-size:.95rem}.hero .dev b{font-weight:700}
.tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.tag{background:var(--soft);border:1px solid var(--bd);border-radius:99px;padding:2px 12px;font-size:.85rem;color:var(--mut)}
.btn{display:inline-block;background:var(--g);color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:12px 26px;margin:6px 0}
.btn.alt{background:var(--soft);color:var(--tx);border:1px solid var(--bd);font-weight:600;padding:10px 20px}
.lead{font-size:1.05rem;background:var(--soft);border-inline-start:4px solid var(--a);border-radius:10px;padding:10px 14px}
section.block{border:1px solid var(--bd);background:var(--card);border-radius:16px;padding:16px;margin:16px 0}
section.block h2{font-size:1.15rem;margin:0 0 10px}
.desc p{margin:0 0 10px}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.shots img{width:100%;border-radius:12px;border:1px solid var(--bd);display:block}
.rel{display:flex;gap:10px;flex-wrap:wrap}
.rel a{display:flex;align-items:center;gap:8px;border:1px solid var(--bd);border-radius:12px;padding:8px 12px;text-decoration:none;color:var(--tx);background:var(--soft);font-size:.95rem}
.rel a img{width:32px;height:32px;border-radius:8px;object-fit:contain;background:#fff}
.dlbox{position:relative;overflow:hidden;border:1px solid rgba(226,178,64,.4);border-radius:18px;padding:16px;margin:14px 0 8px;background:linear-gradient(180deg,#171512,#0c0b0a 70%);box-shadow:0 12px 30px rgba(0,0,0,.28)}.dlbox:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(130% 90% at 50% -10%,rgba(245,196,81,.16),transparent 62%)}.dlbox .dlh{display:flex;align-items:center;gap:10px;margin-bottom:12px;position:relative}.dlbox .dli{width:42px;height:42px;flex:0 0 42px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(245,196,81,.2),rgba(245,196,81,.06));border:1px solid rgba(245,196,81,.35);color:#f5c451;font-size:1.1rem}.dlbox .dlh b{display:block;color:#f8f4ea;font-size:1.05rem}.dlbox .dlh small{display:block;color:#b8ae9c;font-size:.8rem;margin-top:2px}a.dlbtn{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;text-decoration:none;border-radius:14px;padding:15px 18px;font-weight:800;font-size:1.04rem;color:#1b1407;background:linear-gradient(135deg,#ffe08a,#eab52f 52%,#c9961a);box-shadow:0 10px 26px rgba(224,172,46,.3),inset 0 1px 0 rgba(255,255,255,.5)}a.dlbtn:hover{filter:brightness(1.04)}.dlbox .dlmeta{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:11px;position:relative}.dlbox .dlmeta .tag{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);color:#d6ccb8;font-size:.75rem}.dlbox .dlnote{margin-top:10px;text-align:center;font-size:.78rem;color:#9d9484;position:relative}.dlbox .dlnote a{color:#f5c451}.dlbox .pkgw{position:relative;margin-top:11px;border:1px solid rgba(246,196,83,.45);background:rgba(246,196,83,.10);border-radius:14px;padding:10px 12px;color:#f2e7cf;font-size:.83rem;line-height:1.75;text-align:start}.dlbox .pkgw b{color:#f6c453}
.perms{display:flex;flex-wrap:wrap;gap:8px}
.perms .tag{max-width:100%;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.5}
footer{border-top:1px solid var(--bd);margin-top:26px;padding:16px 0 0;color:var(--mut);font-size:.9rem}
footer a{color:var(--mut)}
"""


def dev_of(app):
    """اسم المطور اللي يظهر: الاسم المتسجل، وإلا الجزء اللي قبل @ من الإيميل.

    الإيميل الكامل مبيظهرش أبدًا — ده اسم مطور بيتعرض للناس، مش بيانات حساب.
    """
    name = str(app.get("devName") or "").strip()
    if name:
        return name
    raw = str(app.get("dev") or "").strip()
    if not raw:
        return ""
    if "@" in raw:
        raw = raw.split("@", 1)[0]
    return raw


def load_stats():
    try:
        with open(os.path.join(ROOT, "data.json"), encoding="utf-8") as f:
            return (json.load(f) or {}).get("stats") or {}
    except Exception:
        return {}


STATS = load_stats()
SCANS = os.path.join(ROOT, "scans")


def app_permissions(app):
    """الأذونات اللي التطبيق بيطلبها فعلاً — من سجل فحص الـAPK نفسه.

    بنطابق سجل الفحص برابط الملف (src) لأن اسم سجل الفحص هو رقم الطلب مش رقم التطبيق.
    مفيش سجل = مفيش قسم أذونات (مبنخمنش).
    """
    url = (app.get("src") or app.get("url") or "").strip()
    if not url or not os.path.isdir(SCANS):
        return []
    for fn in os.listdir(SCANS):
        if not fn.endswith(".json"):
            continue
        try:
            with open(os.path.join(SCANS, fn), encoding="utf-8") as f:
                d = json.load(f) or {}
        except Exception:
            continue
        if (d.get("url") or "").strip() != url:
            continue
        facts = d.get("facts") or {}
        why = {}
        for p in facts.get("dangerousPermissions") or []:
            if p.get("name"):
                why[p["name"]] = p.get("why") or ""
        out = []
        for perm in facts.get("permissions") or []:
            nm = str(perm)
            label = why.get(nm) or nm.replace("android.permission.", "")
            if label and label not in out:
                out.append(label)
        return out[:24]
    return []


def stats_html(aid):
    st = STATS.get(aid) or {}
    bits = []
    try:
        dl = int(st.get("dl") or 0)
    except Exception:
        dl = 0
    try:
        n = int(st.get("n") or 0)
        sm = float(st.get("s") or 0)
    except Exception:
        n, sm = 0, 0.0
    if dl > 0:
        bits.append('<span class="tag">%s تحميل</span>' % ("{:,}".format(dl)))
    if n > 0 and sm > 0:
        avg = sm / n
        bits.append('<span class="tag">★ %.1f من 5 (%s تقييم)</span>' % (avg, "{:,}".format(n)))
    return "".join(bits)


def og_image(aid, icon):
    """صورة الكارت اللي مولّدها gen_og.py لو موجودة، وإلا أيقونة التطبيق."""
    if os.path.exists(os.path.join(ROOT, "og", aid + ".jpg")):
        return BASE + "og/%s.jpg" % aid, True
    return icon, False


def page(app, related, noindex):
    aid = app["id"]
    name = app.get("name") or "تطبيق"
    cat = app.get("cat") or "تطبيقات"
    ver = app.get("ver") or ""
    size = app.get("size") or size_of(aid)
    desc = app.get("desc") or ""
    icon = absu(app.get("icon") or "icon-192.png")
    ogimg, ogbig = og_image(aid, icon)
    shots = [absu(s) for s in (app.get("shots") or []) if s]
    apk = absu(app.get("url") or "")
    url = BASE + "app/%s/" % aid
    date = iso_date(app.get("date"))
    title = ("%s — تحميل APK | %s" % (name, SITE_NAME)) if apk else ("%s | %s" % (name, SITE_NAME))
    dev = dev_of(app)
    mdesc = "تحميل %s %s من %s." % (name, ver, SITE_NAME)
    if dev:
        mdesc += " المطور: %s." % dev
    mdesc = clip(mdesc + " " + desc, 158)
    catmap = CAT_MAP.get(cat, "UtilitiesApplication")
    robots = "noindex,follow" if noindex else "index,follow,max-image-preview:large"

    ld = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": name,
        "url": url,
        "inLanguage": "ar",
        "operatingSystem": "Android",
        "applicationCategory": catmap,
        "description": clip(desc, 320),
        "image": icon,
        "datePublished": date,
        "author": {"@type": "Person", "name": dev or AUTHOR, "url": BASE + "about.html"},
        "publisher": {"@type": "Organization", "name": SITE_NAME, "url": BASE},
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EGP", "availability": "https://schema.org/InStock"},
    }
    if ver:
        ld["softwareVersion"] = ver
    if shots:
        ld["screenshot"] = shots[:4]
    if apk:
        ld["downloadUrl"] = apk
    crumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": cat, "item": BASE},
            {"@type": "ListItem", "position": 3, "name": name, "item": url},
        ],
    }

    rel_html = ""
    if related:
        items = []
        for r in related:
            ri = absu(r.get("icon") or "icon-192.png")
            items.append(
                '<a href="%s"><img src="%s" alt="%s" loading="lazy" width="32" height="32">%s</a>'
                % (BASE + "app/%s/" % r["id"], esc(ri), esc(r.get("name")), esc(r.get("name")))
            )
        rel_html = (
            '<section class="block"><h2>تطبيقات تانية من المتجر</h2><div class="rel">%s</div></section>'
            % "".join(items)
        )

    shots_html = ""
    if shots:
        shots_html = '<section class="block"><h2>صور من التطبيق</h2><div class="shots">%s</div></section>' % "".join(
            '<img src="%s" alt="%s — صورة %d" loading="lazy">' % (esc(s), esc(name), i + 1)
            for i, s in enumerate(shots[:12])
        )

    perms = app_permissions(app)
    perms_html = ""
    if perms:
        perms_html = '<section class="block"><h2>الأذونات اللي التطبيق بيطلبها</h2><div class="perms">%s</div><p class="sub" style="color:var(--mut);font-size:.85rem;margin:8px 0 0">الأذونات دي متقروءة من ملف التطبيق نفسه (APK) وقت الفحص.</p></section>' % "".join(
            '<span class="tag">%s</span>' % esc(x) for x in perms
        )

    whats = str(app.get("whatsNew") or "").strip()
    whats_html = ""
    if whats:
        whats_html = '<section class="block"><h2>ما الجديد في %s</h2><div class="desc">%s</div></section>' % (
            esc(ver or "الإصدار الأخير"), paras(whats)
        )

    meta_bits = ["القسم: %s" % cat]
    if ver:
        meta_bits.append("الإصدار: %s" % ver)
    if size:
        meta_bits.append("الحجم: %s" % size)
    meta_bits.append("تاريخ الإضافة: %s" % date)
    meta_line = " · ".join(meta_bits)
    dl_attr = ' rel="nofollow noopener"' if is_http(app.get("url")) else ""

    flip = PKG_FLIPS.get(aid)
    pkg_note = ""
    if flip:
        was = (" (%s)" % esc(str(app.get("prevVer") or "").strip())) if str(app.get("prevVer") or "").strip() else ""
        pkg_note = ('<div class="pkgw"><b>تنبيه قبل التحميل:</b> الإصدار %s بيتثبّت كتطبيق منفصل، '
                    'مش تحديث للنسخة القديمة%s. بيانات النسخة القديمة مش بتتنقل، '
                    'فسيبها متثبتة لحد ما تنقل اللي محتاجه.</div>' % (esc(ver or "الجديد"), was))

    return """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>{title}</title>
<meta name="description" content="{mdesc}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="{site}">
<meta property="og:locale" content="ar_AR">
<meta property="og:title" content="{name} — تحميل من {site}">
<meta property="og:description" content="{mdesc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{ogimg}">
{ogdims}<meta property="og:image:alt" content="{imgalt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{name} — تحميل من {site}">
<meta name="twitter:description" content="{mdesc}">
<meta name="twitter:image" content="{ogimg}">
<meta name="twitter:image:alt" content="{imgalt}">
<link rel="icon" href="{base}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="{base}icon-192.png">
<link rel="apple-touch-icon" href="{base}apple-touch-icon.png">
<script type="application/ld+json">{ld}</script>
<script type="application/ld+json">{crumb}</script>
<style>{style}</style>
</head>
<body>
<div class="top"><div class="in">
  <a class="brand" href="{base}"><img src="{base}icon-96.png" alt="{site}" width="32" height="32">{site}</a>
  <div class="lnk"><a href="{base}">الرئيسية</a><a href="{base}about.html">عن المتجر</a><a href="{base}app/{aid}/#download">تحميل</a></div>
</div></div>
<main>
  <nav class="crumb" aria-label="مسار التنقل"><a href="{base}">الرئيسية</a> › <a href="{base}">{cat}</a> › <span>{name}</span></nav>
  <div class="hero">
    <img class="ic" src="{icon}" alt="أيقونة {name}" width="96" height="96">
    <div style="min-width:0;flex:1">
      <h1>{name}</h1>
      {dev_html}
      <p class="sub">{meta_line}</p>
      <div class="tags"><span class="tag">{cat}</span>{ver_tag}{size_tag}<span class="tag">تحميل مباشر</span>{stats_tags}</div>
    </div>
  </div>
  <p class="lead">تحميل {name} {ver_txt} من {site} — صفحة التطبيق الرسمية على المتجر، فيها الوصف الكامل وصور التطبيق ورابط التحميل.</p>
  <div class="dlbox" id="download">
    <div class="dlh"><span class="dli">⬇</span><div><b>تحميل التطبيق</b><small>{name}{ver_txt_line}</small></div></div>
    <a class="dlbtn" href="{apk}"{dl_attr}>تحميل الآن{apk_ext}</a>
    {pkg_note}
    <div class="dlmeta">{ver_tag}{size_tag}<span class="tag">فحص مبدئي</span><span class="tag">رابط مباشر</span></div>
    <div class="dlnote">لو التحميل ما بدأش، <a href="{apk}"{dl_attr}>اضغط هنا</a></div>
  </div>
  <p><a class="btn alt" href="{base}#app={aid}">افتح التطبيق في المتجر</a></p>
  <section class="block desc"><h2>وصف {name}</h2>
{paras}
  </section>
  {whats_html}
  {shots_html}
  {perms_html}
  {rel_html}
  <footer>
    <p>{site} — تصميم تطبيقات ومواقع ومونتاج. صفحة {name} على <a href="{url}">{url}</a>. شوف كل التطبيقات من <a href="{base}">الصفحة الرئيسية</a> أو اقرأ <a href="{base}about.html">عن بوده المكسيكي</a>.</p>
  </footer>
</main>
</body>
</html>
""".format(
        title=esc(title), mdesc=esc(mdesc), url=url, base=BASE, site=SITE_NAME, robots=robots,
        name=esc(name), icon=esc(icon), aid=aid, cat=esc(cat), meta_line=esc(meta_line),
        ogimg=esc(ogimg), imgalt=esc("كارت تطبيق %s على %s" % (name, SITE_NAME)),
        ogdims=('<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n') if ogbig else "",
        dev_html=('<p class="dev">المطور: <b>%s</b></p>' % txt(dev)) if dev else "",
        ver_tag='<span class="tag">v%s</span>' % esc(ver) if ver else "",
        size_tag='<span class="tag">%s</span>' % esc(size) if size else "",
        ver_txt=esc(ver) if ver else "",
        ver_txt_line=(" — v" + esc(ver)) if ver else "",
        apk=esc(apk), apk_ext=" APK" if apk.lower().endswith(".apk") else "", dl_attr=dl_attr,
        paras=paras(desc), shots_html=shots_html, rel_html=rel_html,
        perms_html=perms_html, whats_html=whats_html, stats_tags=stats_html(aid),
        ld=json.dumps(ld, ensure_ascii=False), crumb=json.dumps(crumb, ensure_ascii=False),
        style=STYLE, pkg_note=pkg_note,
    )


SCAN_RECS = None


def load_scans():
    """سجلات الفحص في scans/ — كل سجل فيه facts.package للإصدار اللي اتحمّل وقتها."""
    out = []
    if not os.path.isdir(SCANS):
        return out
    for fn in sorted(os.listdir(SCANS)):
        if not fn.endswith(".json"):
            continue
        try:
            with io_open(os.path.join(SCANS, fn)) as f:
                r = json.load(f)
        except Exception:
            continue
        pkg = str((r.get("facts") or {}).get("package") or "").strip()
        if not pkg:
            continue
        out.append({"pkg": pkg, "at": int(r.get("at") or 0),
                    "url": str(r.get("url") or "").strip(),
                    "name": str(r.get("name") or "").strip()})
    return out


def pkg_flips(apps):
    """{app_id: {"from": <اسم الحزمة القديم>, "to": <اسم الحزمة الحالي>}}.

    التحديث اللي بيغيّر اسم الحزمة (package) مش تحديث: أندرويد بيعتبره تطبيق تاني،
    فبيتثبّت جنب القديم وبيانات القديم مش بتتنقل. بنستنتجها من سجلات الفحص نفسها:
    السجل اللي رابط ملفه هو ملف التطبيق الحالي = الحزمة الحالية، وأي سجل أقدم
    لنفس التطبيق بحزمة مختلفة = الحزمة اللي قبلها.
    """
    global SCAN_RECS
    if SCAN_RECS is None:
        SCAN_RECS = load_scans()
    flips = {}
    for a in apps:
        aid = a.get("id")
        if not aid:
            continue
        name = str(a.get("name") or "").strip()
        urls = {str(a.get("src") or "").strip(), str(a.get("url") or "").strip()}
        urls.discard("")
        mine, cur = [], None
        for s in SCAN_RECS:
            if s["url"] and s["url"] in urls and (not cur or s["at"] > cur["at"]):
                cur = s
            if name and s["name"] == name:
                mine.append(s)
        if not cur and mine:
            cur = max(mine, key=lambda s: s["at"])
        if not cur:
            continue
        older = [s for s in mine if s["at"] < cur["at"] and s["pkg"] != cur["pkg"]]
        if not older:
            continue
        older = max(older, key=lambda s: s["at"])
        flips[aid] = {"from": older["pkg"], "to": cur["pkg"]}
    return flips


def load_noindex():
    ids = set()
    p = os.path.join(ROOT, "seo-noindex.txt")
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#"):
                ids.add(line)
    return ids


def patch_index_html(apps):
    p = os.path.join(ROOT, "index.html")
    if not os.path.exists(p):
        return "index.html مش موجود"
    h = open(p, encoding="utf-8").read()
    items = "\n      ".join(
        '<li><a href="%sapp/%s/">%s</a> — %s</li>' % (BASE, a["id"], txt(a.get("name")), txt(a.get("cat") or ""))
        for a in apps
    )
    section = (
        "  <!-- SEO:APPS-LIST:START -->\n"
        '  <section id="allapps" style="max-width:1180px;margin:24px auto 0;padding:18px;border:1px solid var(--bd);border-radius:16px;background:var(--card)">\n'
        '    <h2 style="margin:0 0 8px;font-size:1.3rem">كل التطبيقات والألعاب في المتجر</h2>\n'
        '    <p style="margin:0 0 10px;color:var(--mut);font-size:.95rem">كل تطبيق له صفحة خاصة فيها الوصف الكامل والصور ورابط التحميل المباشر.</p>\n'
        '    <ul style="margin:0;padding-inline-start:20px;line-height:2">\n      '
        + items
        + "\n    </ul>\n  </section>\n"
        "  <!-- SEO:APPS-LIST:END -->"
    )
    ld = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "@id": BASE + "#apps",
        "name": "تطبيقات وألعاب متجر بوده المكسيكي",
        "numberOfItems": len(apps),
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": a.get("name"), "url": BASE + "app/%s/" % a["id"]}
            for i, a in enumerate(apps)
        ],
    }
    ld_block = '<!-- SEO:APPS-LD:START --><script type="application/ld+json">%s</script><!-- SEO:APPS-LD:END -->' % json.dumps(
        ld, ensure_ascii=False, separators=(",", ":")
    )
    if "<!-- SEO:APPS-LIST:START -->" not in h or "<!-- SEO:APPS-LIST:END -->" not in h:
        return "علامات SEO:APPS-LIST مش موجودة في index.html — القسم ماتحدّثش"
    new = re.sub(r"(?m)^[ \t]*<!-- SEO:APPS-LIST:START -->.*?<!-- SEO:APPS-LIST:END -->", lambda m: section, h, flags=re.S)
    new = re.sub(r"<!-- SEO:APPS-LD:START -->.*?<!-- SEO:APPS-LD:END -->", lambda m: ld_block, new, flags=re.S)
    if new == h:
        return "index.html زي ما هو (%d تطبيق)" % len(apps)
    open(p, "w", encoding="utf-8").write(new)
    return "index.html اتحدّث (%d تطبيق)" % len(apps)


PKG_FLIPS = {}


def main():
    global PKG_FLIPS
    data_path = os.path.join(ROOT, "data.json")
    D = json.load(open(data_path, encoding="utf-8"))
    apps = [a for a in D.get("apps", []) if a.get("id")]
    listed = set(load_noindex())

    def noindex(a):
        return a["id"] in listed or bool(MOD_RE.search("%s %s" % (a.get("name", ""), a.get("desc", ""))))

    hidden = {a["id"] for a in apps if noindex(a)}
    public = [a for a in apps if a["id"] not in hidden]

    by_cat = {}
    for a in public:
        by_cat.setdefault(a.get("cat") or "", []).append(a)

    PKG_FLIPS = pkg_flips(apps)
    with open(os.path.join(ROOT, "pkg-flips.json"), "w", encoding="utf-8") as f:
        json.dump(PKG_FLIPS, f, ensure_ascii=False, indent=1, sort_keys=True)

    app_dir = os.path.join(ROOT, "app")
    os.makedirs(app_dir, exist_ok=True)
    keep = set()
    for a in apps:
        aid = a["id"]
        keep.add(aid)
        rel = [x for x in by_cat.get(a.get("cat") or "", []) if x["id"] != aid][:6]
        if len(rel) < 3:
            rel += [x for x in public if x["id"] != aid and x not in rel][: 3 - len(rel)]
        d = os.path.join(app_dir, aid)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(page(a, rel, aid in hidden))

    removed = 0
    for name in os.listdir(app_dir):
        full = os.path.join(app_dir, name)
        if os.path.isdir(full) and name not in keep:
            shutil.rmtree(full)
            removed += 1

    today = datetime.date.today().strftime("%Y-%m-%d")
    # صور صفحة «عن بوده المكسيكي» — بتتضاف كـ image:image عشان جوجل يفهرسها
    about_url = "<loc>%sabout.html</loc><lastmod>%s</lastmod><priority>0.8</priority>" % (BASE, today) + about_images_xml()
    urls = [
        "<loc>%s</loc><lastmod>%s</lastmod><priority>1.0</priority>" % (BASE, today),
        about_url,
    ]
    for a in public:
        urls.append("<loc>%sapp/%s/</loc><lastmod>%s</lastmod><priority>0.7</priority>" % (BASE, a["id"], iso_date(a.get("date"))))
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    sm += "\n".join("<url>%s</url>" % u for u in urls) + "\n</urlset>\n"
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sm)

    msg = patch_index_html(public)
    print("صفحات: %d (منهم %d noindex) | خريطة: %d رابط | %s | صفحات قديمة اتمسحت: %d"
          % (len(apps), len(hidden), len(urls), msg, removed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
