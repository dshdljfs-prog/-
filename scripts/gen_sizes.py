#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد أحجام التطبيقات الحقيقية لمتجر بوده المكسيكي.

بيقرا data.json ويقيس حجم ملف التنزيل الفعلي لكل تطبيق:
  - لو الرابط ملف داخل المستودع (uploads/...) → حجم الملف نفسه على القرص
  - لو الرابط خارجي (http/https) → طلب HEAD/مقطع أوّل بايت ونقرا الحجم
    من Content-Range أو Content-Length، وبنسيب أي رد HTML أو صفحة وسيطة
    (يعني مفيش ملف حقيقي → التطبيق مالوش حجم، والسايت مش بيعرض رقم وهمي)

وبيكتب sizes.json:
  {"generated": "...", "sizes": {"<app id>": {"b": 463867, "src": "repo"}}}

بيشتغل من غير أي مكتبات خارجية. التشغيل: python3 scripts/gen_sizes.py
"""
import json
import os
import sys
import datetime
import urllib.request
import urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data.json")
OUT = os.path.join(ROOT, "sizes.json")
UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36")
FILE_EXT = (".apk", ".xapk", ".apks", ".zip", ".aab")


def log(msg):
    print(msg, flush=True)


def is_remote(url):
    return url.startswith("http://") or url.startswith("https://")


def probe_remote(url):
    """يرجّع (bytes, final_url) أو (None, سبب) لو مفيش ملف حقيقي."""
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "*/*",
        "Range": "bytes=0-0",
    })
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            final = r.geturl()
            ctype = (r.headers.get_content_type() or "").lower()
            clen = r.headers.get("Content-Length")
            crange = r.headers.get("Content-Range")
            status = getattr(r, "status", None) or r.getcode()
    except urllib.error.HTTPError as e:
        return None, "HTTP %s" % e.code
    except Exception as e:  # noqa: BLE001 - any network failure = unknown size
        return None, "%s: %s" % (type(e).__name__, e)

    path = final.split("?")[0].lower()
    looks_like_file = path.endswith(FILE_EXT)
    if ctype.startswith("text/") and not looks_like_file:
        return None, "رد %s مش ملف (%s)" % (ctype, final[:80])

    total = None
    if crange and "/" in crange:
        tail = crange.rsplit("/", 1)[1].strip()
        if tail.isdigit():
            total = int(tail)
    if total is None and clen and str(clen).strip().isdigit() and status == 200:
        total = int(clen)
    if not total:
        return None, "مفيش Content-Length (%s)" % final[:80]
    return total, final


def main():
    with open(DATA, encoding="utf-8") as f:
        data = json.load(f)
    apps = data.get("apps") or []
    sizes = {}
    skipped = []

    for a in apps:
        aid = a.get("id")
        url = (a.get("url") or "").strip()
        if not aid:
            continue
        if not url:
            skipped.append((aid, "مفيش رابط تنزيل"))
            continue
        if is_remote(url):
            b, info = probe_remote(url)
            if b:
                sizes[aid] = {"b": int(b), "src": "url"}
                log("OK   %-14s %10d bytes  %s" % (aid, b, info[:90]))
            else:
                skipped.append((aid, info))
                log("SKIP %-14s %s" % (aid, info))
            continue
        local = os.path.join(ROOT, url.lstrip("/"))
        if os.path.isfile(local):
            b = os.path.getsize(local)
            if b > 0:
                sizes[aid] = {"b": int(b), "src": "repo"}
                log("OK   %-14s %10d bytes  %s" % (aid, b, url))
            else:
                skipped.append((aid, "الملف فاضي"))
                log("SKIP %-14s ملف فاضي: %s" % (aid, url))
        else:
            skipped.append((aid, "الملف مش موجود في المستودع: %s" % url))
            log("SKIP %-14s مش موجود: %s" % (aid, url))

    payload = {
        "generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sizes": dict(sorted(sizes.items())),
    }

    old = None
    if os.path.isfile(OUT):
        try:
            with open(OUT, encoding="utf-8") as f:
                old = json.load(f)
        except Exception:  # noqa: BLE001
            old = None
    same = bool(old) and old.get("sizes") == payload["sizes"]

    if not same:
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=1, sort_keys=False)
            f.write("\n")
        log("اتكتب sizes.json — %d تطبيق بحجم معروف من %d" % (len(sizes), len(apps)))
    else:
        log("الأحجام زي ما هي — مش هيتكتب ملف جديد (%d من %d)" % (len(sizes), len(apps)))
    if skipped:
        log("تطبيقات من غير حجم معروف: " + ", ".join("%s (%s)" % (i, r) for i, r in skipped))
    return 0


if __name__ == "__main__":
    sys.exit(main())
