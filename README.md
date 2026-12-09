# Rubi Supply Promo (promo.rubisupply.com)

루비서플라이 거래처가 보는 프로모션 페이지입니다. 구조는 직원용 포털 my.rubiworkshop.com(sereno-kwon/my-rubi)과 같습니다. 첫 화면은 텍스트 목록이고, 프로모션을 누르면 화면 위로 상세 패널이 올라오며, 오른쪽에 오늘 날짜·시계, 마감 임박, 시작 예정, 문의 칸이 있습니다. 로그인은 없습니다.

## 화면

- **첫 화면 (`/`)**: Now(진행 중), Upcoming(시작 예정), Bookmark(지난 프로모션 폴더, 루비서플라이 사이트, 입고 소식, 블로그, 브랜드 사이트 폴더, 카카오톡, 인스타그램) 세 구역입니다. Now와 Upcoming은 `promos.js` 에 적은 날짜로 저절로 나뉘고, 마감일이 지난 프로모션은 지난 프로모션 폴더로 옮겨집니다.
- **키보드**: my.rubiworkshop.com과 같습니다. 아무 글자나 치면 검색, ↑↓로 고르고 Enter로 열기, 번호로 바로 열기, Esc로 뒤로, ⌘K(Ctrl+K)로 검색창.
- **검색**: 제목, 브랜드, 종류(프로모션·프리오더·재고 특가·런칭), 요약, 폴더 이름으로 찾습니다. 지난 프로모션과 브랜드 사이트도 함께 찾습니다.
- **상세 패널**: 종류·브랜드, 제목, 기간과 D-day, 요약, 조건 표, 본문, 링크 버튼, 아래에 카카오톡·전화 문의 버튼. **링크 복사**를 누르면 `promo.rubisupply.com/#프로모션id` 주소가 복사되고, 이 주소를 거래처에 보내면 그 프로모션이 바로 열립니다.
- **오른쪽 칸**: Closing soon(마감 `DUE_DAYS` 일 전부터, 기본 14일), Upcoming, Contact. 마감 임박은 목록과 상세에서도 골드색 D-day로 표시됩니다.
- **설정**: 다크·라이트, 최근 목록 비우기. 그 브라우저에만 저장됩니다.
- 날짜는 보는 사람 기기의 오늘을 기준으로 셉니다. 페이지를 열어 둔 채 자정이 지나면 구역을 다시 나눕니다.

## 프로모션 올리는 법

`promos.js` 의 `PROMO_LIST` 에 한 덩어리를 더하고 main에 올리면 1분 안팎으로 반영됩니다. 칸 설명은 파일 맨 위에 있습니다.

```js
{
  id: 'quoc-spring-2027',           // 주소 끝 이름, 영문 소문자와 -
  type: '프로모션',                  // 프로모션 · 프리오더 · 재고 특가 · 런칭
  brand: 'QUOC',
  title: 'QUOC 봄 시즌 프로모션',
  start: '2027-03-01',              // 비우면 바로 시작
  end: '2027-03-31',                // 비우면 상시
  summary: '한두 문장 요약',
  terms: [['대상', '…'], ['기간', '…']],
  body: ['본문 문단'],
  links: [{ label: '주문 페이지', url: 'https://rubisupply.com/…' }],
},
```

- 시작일이 대략일 때는 `start` 에 그 달 1일을 적고 `when: '2027년 1월 시작'` 처럼 보여줄 글을 함께 적습니다.
- 이미 연 프로모션을 고칠 때는 `id` 를 바꾸지 않습니다. 거래처에 보낸 링크가 그 이름을 씁니다.
- 고친 뒤 브라우저가 예전 파일을 쓰면 `index.html` 의 `promos.js?v=` 뒤 값을 바꿉니다(다른 파일도 같음).
- **이 리포지토리와 페이지는 공개입니다.** 거래처 공급가, 마진율, 매출 목표, 거래처 이름 같은 내부 숫자는 적지 않고, 상세 아래의 문의 안내로 담당자가 따로 알려 줍니다.

## 바로가기와 브랜드 사이트

`promos.js` 의 `PROMO_APPS` 입니다. my.rubiworkshop.com `apps.js` 와 같은 모양(`kind: 'link' | 'folder'`, `folder`, `group`)이고, 브랜드 사이트 목록은 포털 Brand 폴더의 루비 운영 사이트를 같은 순서로 옮겼습니다. 새 브랜드 사이트를 만들면 두 곳에 함께 한 줄씩 더합니다. 첫 화면 Bookmark 순서는 `PROMO_HOME` 에서 정합니다.

## 설정

`config.js`: 문의 전화(`TEL`), 카카오톡 채널(`KAKAO`), 사이트 주소, 마감 임박 기준 일수(`DUE_DAYS`). 헤더와 오른쪽 Contact 칸의 전화·카카오톡 주소는 `index.html` 에 그대로 적혀 있으니 바꿀 때 함께 바꿉니다.

## 검색엔진

거래처 조건이 담기는 페이지라 `index.html` 에 `noindex` 를 넣어 구글·네이버 검색에 올리지 않습니다. 카카오톡으로 링크를 보낼 때 미리보기가 나오도록 Open Graph 제목·설명은 넣어 두었습니다. 검색에 노출하려면 `noindex` 줄을 지우고 `sitemap.xml`·`robots.txt`, 구조화 데이터를 더하고, 자바스크립트 없이도 프로모션 본문이 보이도록 목록을 HTML에 미리 적어야 합니다.

## 배포

GitHub Pages(main 루트) + `CNAME`(promo.rubisupply.com), my.rubiworkshop.com과 같은 방식입니다. rubisupply.com DNS에 `promo` CNAME 레코드를 `sereno-kwon.github.io` 로 추가하고, 리포지토리 Settings → Pages에서 Enforce HTTPS를 켭니다.

## 파일

- `index.html`: 화면 뼈대, 헤더, 오른쪽 칸, 패널
- `config.js`: 문의 정보, 마감 임박 기준
- `promos.js`: 프로모션 목록, 바로가기, 첫 화면 구역
- `assets/shell.js`: 목록·검색·키보드·패널·오른쪽 칸 (my-rubi `assets/shell.js` 에서 로그인, NAS, 재고, 체크리스트를 뺀 판)
- `assets/rubi-type.css`, `assets/common.css`, `assets/text.css`: my-rubi와 같은 서체·색·목록 모양, 끝에 프로모션 상세 모양
