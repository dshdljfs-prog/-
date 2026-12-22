#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيمسح إصدارات التطبيقات اللي اتشالت من المتجر.

بيشتغل على أي تعديل في data.json: بيقرا قائمة التطبيقات اللي في الكتالوج،
وبيدور على أي إصدار (release) في المستودع اسمه app-<id> والـid بتاعه مش موجود
في الكتالوج، وبيمسح الإصدار والتاج بتاعه. كده التطبيق اللي بيتسحب من اللوحة
ملفه بيقف قابل للتحميل على طول، من غير ما حد يفتكر يمسحه بإيده.

بيشتغل كذلك يدويًا مع DRY=1 عشان يقول هيمسح إيه من غير ما يمسح.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request

REPO = os.environ.get("REPO") or os.environ.get("GITHUB_REPOSITORY", "")
TOKEN = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN", "")
DRY = os.environ.get("DRY", "") in ("1", "true", "yes")
API = "https://api.github.com"
TAG_RE = re.compile(r"^app-(.+)$")


def gh(method, url, data=None, ok=(200, 201, 204)):
    h = {
        "Authorization": "Bearer " + TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "boda-dev-purge",
    }
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            body = r.read()
            try:
                return r.status, json.loads(body.decode() or "{}")
            except Exception:
                return r.status, {}
    except urllib.error.HTTPError as e:
        if e.code in ok:
            return e.code, {}
        raise


def load_catalogue():
    with open("data.json", "r", encoding="utf-8") as fh:
        d = json.load(fh)
    apps = d.get("apps")
    if not isinstance(apps, list) or not apps:
        # حماية: لو الملف مش مقروء أو الكتالوج فاضي، منمسحش أي حاجة
        raise SystemExit("data.json مش مقروء أو الكتالوج فاضي — وقفت من غير ما أمسح أي حاجة")
    return {str(a.get("id") or "") for a in apps if a.get("id")}


def all_releases():
    out, page = [], 1
    while True:
        st, rel = gh("GET", "%s/repos/%s/releases?per_page=100&page=%d" % (API, REPO, page))
        if not rel:
            return out
        out.extend(rel)
        if len(rel) < 100:
            return out
        page += 1


def main():
    if not REPO or not TOKEN:
        print("مفيش REPO أو TOKEN", file=sys.stderr)
        return 1
    ids = load_catalogue()
    print("التطبيقات في الكتالوج: %d" % len(ids))
    releases = all_releases()
    print("الإصدارات في المستودع: %d" % len(releases))
    gone = 0
    for rel in releases:
        tag = str(rel.get("tag_name") or "")
        m = TAG_RE.match(tag)
        if not m:
            continue
        aid = m.group(1)
        if aid in ids:
            continue
        gone += 1
        if DRY:
            print("[dry] هيمسح الإصدار %s (id %s)" % (tag, aid))
            continue
        try:
            gh("DELETE", "%s/repos/%s/releases/%s" % (API, REPO, rel["id"]), ok=(204, 200, 404))
            print("اتمسح الإصدار %s (id %s)" % (tag, aid))
        except Exception as e:
            print("فشل مسح الإصدار %s: %s" % (tag, e), file=sys.stderr)
            continue
        try:
            gh("DELETE", "%s/repos/%s/git/refs/tags/%s" % (API, REPO, urllib.request.quote(tag, safe="")),
               ok=(204, 200, 404, 422))
            print("اتمسح التاج %s" % tag)
        except Exception as e:
            print("مسح الإصدار تم بس التاج %s فشل: %s" % (tag, e), file=sys.stderr)
    print(("هيمسح %d إصدار" if DRY else "اتمسح %d إصدار") % gone)
    return 0


if __name__ == "__main__":
    sys.exit(main())
