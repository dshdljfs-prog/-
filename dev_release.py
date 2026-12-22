#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيحوّل روابط ملفات التطبيقات اللي على سيرفر الرفع (boda-devfiles) لأصول على GitHub Releases.
الملف بيتنزّل على السيرفر (مش على جهاز صاحب المتجر)، بيترفع كـ asset على release خاص بالتطبيق،
وبعدها الرابط في data.json بيتغيّر لرابط الأصل. لو حصل أي خطأ في تطبيق، الباقي بيكمّل.
"""
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

REPO = os.environ.get("REPO") or os.environ.get("GITHUB_REPOSITORY", "")
TOKEN = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN", "")
API = "https://api.github.com"
UPLOADS = "https://uploads.github.com"
WORKER_PREFIX = "https://boda-devfiles.bod01276461885.workers.dev/f/"


def gh(method, url, data=None, headers=None, timeout=600):
    h = {
        "Authorization": "Bearer " + TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "boda-dev-release",
    }
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        body = r.read()
        try:
            return r.status, json.loads(body.decode() or "{}")
        except Exception:
            return r.status, {}


def download(url, path):
    # سيرفر الرفع (Cloudflare) بيرفض الطلبات اللي من غير User-Agent بتاع متصفح
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
    })
    with urllib.request.urlopen(req, timeout=900) as r, open(path, "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)
    return os.path.getsize(path)


def safe(s, n=90):
    out = "".join(c if (c.isalnum() or c in "-_.") else "_" for c in str(s))
    return out[:n] or "app.apk"


def apply_moves(moves):
    """بيحدّث روابط الملفات في data.json على المستودع مباشرة (commit عبر API)."""
    for attempt in range(8):
        try:
            st, cur = gh("GET", "%s/repos/%s/contents/data.json?ref=main" % (API, REPO))
        except Exception as e:
            print("تعذّر قراءة data.json: %s" % e, file=sys.stderr)
            time.sleep(3)
            continue
        raw = base64.b64decode(cur.get("content") or "")
        try:
            d = json.loads(raw.decode("utf-8"))
        except Exception as e:
            print("data.json مش مقروء: %s" % e, file=sys.stderr)
            time.sleep(3)
            continue
        hit = 0
        for app in d.get("apps") or []:
            m = moves.get(app.get("id"))
            if m and str(app.get("url") or "").startswith(WORKER_PREFIX):
                app.update(m)
                hit += 1
        if not hit:
            print("data.json محدّث بالفعل")
            return True
        payload = json.dumps({
            "message": "Dev releases: نقل ملفات المطورين إلى GitHub Releases",
            "content": base64.b64encode(json.dumps(d, ensure_ascii=False, indent=1).encode("utf-8")).decode(),
            "sha": cur.get("sha"),
            "branch": "main",
        }).encode("utf-8")
        try:
            gh("PUT", "%s/repos/%s/contents/data.json" % (API, REPO), payload, {"Content-Type": "application/json"})
            print("data.json اتحدّث — %d تطبيق" % hit)
            return True
        except urllib.error.HTTPError as e:
            print("محاولة %d فشلت: %s" % (attempt + 1, e), file=sys.stderr)
            time.sleep(4)
        except Exception as e:
            print("محاولة %d فشلت: %s" % (attempt + 1, e), file=sys.stderr)
            time.sleep(4)
    return False


def main():
    if not REPO or not TOKEN:
        print("مفيش REPO أو TOKEN", file=sys.stderr)
        return 1
    with open("data.json", encoding="utf-8") as f:
        d = json.load(f)
    apps = d.get("apps") or []
    changed = 0
    failed = 0
    moves = {}
    for app in apps:
        url = app.get("url") or ""
        if not url.startswith(WORKER_PREFIX):
            continue
        aid = app.get("id") or "app"
        raw_name = urllib.parse.unquote(url.rsplit("/", 1)[-1]) or "app.apk"
        local = "/tmp/%s.apk" % safe(aid, 40)
        try:
            size = download(url, local)
        except Exception as e:
            print("تعذّر تنزيل %s: %s" % (aid, e), file=sys.stderr)
            failed += 1
            continue
        tag = "app-" + safe(aid, 40)
        rel = None
        try:
            st, rel = gh("POST", "%s/repos/%s/releases" % (API, REPO), json.dumps({
                "tag_name": tag,
                "name": (app.get("name") or aid)[:120],
                "body": "ملف تطبيق من لوحة المطورين — %s" % aid,
                "draft": False,
                "prerelease": False,
            }).encode("utf-8"), {"Content-Type": "application/json"})
        except urllib.error.HTTPError as e:
            if e.code == 422:
                st, rel = gh("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
            else:
                print("تعذّر إنشاء الإصدار %s: %s" % (aid, e), file=sys.stderr)
                failed += 1
                continue
        except Exception as e:
            print("تعذّر إنشاء الإصدار %s: %s" % (aid, e), file=sys.stderr)
            failed += 1
            continue
        asset_name = safe(aid + "-" + raw_name, 120)
        # التحديث: بنشيل الأصول القديمة من إصدار نفس التطبيق الأول، عشان النسخة القديمة
        # ماتفضلش متاحة والجديدة تاخد مكانها. لو المسح فشل بنكمّل عادي — الرفع بيرجع 422
        # وبنسيب الرابط القديم بدل ما نكسر التطبيق.
        try:
            st, listing = gh("GET", "%s/repos/%s/releases/%s/assets" % (API, REPO, rel["id"]))
            for old_a in (listing if isinstance(listing, list) else []):
                oid = old_a.get("id")
                if not oid:
                    continue
                gh("DELETE", "%s/repos/%s/releases/assets/%s" % (API, REPO, oid))
                print("اتمسح الأصل القديم %s" % (old_a.get("name") or oid))
        except Exception as e:
            print("تعذّر مسح الأصول القديمة لـ %s: %s" % (aid, e), file=sys.stderr)
        try:
            # بنرفع الملف كـ stream من غير ما نحمّله كله في الذاكرة (مهم للملفات الكبيرة)
            with open(local, "rb") as fh:
                st, asset = gh(
                    "POST",
                    "%s/repos/%s/releases/%s/assets?name=%s" % (UPLOADS, REPO, rel["id"], urllib.parse.quote(asset_name)),
                    fh,
                    {"Content-Type": "application/vnd.android.package-archive",
                     "Content-Length": str(os.path.getsize(local))},
                )
        except urllib.error.HTTPError as e:
            if e.code == 422:  # الأصل موجود بالفعل — بنجيب رابطه
                st, listing = gh("GET", "%s/repos/%s/releases/%s/assets" % (API, REPO, rel["id"]))
                asset = None
                for a in listing if isinstance(listing, list) else []:
                    if a.get("name") == asset_name:
                        asset = a
                        break
                if not asset:
                    print("الأصل موجود بس مش لاقيه: %s" % aid, file=sys.stderr)
                    failed += 1
                    continue
            else:
                print("تعذّر رفع الأصل %s: %s" % (aid, e), file=sys.stderr)
                failed += 1
                continue
        except Exception as e:
            print("تعذّر رفع الأصل %s: %s" % (aid, e), file=sys.stderr)
            failed += 1
            continue
        app["url"] = asset.get("browser_download_url") or url
        app["size"] = ("%.1f" % (size / 1048576.0)).rstrip("0").rstrip(".") + " ميجابايت"
        app["asset"] = asset_name
        moves[aid] = {"url": app["url"], "size": app["size"], "asset": asset_name}
        changed += 1
        print("اتنقل %s → %s (%d بايت)" % (aid, app["url"], size))
        try:
            os.remove(local)
        except OSError:
            pass
    if moves:
        # بنحدّث data.json من خلال GitHub API (بيتجنّب تعارض الدفع مع بقية الوركفلوات)
        if not apply_moves(moves):
            failed += 1
    else:
        print("مفيش ملفات محتاجة نقل")
    if failed:
        print("فشل %d تطبيق" % failed, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
