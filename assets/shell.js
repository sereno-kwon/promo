// Rubi Supply Promo 텍스트 화면 (/)
// my.rubiworkshop.com assets/shell.js 와 같은 구조: 목록이 곧 인터페이스, 입력하면 걸러지고, 방향키로 고르고, Enter로 연다.
// 프로모션은 promos.js 의 PROMO_LIST, 그 밖의 줄(바로가기, 폴더)은 PROMO_APPS. 로그인은 없음 (공개 페이지)
(() => {
'use strict';

const CFG = window.PROMO_CONFIG || {};
const pad = n => String(n).padStart(2, '0');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const hasKo = t => /[가-힣]/.test(t);
const host = u => { try { return new URL(u, location.href).host.replace(/^www\./, ''); } catch (e) { return ''; } };

// ─────────── 날짜 ───────────
// 날짜는 모두 보는 사람 기기의 오늘(자정 기준)로 셈. 'YYYY-MM-DD' 문자열끼리 비교
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let TODAY = ymd(new Date());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const daysLeft = end => dayNum(end) - dayNum(TODAY);
const md = s => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일`; };
const ymdKo = s => { const [y, m, d] = s.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; };
const DUE = Number(CFG.DUE_DAYS) || 14;

/** now: 진행 중 · soon: 시작 예정 · past: 마감 */
function stateOf(p) {
  if (p.start && p.start > TODAY) return 'soon';
  if (p.end && p.end < TODAY) return 'past';
  return 'now';
}
const isDue = p => stateOf(p) === 'now' && p.end && daysLeft(p.end) <= DUE;
const dday = p => { const n = daysLeft(p.end); return n === 0 ? '오늘 마감' : `D-${n}`; };

/** 목록 오른쪽·상세에 쓰는 기간 글 */
function whenText(p) {
  const st = stateOf(p);
  if (st === 'soon') return p.when || `${md(p.start)} 시작`;
  if (st === 'past') return p.end ? `${ymdKo(p.end)} 마감` : '마감';
  if (p.end) return `${dday(p)} · ${md(p.end)} 마감`;
  return p.when || '상시';
}
function periodText(p) {
  const a = p.start ? ymdKo(p.start) : '', b = p.end ? ymdKo(p.end) : '';
  if (p.when && stateOf(p) === 'soon') return p.when;
  if (a && b) return `${a} ~ ${b}`;
  if (b) return `${b}까지`;
  if (a) return `${a}부터`;
  return '상시';
}

// ─────────── 목록 데이터 ───────────
const PROMOS = (window.PROMO_LIST || []).map(p => Object.assign({ kind: 'promo' }, p));
const APPS = (window.PROMO_APPS || []).slice();
let byId = {};
let ALL = [];
function rebuild() {
  // 마감된 프로모션은 '지난 프로모션' 폴더 안으로
  PROMOS.forEach(p => { if (stateOf(p) === 'past') p.folder = 'archive'; else delete p.folder; });
  ALL = PROMOS.concat(APPS);
  byId = Object.fromEntries(ALL.map(a => [a.id, a]));
}
rebuild();
const childrenOf = fid => {
  const kids = ALL.filter(a => a.folder === fid);
  // 지난 프로모션은 최근 마감 순
  if (fid === 'archive') kids.sort((x, y) => (y.end || '').localeCompare(x.end || ''));
  return kids;
};
const HOME = window.PROMO_HOME || [{ label: 'Now', auto: 'now' }, { label: 'Upcoming', auto: 'soon' }];

/** 진행 중은 마감이 가까운 순(마감 없는 것은 뒤), 예정은 시작이 가까운 순 */
function autoList(kind) {
  const list = PROMOS.filter(p => stateOf(p) === kind);
  if (kind === 'now') list.sort((x, y) => (x.end || '9999').localeCompare(y.end || '9999'));
  if (kind === 'soon') list.sort((x, y) => x.start.localeCompare(y.start));
  return list;
}

// ─────────── 저장 ───────────
const K_UI = 'promo.text.v1', K_RECENT = 'promo.recent';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
const readJson = (k, d) => { try { return JSON.parse(ls.get(k)) || d; } catch (e) { return d; } };
const UI = Object.assign({ theme: 'dark' }, readJson(K_UI, {}));
const saveUi = () => ls.set(K_UI, JSON.stringify(UI));
let recent = readJson(K_RECENT, []).filter(id => byId[id]);

function applyTheme() {
  document.documentElement.dataset.theme = UI.theme;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = UI.theme === 'light' ? '#ffffff' : '#101114';
}
applyTheme();

// ─────────── 목록 ───────────
const q = $('#q'), listEl = $('#list'), crumbEl = $('#crumb'), recentEl = $('#recent');
let folder = null;   // 열려 있는 폴더 id
let rows = [];       // 지금 보이는 줄 [{ id }]
let sel = 0;         // 키보드로 고른 줄

function meta(a) {
  if (a.kind === 'promo') {
    const st = stateOf(a);
    const cls = isDue(a) ? 'st due' : 'st';
    const w = esc(whenText(a));
    return `${esc(a.brand || a.type)} · ${st === 'now' && a.end ? `<span class="${cls}">${w}</span>` : w}`;
  }
  if (a.kind === 'folder') return `${childrenOf(a.id).length}개`;
  if (a.kind === 'link') return esc(host(a.url));
  return '';
}
const arrow = a => a.kind === 'link' ? '↗' : '→';

/** 지금 상태(폴더, 검색어)에 맞는 구역들 */
function sections(term) {
  if (!term) {
    if (folder) {
      const out = [];
      childrenOf(folder).forEach(a => {
        const label = a.group || byId[folder].title;
        let s = out.find(x => x.label === label);
        if (!s) out.push(s = { label, items: [] });
        s.items.push(a);
      });
      if (!out.length) out.push({ label: byId[folder].title, items: [], empty: '아직 항목이 없습니다.' });
      return out;
    }
    return HOME.map(s => {
      const items = s.auto ? autoList(s.auto) : (s.ids || []).map(id => byId[id]).filter(Boolean);
      return { label: s.label, items, empty: s.empty };
    }).filter(s => s.items.length || s.empty);
  }
  // 검색: 폴더 안이면 그 폴더에서만, 처음 화면이면 전체에서 (지난 프로모션, 브랜드 사이트 포함)
  const words = term.split(/\s+/);
  const hay = a => [a.title, a.brand, a.type, a.summary, a.kind === 'link' && host(a.url), a.group, a.note,
    a.folder && byId[a.folder] && byId[a.folder].title].filter(Boolean).join(' ').toLowerCase();
  const pool = folder ? childrenOf(folder) : ALL.filter(a => a.kind !== 'builtin');
  const hits = pool.filter(a => { const h = hay(a); return words.every(w => h.includes(w)); });
  const label = a => a.kind === 'promo' ? ({ now: 'Now', soon: 'Upcoming', past: '지난 프로모션' })[stateOf(a)] : a.folder ? byId[a.folder].title : 'Bookmark';
  const out = [];
  hits.forEach(a => {
    const l = label(a);
    let s = out.find(x => x.label === l);
    if (!s) out.push(s = { label: l, items: [] });
    s.items.push(a);
  });
  const starts = s => s.items.some(a => a.title.toLowerCase().startsWith(words[0]) || (a.brand || '').toLowerCase().startsWith(words[0])) ? 0 : 1;
  return out.sort((x, y) => starts(x) - starts(y));
}

function rowHtml(a, i) {
  const href = a.kind === 'link' ? esc(a.url) : '#' + esc(a.id);
  const ext = a.kind === 'link' ? ' target="_blank" rel="noopener"' : '';
  return `<li><a class="row k-${a.kind}" href="${href}"${ext} data-i="${i}" data-id="${esc(a.id)}" role="option">
    <span class="no">${pad(i + 1)}</span><span class="tt">${esc(a.title)}</span><span class="mt">${meta(a)}</span><span class="ar" aria-hidden="true">${arrow(a)}</span></a></li>`;
}

function render() {
  const raw = q.value.trim(), term = raw.toLowerCase();
  const secs = sections(term);
  rows = [];
  let html = '';
  secs.forEach(s => {
    html += `<h2 class="sec-h${hasKo(s.label) ? ' ko' : ''}"><span>${esc(s.label)}</span><span class="n">${s.items.length}</span></h2>`;
    if (!s.items.length) { html += `<p class="sec-empty">${esc(s.empty)}</p>`; return; }
    html += '<ol class="rows">';
    s.items.forEach(a => { html += rowHtml(a, rows.length); rows.push({ id: a.id }); });
    html += '</ol>';
  });
  if (raw && !rows.length) html = `<p class="empty">“${esc(raw)}”와 맞는 항목이 없습니다. 찾는 프로모션이 없으면 ${esc(CFG.TEL || '')}로 문의해 주세요.</p>`;
  listEl.innerHTML = html;
  listEl.classList.toggle('dense', rows.length > 12 || !!folder);
  numReset();
  const km = $('#kMax'); if (km) km.textContent = Math.max(1, rows.length);
  sel = Math.max(0, Math.min(sel, rows.length - 1));
  paint(false);
  renderCrumb();
  renderRecent(!raw && !folder);
}

function renderCrumb() {
  crumbEl.innerHTML = folder
    ? `<button class="up" data-up title="처음으로 (Esc)"><svg class="i"><use href="#i-back"/></svg>Promo</button><span class="sep">/</span><span>${esc(byId[folder].title)}</span>`
    : '<span>Promo</span>';
  const up = crumbEl.querySelector('[data-up]'); if (up) up.onclick = () => goUp();
  q.placeholder = folder ? `${byId[folder].title}에서 찾기` : '브랜드나 프로모션 찾기';
}

function renderRecent(show) {
  const ids = recent.filter(id => byId[id] && byId[id].kind !== 'builtin').slice(0, 6);
  recentEl.classList.toggle('hidden', !show || !ids.length);
  if (!show || !ids.length) return;
  recentEl.innerHTML = '<span class="lb">최근</span>' + ids.map(id => `<button data-id="${esc(id)}">${esc(byId[id].title)}</button>`).join('');
  recentEl.querySelectorAll('button').forEach(b => b.onclick = () => open(b.dataset.id));
}

function paint(scroll) {
  listEl.querySelectorAll('.row.on').forEach(r => { r.classList.remove('on'); r.removeAttribute('id'); });
  const r = listEl.querySelector(`.row[data-i="${sel}"]`);
  if (!r) { q.removeAttribute('aria-activedescendant'); return; }
  r.classList.add('on'); r.id = 'row-on';
  q.setAttribute('aria-activedescendant', 'row-on');
  if (scroll) r.scrollIntoView({ block: 'nearest' });
}
function move(d) { if (!rows.length) return; sel = (sel + d + rows.length) % rows.length; paint(true); }

// ─────────── 번호로 바로 열기 (my.rubiworkshop.com 과 같음) ───────────
const NUM_WAIT = 700;
let numBuf = '', numTimer = 0;
function numReset() { clearTimeout(numTimer); numTimer = 0; numBuf = ''; }
function numKey(k) {
  clearTimeout(numTimer);
  numBuf += k;
  const n = +numBuf, max = rows.length, width = String(max).length;
  const done = numBuf.length >= width || (n > 0 && n * 10 > max);
  if (n > max || (done && n < 1)) { numReset(); return; }
  if (n >= 1) { sel = n - 1; paint(true); }
  if (done) { numReset(); activate(n - 1); return; }
  numTimer = setTimeout(() => {
    const m = +numBuf; numReset();
    if (m >= 1 && panelEl.classList.contains('hidden')) activate(m - 1);
  }, NUM_WAIT);
}
function numInterrupt(e) {
  if (!numBuf) return false;
  if (e.key === 'Enter' && +numBuf >= 1) { e.preventDefault(); const m = +numBuf; numReset(); activate(m - 1); return true; }
  numReset();
  return false;
}

function activate(i) { const r = rows[i]; if (r) open(r.id); }

function remember(id) {
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 12);
  ls.set(K_RECENT, JSON.stringify(recent));
}

/** 열기: 링크는 새 탭, 폴더는 목록을 펼침, 프로모션·설정은 패널 */
function open(id) {
  const a = byId[id]; if (!a) return;
  closeMenu();
  if (a.kind === 'folder') { remember(id); folder = id; q.value = ''; sel = 0; render(); focusQ(); scrollTo(0, 0); return; }
  if (a.kind !== 'builtin') remember(id);
  if (a.kind === 'link') { window.open(a.url, '_blank', 'noopener'); render(); return; }
  openPanel(a);
}
function goUp() { folder = null; q.value = ''; sel = 0; render(); focusQ(); }
function focusQ() { if (!matchMedia('(pointer:coarse)').matches) q.focus(); }

listEl.addEventListener('click', e => {
  const r = e.target.closest('.row'); if (!r) return;
  numReset();
  const i = +r.dataset.i, row = rows[i];
  sel = i; paint(false);
  if (row && byId[row.id].kind === 'link') { remember(row.id); setTimeout(render, 0); return; } // 기본 동작(새 탭)에 맡김
  e.preventDefault(); activate(i);
});
listEl.addEventListener('contextmenu', e => {
  const r = e.target.closest('.row'); if (!r || !r.dataset.id) return;
  e.preventDefault();
  const a = byId[r.dataset.id];
  const items = [{ label: a.kind === 'link' ? '새 탭에서 열기' : '열기', bold: true, act: () => open(a.id) }];
  if (a.kind === 'promo') items.push('-', { label: '링크 복사', act: () => copy(linkOf(a)) });
  if (a.kind === 'link') items.push('-', { label: '주소 복사', act: () => copy(a.url) });
  if (recent.includes(a.id)) items.push('-', { label: '최근 목록에서 빼기', act: () => { recent = recent.filter(x => x !== a.id); ls.set(K_RECENT, JSON.stringify(recent)); render(); } });
  showMenu(e.clientX, e.clientY, items);
});

q.addEventListener('input', () => { sel = 0; render(); });
q.addEventListener('keydown', e => {
  if (e.isComposing || e.keyCode === 229) return;  // 한글 조합 중
  const plain = !e.metaKey && !e.ctrlKey && !e.altKey;
  if (plain && /^[0-9]$/.test(e.key) && !q.value) { e.preventDefault(); numKey(e.key); return; }
  if (numInterrupt(e)) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Enter') { e.preventDefault(); activate(sel); }
  else if (e.key === 'Escape') {
    e.preventDefault();
    if (q.value) { q.value = ''; sel = 0; render(); } else if (folder) goUp();
  }
  else if (e.key === 'Backspace' && !q.value && folder) { e.preventDefault(); goUp(); }
});

// 화면 어디서든: 글자를 치면 검색창으로, ⌘K / Ctrl+K 로 검색창
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!ctx.classList.contains('hidden')) { closeMenu(); return; }
    if (!panelEl.classList.contains('hidden')) { e.preventDefault(); closePanel(); return; }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault(); if (!panelEl.classList.contains('hidden')) closePanel(); q.focus(); q.select(); return;
  }
  if (!panelEl.classList.contains('hidden')) return;
  const t = e.target;
  if (t === q || (t.closest && t.closest('input,textarea,select,[contenteditable]'))) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key) && !q.value) { e.preventDefault(); numKey(e.key); return; }
  if (numInterrupt(e)) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); q.focus(); move(e.key === 'ArrowDown' ? 1 : -1); return; }
  if (e.key === 'Backspace' && folder && !q.value) { e.preventDefault(); goUp(); return; }
  if (e.key.length === 1 && e.key !== ' ') q.focus();
});
$('#home').onclick = e => { e.preventDefault(); closePanel(); goUp(); };

// ─────────── 패널 ───────────
const panelEl = $('#panel'), pBody = $('#pBody'), pCopy = $('#pCopy');
let panelId = null;
const linkOf = a => `${location.origin}/#${a.id}`;

function openPanel(a) {
  closeMenu();
  panelId = a.id;
  $('#pTitle').textContent = a.kind === 'promo' ? (a.brand || a.title) : a.title;
  $('#pCrumb').textContent = a.kind === 'promo' ? `Promo / ${a.type || '프로모션'}` : 'Promo';
  pCopy.classList.toggle('hidden', a.kind !== 'promo');
  pCopy.textContent = '링크 복사';
  panelEl.className = 'panel p-' + (a.kind === 'promo' ? 'promo' : a.id);
  document.body.classList.add('panel-open');
  pBody.scrollTop = 0;

  if (a.kind === 'promo') promoView(a);
  else if (a.id === 'settings') settingsView();
  else pBody.innerHTML = '<div class="soon"><p>열 수 없는 항목입니다.</p></div>';

  if (a.kind === 'promo') { try { history.replaceState(null, '', '#' + a.id); } catch (e) {} document.title = `${a.title} · Rubi Supply Promo`; }
  $('#pClose').focus();
}
function closePanel() {
  if (panelEl.classList.contains('hidden')) return;
  pBody.innerHTML = '';
  panelId = null;
  panelEl.classList.add('hidden');
  document.body.classList.remove('panel-open');
  document.title = 'Rubi Supply Promo';
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  render(); focusQ();
}
$('#pClose').onclick = closePanel;
$('#pBack').onclick = closePanel;
pCopy.onclick = () => { const a = byId[panelId]; if (!a) return; copy(linkOf(a)); pCopy.textContent = '복사했습니다'; setTimeout(() => { pCopy.textContent = '링크 복사'; }, 1600); };

function promoView(a) {
  const st = stateOf(a);
  const tag = st === 'soon' ? '<span class="pm-tag">시작 예정</span>'
    : st === 'past' ? '<span class="pm-tag past">마감</span>'
    : a.end ? `<span class="pm-tag${isDue(a) ? ' due' : ''}">${esc(dday(a))}</span>` : '<span class="pm-tag">진행 중</span>';
  const terms = (a.terms || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const body = (a.body || []).map(t => `<p>${esc(t)}</p>`).join('');
  const links = (a.links || []).map(l => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('');
  const kakao = CFG.KAKAO ? `<a class="btn primary" href="${esc(CFG.KAKAO)}" target="_blank" rel="noopener">카카오톡으로 문의</a>` : '';
  const tel = CFG.TEL ? `<a class="btn" href="tel:${esc(CFG.TEL.replace(/[^0-9+]/g, ''))}">${esc(CFG.TEL)}</a>` : '';
  pBody.innerHTML = `<article class="pm">
    <p class="kicker">${esc([a.type, a.brand].filter(Boolean).join(' · '))}</p>
    <h2>${esc(a.title)}</h2>
    <p class="pm-when">${tag}<span>${esc(periodText(a))}</span></p>
    ${st === 'past' ? '<p class="pm-past">마감된 프로모션입니다. 기록으로 남겨 둔 내용이라 지금 조건과 다를 수 있습니다.</p>' : ''}
    ${a.summary ? `<p class="pm-sum">${esc(a.summary)}</p>` : ''}
    ${terms ? `<dl class="pm-terms">${terms}</dl>` : ''}
    ${body ? `<div class="pm-body">${body}</div>` : ''}
    ${links ? `<div class="pm-links">${links}</div>` : ''}
    <div class="pm-ask">
      <p>공급가와 주문 조건은 거래처 담당자가 안내해 드립니다.</p>
      ${kakao}${tel}
    </div>
  </article>`;
}

function settingsView() {
  const themes = [['dark', '다크'], ['light', '라이트']];
  pBody.innerHTML = `<div class="pane set">
    <h3>화면 색</h3>
    <div class="seg">${themes.map(([k, n]) => `<button data-theme="${k}" aria-pressed="${UI.theme === k}">${n}</button>`).join('')}</div>
    <h3>최근 연 항목</h3>
    <p>처음 화면 검색창 아래에 최근 연 항목이 최대 여섯 개 보입니다.</p>
    <button class="btn" data-act="clear-recent"${recent.length ? '' : ' disabled'}>최근 목록 비우기</button>
    <h3>키보드</h3>
    <p>아무 글자나 치면 검색창으로 갑니다. ↑↓로 고르고 Enter로 열고, 검색창이 비어 있을 때 번호를 치면 그 줄을 바로 엽니다. Esc는 검색어 지우기, 폴더에서 나오기, 열린 화면 닫기 순서로 동작합니다. ⌘K(윈도우는 Ctrl+K)는 어디서든 검색창으로 갑니다.</p>
    <p class="hint">화면 색과 최근 목록은 이 브라우저에만 저장됩니다.</p>
  </div>`;
  pBody.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { UI.theme = b.dataset.theme; saveUi(); applyTheme(); settingsView(); });
  pBody.querySelector('[data-act=clear-recent]').onclick = () => { recent = []; ls.set(K_RECENT, '[]'); settingsView(); };
}
$('#btnSettings').onclick = () => openPanel(byId.settings || { id: 'settings', title: '설정', kind: 'builtin' });

// ─────────── 우클릭 메뉴 ───────────
const ctx = $('#ctx');
function showMenu(x, y, items) {
  ctx.innerHTML = items.map((it, i) => it === '-' ? '<hr>' :
    `<button role="menuitem" data-i="${i}" ${it.disabled ? 'disabled' : ''}><span class="ck">${it.check ? '✓' : ''}</span>${it.bold ? `<b>${esc(it.label)}</b>` : esc(it.label)}</button>`).join('');
  ctx.classList.remove('hidden');
  const w = ctx.offsetWidth, h = ctx.offsetHeight;
  ctx.style.left = Math.max(6, Math.min(x, innerWidth - w - 6)) + 'px';
  ctx.style.top = Math.max(6, Math.min(y, innerHeight - h - 6)) + 'px';
  ctx.querySelectorAll('button').forEach(b => b.onclick = () => { const it = items[b.dataset.i]; closeMenu(); it.act(); });
  const first = ctx.querySelector('button:not(:disabled)'); if (first) first.focus();
}
function closeMenu() { ctx.classList.add('hidden'); }
document.addEventListener('pointerdown', e => { if (!e.target.closest('.ctx')) closeMenu(); });
function copy(t) {
  try { navigator.clipboard.writeText(t); return; } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {} ta.remove();
}

// ─────────── 오른쪽: 마감 임박 · 시작 예정 ───────────
function renderSide() {
  const due = autoList('now').filter(isDue);
  const dueEl = $('#due');
  dueEl.classList.toggle('hidden', !due.length);
  dueEl.innerHTML = due.length ? '<p class="kicker">Closing soon</p>' + due.map(p =>
    `<a class="cs-row" href="#${esc(p.id)}" data-id="${esc(p.id)}"><span class="nm">${esc(p.title)}</span><span class="ct due">${esc(dday(p))}</span><span class="sub">${esc(p.brand || '')} · ${esc(md(p.end))} 마감</span></a>`).join('') : '';
  const soon = autoList('soon');
  const nextEl = $('#next');
  nextEl.classList.toggle('hidden', !soon.length);
  nextEl.innerHTML = soon.length ? '<p class="kicker">Upcoming</p>' + soon.map(p =>
    `<a class="cs-row" href="#${esc(p.id)}" data-id="${esc(p.id)}"><span class="nm">${esc(p.title)}</span><span class="ct">${esc(p.when || md(p.start))}</span></a>`).join('') : '';
  [dueEl, nextEl].forEach(el => el.querySelectorAll('[data-id]').forEach(r => r.onclick = e => { e.preventDefault(); open(r.dataset.id); }));
}

// ─────────── 시계 (자정이 지나면 구역도 다시 나눔) ───────────
function tick() {
  const d = new Date();
  $('#clock').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('#date').textContent = d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });
  const t = ymd(d);
  if (t !== TODAY) { TODAY = t; rebuild(); renderSide(); if (panelEl.classList.contains('hidden')) render(); }
}

// ─────────── 주소로 바로 열기 (promo.rubisupply.com/#프로모션id) ───────────
function openFromUrl() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (!hash) return;
  if (byId[hash]) { open(hash); return; }
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}

// ─────────── 시작 ───────────
tick(); setInterval(tick, 10000);
renderSide();
render(); focusQ();
openFromUrl();
addEventListener('hashchange', openFromUrl);
})();
