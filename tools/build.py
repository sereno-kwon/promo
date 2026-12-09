#!/usr/bin/env python3
"""promo.rubisupply.com builder.

data/promotion.json 하나를 원본으로 삼아 아래를 다시 씁니다 (bike.rubiworkshop.com tools/build.py 의 프로모션 부분과 같음).
  - index.html   이달의 거래처 프로모션 (tools/promo_page.py 템플릿)
  - sitemap.xml  프로모션이 공개(active true, sample false)일 때만 루트 주소를 넣음

사용법: python3 tools/build.py          # 다시 쓰기
        python3 tools/build.py --check  # 바뀔 내용이 있으면 실패 (CI 용)
"""
import datetime
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import promo_page  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sitemap(p):
    urls = ""
    if promo_page.indexable(p):
        day = datetime.date.today().isoformat()
        urls = f"""
  <url>
    <loc>{promo_page.URL}</loc>
    <lastmod>{day}</lastmod>
    <changefreq>weekly</changefreq>
  </url>"""
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}
</urlset>
"""


def main():
    check = "--check" in sys.argv
    p = json.loads((ROOT / "data/promotion.json").read_text(encoding="utf-8"))
    out = {"index.html": promo_page.render(p)}
    sm = ROOT / "sitemap.xml"
    old_sm = sm.read_text(encoding="utf-8") if sm.exists() else ""
    new_sm = sitemap(p)
    # 내용이 같으면 날짜만 바뀐 sitemap 은 쓰지 않음
    strip = lambda s: "\n".join(l for l in s.splitlines() if "<lastmod>" not in l)
    if strip(old_sm) != strip(new_sm):
        out["sitemap.xml"] = new_sm
    changed = []
    for name, text in out.items():
        f = ROOT / name
        if not f.exists() or f.read_text(encoding="utf-8") != text:
            changed.append(name)
            if not check:
                f.write_text(text, encoding="utf-8")
    if check and changed:
        print("다시 빌드가 필요합니다:", ", ".join(changed))
        sys.exit(1)
    print("바뀐 파일:", ", ".join(changed) if changed else "없음")


if __name__ == "__main__":
    main()
