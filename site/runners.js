/* 五门语言的运行器。统一接口：
     runner.warm()                          预加载，返回 Promise
     runner.run({level, code, mode, inputs}) mode 为 'run' 或 'check'
       → {out, err:{type,msg,line,text,tip}|null, ok, fail, table?, note?}
     runner.state / runner.status           'idle' | 'loading' | 'ready' | 'fail'，以及给人看的说明
   状态变化时触发 window 上的 'runner-status' 事件。 */
'use strict';
(function () {
const CDN = {
  pyodide: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  acorn: 'https://cdn.jsdelivr.net/npm/acorn@8.12.1/dist/acorn.js',
  sqljs: 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/',
  clang: 'https://cdn.jsdelivr.net/npm/@yowasp/clang@21.1.4-3/gen/bundle.js',
  cheerpj: 'https://cjrtnc.leaningtech.com/5.0/loader.js',
};
const CN_RE = /[，。：；（）“”‘’！？【】]/;
const CN_TIP = '这一行有中文标点（比如 ，；（）“”）。代码里的符号必须用英文半角，只有引号里面的文字可以用中文。';
const TIMEOUT_TIP = '运行超过时间限制，已经强制停下。可能是死循环（循环条件一直成立），也可能是算法太慢。';

function norm(s) {
  const lines = String(s).replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/\s+$/, ''));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  while (lines.length && lines[0] === '') lines.shift();
  return lines.join('\n');
}
function lineText(code, line) {
  const ls = code.split('\n');
  return line && line > 0 && line <= ls.length ? ls[line - 1].trim() : '';
}
function stripCLike(code) {
  let out = '', i = 0, q = null;
  while (i < code.length) {
    const c = code[i], d = code[i + 1];
    if (q) { out += c; if (c === '\\') { out += d || ''; i += 2; continue } if (c === q) q = null; i++; continue }
    if (c === '"' || c === "'") { q = c; out += c; i++; continue }
    if (c === '/' && d === '/') { while (i < code.length && code[i] !== '\n') i++; continue }
    if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); i = j < 0 ? code.length : j + 2; continue }
    out += c; i++;
  }
  return out;
}
function blobWorker(src, opts) { return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), opts) }

class Base {
  constructor(lang) { this.lang = lang; this.state = 'idle'; this.status = ''; this.t0 = 0 }
  set(state, status) {
    this.state = state; this.status = status || '';
    window.dispatchEvent(new CustomEvent('runner-status', { detail: { lang: this.lang, state, status: this.status } }));
  }
  warm() { if (!this.ready) { this.t0 = Date.now(); this.ready = this.load(); this.ready.catch(() => {}) } return this.ready }
  reset() { this.ready = null }
}

/* ---------- Python：Pyodide 跑在 Worker 里 ---------- */
class PythonRunner extends Base {
  constructor(data) { super('python'); this.data = data; this.seq = 0; this.pend = null }
  load() {
    this.set('loading', '正在加载 Python（首次约 10MB）');
    const src = `importScripts('${CDN.pyodide}pyodide.js');
let py;const ready=loadPyodide({indexURL:'${CDN.pyodide}'}).then(p=>{py=p});
onmessage=async e=>{const m=e.data;try{await ready;
 if(m.harness){py.runPython(m.harness);postMessage({id:m.id,ok:1});return}
 py.globals.set('_a',m.arg);postMessage({id:m.id,res:py.runPython('run_level_json(_a)')});
}catch(err){postMessage({id:m.id,fail:String(err&&err.message||err)})}};`;
    this.w = blobWorker(src);
    this.w.onmessage = e => { if (this.pend && this.pend.id === e.data.id) { const p = this.pend; this.pend = null; clearTimeout(p.t); p.resolve(e.data) } };
    this.w.onerror = () => { if (this.pend) { const p = this.pend; this.pend = null; clearTimeout(p.t); p.resolve({ fail: 'worker' }) } };
    return this.call({ harness: this.data.harness }, 180000).then(r => {
      if (r.fail) throw new Error(r.fail);
      this.set('ready', 'Python 已就绪');
    }).catch(e => { this.set('fail', 'Python 加载失败，点这里重试'); this.ready = null; throw e });
  }
  call(msg, ms) {
    return new Promise((resolve, reject) => {
      const id = ++this.seq;
      this.pend = { id, resolve, t: setTimeout(() => { this.pend = null; reject(new Error('timeout')) }, ms) };
      this.w.postMessage({ ...msg, id });
    });
  }
  restart() { try { this.w.terminate() } catch (e) {} this.pend = null; this.ready = null; return this.warm() }
  async run({ level, code, mode, inputs }) {
    await this.warm();
    const arg = JSON.stringify({ code, check: mode === 'check' ? level.check : '', inputs: inputs || [], mode });
    let m;
    try { m = await this.call({ arg }, mode === 'check' ? 10000 : 6000) } catch (e) {
      this.restart();
      return { out: '', err: { type: '运行超时', msg: '超过时间限制', line: null, text: '', tip: TIMEOUT_TIP + ' Python 正在重新启动，稍等几秒再试。' }, ok: false, fail: mode === 'check' ? '运行超时' : null };
    }
    if (m.fail) { if (m.fail === 'worker') this.restart(); return { out: '', err: { type: '运行环境出错', msg: m.fail, line: null, text: '', tip: '' }, ok: false } }
    return JSON.parse(m.res);
  }
}

/* ---------- JavaScript：每次运行开一个新 Worker ---------- */
class JSRunner extends Base {
  constructor() { super('javascript') }
  async load() {
    this.set('loading', '正在准备 JavaScript');
    const [h, a] = await Promise.all([fetch('js-harness.js?v=' + ((window.SITE && SITE.v) || '')).then(r => r.text()), fetch(CDN.acorn).then(r => r.text())]);
    this.src = a + '\n;' + h;
    this.set('ready', 'JavaScript 已就绪');
  }
  async run({ level, code, mode, inputs }) {
    try { await this.warm() } catch (e) { this.set('fail', '加载失败，点这里重试'); this.ready = null; throw e }
    return new Promise(resolve => {
      const w = blobWorker(this.src);
      const t = setTimeout(() => { w.terminate(); resolve({ out: '', err: { type: '运行超时', msg: '超过 5 秒', line: null, text: '', tip: TIMEOUT_TIP }, ok: false, fail: mode === 'check' ? '运行超时' : null }) }, mode === 'check' ? 8000 : 5000);
      w.onmessage = e => { clearTimeout(t); w.terminate(); resolve(e.data) };
      w.onerror = e => { clearTimeout(t); w.terminate(); resolve({ out: '', err: { type: '运行环境出错', msg: e.message, line: null, text: '', tip: '' }, ok: false }) };
      w.postMessage({ code, check: mode === 'check' ? level.check : '', inputs: inputs || [], mode });
    });
  }
}

/* ---------- SQL：sql.js（SQLite）跑在 Worker 里 ---------- */
const SQL_WORKER = `
importScripts('${CDN.sqljs}sql-wasm.js');
const ready = initSqlJs({ locateFile: f => '${CDN.sqljs}' + f });
function nv(v){ if(typeof v==='number'){ if(!Number.isInteger(v)){ v=Math.round(v*1e6)/1e6 } return v } if(v instanceof Uint8Array) return Array.from(v).map(b=>b.toString(16).padStart(2,'0')).join(''); return v }
function exec(SQL, setup, sql, verify){
  const db = new SQL.Database();
  try { db.exec(setup) } catch(e){ db.close(); return { err: '数据初始化失败：' + e.message } }
  let last = null, changed = 0;
  try {
    for (const st of db.iterateStatements(sql)) {
      const cols = st.getColumnNames(); const rows = [];
      while (st.step()) rows.push(st.get().map(nv));
      if (cols.length) last = { cols, rows }; else changed += db.getRowsModified();
    }
    if (verify) { const st = db.prepare(verify); const cols = st.getColumnNames(); const rows = []; while (st.step()) rows.push(st.get().map(nv)); st.free(); last = { cols, rows } }
  } catch(e){ db.close(); return { err: e.message, last } }
  db.close();
  return { res: last, changed };
}
const key = r => JSON.stringify(r);
function compare(got, exp, ordered){
  if (!got) return '你的 SQL 没有返回结果。最后一句要是一个查询（SELECT）。';
  if (got.cols.length !== exp.cols.length) return '结果应该有 ' + exp.cols.length + ' 列，你的有 ' + got.cols.length + ' 列（' + got.cols.join(', ') + '）。';
  if (got.rows.length !== exp.rows.length) return '结果应该有 ' + exp.rows.length + ' 行，你的有 ' + got.rows.length + ' 行。';
  if (ordered) { for (let i=0;i<got.rows.length;i++){ if(key(got.rows[i])!==key(exp.rows[i])) return '第 '+(i+1)+' 行不对。\\n期望：'+exp.rows[i].join(' | ')+'\\n实际：'+got.rows[i].join(' | ') } return null }
  const gs = got.rows.map(key).sort(), es = exp.rows.map(key).sort();
  if (gs.join('\\n') === es.join('\\n')) return null;
  const extra = gs.filter(k=>!es.includes(k)).slice(0,3).map(k=>JSON.parse(k).join(' | '));
  const miss = es.filter(k=>!gs.includes(k)).slice(0,3).map(k=>JSON.parse(k).join(' | '));
  let msg = '结果里的行不对。'; if (miss.length) msg += '\\n缺少：' + miss.join('；'); if (extra.length) msg += '\\n多出：' + extra.join('；');
  return msg;
}
function cfgOf(text){ const c={ordered:false,verify:''}; for(const line of String(text||'').split('\\n')){ const i=line.indexOf(':'); if(i<0) continue; const k=line.slice(0,i).trim().toLowerCase(), v=line.slice(i+1).trim(); if(k==='ordered') c.ordered=/^(true|yes|1|是)$/i.test(v); if(k==='verify') c.verify=v } return c }
onmessage = async e => {
  const m = e.data, SQL = await ready;
  const cfg = cfgOf(m.check);
  const mine = exec(SQL, m.setup, m.code, m.mode === 'check' ? cfg.verify : '');
  const out = { table: mine.res || mine.last || null, changed: mine.changed || 0, sqlerr: mine.err || null, ok: null, fail: null };
  if (m.mode === 'check') {
    if (mine.err) { out.ok = false; out.fail = '先把 SQL 的错误修好。' }
    else { const ref = exec(SQL, m.setup, m.sol, cfg.verify); const msg = ref.err ? '参考答案出错：' + ref.err : compare(mine.res, ref.res, cfg.ordered); out.ok = !msg; out.fail = msg }
  }
  postMessage(out);
};`;
function sqlTip(msg, code) {
  let m;
  if (CN_RE.test(code.replace(/'(?:''|[^'])*'/g, ''))) return 'SQL 里有中文标点（比如 ，；（））。关键字之间的符号必须用英文半角，只有引号里的文字可以用中文。';
  if ((m = msg.match(/no such table: (\S+)/))) return `没有叫 ${m[1]} 的表。检查表名拼写，可以先看看讲解里列出的表。`;
  if ((m = msg.match(/no such column: (\S+)/))) return `没有叫 ${m[1]} 的列。检查列名拼写；如果它是一段文字，要用单引号包起来，比如 '栗子巷'。`;
  if ((m = msg.match(/near "(.+?)": syntax error/))) return `语法错误，出错的位置在 “${m[1]}” 附近。检查关键字拼写、逗号和括号。`;
  if (/incomplete input/.test(msg)) return '语句没写完：检查括号和引号是否成对。';
  if (/ambiguous column name/.test(msg)) return '列名有歧义：好几张表都有这一列，在前面加上表名，比如 orders.id。';
  if (/misuse of aggregate/.test(msg)) return '聚合函数用错了位置：WHERE 里不能用 COUNT、SUM 这类函数，分组后的筛选要写在 HAVING 里。';
  if (/unrecognized token/.test(msg)) return '有无法识别的符号：检查是不是用了中文标点，或者引号没配对。';
  return '';
}
class SQLRunner extends Base {
  constructor(data) { super('sql'); this.data = data }
  load() {
    this.set('loading', '正在加载数据库');
    this.w = null;
    return this.call({ setup: 'select 1', code: 'select 1', mode: 'run' }, 60000).then(() => this.set('ready', '数据库已就绪'))
      .catch(e => { this.set('fail', '数据库加载失败，点这里重试'); this.ready = null; throw e });
  }
  call(msg, ms) {
    if (!this.w) this.w = blobWorker(SQL_WORKER);
    const w = this.w;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { w.terminate(); this.w = null; reject(new Error('timeout')) }, ms);
      w.onmessage = e => { clearTimeout(t); resolve(e.data) };
      w.onerror = e => { clearTimeout(t); w.terminate(); this.w = null; reject(e) };
      w.postMessage(msg);
    });
  }
  async run({ level, code, mode }) {
    await this.warm();
    const setup = (this.data.dataset || '') + '\n' + (level && level.data || '');
    let r;
    try { r = await this.call({ setup, code, sol: level ? level.sol : '', check: level ? level.check : '', mode }, 8000) }
    catch (e) { return { out: '', err: { type: '运行超时', msg: '查询太久了', line: null, text: '', tip: '查询运行太久被停下了，检查是不是写出了没有连接条件的多表查询。' }, ok: false, fail: mode === 'check' ? '运行超时' : null } }
    const res = { out: '', table: r.table, ok: r.ok, fail: r.fail, err: null };
    if (r.sqlerr) res.err = { type: 'SQL 错误', msg: r.sqlerr, line: null, text: '', tip: sqlTip(r.sqlerr, code) };
    else if (!r.table && r.changed) res.note = `执行成功，改动了 ${r.changed} 行。`;
    else if (!r.table) res.note = '执行成功，没有查询结果。';
    return res;
  }
}

/* ---------- Java / C++ 共用：输入输出测试 ---------- */
function parseCases(text) {
  const cfg = { uses: [], avoid: [], cases: [] };
  let cur = null, part = null;
  for (const line of String(text || '').split('\n')) {
    const s = line.trim();
    if (s === 'case:') { cur = { in: [], out: [] }; cfg.cases.push(cur); part = 'in' }
    else if (cur && s === '---' && part === 'in') part = 'out';
    else if (!cur && /^(uses|avoid):/.test(s)) { const i = s.indexOf(':'); cfg[s.slice(0, i)].push(s.slice(i + 1).trim()) }
    else if (cur) cur[part].push(line);
  }
  for (const c of cfg.cases) { c.in = c.in.join('\n').replace(/^\n+|\n+$/g, ''); c.out = c.out.join('\n').replace(/^\n+|\n+$/g, '') }
  return cfg;
}
function cmpOut(got, exp, prefix) {
  got = norm(got); exp = norm(exp);
  if (got === exp) return null;
  if (got === '') return prefix + '你的程序什么也没输出。期望输出：\n' + exp;
  const gl = got.split('\n'), el = exp.split('\n');
  for (let i = 0; i < Math.max(gl.length, el.length); i++) {
    const g = i < gl.length ? gl[i] : '（没有这一行）', x = i < el.length ? el[i] : '（不该有这一行）';
    if (g !== x) return `${prefix}输出第 ${i + 1} 行不对。\n期望：${x}\n实际：${g}`;
  }
  return null;
}
async function judgeCases(level, code, runOne, firstInput) {
  const cfg = parseCases(level.check);
  const nc = stripCLike(code);
  const first = await runOne(firstInput);
  const res = { out: first.out, err: first.err, ok: false, fail: null };
  if (first.err) { res.fail = first.err.type === '编译错误' ? '编译没通过，先把下面的错误修好。' : '程序运行出错了，先把下面的错误修好。'; return res }
  for (const c of cfg.cases) {
    const r = await runOne(c.in);
    const label = c.in.trim() ? '输入 ' + c.in.trim().split('\n').join(' / ') + ' 时，' : '';
    if (r.err) { res.fail = `${label}运行出错：${r.err.type}${r.err.msg ? ': ' + r.err.msg : ''}`; return res }
    const m = cmpOut(r.out, c.out, label);
    if (m) { res.fail = m; return res }
  }
  for (const u of cfg.uses) if (!nc.includes(u)) { res.fail = `这一关要用到 ${u}。`; return res }
  for (const a of cfg.avoid) if (nc.includes(a)) { res.fail = `这一关不能用 ${a}，试着自己写出来。`; return res }
  res.ok = true;
  return res;
}

/* ---------- C++：clang（WebAssembly）编译，在独立 Worker 里运行 ---------- */
const CPP_COMPILER = `
import { runClang } from '${CDN.clang}';
const dec = new TextDecoder();
onmessage = async e => {
  const { id, code } = e.data; let err = '';
  try {
    const out = await runClang(['clang++', '-std=c++17', '-O1', '-fno-exceptions', '-fno-color-diagnostics', 'main.cpp', '-o', 'main.wasm'], { 'main.cpp': code }, {
      stderr: b => { if (b) err += dec.decode(b) },
      fetchProgress: p => postMessage({ id, progress: [p.doneLength, p.totalLength] }),
    });
    postMessage({ id, wasm: out['main.wasm'], stderr: err });
  } catch (ex) { postMessage({ id, stderr: err || String(ex && ex.message || ex), failed: true }) }
};`;
const WASI_RUN = `
onmessage = async e => {
  const { wasm, stdin } = e.data;
  const enc = new TextEncoder(), dec = new TextDecoder();
  let out = '', mem, sp = 0; const input = enc.encode(stdin);
  const view = () => new DataView(mem.buffer);
  class Exit { constructor(c) { this.code = c } }
  const wasi = {
    fd_write(fd, iovs, n, nw) { const dv = view(); let t = 0; for (let i = 0; i < n; i++) { const p = dv.getUint32(iovs + i * 8, true), l = dv.getUint32(iovs + i * 8 + 4, true); if (fd === 1 || fd === 2) out += dec.decode(new Uint8Array(mem.buffer, p, l), { stream: true }); t += l } dv.setUint32(nw, t, true); if (out.length > 50000) throw new Exit('too much'); return 0 },
    fd_read(fd, iovs, n, nr) { const dv = view(); let t = 0; for (let i = 0; i < n; i++) { const p = dv.getUint32(iovs + i * 8, true), l = dv.getUint32(iovs + i * 8 + 4, true); const k = Math.min(l, input.length - sp); new Uint8Array(mem.buffer, p, k).set(input.subarray(sp, sp + k)); sp += k; t += k; if (k < l) break } dv.setUint32(nr, t, true); return 0 },
    proc_exit(c) { throw new Exit(c) },
    args_sizes_get(a, b) { const dv = view(); dv.setUint32(a, 0, true); dv.setUint32(b, 0, true); return 0 }, args_get() { return 0 },
    environ_sizes_get(a, b) { const dv = view(); dv.setUint32(a, 0, true); dv.setUint32(b, 0, true); return 0 }, environ_get() { return 0 },
    clock_time_get(id, p, o) { view().setBigUint64(o, BigInt(Math.round((performance.timeOrigin + performance.now()) * 1e6)), true); return 0 },
    clock_res_get(id, o) { view().setBigUint64(o, 1000n, true); return 0 },
    random_get(p, l) { crypto.getRandomValues(new Uint8Array(mem.buffer, p, l)); return 0 },
    fd_fdstat_get(fd, p) { const dv = view(); dv.setUint8(p, fd < 3 ? 2 : 0); dv.setUint16(p + 2, 0, true); dv.setBigUint64(p + 8, 0n, true); dv.setBigUint64(p + 16, 0n, true); return 0 },
    fd_close() { return 0 }, fd_seek() { return 70 }, fd_prestat_get() { return 8 }, fd_prestat_dir_name() { return 8 },
    path_open() { return 76 }, sched_yield() { return 0 }, poll_oneoff() { return 52 }, fd_filestat_get() { return 8 },
  };
  try {
    const mod = await WebAssembly.compile(wasm);
    const imp = { wasi_snapshot_preview1: new Proxy(wasi, { get: (t, k) => t[k] || (() => 52) }) };
    const inst = await WebAssembly.instantiate(mod, imp);
    mem = inst.exports.memory;
    try { inst.exports._start(); postMessage({ out, code: 0 }) }
    catch (x) { if (x instanceof Exit) postMessage({ out, code: x.code }); else postMessage({ out, trap: String(x && x.message || x) }) }
  } catch (x) { postMessage({ out, trap: String(x && x.message || x) }) }
};`;
function cppErr(stderr, code) {
  const m = stderr.match(/main\.cpp:(\d+):(\d+): (?:fatal )?error: (.+)/);
  if (!m) return { type: '编译错误', msg: stderr.split('\n').slice(0, 6).join('\n'), line: null, text: '', tip: '', full: stderr };
  const line = +m[1], msg = m[3], text = lineText(code, line);
  let tip = '', x;
  if (/non-ASCII|unexpected character|<U\+FF|<U\+30|<U\+20/.test(msg) || (CN_RE.test(text.replace(/"(?:\\.|[^"])*"/g, '')) && !/expected/.test(msg))) tip = CN_TIP;
  else if (/expected ';'/.test(msg)) tip = '少了分号：C++ 每条语句末尾都要写 ;（报错的行或它的上一行）。';
  else if ((x = msg.match(/use of undeclared identifier '(.+?)'/))) tip = `用到了没声明的名字 ${x[1]}。检查拼写和大小写；变量要先声明类型，比如 int ${x[1]} = 0;`;
  else if (/invalid operands to binary expression \('(std::)?(basic_)?istream/.test(msg)) tip = '读入要写 cin >> 变量，箭头朝向变量。';
  else if (/invalid operands to binary expression \('(std::)?(basic_)?ostream/.test(msg)) tip = '输出要写 cout << 内容，箭头朝向 cout。';
  else if (/invalid operands/.test(msg)) tip = '这两个值不能这样运算：类型不匹配。';
  else if (/expected '}'|expected '\)'|expected ']'/.test(msg)) tip = '括号没有配对：检查大括号、小括号、方括号是不是一开一合。';
  else if (/no member named '(.+?)'/.test(msg)) tip = '这个对象没有这个成员。检查拼写，比如 size() 不是 length()（string 两个都有，vector 只有 size()）。';
  else if (/file not found/.test(msg)) tip = '头文件名写错了，比如应该是 #include <iostream>。';
  else if (/redefinition of/.test(msg)) tip = '同一个名字定义了两次。第二次使用时去掉前面的类型。';
  else if (/cannot initialize|no viable conversion|cannot convert/.test(msg)) tip = '类型不匹配：比如把字符串赋给了 int。';
  else if (/missing terminating/.test(msg)) tip = '引号没有配对。';
  else if (/expected expression|expected unqualified-id/.test(msg)) tip = '语法错误：这里缺了东西或多了东西，检查符号和括号。';
  return { type: '编译错误', msg, line, text, tip, full: stderr };
}
function trapErr(trap) {
  let tip = '程序在运行时崩溃了。';
  if (/divide by zero|integer divide/.test(trap)) tip = '整数除以 0 了。除数要先检查是不是 0。';
  else if (/out of bounds|memory access/.test(trap)) tip = '访问了不该访问的内存。最常见的原因是数组或 vector 的下标越界。';
  else if (/unreachable/.test(trap)) tip = '程序异常终止。可能是下标越界、递归太深，或者函数该返回值却没有 return。';
  else if (/call stack|stack overflow/i.test(trap)) tip = '函数调用得太深了：检查递归有没有结束条件。';
  return { type: '运行时错误', msg: trap, line: null, text: '', tip };
}
class CppRunner extends Base {
  constructor() { super('cpp'); this.seq = 0; this.cache = new Map() }
  load() {
    this.set('loading', '正在下载 C++ 编译器（首次约 100MB，之后会缓存）');
    this.cw = new Worker(URL.createObjectURL(new Blob([CPP_COMPILER], { type: 'text/javascript' })), { type: 'module' });
    this.waits = new Map();
    this.cw.onmessage = e => {
      const d = e.data;
      if (d.progress) { const [a, b] = d.progress; if (b) this.set('loading', `正在下载 C++ 编译器 ${Math.round(a / 1e6)} / ${Math.round(b / 1e6)} MB（只有第一次需要）`); return }
      const w = this.waits.get(d.id); if (w) { this.waits.delete(d.id); w(d) }
    };
    this.cw.onerror = e => { for (const w of this.waits.values()) w({ stderr: '编译器加载失败', failed: true }); this.waits.clear() };
    return this.compile('int main(){return 0;}').then(r => {
      if (!r.wasm) throw new Error(r.stderr || '编译器不可用');
      this.set('ready', 'C++ 编译器已就绪');
    }).catch(e => { this.set('fail', 'C++ 编译器加载失败，点这里重试'); this.ready = null; try { this.cw.terminate() } catch (x) {} throw e });
  }
  compile(code) {
    if (this.cache.has(code)) return Promise.resolve(this.cache.get(code));
    return new Promise(resolve => {
      const id = ++this.seq;
      this.waits.set(id, d => { if (d.wasm) { this.cache.clear(); this.cache.set(code, d) } resolve(d) });
      this.cw.postMessage({ id, code });
    });
  }
  exec(wasm, stdin) {
    return new Promise(resolve => {
      const w = blobWorker(WASI_RUN);
      const t = setTimeout(() => { w.terminate(); resolve({ out: '', err: { type: '运行超时', msg: '超过 4 秒', line: null, text: '', tip: TIMEOUT_TIP } }) }, 4000);
      w.onmessage = e => {
        clearTimeout(t); w.terminate();
        const d = e.data;
        if (d.trap) resolve({ out: d.out, err: trapErr(d.trap) });
        else if (d.code) resolve({ out: d.out, err: null, exit: d.code });
        else resolve({ out: d.out, err: null });
      };
      w.postMessage({ wasm, stdin });
    });
  }
  async run({ level, code, mode, inputs }) {
    await this.warm();
    this.set('ready', '正在编译…');
    const c = await this.compile(code);
    this.set('ready', 'C++ 编译器已就绪');
    if (!c.wasm) { const err = cppErr(c.stderr || '', code); return { out: '', err, ok: mode === 'check' ? false : null, fail: mode === 'check' ? '编译没通过，先把下面的错误修好。' : null } }
    const runOne = stdin => this.exec(c.wasm, (stdin || '') + '\n');
    const first = (inputs || []).join('\n');
    if (mode !== 'check') return runOne(first);
    return judgeCases(level, code, runOne, first);
  }
}

/* ---------- Java：CheerpJ + javac，跑在页面主线程 ---------- */
const JAVA_RUNNER = `import java.io.*;
import java.net.*;
import java.lang.reflect.*;
public class Runner {
  public static void mkdir(String d) { new File(d).mkdirs(); }
  public static void runCase(String dir, String in) {
    try {
      System.setIn(new FileInputStream(in));
      __G.end = System.currentTimeMillis() + 4000; __G.n = 0;
      Method m = new Loader(dir, Runner.class.getClassLoader()).loadClass("Main").getMethod("main", String[].class);
      try { m.invoke(null, (Object) new String[0]); }
      catch (InvocationTargetException e) { report(e.getCause()); }
    } catch (Throwable t) { report(t); }
    System.out.flush();
  }
  static class Loader extends ClassLoader {
    final String dir;
    Loader(String d, ClassLoader p) { super(p); dir = d; }
    protected synchronized Class<?> loadClass(String name, boolean resolve) throws ClassNotFoundException {
      Class<?> c = findLoadedClass(name);
      if (c == null && !name.startsWith("java.") && !name.startsWith("javax.") && !name.startsWith("sun.") && !name.startsWith("com.") && !name.equals("__G") && !name.startsWith("Runner")) {
        try { c = findClass(name); } catch (ClassNotFoundException e) { c = null; }
      }
      if (c == null) c = super.loadClass(name, false);
      if (resolve) resolveClass(c);
      return c;
    }
    protected Class<?> findClass(String name) throws ClassNotFoundException {
      try {
        File f = new File(dir, name.replace('.', '/') + ".class");
        byte[] b = new byte[(int) f.length()];
        DataInputStream in = new DataInputStream(new FileInputStream(f));
        in.readFully(b); in.close();
        return defineClass(name, b, 0, b.length);
      } catch (IOException e) { throw new ClassNotFoundException(name); }
    }
  }
  static void report(Throwable t) {
    System.out.flush();
    String m = "__TIMEOUT__".equals(t.getMessage()) ? "TIMEOUT" : String.valueOf(t);
    if (t instanceof NoSuchMethodException) m = "NoMain";
    System.out.println("\\n@@EXC@@" + m);
    for (StackTraceElement s : t.getStackTrace()) if ("Main.java".equals(s.getFileName())) { System.out.println("@@LINE@@" + s.getLineNumber()); break; }
  }
}
class __G {
  static long end; static int n;
  static boolean t() { if ((++n & 1023) == 0 && System.currentTimeMillis() > end) throw new Error("__TIMEOUT__"); return true; }
}
`;
/* 在每个 while / for 的条件里插入超时检查，行号不变 */
function instrumentJava(code) {
  let out = '', i = 0;
  const n = code.length;
  const skipStr = (j, q) => { j++; while (j < n && code[j] !== q) { if (code[j] === '\\') j++; j++ } return j + 1 };
  while (i < n) {
    const c = code[i], d = code[i + 1];
    if (c === '"' || c === "'") { const j = skipStr(i, c); out += code.slice(i, j); i = j; continue }
    if (c === '/' && d === '/') { const j = code.indexOf('\n', i); const e = j < 0 ? n : j; out += code.slice(i, e); i = e; continue }
    if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; out += code.slice(i, e); i = e; continue }
    const m = /^(while|for)\b/.exec(code.slice(i, i + 6));
    if (m && !/[\w$]/.test(code[i - 1] || '')) {
      let j = i + m[1].length;
      while (j < n && /\s/.test(code[j])) j++;
      if (code[j] === '(') {
        let depth = 0, k = j, semis = [];
        for (; k < n; k++) {
          const ch = code[k];
          if (ch === '"' || ch === "'") { k = skipStr(k, ch) - 1; continue }
          if (ch === '(') depth++;
          else if (ch === ')') { depth--; if (depth === 0) break }
          else if (ch === ';' && depth === 1) semis.push(k);
        }
        const inner = code.slice(j + 1, k);
        let rep = null;
        if (m[1] === 'while') rep = '__G.t() && (' + inner + ')';
        else if (semis.length === 2) {
          const a = semis[0] - j - 1, b = semis[1] - j - 1;
          const cond = inner.slice(a + 1, b);
          rep = inner.slice(0, a + 1) + (cond.trim() ? ' __G.t() && (' + cond + ')' : ' __G.t()') + inner.slice(b);
        }
        if (rep !== null) { out += code.slice(i, j + 1) + rep + ')'; i = k + 1; continue }
      }
    }
    out += c; i++;
  }
  return out;
}
function javaCompileErr(text, code) {
  const m = text.match(/Main\.java:(\d+): error: (.+)/);
  if (!m) return { type: '编译错误', msg: text.trim().split('\n').slice(0, 6).join('\n'), line: null, text: '', tip: '', full: text };
  const line = +m[1], msg = m[2], ltxt = lineText(code, line);
  const sym = (text.match(/symbol:\s+(.+)/) || [])[1];
  let tip = '';
  if (/illegal character/.test(msg)) tip = CN_TIP;
  else if (/';' expected/.test(msg)) tip = '少了分号：Java 每条语句末尾都要写 ;（报错的行或它的上一行）。';
  else if (/cannot find symbol/.test(msg)) tip = `找不到这个名字${sym ? '（' + sym.trim() + '）' : ''}。检查拼写和大小写（Java 区分大小写，System 的 S 要大写）；变量要先声明。`;
  else if (/should be declared in a file named/.test(msg)) tip = '公开的类名必须叫 Main：第一行写 public class Main。';
  else if (/possible lossy conversion/.test(msg)) tip = '小数不能直接放进 int 变量：要么把变量改成 double，要么用 (int) 强制转换。';
  else if (/incompatible types/.test(msg)) tip = '类型不匹配：比如把字符串赋给了 int，或者把 int 当成 boolean 用。';
  else if (/missing return statement/.test(msg)) tip = '这个方法声明了返回值，但有的路径没有 return。';
  else if (/unclosed string literal/.test(msg)) tip = '引号没有配对。';
  else if (/reached end of file while parsing/.test(msg)) tip = '大括号没有配对：少了一个 }。';
  else if (/might not have been initialized/.test(msg)) tip = '变量在使用之前要先赋值。';
  else if (/expected/.test(msg)) tip = '语法错误：这里缺了符号或多了符号，检查括号、分号和关键字。';
  else if (/already defined/.test(msg)) tip = '同一个名字定义了两次。第二次使用时去掉前面的类型。';
  return { type: '编译错误', msg, line, text: ltxt, tip, full: text.replace(/\/str\//g, '') };
}
function javaExc(exc, line, code) {
  if (exc === 'TIMEOUT') return { type: '运行超时', msg: '超过 4 秒', line, text: lineText(code, line), tip: TIMEOUT_TIP };
  const m = exc.match(/^([\w.$]+)(?::\s*(.*))?$/s) || [];
  const cls = (m[1] || exc).split('.').pop(), msg = m[2] || '';
  const tips = {
    ArithmeticException: '整数除以 0 了。除数要先检查是不是 0。',
    ArrayIndexOutOfBoundsException: '数组下标越界：下标从 0 开始，最大是长度减 1。',
    IndexOutOfBoundsException: '下标越界：ArrayList 的下标从 0 开始，最大是 size() 减 1。',
    StringIndexOutOfBoundsException: '字符串下标越界：下标从 0 开始，最大是 length() 减 1。',
    NullPointerException: '对 null 调用了方法：这个变量还没有指向任何对象。',
    InputMismatchException: '输入的内容和读取方式对不上，比如用 nextInt() 去读一段文字。',
    NoSuchElementException: '输入已经读完了，程序还在继续读。',
    NumberFormatException: '这段文字没法转成数字。',
    StackOverflowError: '方法调用得太深了：检查递归有没有结束条件。',
    OutOfMemoryError: '内存不够用了：可能是循环里不停地往列表里加东西。',
  };
  return { type: cls, msg, line, text: lineText(code, line), tip: tips[cls] || '程序运行时抛出了异常。' };
}
const JAVA_RT = '/files/';
const JAVA_CP = () => '/app' + new URL('vendor/tools.jar', location.href).pathname + ':' + JAVA_RT;
/* Java 只启动一个常驻虚拟机（CheerpJ 库模式）：javac 和玩家代码都在里面调用，避免每次新开虚拟机导致内存越用越多 */
class JavaRunner extends Base {
  constructor() { super('java'); this.queue = Promise.resolve(); this.n = 0 }
  async load() {
    this.set('loading', '正在加载 Java 运行环境（第一次约 20 到 60 秒）');
    const slow = setTimeout(() => { if (this.state === 'loading') this.set('loading', 'Java 环境启动比平时慢。超过两分钟还没好的话：关掉其他打开着 Java 课的标签页，再刷新这一页（代码会自动保存）') }, 90000);
    if (!window.cheerpjInit) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = CDN.cheerpj; s.onload = res; s.onerror = () => rej(new Error('CheerpJ 加载失败')); document.head.appendChild(s) });
    if (!document.getElementById('console')) { const p = document.createElement('pre'); p.id = 'console'; p.hidden = true; document.body.appendChild(p) }
    try { await cheerpjInit({ status: 'none' }) } catch (e) { if (!/already/i.test(String(e))) throw e }
    this.lib = await cheerpjRunLibrary(JAVA_CP());
    this.javac = await this.lib.com.sun.tools.javac.Main;
    this.set('loading', '正在预热 Java 编译器（只有第一次比较慢）');
    cheerpOSAddStringFile('/str/Runner.java', new TextEncoder().encode(JAVA_RUNNER));
    this.con().textContent = '';
    const rc = await this.javac.compile(['-d', JAVA_RT, '-encoding', 'UTF-8', '-nowarn', '/str/Runner.java']);
    const text = this.con().textContent; this.con().textContent = '';
    if (rc !== 0) { this.set('fail', 'Java 编译器启动失败，点这里重试'); this.ready = null; throw new Error(text) }
    this.R = await this.lib.Runner;
    const w = await this.compileRaw('public class Main { public static void main(String[] a) { System.out.println(1); } }');
    if (w.rc !== 0) { this.set('fail', 'Java 编译器启动失败，点这里重试'); this.ready = null; throw new Error(w.text) }
    this.set('ready', 'Java 已就绪');
  }
  con() { return document.getElementById('console') }
  async compileRaw(code) {
    const dir = `/files/cqu/${++this.n}/`;
    await this.R.mkdir(dir);
    cheerpOSAddStringFile('/str/Main.java', new TextEncoder().encode(instrumentJava(code)));
    this.con().textContent = '';
    const rc = await this.javac.compile(['-cp', JAVA_RT, '-d', dir, '-encoding', 'UTF-8', '-nowarn', '/str/Main.java']);
    const text = this.con().textContent; this.con().textContent = '';
    return { rc, text, dir };
  }
  async exec(dir, stdin, code) {
    cheerpOSAddStringFile('/str/stdin.txt', new TextEncoder().encode(stdin || ''));
    this.con().textContent = '';
    await this.R.runCase(dir, '/str/stdin.txt');
    let out = this.con().textContent; this.con().textContent = '';
    const i = out.indexOf('\n@@EXC@@');
    if (i < 0) return { out: out.slice(0, 20000), err: null };
    const tail = out.slice(i + 8); out = out.slice(0, i);
    if (out.length > 20000) out = out.slice(0, 20000) + '\n……（输出太多，后面省略）';
    const exc = tail.split('\n')[0];
    const lm = tail.match(/@@LINE@@(\d+)/);
    if (exc === 'NoMain') return { out, err: { type: '找不到 main 方法', msg: '', line: null, text: '', tip: 'Main 类里要有 public static void main(String[] args)，名字和写法一个字都不能差。' } };
    return { out, err: javaExc(exc, lm ? +lm[1] : null, code) };
  }
  run(opts) {
    const p = this.queue.then(() => this._run(opts));
    this.queue = p.catch(() => {});
    return p;
  }
  async _run({ level, code, mode, inputs }) {
    await this.warm();
    this.set('ready', '正在编译…');
    const c = await this.compileRaw(code);
    this.set('ready', 'Java 已就绪');
    if (c.rc !== 0) { const err = javaCompileErr(c.text, code); return { out: '', err, ok: mode === 'check' ? false : null, fail: mode === 'check' ? '编译没通过，先把下面的错误修好。' : null } }
    const runOne = stdin => this.exec(c.dir, (stdin || '') + '\n', code);
    const first = (inputs || []).join('\n');
    if (mode !== 'check') return runOne(first);
    return judgeCases(level, code, runOne, first);
  }
}

window.Runners = {
  create(lang, data) {
    if (lang === 'python') return new PythonRunner(data);
    if (lang === 'javascript') return new JSRunner(data);
    if (lang === 'sql') return new SQLRunner(data);
    if (lang === 'cpp') return new CppRunner(data);
    if (lang === 'java') return new JavaRunner(data);
    throw new Error('不支持的语言 ' + lang);
  },
  parseCases, instrumentJava, norm,
};
})();
