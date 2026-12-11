/* 码上闯关：路由、进度、页面渲染。依赖 runners.js（Runners）和 maps.js（Maps）。 */
'use strict';
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const md = t => String(t || '').split(/\n\s*\n/).map(p => {
  let h = '', ul = [], tx = [];
  const flush = () => { if (tx.length) { h += '<p>' + inl(tx.join('')) + '</p>'; tx = [] } if (ul.length) { h += '<ul>' + ul.map(x => '<li>' + inl(x) + '</li>').join('') + '</ul>'; ul = [] } };
  for (const l of p.split('\n')) { if (/^\s*- /.test(l)) { if (tx.length) flush(); ul.push(l.replace(/^\s*- /, '')) } else { if (ul.length) flush(); tx.push(l) } }
  flush(); return h;
}).join('');
const view = $('#view');
const LANG_LABEL = { python: 'Python', javascript: 'JavaScript', sql: 'SQL', java: 'Java', cpp: 'C++' };
const READ_WORD = {python:'input()',javascript:'input()',java:'Scanner',cpp:'cin'};
const CODE_LANG = { python: 'python', javascript: 'js', sql: 'sql', java: 'java', cpp: 'cpp' };
const RANKS = {
  python: ['蛇蛋', '破壳小蛇', '草丛游蛇', '林间青蛇', '山谷蟒蛇', '巨蟒'],
  javascript: ['火花', '电流', '点亮', '电路板', '处理器', '超级计算机'],
  sql: ['见习侦探', '实习侦探', '探员', '警探', '神探', '名侦探'],
  java: ['咖啡豆', '研磨', '浓缩', '拿铁', '咖啡师', '首席咖啡师'],
  cpp: ['卡丁车', '学员车手', '街道赛车手', '职业车手', '冠军车手', '传奇车手'],
};
const RANK_AT = [0, .08, .22, .42, .65, .9];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };

/* ---------- 进度 ---------- */
const KEY = 'codequest-v1';
const S = { c: {}, days: {}, badges: {}, free: {}, n: { quizFirst: 0, errFixed: 0 }, sbin: {} };
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(S, o); S.n = Object.assign({ quizFirst: 0, errFixed: 0 }, o.n || {}) } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} };
const cs = lang => S.c[lang] || (S.c[lang] = { done: {}, code: {}, peek: {}, fails: {}, errs: {} });

let COURSES = [], DATA = {}, RUN = {}, CUR = { lang: null, i: -1 };
const course = lang => COURSES.find(c => c.lang === lang);
const xpOf = l => l.type === 'quiz' ? 5 + 2 * Math.min(l.ch, 10) : 10 + 5 * Math.min(l.ch, 10);
const xpLang = lang => Object.values(cs(lang).done).reduce((a, d) => a + (d.xp || 0), 0);
const xpTotalLang = lang => DATA[lang] ? DATA[lang].levels.reduce((a, l) => a + xpOf(l), 0) : 1;
const xpAll = () => COURSES.reduce((a, c) => a + xpLang(c.lang), 0);
const doneCount = lang => Object.keys(cs(lang).done).length;
const isDone = (lang, i) => !!cs(lang).done[DATA[lang].levels[i].key];
const isOpen = (lang, i) => S.free[lang] || i === 0 || isDone(lang, i) || isDone(lang, i - 1);
const curIdx = lang => { const L = DATA[lang].levels; const i = L.findIndex((l, k) => !isDone(lang, k)); return i < 0 ? L.length - 1 : i };
function rankOf(lang) {
  const f = DATA[lang] ? xpLang(lang) / xpTotalLang(lang) : 0;
  let r = 0; RANK_AT.forEach((t, i) => { if (f >= t) r = i });
  const next = r < 5 ? Math.ceil(RANK_AT[r + 1] * xpTotalLang(lang)) - xpLang(lang) : 0;
  return { name: RANKS[lang][r], next: r < 5 ? `再得 ${next} XP 成为「${RANKS[lang][r + 1]}」` : '最高等级' };
}
function streak() {
  let n = 0; const d = new Date();
  if (!S.days[today()]) d.setDate(d.getDate() - 1);
  for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!S.days[k]) break; n++; d.setDate(d.getDate() - 1) }
  return n;
}

/* ---------- 成就 ---------- */
const BADGES = [
  ['first', '第一关', '通过任意一关', () => COURSES.some(c => doneCount(c.lang) > 0)],
  ['bugfix', '报错不可怕', '代码报过错之后，又通过了同一关', () => S.n.errFixed > 0],
  ['oneshot', '一次就过', '第一次提交就通过一道写代码题', () => !!S.n.oneshot],
  ['self10', '自力更生', '不看答案通过 10 关', () => COURSES.reduce((a, c) => a + Object.keys(cs(c.lang).done).filter(k => !cs(c.lang).peek[k]).length, 0) >= 10],
  ['quiz10', '读心术', '第一次就答对 10 道猜输出题', () => S.n.quizFirst >= 10],
  ['fix5', '捉虫专家', '通过 5 道找 bug 题', () => (S.n.fixDone || 0) >= 5],
  ['goal', '今日目标', '一天之内通过 3 关', () => Object.values(S.days).some(v => v >= 3)],
  ['day3', '三天打卡', '连续 3 天都有过关', () => streak() >= 3],
  ['day7', '一周不断', '连续 7 天都有过关', () => streak() >= 7],
  ['cards20', '收藏家', '收集 20 张知识卡片', () => COURSES.reduce((a, c) => a + doneCount(c.lang), 0) >= 20],
  ['chapter', '一章毕业', '学完任意一章', () => !!S.n.chapter],
  ['lang2', '双语选手', '在两门语言里都过了关', () => COURSES.filter(c => doneCount(c.lang) > 0).length >= 2],
  ['lang5', '五项全能', '五门语言都过了关', () => COURSES.length >= 5 && COURSES.every(c => doneCount(c.lang) > 0)],
  ['course', '毕业', '学完一整门课', () => COURSES.some(c => c.levels && doneCount(c.lang) >= c.levels)],
  ['night', '夜猫子', '在凌晨 0 点到 5 点之间过关', () => !!S.n.night],
];
function medal(name, on, size) {
  size = size || 52;
  const col = on ? '#ffd43b' : '#9aa3ad';
  return `<svg width="${size}" height="${size}" viewBox="0 0 52 52" aria-hidden="true"><path d="M16 2h8l4 14h-8zM36 2h-8l-4 14h8z" fill="${on ? '#d63a3a' : '#b9c0c8'}"/><circle cx="26" cy="32" r="17" fill="${col}" stroke="${on ? '#c99a00' : '#7d858e'}" stroke-width="2.5"/><circle cx="26" cy="32" r="12" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><text x="26" y="37.5" text-anchor="middle" font-size="15" font-weight="700" font-family="Noto Sans SC,sans-serif" fill="#3a2a00">${esc(name[0])}</text></svg>`;
}
function checkBadges() {
  for (const [id, name, , test] of BADGES) {
    if (S.badges[id]) continue;
    try { if (test()) { S.badges[id] = Date.now(); save(); toast(`获得成就「${name}」`) } } catch (e) {}
  }
}

/* ---------- 小工具 ---------- */
const toastEl = $('#toast');
function toast(m) { toastEl.textContent = m; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.hidden = true, 3000) }
const dots = n => '●'.repeat(n) + '○'.repeat(5 - n);
async function loadLang(lang) {
  if (!DATA[lang]) {
    const r = await fetch(`data/${lang}.json?v=${SITE.v}`);
    if (!r.ok) throw new Error('数据加载失败');
    DATA[lang] = await r.json();
  }
  if (!RUN[lang]) RUN[lang] = Runners.create(lang, DATA[lang]);
  return DATA[lang];
}
function setCourse(lang) { document.body.dataset.course = lang || ''; document.title = lang ? `${LANG_LABEL[lang]} · 码上闯关` : '码上闯关' }
function pys() {
  const r = CUR.lang && RUN[CUR.lang];
  for (const el of document.querySelectorAll('.pys')) {
    if (!r) { el.hidden = true; continue }
    el.hidden = false;
    el.className = 'pys' + (r.state === 'ready' ? ' ok' : r.state === 'fail' ? ' bad' : '');
    el.textContent = r.status || '点“运行”时开始加载';
  }
}
addEventListener('runner-status', e => { if (e.detail.lang === CUR.lang) pys() });
document.addEventListener('click', e => { if (e.target.closest('.pys.bad') && CUR.lang) { RUN[CUR.lang].reset(); RUN[CUR.lang].warm() } });

/* ---------- 语法高亮 ---------- */
const KW = {
  python: 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self',
  js: 'break case catch class const continue default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while yield of null undefined true false NaN',
  sql: 'select from where and or not in is null like between order by group having limit offset as distinct join left right inner outer on insert into values update set delete create table drop alter case when then else end asc desc union all exists primary key integer text real',
  java: 'abstract boolean break byte case catch char class continue default do double else extends final finally float for if implements import instanceof int interface long new package private protected public return short static super switch this throw throws try void while true false null',
  cpp: 'auto bool break case char class const continue default delete do double else enum false float for if int long namespace new return short signed sizeof static struct switch template this true typedef unsigned using void while include',
};
const FN = {
  python: 'print input len range int str float list dict set tuple sorted sum max min abs round enumerate zip open type isinstance',
  js: 'console log Math Number String Array Object JSON input parseInt parseFloat',
  sql: 'count sum avg max min round upper lower length substr coalesce',
  java: 'String System Scanner Math ArrayList List Integer Double out println printf print',
  cpp: 'std cout cin endl string vector map sort main printf setprecision fixed',
};
const KWS = {}, FNS = {};
for (const k in KW) { KWS[k] = new Set(KW[k].split(' ')); FNS[k] = new Set(FN[k].split(' ')) }
function highlight(code, lang) {
  const cm = lang === 'python' ? '#[^\\n]*' : lang === 'sql' ? '--[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const str = lang === 'js' ? "`(?:\\\\[\\s\\S]|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'" : "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'";
  const re = new RegExp(`(${cm})|(${str})|(\\b\\d+(?:\\.\\d+)?\\b)|(#\\s*include|[A-Za-z_$][\\w$]*)`, 'g');
  let out = '', last = 0, m;
  const kw = KWS[lang], fn = FNS[lang];
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const t = esc(m[0]);
    if (m[1]) out += `<span class="t-c">${t}</span>`;
    else if (m[2]) out += `<span class="t-s">${t}</span>`;
    else if (m[3]) out += `<span class="t-n">${t}</span>`;
    else { const w = lang === 'sql' ? m[0].toLowerCase() : m[0]; out += kw.has(w) || /^#/.test(w) ? `<span class="t-k">${t}</span>` : fn.has(w) ? `<span class="t-f">${t}</span>` : t }
  }
  return out + esc(code.slice(last));
}

/* 回到上次玩到的那一关 */
function continueBtn(started) {
  const l = S.last;
  if (l && course(l.lang)) return `<a href="#${l.lang}-l-${l.id}"><button class="ghost">继续上次：${esc(LANG_LABEL[l.lang])} 第 ${esc(l.id)} 关</button></a>`;
  return started.length ? `<a href="#${started[0].lang}"><button class="ghost">继续学 ${esc(started[0].name)}</button></a>` : '';
}
/* 请浏览器把本站数据当成需要长期保存的数据，空间不够时不要自动清理（Chrome、Edge 不会弹窗） */
function keepStorage() {
  if (S.persistAsked || !navigator.storage || !navigator.storage.persist) return;
  S.persistAsked = 1;
  navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
}
/* ---------- 入口页 ---------- */
const ART = {
  python: `<svg class="art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice"><rect width="240" height="118" fill="#2b5b84"/><path d="M-10 84C40 84 40 40 90 40S140 84 190 84 230 50 250 50" fill="none" stroke="#1d4366" stroke-width="22" stroke-linecap="round"/><path d="M-10 84C40 84 40 40 90 40S140 84 190 84" fill="none" stroke="#ffd43b" stroke-width="14" stroke-linecap="round"/><ellipse cx="196" cy="84" rx="16" ry="12" fill="#1d4366"/><circle cx="203" cy="79" r="3.5" fill="#fff"/><circle cx="203" cy="89" r="3.5" fill="#fff"/></svg>`,
  javascript: `<svg class="art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice"><rect width="240" height="118" fill="#16161a"/><path d="M0 40h70v40h60V30h60v50h60" fill="none" stroke="#34343e" stroke-width="4"/><path d="M0 40h70v40h60V30h40" fill="none" stroke="#f7df1e" stroke-width="4"/>${[[70, 40], [130, 80], [130, 30], [190, 30], [190, 80]].map(([x, y], i) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="3" fill="${i < 3 ? '#f7df1e' : '#1f1f25'}" stroke="${i < 3 ? '#f7df1e' : '#34343e'}" stroke-width="2"/>`).join('')}<path d="M172 10l-8 14h6l-3 10 10-15h-6l3-9z" fill="#f7df1e"/></svg>`,
  sql: `<svg class="art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice"><rect width="240" height="118" fill="#2b2f36"/><path d="M40 40Q80 70 120 46T200 58" fill="none" stroke="#d63a3a" stroke-width="2.5"/>${[[40, 40, -6], [120, 46, 4], [200, 58, -3]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-24" y="-6" width="48" height="40" fill="#f6f3ea"/><path d="M-16 8h32M-16 16h24M-16 24h28" stroke="#cfc8b6" stroke-width="2"/></g><circle cx="${x}" cy="${y - 2}" r="5" fill="#d63a3a"/>`).join('')}</svg>`,
  java: `<svg class="art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice"><rect width="240" height="118" fill="#3b2418"/><rect x="16" y="20" width="208" height="80" rx="10" fill="#fffaf3"/>${[0, 1, 2, 3, 4].map(k => k < 3 ? `<circle cx="${48 + k * 36}" cy="60" r="14" fill="#e76f00"/><path d="M${43 + k * 36} 56h10l-1.5 8h-7z" fill="#fff"/>` : `<circle cx="${48 + k * 36}" cy="60" r="14" fill="none" stroke="#d8c3ad" stroke-width="2" stroke-dasharray="4 4"/>`).join('')}</svg>`,
  cpp: `<svg class="art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice"><rect width="240" height="118" fill="#17222e"/><path d="M-10 70C60 70 70 30 130 30S200 80 250 80" fill="none" stroke="#d93a3a" stroke-width="34"/><path d="M-10 70C60 70 70 30 130 30S200 80 250 80" fill="none" stroke="#fff" stroke-width="34" stroke-dasharray="8 8"/><path d="M-10 70C60 70 70 30 130 30S200 80 250 80" fill="none" stroke="#3d4249" stroke-width="28"/><path d="M-10 70C60 70 70 30 130 30S200 80 250 80" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 10"/><rect x="118" y="22" width="26" height="16" rx="5" fill="#00599c" stroke="#fff" stroke-width="2"/></svg>`,
};
const GOALS = [
  ['还没想好，先随便学学', ['python'], 'Python 语法最接近英语，报错也最友好，最适合当第一门。'],
  ['做数据分析、处理表格', ['sql', 'python'], '先学 SQL 从数据库里取数，再学 Python 做清洗和图表，是数据分析岗位最常见的组合。'],
  ['做网页、小程序', ['javascript'], '网页和小程序的交互都靠 JavaScript，写完马上能看到效果。'],
  ['进企业做后端开发', ['java', 'sql'], '国内后端岗位 Java 最多；后端天天跟数据库打交道，SQL 也要会。'],
  ['做游戏、打算法竞赛', ['cpp'], 'C++ 跑得最快，是游戏引擎和算法竞赛的主力。它最难，建议做好慢慢啃的准备。'],
];
const HELLO_DEMO = [
  ['python', 'print("你好，世界")', '你好，世界'],
  ['javascript', 'console.log(2 ** 10)', '1024'],
  ['sql', "SELECT name FROM users\nWHERE city = '武汉';", 'name\n小明\n小红'],
  ['java', 'System.out.println(7 / 2);', '3'],
  ['cpp', 'cout << "C++ 跑得最快" << endl;', 'C++ 跑得最快'],
];
function compareTable(me) {
  return `<div class="scroll"><table class="stack"><thead><tr><th>语言</th><th>上手难度</th><th>运行速度</th><th>类型</th><th>怎么运行</th><th>主要方向</th><th>常见岗位</th></tr></thead><tbody>${COURSES.map(c => `<tr class="${c.lang === me ? 'me' : ''}"><td data-l="语言"><a href="#${c.lang}-intro"><b>${esc(c.name)}</b></a></td><td data-l="上手难度" class="dots" title="${c.difficulty} / 5">${dots(c.difficulty)}</td><td data-l="运行速度" class="dots" title="${c.speed} / 5">${dots(c.speed)}</td><td data-l="类型">${esc(c.typing || '')}</td><td data-l="怎么运行">${esc(c.runs || '')}</td><td data-l="主要方向">${esc(c.main || '')}</td><td data-l="常见岗位">${esc(c.jobs || '')}</td></tr>`).join('')}</tbody></table></div>`;
}
function navBar(extra) {
  return `<nav class="nav"><a class="brand" href="#"><b>码上</b>闯关</a>${extra || ''}<a class="navl" href="#badges">成就</a><a class="navl" href="#share">分享卡片</a>${window.SITE && SITE.repo ? `<a class="navl" href="${esc(SITE.repo)}" target="_blank" rel="noopener">GitHub</a>` : ''}</nav>`;
}
function renderPortal() {
  setCourse(null); CUR = { lang: null, i: -1 };
  const total = COURSES.reduce((a, c) => a + c.levels, 0);
  const started = COURSES.filter(c => doneCount(c.lang) > 0);
  const pick = S.goal == null ? -1 : S.goal;
  const rec = pick >= 0 ? GOALS[pick][1] : [];
  view.innerHTML = `
<header class="top"><div class="wrap">${navBar()}
  <div class="hero"><div>
    <h1>零基础学编程，<br>从闯关开始</h1>
    <p class="sub">${COURSES.length} 门热门语言，${total} 关，从第一行代码一路写到能做小项目。代码在浏览器里直接运行，不用安装任何软件，打开就能学。</p>
    <div class="acts"><a href="#choose"><button class="pri">选一门语言开始</button></a>${continueBtn(started)}</div>
    ${started.length ? `<div class="stats"><div class="stat"><b>${streak()}</b><span>连续打卡天数</span></div><div class="stat"><b>${S.days[today()] || 0} / 3</b><span>今日目标</span></div><div class="stat"><b>${xpAll()}</b><span>总经验</span></div><div class="stat"><b>${Object.keys(S.badges).length} / ${BADGES.length}</b><span>成就</span></div></div>` : ''}
  </div>
  <div class="term" aria-hidden="true"><div class="bar"><i></i><i></i><i></i></div><pre id="demo"></pre></div></div>
</div></header>
<section class="sec" id="choose"><div class="wrap">
  <h2>选一门语言</h2>
  <p class="lead">点开每门语言都能看到它能做什么、优点缺点，以及和其他语言的对比。拿不准的话，先说说你想用编程做什么：</p>
  <div class="pick" role="group" aria-label="学编程想做什么">${GOALS.map((g, i) => `<button data-goal="${i}" aria-pressed="${i === pick}">${esc(g[0])}</button>`).join('')}</div>
  ${pick >= 0 ? `<div class="why"><b>推荐：${GOALS[pick][1].map(l => esc(LANG_LABEL[l])).join(' → ')}</b><br>${esc(GOALS[pick][2])}</div>` : ''}
  <div class="langs">${COURSES.map(c => {
    const n = doneCount(c.lang);
    return `<button class="lang ${c.lang}${rec.includes(c.lang) ? ' rec' : ''}" data-lang="${c.lang}">${ART[c.lang] || ''}<span class="body"><h3>${esc(c.name)}</h3><p><b>${esc(c.tagline)}</b></p><p>${esc(c.desc)}</p>
      <span class="meta"><span>难度 <span class="dots">${dots(c.difficulty)}</span></span><span>${c.levels} 关</span></span>${n ? `<span class="pbar"><i style="width:${Math.round(n / Math.max(c.levels, 1) * 100)}%"></i></span>` : ''}</span></button>`;
  }).join('')}</div>
</div></section>
<section class="sec"><div class="wrap">
  <h2>${COURSES.length} 门语言怎么比</h2>
  <p class="lead">难度和速度是 5 分制的大致印象，不是精确测量。没有最好的语言，只有更适合你目标的语言。</p>
  ${compareTable()}
</div></section>
<footer class="wrap foot">码上闯关是一个开源项目。代码运行全部在你的浏览器里完成，进度保存在这台设备上。
用到的开源工具：Pyodide（Python）、Acorn（JavaScript）、sql.js（SQL）、<a href="https://cheerpj.com" target="_blank" rel="noopener">CheerpJ</a>（Java，Built with CheerpJ）、YoWASP Clang（C++）。</footer>`;
  view.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; save(); const y = scrollY; renderPortal(); scrollTo(0, y) });
  view.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { location.hash = b.dataset.lang + (doneCount(b.dataset.lang) ? '' : '-intro') });
  demo();
}
function demo() {
  const el = $('#demo'); if (!el) return;
  clearTimeout(demo.t);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { const [l, c, o] = HELLO_DEMO[0]; el.innerHTML = `<span class="p">${LANG_LABEL[l]} ›</span> ${esc(c)}\n<span class="o">${esc(o)}</span>`; return }
  let k = 0, ch = 0;
  const step = () => {
    if (!document.body.contains(el)) return;
    const [l, c, o] = HELLO_DEMO[k];
    if (ch <= c.length) { el.innerHTML = `<span class="p">${LANG_LABEL[l]} ›</span> ${esc(c.slice(0, ch))}<span class="cursor"></span>`; ch++; demo.t = setTimeout(step, 55); return }
    el.innerHTML = `<span class="p">${LANG_LABEL[l]} ›</span> ${esc(c)}\n<span class="o">${esc(o)}</span>`;
    k = (k + 1) % HELLO_DEMO.length; ch = 0; demo.t = setTimeout(step, 2200);
  };
  step();
}

/* ---------- 语言介绍页 ---------- */
async function renderIntro(lang) {
  const c = course(lang); if (!c) return renderPortal();
  setCourse(lang); CUR = { lang: null, i: -1 };
  const info = c.info || {};
  const started = doneCount(lang) > 0;
  let chapters = '';
  try { const d = await loadLang(lang); chapters = d.chapters.map((ch, i) => `<li><b>第 ${i + 1} 章 ${esc(ch.title)}</b>（${ch.n} 关）${ch.intro ? '：' + esc(ch.intro) : ''}</li>`).join('') } catch (e) {}
  const uses = (info['能用来做什么'] || []).map(u => { const i = u.indexOf('：'); return `<div class="use">${i > 0 ? `<b>${esc(u.slice(0, i))}</b>${inl(u.slice(i + 1))}` : inl(u)}</div>` }).join('');
  view.innerHTML = `
<header class="top"><div class="wrap">${navBar(`<a class="navl" href="#">换一门语言</a>`)}
  <h1>${esc(c.name)}：${esc(c.tagline)}</h1>
  <p class="sub">${esc(c.desc)}</p>
  <p class="sub">适合：${esc(c.audience || '')}</p>
  <div class="stats"><div class="stat"><b class="dots">${dots(c.difficulty)}</b><span>上手难度</span></div><div class="stat"><b class="dots">${dots(c.speed)}</b><span>运行速度</span></div><div class="stat"><b>${c.levels}</b><span>关</span></div><div class="stat"><b>${c.chapters}</b><span>章</span></div></div>
  <div class="acts"><a href="#${lang}${started ? '' : '-l-1-1'}"><button class="pri">${started ? '继续学习' : '开始第一关'}</button></a><a href="#${lang}"><button class="ghost">看闯关地图</button></a></div>
</div></header>
<section class="sec"><div class="wrap">
  <h2>它是什么</h2><div class="lead" style="color:var(--ink)">${md(info['它是什么'] || '')}</div>
  <h2>能用来做什么</h2><div class="uses" style="margin:14px 0 30px">${uses}</div>
  <div class="intro">
    <div class="box"><h3>优点</h3><ul class="pros">${(info['优点'] || []).map(x => `<li>${inl(x)}</li>`).join('')}</ul></div>
    <div class="box"><h3>缺点</h3><ul class="cons">${(info['缺点'] || []).map(x => `<li>${inl(x)}</li>`).join('')}</ul></div>
  </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap intro">
  <div><h2>第一行代码长这样</h2><p class="lead">在屏幕上输出“你好，世界”。对比一下就能感受到这门语言的风格。</p><pre class="hello">${highlight(info.hello || '', CODE_LANG[lang])}</pre></div>
  <div><h2>这门课学什么</h2><ul class="lead" style="color:var(--ink);padding-left:1.2em">${chapters}</ul></div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><h2>和其他语言比</h2><p class="lead">高亮的这一行是 ${esc(c.name)}。点其他语言的名字可以看它们的介绍。</p>${compareTable(lang)}</div></section>
<footer class="wrap foot">${lang === 'java' ? 'Java 运行环境由 <a href="https://cheerpj.com" target="_blank" rel="noopener">CheerpJ</a> 提供（Built with CheerpJ）。' : ''}${lang === 'cpp' ? 'C++ 编译器来自 YoWASP Clang，第一次打开会下载约 100MB，之后浏览器会缓存。' : ''}</footer>`;
}

/* ---------- 课程地图 ---------- */
let mapLastW = 0;
async function renderMap(lang) {
  const c = course(lang); if (!c) return renderPortal();
  setCourse(lang);
  view.innerHTML = '<div class="loading">正在载入关卡……</div>';
  const d = await loadLang(lang);
  CUR = { lang, i: -1 };
  const n = doneCount(lang), r = rankOf(lang), ci = curIdx(lang), cl = d.levels[ci];
  view.innerHTML = `
<header class="top"><div class="wrap">${navBar(`<a class="navl" href="#">换一门语言</a><a class="navl" href="#${lang}-intro">语言介绍</a><a class="navl" href="#${lang}-cards">知识卡片</a>`)}
  <h1>${esc(c.name)} 闯关</h1>
  <div class="stats"><div class="stat"><b>${xpLang(lang)}</b><span>经验 XP</span></div><div class="stat"><b>${esc(r.name)}</b><span>${esc(r.next)}</span></div><div class="stat"><b>${n} / ${d.levels.length}</b><span>已过关</span></div><div class="stat"><b>${streak()}</b><span>连续打卡天数</span></div></div>
  <div class="track"><i style="width:${n / d.levels.length * 100}%"></i></div>
  <div class="acts"><button class="pri" id="go">${n === d.levels.length ? '全部通关！挑一关复习' : n ? `继续 ${cl.id}：${esc(cl.t)}` : `开始第一关：${esc(cl.t)}`}</button>
  <button class="ghost" id="sbx">沙盒：随便写</button><label class="sw"><input type="checkbox" id="free" ${S.free[lang] ? 'checked' : ''}> 解锁全部关卡</label><span class="pys" role="status"></span></div>
</div></header>
<div class="mapw"><svg id="map-svg" aria-label="闯关地图"></svg></div>
<footer class="wrap foot">关卡图标：数字是写代码题，<b>?</b> 是猜输出题，<b>!</b> 是找 bug 题。${lang === 'java' ? ' Java 运行环境由 <a href="https://cheerpj.com" target="_blank" rel="noopener">CheerpJ</a> 提供（Built with CheerpJ）。' : ''}</footer>`;
  $('#go').onclick = () => location.hash = `${lang}-l-${cl.id}`;
  $('#sbx').onclick = () => location.hash = `${lang}-sandbox`;
  $('#free').onchange = e => { S.free[lang] = e.target.checked; save(); drawMap() };
  pys(); mapLastW = 0; drawMap();
  if (lang !== 'java' && lang !== 'cpp') RUN[lang].warm();
}
function drawMap() {
  const svg = $('#map-svg'); if (!svg || !CUR.lang) return;
  const lang = CUR.lang, d = DATA[lang], W = svg.clientWidth || 700;
  mapLastW = W;
  const r = Maps[lang]({ W, chapters: d.chapters.map(c => ({ title: c.title, n: c.n })), levels: d.levels, done: i => isDone(lang, i), open: i => isOpen(lang, i), cur: curIdx(lang), esc });
  svg.style.height = r.h + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${r.h}`); svg.innerHTML = r.svg;
}
const ro = new ResizeObserver(() => { const s = $('#map-svg'); if (s && s.clientWidth && s.clientWidth !== mapLastW) drawMap() });
ro.observe(document.body);
function pickNode(e) {
  const g = e.target.closest && e.target.closest('#map-svg g[data-i]'); if (!g) return;
  const i = +g.dataset.i, lang = CUR.lang;
  if (!isOpen(lang, i)) { toast('还没解锁：先通过前一关，或者勾选“解锁全部关卡”'); return }
  location.hash = `${lang}-l-${DATA[lang].levels[i].id}`;
}
view.addEventListener('click', pickNode);
view.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#map-svg g[data-i]')) { e.preventDefault(); pickNode(e) } });

/* ---------- 知识卡片 ---------- */
async function renderCards(lang) {
  setCourse(lang);
  const d = await loadLang(lang); CUR = { lang, i: -1 };
  const got = d.levels.filter((l, i) => isDone(lang, i) && l.card).length;
  view.innerHTML = `
<header class="top"><div class="wrap">${navBar(`<a class="navl" href="#${lang}">← ${esc(LANG_LABEL[lang])} 地图</a>`)}
  <h1>${esc(LANG_LABEL[lang])} 知识卡片</h1><p class="sub">每通过一关收集一张。收集到的卡片就是一份随时能查的语法速查表。已收集 ${got} / ${d.levels.filter(l => l.card).length}。</p>
</div></header>
<section class="sec"><div class="wrap"><input class="search" id="q" type="search" placeholder="搜索，比如 循环、字典、JOIN" aria-label="搜索知识卡片"><div id="kcs"></div></div></section>`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase();
    $('#kcs').innerHTML = d.chapters.map((ch, ci) => {
      const ls = d.levels.map((l, i) => [l, i]).filter(([l]) => l.ch === ci && l.card && (!q || (l.t + l.card).toLowerCase().includes(q)));
      if (!ls.length) return '';
      return `<h2 style="font-size:22px;margin:26px 0 12px">第 ${ci + 1} 章 · ${esc(ch.title)}</h2><div class="cards">${ls.map(([l, i]) => { const on = isDone(lang, i); return `<div class="kc ${on ? '' : 'locked'}"><h4>${esc(l.t)}<span>${l.id}</span></h4><p>${on ? inl(l.card) : '过关后解锁这张卡片'}</p></div>` }).join('')}</div>`;
    }).join('') || '<p class="mut">没有找到相关的卡片。</p>';
  };
  $('#q').oninput = draw; draw();
}

/* ---------- 成就和分享 ---------- */
function renderBadges() {
  setCourse(null); CUR = { lang: null, i: -1 };
  view.innerHTML = `<header class="top"><div class="wrap">${navBar()}<h1>成就</h1><p class="sub">已获得 ${Object.keys(S.badges).length} / ${BADGES.length}。连续打卡天数：${streak()}，今天已过 ${S.days[today()] || 0} 关（目标 3 关）。</p></div></header>
<section class="sec"><div class="wrap"><div class="badges">${BADGES.map(([id, name, desc]) => `<div class="bd ${S.badges[id] ? '' : 'off'}">${medal(name, !!S.badges[id])}<div><b>${esc(name)}</b><span>${esc(desc)}</span></div></div>`).join('')}</div>
<p style="margin-top:24px"><a href="#share"><button class="pri">生成分享卡片</button></a></p></div></section>`;
}

const LANG_COLOR = { python: '#ffd43b', javascript: '#f7df1e', sql: '#d63a3a', java: '#e76f00', cpp: '#4aa3e8' };
async function renderShare() {
  setCourse(null); CUR = { lang: null, i: -1 };
  await Promise.all(COURSES.map(c => loadLang(c.lang).catch(() => {})));
  const total = COURSES.reduce((a, c) => a + doneCount(c.lang), 0);
  const text = `我在「码上闯关」学编程：已经通过 ${total} 关，连续打卡 ${streak()} 天，拿到 ${Object.keys(S.badges).length} 个成就。${SITE.url ? ' 一起来：' + SITE.url : ''}`;
  view.innerHTML = `<header class="top"><div class="wrap">${navBar()}<h1>分享卡片</h1><p class="sub">把学习进度做成一张图，发朋友圈或者群里给自己打打气。</p></div></header>
<section class="sec"><div class="wrap share"><canvas id="share-canvas" width="1080" height="1350" aria-label="学习进度分享卡片"></canvas>
<div><p class="lead" style="color:var(--ink)">${esc(text)}</p><div class="acts"><button class="pri" id="dl">保存图片</button><button id="cp">复制这段文字</button></div>
<p class="mut" style="margin-top:14px">如果“保存图片”没有反应，在图片上右键（手机上长按）也可以保存。</p></div></div></section>`;
  await document.fonts.ready;
  drawShare($('#share-canvas'), total);
  $('#dl').onclick = () => { const a = document.createElement('a'); a.download = '码上闯关-学习进度.png'; a.href = $('#share-canvas').toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove() };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(text); toast('已复制') } catch (e) { toast('复制被浏览器拦住了，手动选中文字复制吧') } };
}
function drawShare(cv, total) {
  const g = cv.getContext('2d'), W = 1080, H = 1350;
  g.fillStyle = '#15181d'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1d2128'; for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) g.fillRect(x, y, 2, 2);
  g.fillStyle = '#ffd43b'; g.font = '84px "ZCOOL KuaiLe", sans-serif'; g.fillText('码上闯关', 80, 170);
  g.fillStyle = '#b9c0c8'; g.font = '36px "Noto Sans SC", sans-serif'; g.fillText('零基础学编程 · 我的学习进度', 80, 236);
  const big = [[streak(), '连续打卡天数'], [total, '已通过关卡'], [Object.keys(S.badges).length, '获得成就']];
  big.forEach(([v, l], i) => {
    const x = 80 + i * 320;
    g.fillStyle = '#ffffff'; g.font = '700 110px "JetBrains Mono", monospace'; g.fillText(String(v), x, 420);
    g.fillStyle = '#8f99a3'; g.font = '32px "Noto Sans SC", sans-serif'; g.fillText(l, x, 470);
  });
  let y = 590;
  for (const c of COURSES) {
    const d = DATA[c.lang], n = doneCount(c.lang), all = d ? d.levels.length : c.levels;
    g.fillStyle = '#ffffff'; g.font = '700 42px "JetBrains Mono", monospace'; g.fillText(c.name, 80, y);
    g.fillStyle = '#8f99a3'; g.font = '32px "Noto Sans SC", sans-serif'; g.textAlign = 'right'; g.fillText(`${n} / ${all} 关 · ${d ? rankOf(c.lang).name : ''}`, W - 80, y); g.textAlign = 'left';
    g.fillStyle = '#2a2f37'; g.beginPath(); g.roundRect(80, y + 24, W - 160, 22, 11); g.fill();
    g.fillStyle = LANG_COLOR[c.lang] || '#ffd43b'; g.beginPath(); g.roundRect(80, y + 24, Math.max(22, (W - 160) * n / Math.max(all, 1)), 22, 11); g.fill();
    y += 128;
  }
  g.fillStyle = '#8f99a3'; g.font = '30px "Noto Sans SC", sans-serif';
  g.fillText(today().replace(/-/g, '.') + (SITE.url ? '  ·  ' + SITE.url : ''), 80, H - 80);
}

/* ---------- 关卡页 ---------- */
const play = $('#v-play'), ta = $('#code'), gut = $('#gut'), hl = $('#hl'), con = $('#con');
let errLine = 0, busy = false, rstArm = 0, sandbox = false;
const lvl = () => CUR.i >= 0 ? DATA[CUR.lang].levels[CUR.i] : null;
const codeKey = () => sandbox ? '__sandbox' : lvl().key;
function paint() {
  const n = ta.value.split('\n').length; let s = '';
  for (let i = 1; i <= n; i++) s += (i === errLine ? `<b>${i}</b>` : i) + '\n';
  gut.innerHTML = s; hl.innerHTML = highlight(ta.value, CODE_LANG[CUR.lang]) + '\n';
  sync();
}
function sync() { gut.scrollTop = ta.scrollTop; hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft }
ta.addEventListener('scroll', sync);
ta.addEventListener('input', () => { errLine = 0; paint(); if (CUR.lang) { cs(CUR.lang).code[codeKey()] = ta.value; clearTimeout(ta.t); ta.t = setTimeout(save, 400) } });
function ins(t) { ta.focus(); const ok = t === '' ? document.execCommand('delete') : document.execCommand('insertText', false, t); if (!ok) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')) } }
ta.addEventListener('keydown', e => {
  if (e.isComposing || e.keyCode === 229) return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run('run'); return }
  const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, unit = CUR.lang === 'python' ? '    ' : '    ';
  if (e.key === 'Tab') {
    e.preventDefault();
    if (e.shiftKey || (a !== b && v.slice(a, b).includes('\n'))) {
      const ls = v.lastIndexOf('\n', a - 1) + 1; let le = v.indexOf('\n', b > a && v[b - 1] === '\n' ? b - 1 : b); if (le < 0) le = v.length;
      const nb = v.slice(ls, le).split('\n').map(l => e.shiftKey ? l.replace(/^ {1,4}/, '') : unit + l).join('\n');
      ta.setSelectionRange(ls, le); ins(nb); ta.setSelectionRange(ls, ls + nb.length);
    } else ins(unit);
    return;
  }
  if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
    const ls = v.lastIndexOf('\n', a - 1) + 1, line = v.slice(ls, a); let ind = line.match(/^ */)[0];
    if (/[:{(\[]\s*$/.test(line)) ind += unit;
    e.preventDefault(); ins('\n' + ind); return;
  }
  if (e.key === '}' && a === b) { const ls = v.lastIndexOf('\n', a - 1) + 1, pre = v.slice(ls, a); if (/^ {4,}$/.test(pre)) { ta.setSelectionRange(a - 4, a); ins('}'); e.preventDefault(); return } }
  if (e.key === 'Backspace' && a === b) { const ls = v.lastIndexOf('\n', a - 1) + 1, pre = v.slice(ls, a); if (pre.length > 1 && /^ +$/.test(pre)) { e.preventDefault(); const k = pre.length % 4 || 4; ta.setSelectionRange(a - k, a); ins('') } }
});
function kindName(t) { return t === 'quiz' ? '猜输出' : t === 'fix' ? '找 bug' : '写代码' }
function tableHtml(t) {
  if (!t) return '';
  const rows = t.rows.slice(0, 200);
  return `<div class="rtable"><table><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v === null ? '<span class="mut">NULL</span>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.rows.length > 200 ? `<p class="mut">只显示前 200 行，一共 ${t.rows.length} 行。</p>` : `<p class="mut">${t.rows.length} 行</p>`}`;
}
async function openPlay(lang, id, isSandbox) {
  const d = await loadLang(lang);
  setCourse(lang); sandbox = !!isSandbox;
  const i = sandbox ? -1 : d.levels.findIndex(l => l.id === id);
  if (!sandbox && (i < 0 || !isOpen(lang, i))) { location.hash = lang; return }
  CUR = { lang, i };
  if (!sandbox) { S.last = { lang, id: d.levels[i].id }; save() }
  view.hidden = true; play.hidden = false; $('#hint').hidden = true;
  errLine = 0; rstArm = 0; $('#rst').textContent = '重置代码';
  const L = sandbox ? null : d.levels[i];
  const isQuiz = L && L.type === 'quiz';
  $('#editor-area').hidden = isQuiz;
  ['#sub', '#hnt', '#ans', '#prev', '#next'].forEach(s => $(s).hidden = sandbox);
  if (sandbox) {
    $('#crumb').innerHTML = `${esc(LANG_LABEL[lang])} · <b>沙盒</b>`;
    $('#lesson').innerHTML = `<h2>沙盒</h2><p>这里没有任务，适合试验刚学的写法、复现报错、写点自己的小程序。代码会自动保存。</p>
${lang === 'sql' ? '<p>可以直接查询 SQL 课里那几张案件表。</p>' : `<p>如果代码要读输入，把输入内容写在下面，每行一个，按顺序读取。</p><textarea class="sbin" id="sbin" aria-label="程序读到的输入，每行一个"></textarea>`}`;
    const sb = $('#sbin'); if (sb) { sb.value = S.sbin[lang] || ''; sb.oninput = () => { S.sbin[lang] = sb.value; save() } }
    ta.value = cs(lang).code.__sandbox ?? (d.levels[0] && d.levels[0].sol) ?? '';
  } else {
    const c = d.chapters[L.ch];
    $('#crumb').innerHTML = `${esc(LANG_LABEL[lang])} · 第 ${L.ch + 1} 章 ${esc(c.title)} · <b>${esc(L.id)} ${esc(L.t)}</b>${isDone(lang, i) ? ' · 已通过' : ''}`;
    let h = `<span class="kind">${kindName(L.type)} · ${xpOf(L)} XP</span><h2><small>${esc(L.id)}</small>${esc(L.t)}</h2>${md(L.teach)}`;
    if (isQuiz) {
      if (L.code) h += `<div class="ex"><div class="exh">代码</div><pre>${highlight(L.code, CODE_LANG[lang])}</pre></div>`;
      h += `<div class="task"><h3>${inl(L.q)}</h3></div><div class="quiz" id="quiz">${L.opts.map((o, k) => { const t = o.trim(), isCode = t.startsWith('`') && t.endsWith('`'); return `<button class="opt" data-k="${k}"><span class="l">${'ABCDE'[k]}</span>${isCode ? `<pre>${esc(t.slice(1, -1).replace(/\\n/g, '\n'))}</pre>` : `<span>${inl(t)}</span>`}</button>` }).join('')}</div>`;
    } else {
      if (L.ex) h += `<div class="ex"><div class="exh">例子</div><pre>${highlight(L.ex, CODE_LANG[lang])}</pre>${exampleOut(L, lang)}</div>`;
      const autoIn = L.inp && L.inp.length && lang !== 'sql' ? `<p class="autoin"><b>这一关会自动替你输入：</b>${L.inp.map(x => '<code>' + esc(x) + '</code>').join('、')}<br>你不用自己打字，程序每读一次输入（${READ_WORD[lang]}），就依次拿到一个。提交时还会换几组别的输入来检查，所以不能把答案写死。</p>` : '';
      h += `<div class="task"><h3>任务${L.type === 'fix' ? '：找出并修好 bug' : ''}</h3>${md(L.task)}${autoIn}</div>`;
      $('#hint').innerHTML = '<b>提示：</b>' + inl(L.hint);
      ta.value = cs(lang).code[L.key] ?? L.start;
    }
    $('#lesson').innerHTML = h;
    if (isQuiz) bindQuiz(L, lang, i);
    const rx = $('#runex'); if (rx) rx.onclick = () => runExample(L, lang);
  }
  con.innerHTML = isQuiz ? '<p class="mut">选一个答案。</p>' : `<p class="mut">写好代码后点“运行”看结果，点“提交检查”过关。</p>`;
  con.hidden = isQuiz && !isDone(lang, i);
  navBtns(); paint(); scrollTo(0, 0); ta.scrollTop = 0; pys();
  if (!isQuiz) RUN[lang].warm();
}
function exampleOut(L, lang) {
  if (lang === 'sql') return L.exo ? `<div class="exh">查询结果</div><div style="padding:8px 14px">${tableHtml(L.exo)}</div>` : '';
  if (L.exo !== undefined) return `<div class="exh">运行结果</div><pre>${esc(L.exo)}</pre>`;
  return `<div class="exh">运行结果<button id="runex">运行这个例子</button></div><pre id="exo" class="mut">点右边的按钮看看会输出什么。</pre>`;
}
async function runExample(L, lang) {
  const el = $('#exo'); el.textContent = '运行中……';
  try { const r = await RUN[lang].run({ level: L, code: L.ex, mode: 'run', inputs: L.inp }); el.textContent = (r.out || '') + (r.err ? (r.out ? '\n' : '') + r.err.type + ': ' + r.err.msg : '') || '（没有输出）' }
  catch (e) { el.textContent = '运行环境没有加载成功：' + e.message }
}
function bindQuiz(L, lang, i) {
  const st = cs(lang);
  const show = async (k) => {
    const ok = k === L.ans, first = !isDone(lang, i);
    $('#quiz').querySelectorAll('.opt').forEach(b => { const j = +b.dataset.k; b.disabled = true; if (j === L.ans) b.classList.add('right'); else if (j === k) b.classList.add('wrong') });
    if (first) {
      const xp = ok ? xpOf(L) : Math.ceil(xpOf(L) / 2);
      if (ok) S.n.quizFirst++; else st.peek[L.key] = true;
      pass(lang, i, xp);
    }
    con.hidden = false;
    let h = first ? winBox(lang, i, ok ? `答对了！+${xpOf(L)} XP` : `答错了，没关系，看看解释。+${Math.ceil(xpOf(L) / 2)} XP`, ok) : winBox(lang, i, ok ? '答对了，复习成功。' : '这次选错了，看看下面的解释。', ok);
    h += `<div class="hint" style="margin-top:12px"><b>解释：</b>${md(L.why)}</div>`;
    if (L.code) {
      if (lang === 'python' && L.out !== undefined) h += `<p class="ch">真实运行结果</p><pre class="out">${esc(L.out)}</pre>`;
      else if (lang === 'sql' && L.exo) h += `<p class="ch">真实查询结果</p>${tableHtml(L.exo)}`;
      else h += `<p><button id="qrun">运行这段代码，看真实结果</button></p><pre class="out" id="qout"></pre>`;
    }
    con.innerHTML = h; bindWin(lang, i);
    const q = $('#qrun'); if (q) q.onclick = async () => { $('#qout').textContent = '运行中……'; try { const r = await RUN[lang].run({ level: L, code: L.code, mode: 'run', inputs: L.inp }); $('#qout').textContent = (r.out || '') + (r.err ? '\n' + r.err.type + ': ' + r.err.msg : '') || '（没有输出）' } catch (e) { $('#qout').textContent = '运行环境没有加载成功' } };
  };
  $('#quiz').querySelectorAll('.opt').forEach(b => b.onclick = () => show(+b.dataset.k));
  if (isDone(lang, i)) { con.hidden = false; con.innerHTML = '<p class="mut">这一关已经通过了，可以再选一次复习。</p>' }
}
function navBtns() {
  if (sandbox) return;
  const lang = CUR.lang, i = CUR.i, n = DATA[lang].levels.length;
  $('#prev').disabled = i === 0; $('#next').disabled = i === n - 1 || !isOpen(lang, i + 1);
  updAns();
}
function updAns() {
  if (sandbox || !lvl()) return;
  const st = cs(CUR.lang), L = lvl(), f = st.fails[L.key] || 0, ok = f >= 2 || !!st.done[L.key];
  $('#ans').disabled = !ok; $('#ans').textContent = ok ? '看答案' : `看答案（再试 ${2 - f} 次）`;
}
function pass(lang, i, xp) {
  const L = DATA[lang].levels[i], st = cs(lang);
  if (st.done[L.key]) return false;
  st.done[L.key] = { xp, t: Date.now() };
  keepStorage();
  S.days[today()] = (S.days[today()] || 0) + 1;
  if (st.errs[L.key]) S.n.errFixed++;
  if (L.type === 'fix') S.n.fixDone = (S.n.fixDone || 0) + 1;
  if (L.type === 'code' && !st.fails[L.key]) S.n.oneshot = 1;
  const h = new Date().getHours(); if (h < 5) S.n.night = 1;
  const chLv = DATA[lang].levels.map((l, k) => [l, k]).filter(([l]) => l.ch === L.ch);
  if (chLv.every(([, k]) => isDone(lang, k))) { S.n.chapter = 1; toast(`第 ${L.ch + 1} 章「${DATA[lang].chapters[L.ch].title}」全部完成！`) }
  save(); checkBadges();
  if (S.days[today()] === 3) toast('今日目标完成：今天已经过了 3 关');
  return true;
}
function winBox(lang, i, msg, good) {
  const last = i === DATA[lang].levels.length - 1;
  return `<div class="win" style="${good ? '' : 'background:var(--soft);color:var(--ink)'}"><b>${good ? '过关！' : '记住啦'}</b><span>${esc(msg)}</span><button id="nx">${last ? '回地图看看' : '下一关 →'}</button></div>`;
}
function bindWin(lang, i) {
  const nx = $('#nx'); if (!nx) return;
  nx.focus({ preventScroll: true });
  nx.onclick = () => { location.hash = i === DATA[lang].levels.length - 1 ? lang : `${lang}-l-${DATA[lang].levels[i + 1].id}` };
}
function errHtml(e) {
  return `<div class="err"><b>${e.line ? `第 ${e.line} 行出错` : '出错了'}：${esc(e.type)}</b><pre>${esc(e.msg)}${e.text ? '\n→ ' + esc(e.text) : ''}</pre>${e.tip ? `<p>${esc(e.tip)}</p>` : ''}${e.full ? `<details><summary>完整报错</summary><pre>${esc(e.full)}</pre></details>` : ''}</div>`;
}
function render(r, mode, inputs) {
  const lang = CUR.lang, L = lvl(), st = cs(lang);
  let h = '';
  const shownIn = lang !== 'sql' && inputs && inputs.length ? `<p class="ch">${sandbox ? '你填的输入' : '自动输入的内容（不是程序打印的）'}</p><pre class="out inpbox">${esc(inputs.join('\n'))}</pre>` : '';
  if (mode === 'check' && L) {
    if (r.ok) {
      const xp = st.peek[L.key] ? Math.round(xpOf(L) / 2) : xpOf(L);
      const first = pass(lang, CUR.i, xp);
      h += winBox(lang, CUR.i, first ? `+${xp} XP${st.peek[L.key] ? '（看过答案，经验减半）' : ''}` : '已经通过过了，复习成功。', true);
      if (!/已通过/.test($('#crumb').innerHTML)) $('#crumb').innerHTML += ' · 已通过';
    } else {
      st.fails[L.key] = (st.fails[L.key] || 0) + 1; save();
      h += `<div class="fail"><b>还没过</b><pre>${esc(r.fail || '')}</pre></div>`;
    }
    navBtns();
  }
  if (r.err) { errLine = r.err.line || 0; if (L) { st.errs[L.key] = 1; save() } h += errHtml(r.err) } else errLine = 0;
  if (r.table) h += `<p class="ch">查询结果</p>${tableHtml(r.table)}`;
  if (r.note) h += `<p class="mut">${esc(r.note)}</p>`;
  h += shownIn;
  if (!r.table) h += r.out ? `<p class="ch">输出（你的代码打印出来的）</p><pre class="out">${esc(r.out)}</pre>` : (r.err || r.note ? '' : `<p class="ch">输出</p><p class="mut">（没有输出：代码里还没有 ${lang === 'python' ? 'print' : lang === 'javascript' ? 'console.log' : lang === 'java' ? 'System.out.println' : 'cout'} 打印任何东西）</p>`);
  if (mode === 'run' && L && !sandbox && !r.err && !isDone(lang, CUR.i)) h += `<p class="mut" style="margin-top:10px">这只是运行看结果，还<b>没算过关</b>。觉得没问题，就点「提交检查」。</p>`;
  con.innerHTML = h; paint();
  if (r.ok) bindWin(lang, CUR.i);
}
async function run(mode) {
  if (busy || !CUR.lang) return;
  busy = true; $('#run').disabled = $('#sub').disabled = true;
  const lang = CUR.lang, L = lvl(), R = RUN[lang];
  con.innerHTML = `<p class="mut">${R.state === 'ready' ? (lang === 'java' || lang === 'cpp' ? '编译并运行中……' : '运行中……') : '运行环境加载中，加载完就运行……'}</p>`;
  try {
    let inputs = L ? L.inp : [];
    if (sandbox) { const sb = $('#sbin'); inputs = sb ? sb.value.split('\n').filter((x, k, a) => x !== '' || k < a.length - 1) : [] }
    const r = await R.run({ level: L || { check: '', sol: '', inp: inputs }, code: ta.value, mode: sandbox ? 'run' : mode, inputs });
    render(r, sandbox ? 'run' : mode, inputs);
  } catch (e) {
    con.innerHTML = `<div class="err"><b>运行环境没有加载成功</b><p>检查网络后，点上方红色的状态按钮重试。</p><pre>${esc(e.message || e)}</pre></div>`;
  } finally { busy = false; $('#run').disabled = $('#sub').disabled = false }
}
$('#run').onclick = () => run('run');
$('#sub').onclick = () => run('check');
$('#hnt').onclick = () => { $('#hint').hidden = !$('#hint').hidden };
$('#ans').onclick = () => {
  const L = lvl(), st = cs(CUR.lang); if (!st.done[L.key]) st.peek[L.key] = true; save();
  const dv = document.createElement('div'); dv.className = 'sol';
  dv.innerHTML = `<p class="ch">参考答案${st.done[L.key] ? '' : '（这一关再过关只得一半经验）'}</p><pre>${highlight(L.sol, CODE_LANG[CUR.lang])}</pre><button id="use">放进编辑器</button>`;
  con.prepend(dv); $('#use').onclick = () => { ta.value = L.sol; st.code[L.key] = L.sol; save(); errLine = 0; paint() };
};
$('#rst').onclick = () => {
  if (!rstArm) { rstArm = 1; $('#rst').textContent = '确定重置？'; setTimeout(() => { rstArm = 0; $('#rst').textContent = '重置代码' }, 3000); return }
  rstArm = 0; $('#rst').textContent = '重置代码';
  ta.value = sandbox ? '' : lvl().start; delete cs(CUR.lang).code[codeKey()]; save(); errLine = 0; paint(); ta.focus();
};
$('#back').onclick = () => { location.hash = CUR.lang };
$('#prev').onclick = () => { location.hash = `${CUR.lang}-l-${DATA[CUR.lang].levels[CUR.i - 1].id}` };
$('#next').onclick = () => { location.hash = `${CUR.lang}-l-${DATA[CUR.lang].levels[CUR.i + 1].id}` };

/* ---------- 路由 ---------- */
async function route() {
  const h = location.hash.slice(1);
  play.hidden = true; view.hidden = false;
  clearTimeout(demo.t);
  try {
    let m;
    if (!h || h === 'choose') { renderPortal(); if (h === 'choose') setTimeout(() => { const el = $('#choose'); el && el.scrollIntoView() }, 0); return }
    if (h === 'badges') return renderBadges();
    if (h === 'share') return renderShare();
    if ((m = h.match(/^(\w+)-intro$/)) && course(m[1])) return await renderIntro(m[1]);
    if ((m = h.match(/^(\w+)-cards$/)) && course(m[1])) return await renderCards(m[1]);
    if ((m = h.match(/^(\w+)-sandbox$/)) && course(m[1])) return await openPlay(m[1], null, true);
    if ((m = h.match(/^(\w+)-l-(\d+-\d+)$/)) && course(m[1])) return await openPlay(m[1], m[2]);
    if (course(h)) return await renderMap(h);
    renderPortal();
  } catch (e) {
    view.innerHTML = `<div class="loading">页面加载失败：${esc(e.message || e)}。检查网络后刷新试试。</div>`;
  }
}
addEventListener('hashchange', route);
fetch(`data/courses.json?v=${SITE.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json() }).then(c => {
  COURSES = c.filter(x => x.levels > 0);
  route();
}).catch(() => { view.innerHTML = '<div class="loading">课程数据没有载入成功，请刷新页面。如果是在本地打开，先运行 python tools/build.py。</div>' });
}
