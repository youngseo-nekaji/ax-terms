'use strict';
window.axReady = true;
(async () => {
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const note = m => { $('note').textContent = m; $('note').hidden = !m; };

/* 용어 데이터: data/terms.json 만 고치면 앱 전체에 반영된다 */
let data;
try {
  const r = await fetch('data/terms.json');
  if (!r.ok) throw new Error(r.status);
  data = await r.json();
} catch {
  note('용어를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침해 주세요.');
  return;
}
const S = data.stages, D = data.terms;
const B = Object.fromEntries(D.map(x => [x.id, x])), SN = Object.fromEntries(S.map(s => [s.id, s.name]));

/* 학습 기록: 이 기기의 브라우저에만 저장한다 */
const me = { fav: [], known: [], again: [], best: 0, theme: '' };
try {
  const o = JSON.parse(localStorage.getItem('ax-terms') || '{}');
  for (const k of ['fav', 'known', 'again']) if (Array.isArray(o[k])) me[k] = o[k].filter(i => B[i]);
  me.best = Number(o.best) || 0;
  if (o.theme === 'light' || o.theme === 'dark') me.theme = o.theme;
} catch {}
const save = () => { try { localStorage.setItem('ax-terms', JSON.stringify(me)); } catch {} };
const has = (k, i) => me[k].includes(i);
const put = (k, i, on) => { me[k] = me[k].filter(x => x !== i); if (on) me[k].push(i); };
const learned = (i, ok) => { put('known', i, ok); put('again', i, !ok); save(); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 용어 ---------- */
const wide = matchMedia('(min-width:1000px)');
const st = { s: '', q: '', core: false, fav: false, on: null };
$('who').open = wide.matches;
$('mx').innerHTML = [['숫자 기준 정하기', 0, 0, 0, 0], ['요약·설명 쓰기', 0, 1, 1, 1], ['자료 찾아오기', 0, 0, 1, 1], ['보고서 파일 만들기', 0, 0, 1, 1], ['매달 제때 시작하기', 0, 0, 0, 2], ['확인·승인하기', 0, 0, 0, 0]]
  .map(([t, ...c]) => `<tr><th scope="row">${t}</th>${c.map(v => `<td class="${v ? 'a' : ''}">${['사람', 'AI', '자동'][v]}</td>`).join('')}</tr>`).join('');
$('tabs').innerHTML = [{ id: '', name: '전체' }, ...S].map(s => `<button type="button" data-s="${E(s.id)}">${E(s.name)} ${s.id ? D.filter(x => x.stage === s.id).length : D.length}</button>`).join('');
const words = () => st.q.toLowerCase().split(/\s+/).filter(Boolean);
const hl = s => {
  const w = words(); if (!w.length) return E(s);
  const re = new RegExp('(' + w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return String(s).split(re).map((p, i) => i % 2 ? `<mark>${E(p)}</mark>` : E(p)).join('');
};
const hit = x => {
  const h = [x.name, x.en, x.definition, x.analogy, x.detail].join(' ').toLowerCase();
  return (!st.s || x.stage === st.s) && (!st.core || x.core) && (!st.fav || has('fav', x.id)) && words().every(w => h.includes(w));
};
const rd = document.createElement('article'); rd.id = 'rd';
function read() {
  const x = B[st.on]; if (!x) { rd.remove(); return; }
  const L = D.filter(hit), i = L.indexOf(x), a = L[i - 1], b = L[i + 1];
  rd.innerHTML = `<span class="sub">${E(SN[x.stage])}</span><h2 tabindex="-1">${E(x.name)}</h2><div class="sub">${E(x.en)}</div>
<p class="df">${E(x.definition)}</p><p class="ez"><b>쉽게 말하면</b>${E(x.analogy)}</p><h3>풀이</h3><p>${E(x.detail)}</p>
<h3>함께 볼 용어</h3><div class="chips">${x.related.map(j => `<button type="button" data-go="${E(j)}">${E(B[j].name)}</button>`).join('')}</div>
${x.source ? `<h3>참고한 공개 자료</h3><a href="${E(x.source.url)}" target="_blank" rel="noopener">${E(x.source.title)}</a>` : ''}
<div class="act row"><button type="button" class="btn" data-fav="${E(x.id)}" aria-pressed="${has('fav', x.id)}">즐겨찾기</button><button type="button" class="btn" data-link="${E(x.id)}">링크 복사</button>${a ? `<button type="button" class="btn" data-go="${E(a.id)}" aria-label="이전 용어 ${E(a.name)}">‹ 이전</button>` : ''}${b ? `<button type="button" class="btn" data-go="${E(b.id)}" aria-label="다음 용어 ${E(b.name)}">다음 ›</button>` : ''}</div>`;
  if (wide.matches) { $('side').append(rd); $('side').scrollTop = 0; } else document.querySelector(`[data-t="${x.id}"]`)?.after(rd);
}
function draw() {
  const L = D.filter(hit);
  if (!L.includes(B[st.on])) st.on = wide.matches ? L[0]?.id ?? null : null;
  rd.remove();
  $('list').innerHTML = S.map(s => {
    const l = L.filter(x => x.stage === s.id); if (!l.length) return '';
    const plain = !st.q && !st.core && !st.fav;
    return `<section class="st"><h2>${E(s.title)}</h2>${plain ? `<p>${E(s.intro)}</p><ol class="fl">${s.flow.map(t => `<li>${E(t)}</li>`).join('')}</ol>` : ''}${l.map(x => `<button type="button" class="t" data-t="${E(x.id)}" aria-expanded="${x.id === st.on}"><span><b>${hl(x.name)}</b><i>${hl(x.en)}</i></span><span>${hl(x.definition)}<br>${x.core ? '<span class="k">처음 볼 용어</span>' : ''}${has('known', x.id) ? '<span class="k g">익힘</span>' : ''}${has('again', x.id) ? '<span class="k g">다시 볼 용어</span>' : ''}</span></button>`).join('')}</section>`;
  }).join('') || `<p class="st">${st.fav && !me.fav.length ? '즐겨찾기한 용어가 없습니다. 용어 설명에서 즐겨찾기를 누르면 여기에 모입니다.' : '조건에 맞는 용어가 없습니다. 검색어를 줄이거나 필터를 꺼 주세요.'}</p>`;
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.s === st.s);
  for (const k of ['core', 'fav']) $(k).setAttribute('aria-pressed', st[k]);
  read();
}
const reset = () => { Object.assign(st, { s: '', q: '', core: false, fav: false }); $('q').value = ''; };
function open(id, jump) {
  const same = st.on === id && !wide.matches && !jump;
  if (!hit(B[id])) reset();
  st.on = same ? null : id; draw();
  history.replaceState(null, '', st.on ? '#w-' + st.on : '#terms');
  const row = document.querySelector(`[data-t="${id}"]`);
  if (jump) { row.scrollIntoView({ block: wide.matches ? 'center' : 'start' }); rd.querySelector('h2').focus({ preventScroll: true }); }
  else row.focus({ preventScroll: true });
}
$('q').addEventListener('input', () => { st.q = $('q').value.trim(); draw(); });
for (const k of ['core', 'fav']) $(k).addEventListener('click', () => { st[k] = !st[k]; draw(); });
wide.addEventListener('change', draw);

/* ---------- 카드 학습 ---------- */
const sets = () => [
  { id: 'core', name: '처음 볼 용어', l: D.filter(x => x.core) },
  { id: 'again', name: '다시 볼 용어', l: D.filter(x => has('again', x.id)) },
  ...S.map(s => ({ id: s.id, name: s.name, l: D.filter(x => x.stage === s.id) }))];
let cd = null;
function cards(focus) {
  const v = $('v-cards');
  if (!cd) {
    v.innerHTML = `<h1>카드 학습</h1><p class="sub">용어를 보고 뜻을 떠올린 뒤 카드를 뒤집어 확인하세요.</p><div class="pick">${sets().map(s => `<button type="button" class="btn" data-set="${E(s.id)}" ${s.l.length ? '' : 'disabled'}><b>${E(s.name)}</b><small>${s.l.length ? `${s.l.length}개 중 ${s.l.filter(x => has('known', x.id)).length}개 익힘` : '아직 없습니다'}</small></button>`).join('')}</div>`;
    return;
  }
  if (cd.i >= cd.l.length) {
    const no = cd.l.length - cd.ok;
    v.innerHTML = `<h1 tabindex="-1">${E(cd.name)} 학습을 마쳤습니다</h1><p class="res">${cd.l.length}개 중 ${cd.ok}개를 알고 있습니다.${no ? ` 나머지 ${no}개는 '다시 볼 용어'에 담았습니다.` : ''}</p><div class="row">${no ? '<button type="button" class="btn go" data-set="again">다시 볼 용어 학습</button>' : '<a href="#quiz">퀴즈로 확인하기</a>'}<button type="button" class="btn" data-end>다른 묶음 고르기</button></div>`;
    v.querySelector('h1').focus(); return;
  }
  const x = B[cd.l[cd.i]];
  v.innerHTML = `<div class="count"><b>${E(cd.name)} ${cd.i + 1} / ${cd.l.length}</b><button type="button" class="btn" data-end>그만하기</button></div><progress max="${cd.l.length}" value="${cd.i}" aria-label="진행"></progress>
<button type="button" class="card ${cd.back ? 'back' : ''}" data-flip>${cd.back ? `<span class="sub">${E(x.name)}</span><span class="df">${E(x.definition)}</span><span>${E(x.analogy)}</span>` : `<strong>${E(x.name)}</strong><span class="sub">${E(x.en)}</span><span class="sub">눌러서 뜻 보기</span>`}</button>
${cd.back ? '<div class="duo"><button type="button" class="btn" data-know="0">다시 볼래요</button><button type="button" class="btn go" data-know="1">알고 있어요</button></div>' : ''}`;
  if (focus) v.querySelector('.card').focus();
}

/* ---------- 퀴즈 ---------- */
const N = 10; let qz = null;
function question(x) {
  const near = shuffle(D.filter(y => y.id !== x.id && y.stage === x.stage && !x.related.includes(y.id)));
  const far = shuffle(D.filter(y => y.stage !== x.stage && !x.related.includes(y.id)));
  return { id: x.id, opts: shuffle([x, ...[...near, ...far].slice(0, 3)]).map(y => y.id), pick: null };
}
// 뜻이나 비유에 용어 이름이 그대로 나오면 가린다
const veil = (s, x) => { const n = x.name.split(/[·\/ ]*\s*[·\/]\s*/).concat(x.name).filter(w => w.length > 1).sort((a, b) => b.length - a.length); return n.reduce((t, w) => t.split(w).join('○○'), s); };
function quiz(focus) {
  const v = $('v-quiz');
  if (!qz) {
    v.innerHTML = `<h1>퀴즈</h1><p class="sub">뜻을 읽고 맞는 용어를 고르는 ${N}문제입니다. 틀린 용어는 '다시 볼 용어'에 모입니다.${me.best ? ` 최고 기록은 ${me.best}개입니다.` : ''}</p><div class="pick"><button type="button" class="btn" data-quiz="core"><b>처음 볼 용어</b><small>핵심 용어만 출제</small></button><button type="button" class="btn" data-quiz="all"><b>전체 용어</b><small>${D.length}개에서 무작위 출제</small></button></div>`;
    return;
  }
  if (qz.i >= qz.l.length) {
    const bad = qz.l.filter(q => q.pick !== q.id), ok = qz.l.length - bad.length;
    if (ok > me.best) { me.best = ok; save(); }
    v.innerHTML = `<h1 tabindex="-1">퀴즈 결과</h1><p class="big res">${ok} / ${qz.l.length}</p>${bad.length ? `<p>틀린 용어를 눌러 설명을 다시 보세요.</p><div class="chips res">${bad.map(q => `<button type="button" data-go="${E(q.id)}">${E(B[q.id].name)}</button>`).join('')}</div>` : '<p class="res">모두 맞혔습니다.</p>'}<div class="row"><button type="button" class="btn go" data-quiz="${qz.set}">새 문제 풀기</button><button type="button" class="btn" data-end>처음으로</button></div>`;
    v.querySelector('h1').focus(); return;
  }
  const q = qz.l[qz.i], x = B[q.id], done = q.pick !== null;
  v.innerHTML = `<div class="count"><b>${qz.i + 1} / ${qz.l.length}</b><button type="button" class="btn" data-end>그만하기</button></div><progress max="${qz.l.length}" value="${qz.i}" aria-label="진행"></progress>
<p class="ask" tabindex="-1">${E(veil(x.definition, x))}</p><div class="opts">${q.opts.map(o => `<button type="button" data-opt="${E(o)}" ${done ? 'disabled' : ''} class="${done && o === q.id ? 'ok' : done && o === q.pick ? 'no' : ''}">${E(B[o].name)}${done && o === q.id ? ' (정답)' : done && o === q.pick ? ' (선택)' : ''}</button>`).join('')}</div>
${done ? `<div class="res" role="status"><p class="ez"><b>${q.pick === q.id ? '맞았습니다' : `정답은 ${E(x.name)}입니다`}</b>${E(x.analogy)}</p></div><button type="button" class="btn go" data-next>${qz.i + 1 < qz.l.length ? '다음 문제' : '결과 보기'}</button>` : ''}`;
  if (focus) v.querySelector(done ? '[data-next]' : '.ask').focus({ preventScroll: !done });
}

/* ---------- 내 학습 ---------- */
let ask = null, wipe = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!$('v-me').hidden) mine(); });
addEventListener('appinstalled', () => { ask = null; if (!$('v-me').hidden) mine(); });
const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone || navigator.userAgent.includes('AXTermsApp');
function mine() {
  const chip = k => me[k].length ? `<div class="chips">${me[k].map(i => `<button type="button" data-go="${E(i)}">${E(B[i].name)}</button>`).join('')}</div>` : '';
  $('v-me').innerHTML = `<div class="me"><h1>${D.length}개 중 ${me.known.length}개를 익혔습니다</h1><p class="sub">카드에서 '알고 있어요'를 누르거나 퀴즈를 맞히면 올라갑니다.</p>
${S.map(s => { const l = D.filter(x => x.stage === s.id), n = l.filter(x => has('known', x.id)).length; return `<div class="pg"><span>${E(s.name)}</span><progress max="${l.length}" value="${n}" aria-label="${E(s.name)}"></progress><span>${n} / ${l.length}</span></div>`; }).join('')}
<h2>다시 볼 용어</h2>${chip('again') || '<p class="sub">틀리거나 다시 보기로 한 용어가 여기에 모입니다.</p>'}
<h2>즐겨찾기</h2>${chip('fav') || '<p class="sub">용어 설명에서 즐겨찾기를 누르면 여기에 모입니다.</p>'}
<h2>설정</h2>
<div class="set"><span>앱 설치<br><small>${installed() ? '이미 앱으로 사용 중입니다.' : ask ? '바탕화면이나 홈 화면에서 바로 열 수 있습니다.' : 'Edge·Chrome 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택하세요.'}</small></span>${installed() ? '' : `<span class="row">${ask ? '<button type="button" class="btn go" id="inst">설치</button>' : ''}<a href="install.html">기기별 설치 파일</a></span>`}</div>
<div class="set"><label for="theme">화면 밝기</label><select id="theme">${[['', '기기 설정 따름'], ['light', '밝게'], ['dark', '어둡게']].map(([a, b]) => `<option value="${a}" ${a === me.theme ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
<div class="set"><span>학습 기록<br><small>이 기기에만 저장되며 다른 사람이나 기기와 공유되지 않습니다.</small></span>${wipe ? '<span class="row"><button type="button" class="btn go" id="wipe2">모두 지우기</button><button type="button" class="btn" id="keep">취소</button></span>' : '<button type="button" class="btn" id="wipe">기록 지우기</button>'}</div>
<h2>참고한 공개 자료</h2><p class="sub">용어 기준일 ${E(data.updated)}. 외부 문장을 옮기지 않고 뜻을 확인해 새로 썼습니다. OWASP 자료는 CC BY-SA 4.0입니다.</p>
<ul class="src">${D.filter(x => x.source).map(x => `<li>${E(x.name)}: <a href="${E(x.source.url)}" target="_blank" rel="noopener">${E(x.source.title)}</a></li>`).join('')}</ul></div>`;
}
$('v-me').addEventListener('change', e => {
  if (e.target.id !== 'theme') return;
  me.theme = e.target.value; save();
  if (me.theme) document.documentElement.dataset.theme = me.theme; else delete document.documentElement.dataset.theme;
});

/* ---------- 공통 동작 ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.t) open(d.t);
  else if (d.go) { if ($('v-terms').hidden) location.hash = 'w-' + d.go; else open(d.go, true); }
  else if ('s' in d) { st.s = d.s; st.on = null; draw(); if (scrollY > $('list').offsetTop) $('list').scrollIntoView(); }
  else if (d.fav) { put('fav', d.fav, !has('fav', d.fav)); save(); if (st.fav) draw(); else { b.setAttribute('aria-pressed', has('fav', d.fav)); } }
  else if (d.link) {
    const u = location.href.split('#')[0] + '#w-' + d.link;
    try { await navigator.clipboard.writeText(u); b.textContent = '복사했습니다'; } catch { b.textContent = '복사하지 못했습니다'; }
    setTimeout(() => { b.textContent = '링크 복사'; }, 1800);
  }
  else if (d.set) { const s = sets().find(x => x.id === d.set); cd = { name: s.name, l: shuffle(s.l).map(x => x.id), i: 0, ok: 0, back: false }; cards(true); }
  else if ('flip' in d) { cd.back = !cd.back; cards(true); }
  else if (d.know) { const ok = d.know === '1'; learned(cd.l[cd.i], ok); cd.ok += ok; cd.i++; cd.back = false; cards(true); }
  else if (d.quiz) { qz = { set: d.quiz, i: 0, l: shuffle(D.filter(x => d.quiz === 'all' || x.core)).slice(0, N).map(question) }; quiz(true); scrollTo(0, 0); }
  else if (d.opt) { const q = qz.l[qz.i]; q.pick = d.opt; learned(q.id, d.opt === q.id); quiz(true); }
  else if ('next' in d) { qz.i++; quiz(true); }
  else if ('end' in d) { if ($('v-quiz').hidden) { cd = null; cards(); } else { qz = null; quiz(); } }
  else if (b.id === 'inst') { ask.prompt(); await ask.userChoice; ask = null; mine(); }
  else if (b.id === 'wipe') { wipe = true; mine(); $('keep').focus(); }
  else if (b.id === 'keep') { wipe = false; mine(); $('wipe').focus(); }
  else if (b.id === 'wipe2') { Object.assign(me, { fav: [], known: [], again: [], best: 0 }); save(); wipe = false; cd = qz = null; mine(); $('wipe').focus(); }
});
const views = { terms: draw, cards, quiz, me: mine };
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), w = h.startsWith('w-') && B[h.slice(2)] ? h.slice(2) : '';
  const v = !w && views[h] ? h : 'terms';
  for (const k in views) $('v-' + k).hidden = k !== v;
  document.querySelectorAll('.nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = { terms: 'AX 용어집', cards: '카드 학습 - AX 용어집', quiz: '퀴즈 - AX 용어집', me: '내 학습 - AX 용어집' }[v];
  wipe = false; scrollTo(0, 0); views[v]();
  if (w) open(w, true);
}
addEventListener('hashchange', route); route();

const net = () => note(navigator.onLine ? '' : '오프라인입니다. 저장된 용어로 계속 볼 수 있습니다.');
addEventListener('online', net); addEventListener('offline', net); net();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
