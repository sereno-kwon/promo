# Rubi Supply Promo (promo.rubisupply.com)

루비서플라이 거래처용 월별 프로모션 페이지입니다. bike.rubiworkshop.com/promotion/(sereno-kwon/bike)과 같은 구조, 같은 스타일로 만들었고, 소비자용 빌드 크레딧 대신 거래처가 대상 모델을 발주할 때 대상 부품 브랜드 발주에 쓰는 **딜러 크레딧**으로 바꿨습니다.

- 정적 사이트, 빌드 도구 없이 그대로 배포됩니다. 한국어 본문은 HTML에 들어 있어 자바스크립트 없이도 읽힙니다.
- 서체와 모양은 bike.rubiworkshop.com `assets/site.css`, `assets/site.js` 를 그대로 씁니다. 저쪽을 고치면 이쪽에도 복사합니다.

## 구조

```
index.html             이달의 거래처 프로모션 (빌드 결과물, 직접 고치지 않음)
data/promotion.json    프로모션 원본 (월, 기간, 하이라이트·포커스 모델, 모델별 딜러 크레딧, 대상 부품 브랜드, 발주 구성 예)
tools/promo_page.py    페이지 템플릿 (딜러 크레딧 설명, 사용 방법, 유의사항, FAQ, 문의 문구 포함)
tools/build.py         위 데이터로 index.html, sitemap.xml 을 다시 만듦
assets/site.css, site.js  bike.rubiworkshop.com 과 같은 공통 스타일·동작 (부품 확대 보기, 탭)
404.html, CNAME, robots.txt, sitemap.xml
```

## 섹션 (bike.rubiworkshop.com/promotion/ 과 같은 순서)

| 순서 | id | 내용 |
|---|---|---|
| 1 | `overview` | 히어로 사진, 월 배지, 제목, 딜러 크레딧 한 줄, 기간, 발주 문의 버튼 |
| 2 | | 안내 띠 |
| 3 | `models` | 하이라이트 빌드(사진 위 부품 번호, 확대 보기), 포커스 모델 카드, 모델별 딜러 크레딧 표 |
| 4 | `dealer-credit` | 딜러 크레딧이란, 큰 숫자 4개 |
| 5 | `how` | 사용 방법 5단계, 거래명세서 예시 |
| 6 | `brands` | 크레딧을 쓸 수 있는 부품 브랜드 |
| 7 | `examples` | 발주 구성 예 |
| 8 | `terms` | 유의사항 |
| 9 | `faq` | 자주 묻는 질문 |
| 10 | `contact` | 카카오톡, 전화(02-516-8465), rubisupply.com |

## 매달 바꾸는 법

`data/promotion.json` 만 고치고 `python3 tools/build.py` 를 실행한 뒤 main에 올립니다. (`--check` 는 반영 여부만 확인)

- 바꾸는 칸: month, monthLabel, period, periodShort, seo, hero, highlightHead, highlights, focus, rate, models, brandLine, brands, examples
- **딜러 크레딧**: 모델의 `base`(소비자가, 원) x `rate`(%)로 계산합니다. 모델에 `credit` 을 적으면 그 금액(정액)을 씁니다. 하이라이트·포커스 카드의 금액은 models 에서 같은 slug 의 금액을 가져옵니다.
- **하이라이트 빌드**: `highlights` 에 여러 개 넣을 수 있고, `parts`(x, y는 사진 기준 %, t 부품, s 브랜드, img 상세 사진)를 넣으면 사진 위 번호와 부품 목록이 생기며 누르면 확대 보기로 열립니다. 형식은 bike 의 promotion.json 과 같아서 룩북 빌드를 그대로 옮겨 올 수 있습니다.
- **링크**: 모델과 하이라이트의 `href` 에 브랜드 사이트나 rubisupply.com 상품 주소를 넣습니다. 비우면 링크 없이 나옵니다.
- **발주 문의 버튼**: 기본은 루비서플라이 카카오톡 채널입니다. `order` 에 주문 페이지 주소(예: rubisupply.com 프로모션 주문 페이지)를 넣으면 모든 발주 문의 버튼이 그곳으로 갑니다.
- **예시와 비공개**: `sample` 이 true 이면 맨 위에 빨간 예시 안내 띠가 나오고 검색 노출을 막습니다. 실제 프로모션을 올릴 때 false 로 바꿉니다. 프로모션이 없는 달은 `active` 를 false 로 두면 검색 노출을 멈추고 sitemap 에서 빠집니다.
- 딜러 크레딧 설명, 사용 방법, 유의사항, FAQ 문구는 매달 같으므로 `tools/promo_page.py` 의 `TERMS`, `FAQ`, `STEPS` 에 있습니다. 조건이 달라지면 거기를 고칩니다.

## 지금 들어 있는 내용 (2026-12-09, 예시)

화면 구성을 보여드리기 위한 예시입니다(`sample: true`). 하이라이트는 bike.rubiworkshop.com 12월 프로모션의 크러스트 스투피드 투어리스트, 몰튼 SST 와이드 룩북 빌드 사진과 부품을 옮겼고, 대상 모델과 소비자가는 bike.rubiworkshop.com 라인업(data/models.json) 기준, 크레딧 비율 5%와 TSR 9 정액 30만원은 임의로 넣은 숫자입니다.

## 검색 최적화

- 머리에 대표 주소(canonical), 설명, Open Graph와 트위터 카드, 구조화 데이터(WebPage, BreadcrumbList, FAQPage, Organization)가 들어 있습니다.
- `sitemap.xml`, `robots.txt` 가 루트에 있습니다. 예시이거나 프로모션이 없는 달에는 sitemap 이 비고 페이지가 noindex 가 됩니다.
- 네이버 서치어드바이저, 구글 서치 콘솔 소유 확인 메타 태그는 `tools/promo_page.py` 머리의 안내 주석 자리에 붙인 뒤 빌드합니다.
- 구글 애널리틱스는 아직 넣지 않았습니다. `assets/site.js` 의 이벤트는 `GA_ID` 가 없으면 아무것도 보내지 않습니다.

## 배포

GitHub Pages(main 루트) 또는 Cloudflare Pages에 이 저장소를 연결하고, 빌드 명령 없이 루트 폴더를 그대로 배포합니다. 도메인은 `promo.rubisupply.com`(`CNAME`), rubisupply.com DNS에 CNAME 레코드를 추가합니다.
