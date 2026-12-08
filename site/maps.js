/* 五门语言各自的闯关地图。Maps[lang](ctx) 返回 {svg: SVG 内容字符串, h: 高度}。
   ctx = {W, chapters:[{title,n}], levels, done(i), open(i), cur, esc}
   每个关卡节点都是 <g class="nd" data-i="序号" ...>，点击和键盘由 app.js 统一处理。 */
'use strict';
(function () {
function layout(ctx, o) {
  const { W, chapters } = ctx;
  const nar = W < 560, rowH = nar ? o.rowN : o.row, P = nar ? o.padN : o.pad, top = o.top;
  const maxN = Math.max(...chapters.map(c => c.n), 2), sp = (W - 2 * P) / (maxN - 1);
  const pts = []; let first = 0;
  chapters.forEach((c, r) => {
    const dir = r % 2 ? -1 : 1, y = top + r * rowH;
    for (let k = 0; k < c.n; k++) pts.push({ x: dir > 0 ? P + k * sp : W - P - k * sp, y, dir, r, k, i: first + k });
    first += c.n;
  });
  return { pts, P, rowH, nar, sp, h: top + (chapters.length - 1) * rowH + o.bottom };
}
function segs(L, W, curve) {
  const s = [], { pts, P, rowH } = L;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (a.r === b.r) { s.push(`L${b.x} ${b.y}`); continue }
    const xe = a.dir > 0 ? W - P : P;
    if (curve) { const bb = a.dir * Math.min(P * 1.25, rowH * 0.6); s.push(`L${xe} ${a.y}C${xe + bb} ${a.y} ${xe + bb} ${b.y} ${xe} ${b.y}L${b.x} ${b.y}`) }
    else { const xo = xe + a.dir * Math.min(P * 0.6, 28); s.push(`L${xo} ${a.y}L${xo} ${b.y}L${b.x} ${b.y}`) }
  }
  return s;
}
function label(ctx, p, text, cls, dy) {
  const anchor = p.dir > 0 ? 'start' : 'end';
  return `<text class="${cls}" x="${p.x + (p.dir > 0 ? -8 : 8)}" y="${p.y - dy}" text-anchor="${anchor}">${ctx.esc(text)}</text>`;
}
function chapterLabels(ctx, L, cls, dy) {
  let h = '';
  ctx.chapters.forEach((c, r) => {
    const p = L.pts.find(q => q.r === r && q.k === 0);
    const dn = L.pts.filter(q => q.r === r && ctx.done(q.i)).length;
    h += label(ctx, p, `第 ${r + 1} 章 · ${c.title}　${dn}/${c.n}`, cls, dy);
  });
  return h;
}
function node(ctx, p, inner, extra) {
  const l = ctx.levels[p.i], d = ctx.done(p.i), u = ctx.open(p.i);
  const cls = d ? 'nd done' : u ? 'nd open' : 'nd lock';
  const kind = l.type === 'quiz' ? '猜输出' : l.type === 'fix' ? '找 bug' : '写代码';
  const lbl = `${l.id} ${l.t}（${kind}）${d ? '，已通过' : u ? '' : '，未解锁'}`;
  return `<g class="${cls} ${extra || ''}" data-i="${p.i}" tabindex="${u ? 0 : -1}" role="button" aria-label="${ctx.esc(lbl)}" transform="translate(${p.x} ${p.y})"><title>${ctx.esc(lbl)}</title><circle class="hit" r="24"/>${inner}</g>`;
}
const typeMark = l => l.type === 'quiz' ? '?' : l.type === 'fix' ? '!' : '';

/* Python：小蛇沿路线爬，过一关长一节 */
function python(ctx) {
  const L = layout(ctx, { row: 112, rowN: 94, pad: 72, padN: 36, top: 64, bottom: 44 });
  const s = segs(L, ctx.W, true), hi = ctx.cur, p0 = L.pts[0], pc = L.pts[hi];
  const body = `M${p0.x} ${p0.y}` + s.slice(0, hi).join(''), rest = `M${pc.x} ${pc.y}` + s.slice(hi).join('');
  let h = `<path d="${rest}" fill="none" stroke="var(--line)" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11"/>`;
  if (hi > 0) h += `<path d="${body}" fill="none" stroke="#2b5b84" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${body}" fill="none" stroke="#ffd43b" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${body}" fill="none" stroke="#e3b51c" stroke-width="17" stroke-dasharray="3 11" stroke-linejoin="round"/>
<path d="${body}" fill="none" stroke="#fff3b0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -4)" opacity=".8"/>`;
  h += chapterLabels(ctx, L, 'chl', 30);
  for (const p of L.pts) {
    const l = ctx.levels[p.i];
    if (p.i === hi) h += node(ctx, p, `<g transform="scale(${p.dir},1)"><path class="anim-tongue" d="M20 0h10l5 -4M30 0l5 4" stroke="#d93025" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse rx="22" ry="17" fill="#2b5b84"/><ellipse cx="-2" cy="-6" rx="14" ry="6" fill="#fff" opacity=".16"/>
<circle cx="9" cy="-8" r="5" fill="#fff"/><circle cx="10.5" cy="-8" r="2.4" fill="#111"/><circle cx="9" cy="8" r="5" fill="#fff"/><circle cx="10.5" cy="8" r="2.4" fill="#111"/></g>`, 'cur');
    else h += node(ctx, p, `<circle class="dot" r="${ctx.done(p.i) && p.i < hi ? 12 : 15}"/><text dy="4.5">${typeMark(l) || p.k + 1}</text>`);
  }
  return { svg: h, h: L.h };
}

/* JavaScript：电路板，过关的线路被电流点亮 */
function javascript(ctx) {
  const L = layout(ctx, { row: 110, rowN: 92, pad: 64, padN: 34, top: 62, bottom: 44 });
  const s = segs(L, ctx.W, false), hi = ctx.cur, p0 = L.pts[0], pc = L.pts[hi];
  const lit = `M${p0.x} ${p0.y}` + s.slice(0, hi).join(''), dark = `M${pc.x} ${pc.y}` + s.slice(hi).join('');
  let h = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<pattern id="pcb" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="var(--grid)"/></pattern></defs>
<rect width="100%" height="100%" fill="url(#pcb)"/>
<path d="${dark}" fill="none" stroke="var(--trace)" stroke-width="5" stroke-linejoin="round"/>`;
  if (hi > 0) h += `<path d="${lit}" fill="none" stroke="#f7df1e" stroke-width="7" stroke-linejoin="round" filter="url(#glow)" opacity=".7"/>
<path d="${lit}" fill="none" stroke="#f7df1e" stroke-width="4" stroke-linejoin="round"/>
<path class="anim-current" d="${lit}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-dasharray="6 34"/>`;
  h += chapterLabels(ctx, L, 'chl', 34);
  for (const p of L.pts) {
    const l = ctx.levels[p.i], d = ctx.done(p.i), w = 30;
    const pins = [-8, 0, 8].map(o => `<path d="M${o} ${-w / 2}v-5M${o} ${w / 2}v5" stroke="${d ? '#f7df1e' : 'var(--trace)'}" stroke-width="2"/>`).join('');
    let inner = `${pins}<rect class="chip" x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="4"/><text dy="4.5">${typeMark(l) || p.k + 1}</text>`;
    if (p.i === hi) inner += `<path class="anim-spark" d="M3 -30l-9 14h7l-4 12 11 -16h-7l4 -10z" fill="#f7df1e" stroke="#16161a" stroke-width="1.5" stroke-linejoin="round"/>`;
    h += node(ctx, p, inner, p.i === hi ? 'cur' : '');
  }
  return { svg: h, h: L.h };
}

/* SQL：证据墙，卡片用红线连起来 */
function sql(ctx) {
  const L = layout(ctx, { row: 128, rowN: 108, pad: 70, padN: 38, top: 74, bottom: 56 });
  const rot = i => ((i * 37) % 11) - 5;
  let h = `<defs><filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity=".45"/></filter></defs>`;
  for (let i = 0; i < L.pts.length - 1; i++) {
    const a = L.pts[i], b = L.pts[i + 1], on = i < ctx.cur;
    const ax = a.x, ay = a.y - 16, bx = b.x, by = b.y - 16;
    const sag = a.r === b.r ? 26 : 0;
    const d = a.r === b.r ? `M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + sag} ${bx} ${by}` : `M${ax} ${ay}C${ax + a.dir * 60} ${ay + 40} ${bx + a.dir * 60} ${by - 60} ${bx} ${by}`;
    h += `<path d="${d}" fill="none" stroke="${on ? '#d63a3a' : 'var(--string-off)'}" stroke-width="${on ? 2.5 : 1.5}" ${on ? '' : 'stroke-dasharray="4 5"'}/>`;
  }
  ctx.chapters.forEach((c, r) => {
    const p = L.pts.find(q => q.r === r && q.k === 0);
    const dn = L.pts.filter(q => q.r === r && ctx.done(q.i)).length;
    const x = p.dir > 0 ? p.x - 26 : p.x + 26, anchor = p.dir > 0 ? 'start' : 'end';
    h += `<text class="chl" x="${x}" y="${p.y - 46}" text-anchor="${anchor}">卷宗 ${r + 1} · ${ctx.esc(c.title)}　${dn}/${c.n}</text>`;
  });
  for (const p of L.pts) {
    const l = ctx.levels[p.i], d = ctx.done(p.i), u = ctx.open(p.i);
    let inner = `<g transform="rotate(${rot(p.i)})" filter="url(#shadow)"><rect class="card" x="-24" y="-20" width="48" height="40" rx="2"/>
<path d="M-16 -6h32M-16 2h24M-16 10h28" stroke="var(--card-line)" stroke-width="2"/>`;
    if (d) inner += `<circle r="13" cx="6" cy="4" fill="none" stroke="#d63a3a" stroke-width="2.5" opacity=".85"/><text class="stamp" x="6" y="9">破</text>`;
    else if (u) inner += `<text class="cardno" y="7">${typeMark(l) || p.k + 1}</text>`;
    else inner += `<text class="cardno" y="7">？</text>`;
    inner += `</g><circle cx="0" cy="-17" r="5" fill="#d63a3a" stroke="#7a1616" stroke-width="1.5"/>`;
    if (p.i === ctx.cur) inner += `<g class="anim-glass" transform="translate(20 14)"><circle r="11" fill="rgba(255,255,255,.25)" stroke="#f5c542" stroke-width="3.5"/><path d="M8 8l9 9" stroke="#f5c542" stroke-width="5" stroke-linecap="round"/></g>`;
    h += node(ctx, p, inner, p.i === ctx.cur ? 'cur' : '');
  }
  return { svg: h, h: L.h };
}

/* Java：咖啡店集章卡，一章一张卡 */
function java(ctx) {
  const { W } = ctx, nar = W < 560;
  const cardH = nar ? 118 : 128, gap = 22, pad = nar ? 10 : 24;
  let h = '', y = 16, first = 0;
  const cup = `<path d="M-7 -4h14l-2 11h-10z" fill="#fff"/><path d="M7 -1h3a2.5 2.5 0 0 1 0 5h-3" fill="none" stroke="#fff" stroke-width="2"/>`;
  ctx.chapters.forEach((c, r) => {
    const x0 = pad, w = W - pad * 2, n = c.n;
    const dn = Array.from({ length: n }, (_, k) => ctx.done(first + k)).filter(Boolean).length;
    h += `<g transform="translate(${x0} ${y})"><rect class="stampcard" width="${w}" height="${cardH}" rx="14"/>
<rect x="8" y="8" width="${w - 16}" height="${cardH - 16}" rx="9" fill="none" class="stampcard-in"/>
<text class="chl" x="22" y="34">第 ${r + 1} 张卡 · ${ctx.esc(c.title)}</text><text class="chc" x="${w - 22}" y="34" text-anchor="end">集章 ${dn}/${n}</text></g>`;
    const sp = Math.min(84, (w - 60) / Math.max(n, 1));
    for (let k = 0; k < n; k++) {
      const i = first + k, l = ctx.levels[i], d = ctx.done(i);
      const p = { x: x0 + 30 + sp * (k + 0.5), y: y + cardH / 2 + 16, i, k, dir: 1 };
      let inner;
      if (d) inner = `<g transform="rotate(${((i * 29) % 21) - 10})"><circle r="21" fill="#e76f00"/><circle r="17" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/>${cup}</g>`;
      else inner = `<circle class="slot" r="21"/><text dy="5">${typeMark(l) || k + 1}</text>`;
      if (i === ctx.cur) inner += `<path class="anim-steam" d="M-5 -30q-4 -6 0 -12M5 -30q-4 -6 0 -12" fill="none" stroke="#e76f00" stroke-width="2.5" stroke-linecap="round"/>`;
      h += node(ctx, p, inner, i === ctx.cur ? 'cur' : '');
    }
    first += n; y += cardH + gap;
  });
  return { svg: h, h: y };
}

/* C++：赛道，车停在当前关，终点是格子旗 */
function cpp(ctx) {
  const L = layout(ctx, { row: 118, rowN: 100, pad: 74, padN: 40, top: 64, bottom: 52 });
  const s = segs(L, ctx.W, true), hi = ctx.cur, p0 = L.pts[0], pe = L.pts[L.pts.length - 1];
  const all = `M${p0.x - 24 * p0.dir} ${p0.y}L${p0.x} ${p0.y}` + s.join('') + `L${pe.x + 30 * pe.dir} ${pe.y}`;
  const done = `M${p0.x} ${p0.y}` + s.slice(0, hi).join('');
  let h = `<path d="${all}" fill="none" stroke="#d93a3a" stroke-width="44" stroke-linejoin="round"/>
<path d="${all}" fill="none" stroke="#f4f4f4" stroke-width="44" stroke-linejoin="round" stroke-dasharray="10 10"/>
<path d="${all}" fill="none" stroke="var(--asphalt)" stroke-width="36" stroke-linejoin="round"/>`;
  if (hi > 0) h += `<path d="${done}" fill="none" stroke="#00599c" stroke-width="36" stroke-linejoin="round" opacity=".55"/>`;
  h += `<path d="${all}" fill="none" stroke="#f4f4f4" stroke-width="2" stroke-dasharray="14 12" opacity=".8"/>`;
  const fx = pe.x + 30 * pe.dir;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) h += `<rect x="${fx - 5 + b * 5}" y="${pe.y - 18 + a * 9}" width="5" height="9" fill="${(a + b) % 2 ? '#111' : '#fff'}"/>`;
  h += chapterLabels(ctx, L, 'chl', 34);
  for (const p of L.pts) {
    const l = ctx.levels[p.i], d = ctx.done(p.i);
    let inner;
    if (p.i === hi) inner = `<g transform="scale(${p.dir},1)"><rect x="-17" y="-10" width="34" height="20" rx="7" fill="#00599c" stroke="#fff" stroke-width="2"/>
<rect x="2" y="-7" width="9" height="14" rx="3" fill="#9fd4ff"/><rect x="-13" y="-13" width="8" height="4" rx="1.5" fill="#111"/><rect x="-13" y="9" width="8" height="4" rx="1.5" fill="#111"/>
<rect x="6" y="-13" width="8" height="4" rx="1.5" fill="#111"/><rect x="6" y="9" width="8" height="4" rx="1.5" fill="#111"/><path class="anim-exhaust" d="M-20 0h-10" stroke="#ccc" stroke-width="3" stroke-linecap="round"/></g>`;
    else inner = `<circle class="dot" r="13"/><text dy="4.5">${typeMark(l) || p.k + 1}</text>`;
    h += node(ctx, p, inner, p.i === hi ? 'cur' : d ? '' : '');
  }
  return { svg: h, h: L.h };
}

window.Maps = { python, javascript, sql, java, cpp };
})();
