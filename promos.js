// Rubi Supply Promo 목록 (my.rubiworkshop.com 의 apps.js 와 같은 역할)
// 프로모션 하나 = 아래 PROMO_LIST 에 한 덩어리. 날짜만 맞게 적으면 첫 화면 구역이 저절로 바뀝니다.
//   시작일이 오늘보다 뒤      → Upcoming (예정)
//   시작일 ~ 마감일 사이       → Now (진행 중)
//   마감일이 지남              → Bookmark 의 '지난 프로모션' 폴더
//
// 칸
//   id      : 주소 끝에 붙는 이름 (promo.rubisupply.com/#id). 영문 소문자와 - 만
//   type    : 프로모션 · 프리오더 · 재고 특가 · 런칭 중 하나 (목록 오른쪽과 상세 위에 보임)
//   brand   : 브랜드 이름
//   title   : 목록에 보이는 제목
//   start   : 시작일 'YYYY-MM-DD' (비우면 바로 시작)
//   end     : 마감일 'YYYY-MM-DD' (비우면 마감 없음, 상시)
//   when    : 날짜 대신 보여줄 글 (예: '2027년 1월 시작'). 시작일이 대략일 때
//   summary : 상세 맨 위 한두 문장
//   terms   : 조건 표 [['항목', '내용'], ...]
//   body    : 본문 문단 ['…', '…']
//   links   : 버튼 [{ label: '주문 페이지', url: 'https://…' }]
//
// 거래처 공급가, 마진율, 매출 목표 같은 내부 숫자는 적지 않습니다 (공개 저장소, 공개 페이지).

window.PROMO_LIST = [
  {
    id: 'parlee-aptos',
    type: '런칭',
    brand: '팔리 사이클',
    title: '팔리 Aptos 딜러 프리오더',
    start: '2027-01-01',
    when: '2027년 1월 시작',
    summary: '팔리 사이클의 새 에어로 바이크 Aptos가 2027년 국내에 들어옵니다. 1월 딜러 프리오더를 시작으로 3월 데모 바이크가 입고됩니다.',
    terms: [
      ['모델', 'Aptos 프레임셋 (에어로 로드)'],
      ['일정', '2027년 1월 딜러 모집·프리오더 시작, 3월 데모 바이크 입고'],
      ['딜러', '지역별로 소수의 딜러와 함께 진행합니다'],
      ['조건', '가격표와 딜러 조건은 프리오더 오픈 때 안내합니다'],
    ],
    body: [
      '미리 관심을 남겨 주시면 가격표가 나오는 대로 먼저 연락드립니다.',
    ],
    links: [
      { label: '팔리 사이클 코리아', url: 'https://parleecycles.co.kr/' },
    ],
  },
  {
    id: 'crust-tw-order',
    type: '프리오더',
    brand: '크러스트 바이크',
    title: '크러스트 TW Order 프레임셋 프리오더',
    end: '2026-11-30',
    summary: '크러스트 바이크 대만 생산분 프레임셋의 거래처 프리오더입니다. 사이즈별 발주 수량 안에서 주문을 받았습니다.',
    terms: [
      ['입고', '2027년 상반기'],
      ['수량', '사이즈별 발주 수량까지, 주문이 들어올 때마다 남은 수량이 줄어듦'],
      ['혜택', '마감 전 주문 거래처 선오더 마진'],
    ],
    links: [
      { label: '주문 페이지', url: 'https://rubisupply.com/crust-preorder' },
      { label: '크러스트 바이크 코리아', url: 'https://crustbikes.co.kr/' },
    ],
  },
  {
    id: 'quoc-2027',
    type: '프리오더',
    brand: 'QUOC',
    title: 'QUOC 2027 슈즈 프리오더',
    end: '2026-10-31',
    summary: '2027년에 새로 들어오는 QUOC 슈즈 라인업의 거래처 프리오더입니다.',
    terms: [
      ['입고', '2027년 2월'],
      ['최소 주문', '모델별 10족'],
      ['혜택', '마감까지 주문한 거래처 추가 마진'],
    ],
    links: [
      { label: 'QUOC 코리아', url: 'https://quoc.rubiworkshop.com/' },
    ],
  },
];

// 프로모션이 아닌 줄 (my.rubiworkshop.com apps.js 와 같은 모양)
// kind  link: 새 탭 · folder: 그 자리에서 목록이 펼쳐짐 · builtin: 포털 안 패널
window.PROMO_APPS = [
  // Bookmark
  { id: 'archive',  title: '지난 프로모션', kind: 'folder', note: '마감된 프로모션 기록' },
  { id: 'site',     title: '루비서플라이',  kind: 'link', url: 'https://rubisupply.com/', note: '거래처 주문 사이트' },
  { id: 'arrivals', title: '입고 소식',     kind: 'link', url: 'https://rubisupply.com/new-arrivals', note: '새로 들어온 제품' },
  { id: 'blog',     title: '블로그',        kind: 'link', url: 'https://rubisupply.com/blog', note: '브랜드 이야기' },
  { id: 'brands',   title: '브랜드 사이트', kind: 'folder', note: '루비컴퍼니가 운영하는 브랜드 한국 사이트' },
  { id: 'kakao',    title: '카카오톡 문의', kind: 'link', url: 'https://pf.kakao.com/_NFnBj/chat', note: '루비서플라이 카카오톡 채널' },
  { id: 'insta',    title: 'Instagram',     kind: 'link', url: 'https://www.instagram.com/rubi.supply/', note: 'rubi.supply' },

  // 내장
  { id: 'settings', title: '설정', kind: 'builtin' },

  // 브랜드 사이트 (my.rubiworkshop.com apps.js 의 Brand 폴더 중 루비 운영 사이트, 같은 순서)
  { id: 'b-moulton',   folder: 'brands', group: '자전거', title: '몰튼',          kind: 'link', url: 'https://moultonbicycles.co.kr/' },
  { id: 'b-sst',       folder: 'brands', group: '자전거', title: '몰튼 SST WIDE', kind: 'link', url: 'https://sst.rubiworkshop.com/' },
  { id: 'b-crust',     folder: 'brands', group: '자전거', title: '크러스트',      kind: 'link', url: 'https://crustbikes.co.kr/' },
  { id: 'b-bastion',   folder: 'brands', group: '자전거', title: '바스티온',      kind: 'link', url: 'https://bastioncycles.co.kr/' },
  { id: 'b-parlee',    folder: 'brands', group: '자전거', title: '팔리',          kind: 'link', url: 'https://parleecycles.co.kr/' },
  { id: 'b-surly',     folder: 'brands', group: '자전거', title: '설리',          kind: 'link', url: 'https://surly.rubiworkshop.com/' },
  { id: 'b-tsubasa',   folder: 'brands', group: '자전거', title: '츠바사',        kind: 'link', url: 'https://tsubasabicycles.co.kr/' },

  { id: 'b-quoc',          folder: 'brands', group: '부품·액세서리', title: 'QUOC',            kind: 'link', url: 'https://quoc.rubiworkshop.com/' },
  { id: 'b-thm',           folder: 'brands', group: '부품·액세서리', title: 'THM',             kind: 'link', url: 'https://thm.rubiworkshop.com/' },
  { id: 'b-mks',           folder: 'brands', group: '부품·액세서리', title: 'MKS',             kind: 'link', url: 'https://mks.rubiworkshop.com/' },
  { id: 'b-carbonti',      folder: 'brands', group: '부품·액세서리', title: '카본티',          kind: 'link', url: 'https://carbonti.rubiworkshop.com/' },
  { id: 'b-gokiso',        folder: 'brands', group: '부품·액세서리', title: '고키소',          kind: 'link', url: 'https://gokiso.rubiworkshop.com/' },
  { id: 'b-paul',          folder: 'brands', group: '부품·액세서리', title: '폴 컴포넌트',      kind: 'link', url: 'https://paul.rubiworkshop.com/' },
  { id: 'b-whiteind',      folder: 'brands', group: '부품·액세서리', title: '화이트 인더스트리', kind: 'link', url: 'https://whiteind.rubiworkshop.com/' },
  { id: 'b-spurcycle',     folder: 'brands', group: '부품·액세서리', title: '스퍼사이클',      kind: 'link', url: 'https://spurcycle.rubiworkshop.com/' },
  { id: 'b-chrisking',     folder: 'brands', group: '부품·액세서리', title: '크리스킹',        kind: 'link', url: 'https://chrisking.rubiworkshop.com/' },
  { id: 'b-velocity',      folder: 'brands', group: '부품·액세서리', title: '벨로시티',        kind: 'link', url: 'https://velocity.rubiworkshop.com/' },
  { id: 'b-wolftooth',     folder: 'brands', group: '부품·액세서리', title: '울프투스',        kind: 'link', url: 'https://wolftooth.rubiworkshop.com/' },
  { id: 'b-cranebell',     folder: 'brands', group: '부품·액세서리', title: '크레인벨',        kind: 'link', url: 'https://cranebell.rubiworkshop.com/' },
  { id: 'b-growtac',       folder: 'brands', group: '부품·액세서리', title: '그로우택',        kind: 'link', url: 'https://growtac.rubiworkshop.com/' },
  { id: 'b-kingcage',      folder: 'brands', group: '부품·액세서리', title: '킹케이지',        kind: 'link', url: 'https://kingcage.rubiworkshop.com/' },
  { id: 'b-nissen',        folder: 'brands', group: '부품·액세서리', title: '니센',            kind: 'link', url: 'https://nissen.rubiworkshop.com/' },
  { id: 'b-schmolke',      folder: 'brands', group: '부품·액세서리', title: '쉬몰케',          kind: 'link', url: 'https://schmolke.rubiworkshop.com/' },
  { id: 'b-ultradynamico', folder: 'brands', group: '부품·액세서리', title: '울트라다이나미코', kind: 'link', url: 'https://ultradynamico.rubiworkshop.com/' },
  { id: 'b-extralite',     folder: 'brands', group: '부품·액세서리', title: '익스트라라이트',  kind: 'link', url: 'https://extralite.rubiworkshop.com/' },
];

// 첫 화면 구역. Now·Upcoming 은 날짜로 저절로 채워지고, Bookmark 는 아래 순서대로
window.PROMO_HOME = [
  { label: 'Now',      auto: 'now',  empty: '지금 진행 중인 프로모션이 없습니다. 새 프로모션이 열리면 이 자리에 올라옵니다.' },
  { label: 'Upcoming', auto: 'soon' },
  { label: 'Bookmark', ids: ['archive', 'site', 'arrivals', 'blog', 'brands', 'kakao', 'insta'] },
];
