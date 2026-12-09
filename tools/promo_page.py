# -*- coding: utf-8 -*-
"""Monthly dealer promotion (build credit) page for promo.rubisupply.com.

bike.rubiworkshop.com/promotion/ (sereno-kwon/bike tools/promotion_page.py) 를 거래처용으로 옮긴 템플릿입니다.
bike 프로모션을 프레임셋으로만 운영하던 구조(2026-11-29 판, bike 커밋 37500ca)를 따릅니다:
히어로, 안내 띠, 하이라이트 모델(프레임셋 카드 하나), 포커스 모델, 프레임셋별 빌드 크레딧 표, 빌드 크레딧 설명,
사용 방법, 대상 부품 브랜드, 빌드 구성 예, 유의사항, 자주 묻는 질문, 문의.

거래처가 대상 프레임셋을 발주하면, 그 프레임셋에 올릴 대상 브랜드 부품 발주에 쓸 수 있는 빌드 크레딧을 드립니다.
크레딧은 프레임셋 소비자가 x rate(%)이고, 모델에 credit 을 적으면 정액입니다.
매달 바뀌는 것은 data/promotion.json 이고, 빌드 크레딧 설명, 사용 방법, 유의사항, FAQ 문구는 이 파일에 있습니다.
"""
import hashlib
import html
import json
import pathlib

SITE = "https://promo.rubisupply.com"
URL = SITE + "/"
ROOT = pathlib.Path(__file__).resolve().parent.parent

TEL = "02-516-8465"
KAKAO = "https://pf.kakao.com/_NFnBj/chat"
SUPPLY = "https://rubisupply.com/"
INSTA = "https://www.instagram.com/rubi.supply/"
ASK = KAKAO  # 모든 '발주 문의' 버튼이 가는 곳. 주문 페이지가 생기면 data/promotion.json 의 order 로 바꿈

ORG = {
    "@type": "Organization", "@id": "https://rubisupply.com/#org", "name": "루비서플라이", "alternateName": "Rubi Supply",
    "url": SUPPLY, "telephone": TEL, "slogan": "Your Business Peloton",
    "parentOrganization": {"@type": "Organization", "name": "루비컴퍼니", "alternateName": "Rubi Company"},
    "sameAs": [INSTA],
}


# ---------------------------------------------------------------- helpers (bike tools/model_page.py 와 같음)

def a(s):
    return html.escape(str(s), quote=True)


def absu(src):
    return SITE + src if src.startswith("/") else src


def img(i, lazy=True, extra=""):
    if not i:
        return ""
    wh = f' width="{i["w"]}" height="{i["h"]}"' if i.get("w") and i.get("h") else ""
    style = f' style="object-position:{a(i["pos"])}"' if i.get("pos") else ""
    load = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    ref = ' referrerpolicy="no-referrer"' if i["src"].startswith("http") else ""
    return f'<img src="{a(i["src"])}" alt="{a(i.get("alt", ""))}"{wh}{style}{load}{ref}{extra}>'


def plate(i, cls="plate", lazy=True):
    return f'<figure class="{cls}">{img(i, lazy)}</figure>'


def ext(href):
    return ' target="_blank" rel="noopener"' if str(href).startswith("http") else ""


def btn(label, href, solid=False, consult=False):
    cls = "btn solid" if solid else "btn"
    dc = " data-consult" if consult else ""
    return f'<a class="{cls}" href="{a(href)}"{dc}{ext(href)}>{label}</a>'


def asset(path):
    """Shared asset URL with a content hash, so a changed site.css/site.js is not served stale from cache."""
    return f"{path}?v={hashlib.sha1((ROOT / path.lstrip('/')).read_bytes()).hexdigest()[:8]}"


def won(n):
    return f"{n:,}원"


def man(n):
    return f"{n // 10000:,}만원" if n % 10000 == 0 else won(n)


def ask(p):
    return p.get("order") or ASK


# ---------------------------------------------------------------- credit

def credit(m, p):
    """Fixed credit if the model has one, otherwise frameset price (소비자가) x rate (%)."""
    if m.get("credit"):
        return m["credit"]
    return m["frame"] * p["rate"] // 100


def resolve(p):
    """Copy each model's credit onto the highlight and focus cards (same slug)."""
    by_slug = {m["slug"]: m for m in p["models"]}
    for m in [p["highlight"]] + p["focus"]:
        src = by_slug[m["slug"]]
        m["credit"] = credit(src, p)
        m["byRate"] = not src.get("credit")
    return p


def by_rate(p):
    return any(not m.get("credit") for m in p["models"])


def max_credit(p):
    return max(credit(m, p) for m in p["models"])


def fixed_models(p):
    return [m for m in p["models"] if m.get("credit")]


def faq(p):
    if by_rate(p):
        rule = (f"대상 프레임셋 소비자가의 {p['rate']}%입니다. 사이즈나 사양에 따라 프레임 가격이 달라지면 크레딧도 같은 비율로 정해집니다. "
                "정해진 금액으로 드리는 모델은 표에 따로 적어 두었습니다.")
    else:
        rule = "모델마다 정해진 금액입니다. 대상 모델 섹션의 프레임셋별 빌드 크레딧 표에서 확인하실 수 있습니다."
    return [(q, rule if ans == "CREDIT_RULE" else ans) for q, ans in FAQ]


# ---------------------------------------------------------------- fixed copy

TERMS = [
    "{period} 발주하고 입금이 확인된 주문에 적용됩니다.",
    "RATE:빌드 크레딧은 대상 프레임셋 소비자가의 {rate}%입니다. 표의 금액은 시작 가격 기준이며, 사이즈와 사양에 따라 프레임 가격이 달라지면 크레딧도 함께 달라집니다. {fixed}",
    "루비서플라이와 거래 중인 사업자 거래처에만 적용됩니다. 소비자 개인 구매는 대상이 아닙니다.",
    "프레임셋 1대당 1회, 그 프레임셋과 함께 발주하는 대상 브랜드 부품에만 사용하실 수 있습니다.",
    "대상 브랜드 부품의 거래처 공급가에서 차감됩니다. 운임, 다른 브랜드 제품, 의류와 용품에는 사용하실 수 없습니다.",
    "발주를 확정할 때 한 번에 사용하며, 남은 금액은 소멸합니다. 현금 환급, 다음 발주로의 이월은 되지 않습니다.",
    "크레딧을 넘는 금액은 거래처 공급가로 결제하시면 됩니다.",
    "다른 거래처 프로모션, 프리오더 혜택과 중복 적용되지 않습니다.",
    "출고 뒤 프레임셋을 반품하시는 경우, 크레딧으로 받으신 부품은 거래처 공급가로 정산됩니다.",
    "재고 상황에 따라 대상 프레임셋과 부품, 혜택이 기간 중 바뀌거나 일찍 마감될 수 있습니다.",
]

FAQ = [
    ("크레딧 금액은 어떻게 정해지나요?", "CREDIT_RULE"),
    ("빌드 크레딧은 추가 할인과 무엇이 다른가요?",
     "프레임셋 공급가는 그대로이고, 크레딧 금액만큼 그 프레임셋에 올릴 대상 브랜드 부품을 더 좋은 것으로 고르실 수 있습니다. 거래명세서에는 부품이 공급가로 적히고, 아래에 빌드 크레딧이 따로 차감되어 받으시는 혜택이 그대로 보입니다."),
    ("완성차도 대상인가요?",
     "이번 프로모션은 프레임셋만 대상입니다. 프레임셋과 함께 대상 브랜드 부품을 고르시면 되고, 헤드셋이나 페달처럼 한두 가지만 넣으셔도 크레딧 안에서 사용하실 수 있습니다."),
    ("고객 주문이 아닌 매장 재고로 들여도 되나요?",
     "됩니다. 고객 빌드, 전시용 빌드, 매장 재고 모두 같은 조건입니다."),
    ("크레딧을 다 쓰지 못하면 어떻게 되나요?",
     "발주를 확정할 때 한 번에 사용하는 방식이라 남은 금액은 소멸합니다. 담당자가 크레딧에 맞춰 부품 구성을 함께 정해 드립니다."),
    ("크레딧보다 많은 부품을 넣고 싶어요.",
     "크레딧을 넘는 금액만 거래처 공급가로 더하시면 됩니다."),
    ("다른 브랜드 제품에도 쓸 수 있나요?",
     "빌드 크레딧은 이달의 대상 부품 브랜드에만 사용하실 수 있습니다. 그 밖의 제품은 평소 조건으로 함께 발주해 주세요."),
    ("아직 루비서플라이 거래처가 아닌데 참여할 수 있나요?",
     f"거래처 등록을 마치시면 같은 조건으로 참여하실 수 있습니다. {TEL} 또는 카카오톡 채널로 문의해 주세요."),
]

STEPS = [
    ("발주 문의", "카카오톡 채널이나 전화로 관심 프레임셋과 수량을 알려주세요. 이달 프로모션 대상인지 함께 확인해 드립니다."),
    ("프레임셋, 사이즈 확정", "대상 프레임셋과 사이즈, 컬러를 정합니다. 이때 그 프레임셋의 빌드 크레딧 금액이 정해집니다."),
    ("부품 고르기", "대상 브랜드 부품 가운데 크레딧 안에서 그 프레임셋에 올릴 부품을 고릅니다. 빌드 구성 예를 참고하셔도 좋습니다.",
     (SUPPLY, "루비서플라이 제품 보기")),
    ("거래명세서 확인", "프레임셋과 부품은 거래처 공급가로 적히고, 아래에 빌드 크레딧이 따로 차감됩니다. 크레딧을 넘는 금액만 더해집니다."),
    ("입금, 출고", "입금이 확인되면 강남 물류센터에서 검수 후 출고합니다."),
]

TABS = [("overview", "개요"), ("models", "대상 프레임셋"), ("build-credit", "빌드 크레딧"), ("how", "사용 방법"),
        ("brands", "대상 브랜드"), ("examples", "구성 예"), ("terms", "유의사항"), ("faq", "자주 묻는 질문")]


def step_link(s):
    if len(s) < 3:
        return ""
    href, label = s[2]
    return f'<a class="link" href="{a(href)}"{ext(href)} data-ga="promo-step">{label}</a>'


# ---------------------------------------------------------------- sections

def hero_line(p):
    return f'프레임 가격의 {p["rate"]}%를 빌드 크레딧으로' if by_rate(p) else f"빌드 크레딧 최대 {won(max_credit(p))}"


def sec_sample(p):
    if not p.get("sample"):
        return ""
    return """<div class="band" style="background:#b0303f">
    <div class="wrap">
      <p>지금 보이는 모델, 금액, 조건은 화면 구성을 보여드리기 위한 예시입니다. 실제 프로모션이 아닙니다.</p>
    </div>
  </div>"""


def sec_hero(p):
    h = p["hero"]
    y, mo = p["month"].split("-")
    return f"""<section id="overview" class="hero">
    <figure class="plate">{img(h["img"], lazy=False)}</figure>
    <div class="wrap hero-body">
      <div>
        <p class="eyebrow badge">Dealer Promotion <b>{y}. {int(mo)}</b></p>
        <h1>{h["title"]}<span class="sub">{h["sub"]}</span></h1>
        <p class="price">{hero_line(p)}<small>{p["period"]}</small></p>
      </div>
      <div>
        <p class="desc">{h["desc"]}</p>
        <div class="acts">
          {btn("발주 문의하기", ask(p), solid=True, consult=True)}
          {btn("대상 프레임셋 보기", "#models")}
        </div>
      </div>
    </div>
  </section>"""


def sec_band(p):
    return f"""<div class="band">
    <div class="wrap">
      <p>공급가는 그대로, 부품은 한 단계 위로. 루비서플라이 거래처에 드리는 {p["monthLabel"]} 혜택입니다.</p>
      <a class="link" href="#build-credit">빌드 크레딧 알아보기</a>
    </div>
  </div>"""


def model_card(m):
    """Focus card. Without href it is a plain card with no link."""
    href = m.get("href")
    tag, attrs = ("a", f' href="{a(href)}"{ext(href)} data-ga="promotion-{a(m["slug"])}"') if href else ("div", "")
    go = f'\n        <span class="go">{m.get("go", "모델 보기")}</span>' if href else ""
    return f"""<{tag} class="card"{attrs}>
        {plate(m["img"])}
        <p class="eyebrow">{m["brand"]}</p>
        <h3>{m["name"]}<span class="sub" style="font-size:inherit">{m["ko"]}</span></h3>
        <p>{m["desc"]}</p>
        <p class="credit"><span>빌드 크레딧</span>{won(m["credit"])}</p>{go}
      </{tag}>"""


def rate_tag(m, p):
    if not by_rate(p):
        return ""
    return f'<span class="ko">{"정액" if m.get("credit") else "프레임 가격의 " + str(p["rate"]) + "%"}</span>'


def hl_num(p, hl):
    if hl["byRate"]:
        return (f'<div class="num"><div class="k">빌드 크레딧, 프레임 가격의</div><div class="big">{p["rate"]}<small>%</small></div>'
                f'<div class="k">프레임셋 시작 가격 기준 {won(hl["credit"])}</div></div>')
    return f'<div class="num"><div class="k">빌드 크레딧</div><div class="big">{hl["credit"] // 10000}<small>만원</small></div></div>'


def focus_label(p):
    return p.get("focusLabel") or ("Focus Models" if len(p["focus"]) > 1 else "Focus Model")


def table_row(m, p):
    tier = f' <b>{a(m["tier"])}</b>' if m.get("tier") else ""
    name = f'<a href="{a(m["href"])}"{ext(m["href"])}>{m["name"]}</a>' if m.get("href") else m["name"]
    return (f'<tr><th scope="row">{name}{tier}<span class="ko">{m["ko"]}</span></th>'
            f'<td>{m["price"]}</td><td class="c">{won(credit(m, p))}{rate_tag(m, p)}</td></tr>')


def sec_models(p):
    hl = p["highlight"]
    href = hl.get("href") or "#models"
    focus = "\n      ".join(model_card(m) for m in p["focus"])
    rows = "\n          ".join(table_row(m, p) for m in p["models"])
    focus_block = f"""
    <div class="hd" style="margin-top:96px">
      <p class="eyebrow">{focus_label(p)}</p>
      <h2 class="title">{focus_label(p)}<span class="sub">함께 추천하는 프레임셋</span></h2>
    </div>
    <div class="cards two">
      {focus}
    </div>
""" if p["focus"] else ""
    return f"""<section id="models" class="wrap sec">
    <div class="hd">
      <p class="eyebrow">{p["monthLabel"]} Highlight Model</p>
      <h2 class="title">{hl["brand"]} {hl["name"]}<span class="sub">{p["monthLabel"]}의 하이라이트 모델, {hl["ko"]}</span></h2>
    </div>
    <a class="card promo-hl" href="{a(href)}"{ext(href)} data-ga="promotion-highlight">
      {plate(hl["img"])}
      <div>
        <p class="desc">{hl["desc"]}</p>
        {hl_num(p, hl)}
        <span class="go">{hl.get("go", "모델 보기")}</span>
      </div>
    </a>
{focus_block}
    <div class="hd" style="margin-top:96px">
      <p class="eyebrow">All Eligible Framesets</p>
      <h2 class="title">프레임셋별 빌드 크레딧<span class="sub">{p["period"]}</span></h2>
    </div>
    <div class="geo promo-table">
      <table>
        <thead><tr><th scope="col">프레임셋</th><th scope="col">{"기준 가격" if by_rate(p) else "시작 가격"}</th><th scope="col">빌드 크레딧</th></tr></thead>
        <tbody>
          {rows}
        </tbody>
      </table>
    </div>
    <p class="gnote">{table_note(p)}</p>
  </section>"""


def table_note(p):
    base = "가격은 프레임셋 소비자가 시작 가격 기준이며, 거래처 공급가는 담당자가 따로 안내해 드립니다."
    if by_rate(p):
        return (f"빌드 크레딧은 프레임셋 소비자가의 {p['rate']}%입니다. 사이즈와 사양에 따라 프레임 가격이 달라지면 크레딧도 함께 달라집니다. "
                f"{fixed_note(p)} {base}").replace("  ", " ").strip()
    return base


def fixed_note(p):
    f = fixed_models(p)
    if not f:
        return ""
    ko = [m["ko"] for m in f]
    names = ko[0] if len(ko) == 1 else ", ".join(ko[:-1]) + "와 " + ko[-1]
    amts = {credit(m, p) for m in f}
    amt = man(amts.pop()) + "으로" if len(amts) == 1 else "표에 적힌 금액으로"
    return f"{names}는 {amt} 정해져 있습니다."


def first_num(p):
    if by_rate(p):
        return f'<div class="num"><div class="big">{p["rate"]}<small>%</small></div><div class="k">프레임 가격 기준 빌드 크레딧</div></div>'
    return f'<div class="num"><div class="big">{max_credit(p) // 10000}<small>만원</small></div><div class="k">최대 빌드 크레딧</div></div>'


def sec_credit(p):
    n_brands = len(p["brands"])
    return f"""<section id="build-credit" class="wrap sec" style="padding-top:0">
    <div class="statement" style="align-items:start">
      <div class="hd" style="margin:0">
        <p class="eyebrow">Build Credit</p>
        <h2 class="title">Build Credit<span class="sub">빌드 크레딧이란</span></h2>
      </div>
      <div>
        <p class="desc">커스텀 빌드는 프레임 위에 무엇을 올리느냐로 완성됩니다. 루비서플라이가 공식 디스트리뷰터로 들여오는 {p.get("brandLine", "울프투스, 폴 컴포넌트, 화이트 인더스트리, MKS")} 같은 부품은 한 번 달면 오래 쓰는 부품들이고, 같은 프레임이라도 이 부품들이 자전거의 인상과 쓰임을 바꿉니다. 빌드 크레딧은 거래처에서 이달의 대상 프레임셋으로 빌드하실 때 그 선택을 조금 더 가볍게 해 드리기 위해 제안합니다. 함께 가면 더 멀리 갑니다.</p>
      </div>
    </div>
    <div class="nums four" style="margin-top:64px">
      {first_num(p)}
      <div class="num"><div class="big">{n_brands}<small>브랜드</small></div><div class="k">크레딧을 쓸 수 있는 부품 브랜드</div></div>
      <div class="num"><div class="big">1<small>대 1회</small></div><div class="k">프레임셋 1대당 한 번, 발주 확정 시 사용</div></div>
      <div class="num"><div class="big">{p["periodShort"].split("까지")[0]}<small>까지</small></div><div class="k">{p["period"]}</div></div>
    </div>
  </section>"""


def sec_how(p):
    items = "\n        ".join(
        f'<li><p class="n">{i:02d}</p><h3>{s[0]}</h3><p>{s[1]}</p>{step_link(s)}</li>' for i, s in enumerate(STEPS, 1))
    return f"""<section id="how" class="tint">
    <div class="wrap sec">
      <div class="hd">
        <p class="eyebrow">How It Works</p>
        <h2 class="title">How It Works<span class="sub">빌드 크레딧 사용 방법</span></h2>
        <p class="desc">발주 문의에서 출고까지, 빌드 크레딧은 이렇게 쓰입니다.</p>
      </div>
      <ol class="olist three">
        {items}
      </ol>
      <div class="quote-sheet" aria-label="거래명세서 예시">
        <p class="eyebrow">거래명세서 예시</p>
        <dl>
          <div><dt>대상 프레임셋</dt><dd>거래처 공급가</dd></div>
          <div><dt>대상 브랜드 부품</dt><dd>거래처 공급가</dd></div>
          <div><dt>그 밖의 제품</dt><dd>평소 조건</dd></div>
          <div class="minus"><dt>빌드 크레딧</dt><dd>&minus; 프레임셋별 크레딧 금액</dd></div>
          <div class="sum"><dt>입금 금액</dt><dd>합계 &minus; 빌드 크레딧</dd></div>
        </dl>
      </div>
    </div>
  </section>"""


def sec_brands(p):
    items = []
    for b in p["brands"]:
        lis = "".join(f"<li>{x}</li>" for x in b["items"])
        items.append(f'<div class="pkg"><p class="eyebrow">{b["ko"]}</p><h3>{b["name"]}</h3><ul>{lis}</ul></div>')
    items = "\n        ".join(items)
    return f"""<section id="brands" class="wrap sec">
    <div class="hd">
      <p class="eyebrow">Eligible Brands</p>
      <h2 class="title">Eligible Brands<span class="sub">크레딧을 쓸 수 있는 부품 브랜드</span></h2>
      <p class="desc">루비서플라이가 한국 공식 디스트리뷰터로 들여오는 컴포넌트 브랜드입니다. 거래처 공급가 기준으로 크레딧이 차감됩니다.</p>
    </div>
    <div class="pkgs four">
        {items}
    </div>
  </section>"""


def sec_examples(p):
    items = []
    for e in p["examples"]:
        lis = "".join(f"<li>{x}</li>" for x in e["items"])
        items.append(f'<div class="pkg"><p class="eyebrow">{e["eyebrow"]}</p><h3>{e["t"]}</h3><p>{e["p"]}</p><ul>{lis}</ul></div>')
    items = "\n        ".join(items)
    return f"""<section id="examples" class="tint">
    <div class="wrap sec">
      <div class="hd">
        <p class="eyebrow">Build Examples</p>
        <h2 class="title">Build Examples<span class="sub">이런 구성을 많이 고르십니다</span></h2>
        <p class="desc">고르기 어려우시면 아래 구성에서 시작해 보세요. 프레임셋과 사이즈, 매장 고객층에 맞춰 담당자가 금액과 조합을 함께 정해 드립니다.</p>
      </div>
      <div class="pkgs four">
        {items}
      </div>
    </div>
  </section>"""


def sec_terms(p):
    terms = [t[5:] if t.startswith("RATE:") else t for t in TERMS if by_rate(p) or not t.startswith("RATE:")]
    if not by_rate(p):
        terms.insert(1, "빌드 크레딧은 프레임셋마다 정해진 금액이며, 프레임셋별 빌드 크레딧 표에서 확인하실 수 있습니다.")
    items = "\n      ".join(f"<li>{t.format(period=p['period'], rate=p.get('rate', ''), fixed=fixed_note(p)).strip()}</li>" for t in terms if t)
    return f"""<section id="terms" class="wrap sec">
    <div class="hd">
      <p class="eyebrow">Terms</p>
      <h2 class="title">Terms<span class="sub">유의사항</span></h2>
    </div>
    <ol class="terms">
      {items}
    </ol>
  </section>"""


def sec_faq(p):
    items = "\n      ".join(f"<details><summary>{q}</summary><div class=\"body\">{ans}</div></details>" for q, ans in faq(p))
    return f"""<section id="faq" class="wrap sec" style="padding-top:0">
    <div class="hd">
      <p class="eyebrow">Before you ask</p>
      <h2 class="title">FAQ<span class="sub">자주 묻는 질문</span></h2>
    </div>
    <div class="acc">
      {items}
    </div>
  </section>"""


def sec_contact(p):
    return f"""<section id="contact" class="tint">
    <div class="wrap sec">
      <div class="hd">
        <p class="eyebrow">Contact</p>
        <h2 class="title">Order with Us<span class="sub">{p["monthLabel"]} 발주 문의</span></h2>
        <p class="desc">가장 편한 방법으로 연락 주세요. 이달 대상 프레임셋과 크레딧 금액, 거래처 공급가를 함께 안내해 드립니다.</p>
      </div>
      <div class="contact">
        <div><p class="eyebrow">KakaoTalk</p><h3>카카오톡 문의</h3><p>루비서플라이 카카오톡 채널에서 모델과 수량을 편하게 남겨 주세요.</p><a class="link" href="{KAKAO}" target="_blank" rel="noopener">카카오톡 채널</a></div>
        <div><p class="eyebrow">Call</p><h3>비즈니스 문의 {TEL}</h3><p>평일 업무 시간에 거래처 담당자가 받습니다.</p><a class="link" href="tel:{TEL.replace("-", "")}">전화 걸기</a></div>
        <div><p class="eyebrow">Online</p><h3>rubisupply.com</h3><p>거래처 전용 사이트에서 제품과 재고를 확인하실 수 있습니다.</p><a class="link" href="{SUPPLY}" target="_blank" rel="noopener">루비서플라이 바로가기</a></div>
      </div>
      <div class="acts" style="margin-top:36px">
        {btn("발주 문의하기", ask(p), solid=True, consult=True)}
        {btn("루비서플라이", SUPPLY)}
      </div>
    </div>
  </section>"""


# ---------------------------------------------------------------- head

def ld(p):
    graph = [
        {"@type": "WebPage", "@id": URL + "#webpage", "url": URL, "name": p["seo"]["title"],
         "description": p["seo"]["description"], "inLanguage": "ko-KR",
         "breadcrumb": {"@id": URL + "#breadcrumb"}, "publisher": {"@id": ORG["@id"]},
         "primaryImageOfPage": {"@type": "ImageObject", "url": absu(p["hero"]["img"]["src"])}},
        {"@type": "BreadcrumbList", "@id": URL + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Rubi Supply", "item": SUPPLY},
            {"@type": "ListItem", "position": 2, "name": "Dealer Promotion", "item": URL}]},
        {"@type": "FAQPage", "@id": URL + "#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faq(p)]},
        ORG,
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)


def tabs():
    return "\n      ".join(f'<a href="#{sid}"{" class=\"on\"" if sid == "overview" else ""}>{label}</a>' for sid, label in TABS)


def indexable(p):
    return bool(p.get("active")) and not p.get("sample")


def render(p):
    p = resolve(json.loads(json.dumps(p)))
    seo, og = p["seo"], p["hero"]["img"]
    robots = "index,follow,max-image-preview:large" if indexable(p) else "noindex,follow"
    body = "\n\n  ".join(x for x in [sec_hero(p), sec_band(p), sec_models(p), sec_credit(p), sec_how(p), sec_brands(p),
                                     sec_examples(p), sec_terms(p), sec_faq(p), sec_contact(p)] if x)
    sample = sec_sample(p)
    return f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<!-- 이 파일은 tools/build.py 가 data/promotion.json 으로 만듭니다. 직접 고치지 말고 JSON을 고친 뒤 빌드하세요. -->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{a(seo["title"])}</title>
<meta name="description" content="{a(seo["description"])}">
<link rel="canonical" href="{URL}">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#fafaf9">
<!-- 네이버 서치어드바이저, 구글 서치 콘솔 소유 확인 메타 태그는 이 자리에 붙여 넣습니다 -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="루비서플라이">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="{a(seo["ogTitle"])}">
<meta property="og:description" content="{a(seo["og"])}">
<meta property="og:image" content="{a(absu(og["src"]))}">
<meta property="og:image:width" content="{og["w"]}">
<meta property="og:image:height" content="{og["h"]}">
<meta property="og:image:alt" content="{a(og["alt"])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{a(seo["ogTitle"])}">
<meta name="twitter:description" content="{a(seo["og"])}">
<meta name="twitter:image" content="{a(absu(og["src"]))}">
<script type="application/ld+json">
{ld(p)}
</script>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="{asset("/assets/site.css")}">
</head>
<body data-model="promotion" style="--accent:#5b5d63">
<a class="skip" href="#main">본문으로 건너뛰기</a>

<header class="top">
  <div class="wrap">
    <a class="logo" href="/" aria-label="루비서플라이 Dealer Promotion">
      <span class="logo-word">Rubi Supply</span>
      <span class="logo-sub">Promo</span>
    </a>
    <nav class="gnav-top" aria-label="사이트">
      <a href="/" aria-current="page">이달의 프로모션</a>
      <a href="{SUPPLY}" class="opt">rubisupply.com</a>
    </nav>
  </div>
</header>

<nav class="modelbar" aria-label="Promotion">
  <div class="wrap">
    <span class="name">Promotion</span>
    <div class="tabs">
      {tabs()}
    </div>
    {btn("발주 문의하기", ask(p), consult=True)}
  </div>
</nav>

<main id="main">
  {sample}{chr(10) + "  " if sample else ""}{body}
</main>

<footer>
  <div class="wrap">
    <div><p class="eyebrow">루비서플라이</p><p>Your Business Peloton</p></div>
    <div><p class="eyebrow">비즈니스 문의</p><p style="user-select:all">{TEL}</p><p><a href="{KAKAO}" target="_blank" rel="noopener">카카오톡 채널</a></p></div>
    <div><p class="eyebrow">Online</p><p><a href="{SUPPLY}" target="_blank" rel="noopener">rubisupply.com</a></p><p><a href="{INSTA}" target="_blank" rel="noopener">@rubi.supply</a></p></div>
    <div class="copy">Rubi Supply · Rubi Company</div>
  </div>
</footer>

<script src="{asset("/assets/site.js")}" defer></script>
</body>
</html>
"""
