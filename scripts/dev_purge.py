#!/usr/bin/env python3
# -*- coding: utf-8 -*-
#
# ملاحظة مقصودة (مش عطل): مسح ملفات الرفع المؤقتة (قسم rmUp تحت) متوقف عن العمل
# لحد ما يبقى فيه مفتاح مسح من سيرفر الملفات محفوظ في الريبو باسم UPLOAD_DEL_KEY.
# من غير المفتاح السكربت بيسيب كل حاجة زي ما هي: مفيش أي ملف بيتمسح و rmUp بيفضل
# زي ما هو. ده اختيار متعمد: بقائنا على ملف مؤقت 7 أيام أهون من مسح ملف غلط.
# اللي شغال فعلاً هنا هو مسح الإصدارات (releases) للتطبيقات اللي اتشالت.
"""
بيمسح إصدارات التطبيقات اللي اتشالت من المتجر، وكمان ملفات الرفع المؤقتة بتاعتها.

1) الإصدارات: أي إصدار تاجه app-<id> والـid مش موجود في الكتالوج → يمسح الإصدار والتاج.
2) ملفات الرفع: أي مسار متسجّل في rmUp (اللي اللوحة بتحطه لما مدير يحذف تطبيق) → يطلب من
   سيرفر الملفات يمسحه، وبعد ما يتمسح بيشيله من rmUp ويكتب data.json.

قواعد أمان:
- مفيش تخمين: مش بنمسح أي ملف مش مكتوب بالاسم في rmUp.
- الـworkflow مش بيمسح غير روابط سيرفر الملفات المعروف.
- لو data.json مش مقروء أو الكتالوج فاضي → وقوف تام من غير أي مسح.
- لو السيرفر رفض (401/403) المسار بيفضل في rmUp لحد ما ينجح، مفيش ضياع.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

REPO = os.environ.get("REPO") or os.environ.get("GITHUB_REPOSITORY", "")
TOKEN = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN", "")
DRY = os.environ.get("DRY", "") in ("1", "true", "yes")
UP_KEY = os.environ.get("UPLOAD_KEY", "")
API = "https://api.github.com"
TAG_RE = re.compile(r"^app-(.+)$")
UP_HOST = "boda-devfiles.bod01276461885.workers.dev"


def gh(method, url, data=None, ok=(200, 201, 204)):
    h = {
        "Authorization": "Bearer " + TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "boda-dev-purge",
    }
    if data is not None:
        h["Content-Type"] = "application/json"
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


def load_data():
    with open("data.json", "r", encoding="utf-8") as fh:
        d = json.load(fh)
    apps = d.get("apps")
    if not isinstance(apps, list) or not apps:
        # حماية: لو الملف مش مقروء أو الكتالوج فاضي، منمسحش أي حاجة
        raise SystemExit("data.json مش مقروء أو الكتالوج فاضي — وقفت من غير ما أمسح أي حاجة")
    return d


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


def del_upload(path):
    """بيطلب من سيرفر الملفات يمسح ملف. بيرجع True لو الملف مش موجود خلاص."""
    if UP_HOST not in path:
        print("مش رابط سيرفر الملفات — سيبه: %s" % path[:80], file=sys.stderr)
        return False
    if not UP_KEY:
        print("مفيش مفتاح UPLOAD_KEY — سيبت الملف زي ما هو", file=sys.stderr)
        return False
    req = urllib.request.Request(path, method="DELETE", headers={
        "Authorization": "Bearer " + UP_KEY,
        "User-Agent": "Mozilla/5.0 (compatible; boda-dev-purge)",
    })
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status in (200, 202, 204)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return True  # اتمسح خلاص أو انتهت مدته
        print("السيرفر رفض مسح %s (رمز %d)" % (path[-40:], e.code), file=sys.stderr)
        return False
    except Exception as e:
        print("فشل مسح %s: %s" % (path[-40:], e), file=sys.stderr)
        return False


def save_data(d):
    body = json.dumps(d, ensure_ascii=False, indent=1)
    st, cur = gh("GET", "%s/repos/%s/contents/data.json?ref=main" % (API, REPO))
    sha = cur.get("sha")
    if not sha:
        print("مش لاقي sha لـ data.json", file=sys.stderr)
        return False
    import base64
    payload = json.dumps({
        "message": "تنظيف ملفات الرفع المؤقتة",
        "content": base64.b64encode(body.encode("utf-8")).decode(),
        "sha": sha,
        "branch": "main",
    }).encode()
    st, _ = gh("PUT", "%s/repos/%s/contents/data.json" % (API, REPO), payload)
    return st in (200, 201)


def main():
    if not REPO or not TOKEN:
        print("مفيش REPO أو TOKEN", file=sys.stderr)
        return 1
    d = load_data()
    ids = {str(a.get("id") or "") for a in d.get("apps") or [] if a.get("id")}
    print("التطبيقات في الكتالوج: %d" % len(ids))

    # 1) الإصدارات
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

    # 2) ملفات الرفع المؤقتة (rmUp بس)
    rm_up = [str(x) for x in (d.get("rmUp") or []) if x]
    print("ملفات مطلوب مسحها: %d" % len(rm_up))
    if not rm_up:
        return 0
    if DRY:
        for p in rm_up:
            print("[dry] هيمسح الملف %s" % p[:100])
        return 0
    left = []
    for p in rm_up:
        if del_upload(p):
            print("اتمسح الملف %s" % p[-50:])
        else:
            left.append(p)
    if len(left) != len(rm_up):
        d["rmUp"] = left
        if save_data(d):
            print("اتحدّث data.json — فاضل %d ملف" % len(left))
        else:
            print("فشل تحديث data.json — rmUp زي ما هو", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
