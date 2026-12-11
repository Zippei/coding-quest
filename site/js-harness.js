/* JavaScript 关卡的运行与判分。在 Web Worker 里运行（runners.js 把它和 acorn 一起放进 blob）。
   消息：{code, check, inputs, mode} → 回复：{out, err, ok, fail} */
'use strict';
const CN_TIP = '这一行有中文标点（比如 ，；（）“”）。代码里的符号必须用英文半角，只有引号里面的文字可以用中文。';
const CN_RE = /[，。：；（）“”‘’！？【】]/;

function fmt(v, depth, top) {
  if (top === undefined) top = true;
  depth = depth || 0;
  if (typeof v === 'string') return top ? v : "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
  if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
  if (typeof v === 'bigint') return v + 'n';
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'boolean' || typeof v === 'symbol') return String(v);
  if (typeof v === 'function') {
    if (/^class\b/.test(Function.prototype.toString.call(v))) return `[class ${v.name || '(anonymous)'}]`;
    return v.name ? `[Function: ${v.name}]` : '[Function (anonymous)]';
  }
  if (depth > 2) return Array.isArray(v) ? '[Array]' : '[Object]';
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    const items = v.map(x => fmt(x, depth + 1, false));
    const s = '[ ' + items.join(', ') + ' ]';
    return s.length > 72 ? '[\n  ' + items.join(',\n  ') + '\n]' : s;
  }
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (v instanceof Date) return v.toISOString();
  if (v instanceof Map) return `Map(${v.size}) {` + (v.size ? ' ' + [...v].map(([k, x]) => fmt(k, depth + 1, false) + ' => ' + fmt(x, depth + 1, false)).join(', ') + ' ' : '') + '}';
  if (v instanceof Set) return `Set(${v.size}) {` + (v.size ? ' ' + [...v].map(x => fmt(x, depth + 1, false)).join(', ') + ' ' : '') + '}';
  const keys = Object.keys(v);
  const ctor = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : '';
  if (!keys.length) return ctor + '{}';
  const items = keys.map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'") + ': ' + fmt(v[k], depth + 1, false));
  const s = ctor + '{ ' + items.join(', ') + ' }';
  return s.length > 72 ? ctor + '{\n  ' + items.join(',\n  ') + '\n}' : s;
}
const show = v => fmt(v, 0, false);

function norm(s) {
  const lines = String(s).replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/\s+$/, ''));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  while (lines.length && lines[0] === '') lines.shift();
  return lines.join('\n');
}

function stripComments(code) {
  let out = '', i = 0, q = null;
  while (i < code.length) {
    const c = code[i], d = code[i + 1];
    if (q) { out += c; if (c === '\\') { out += d || ''; i += 2; continue } if (c === q) q = null; i++; continue }
    if (c === '"' || c === "'" || c === '`') { q = c; out += c; i++; continue }
    if (c === '/' && d === '/') { while (i < code.length && code[i] !== '\n') i++; continue }
    if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); i = j < 0 ? code.length : j + 2; out += ' '; continue }
    out += c; i++;
  }
  return out;
}

let OFF = 1;
try { new Function('console', 'input', 'prompt', '"use strict";\nthrow new Error("x")')() } catch (e) {
  const m = String(e.stack).match(/<anonymous>:(\d+):\d+/) || String(e.stack).match(/Function:(\d+):\d+/);
  if (m) OFF = +m[1] - 1;
}

function lineOf(e) {
  const m = String(e && e.stack || '').match(/<anonymous>:(\d+):\d+/) || String(e && e.stack || '').match(/Function:(\d+):\d+/);
  return m ? +m[1] - OFF : null;
}

function tipFor(name, msg, text) {
  if (text && CN_RE.test(stripComments(text).replace(/(["'`])(?:\\.|(?!\1).)*\1/g, ''))) return CN_TIP;
  let m;
  if (name === 'ReferenceError') {
    if ((m = msg.match(/^(.+) is not defined/))) return `用到了一个还没声明的名字 ${m[1]}。检查拼写和大小写；变量要先用 let 或 const 声明；如果它本来是一段文字，要加引号。`;
    if (/before initialization/.test(msg)) return '变量在声明之前就被使用了。把 let / const 那一行挪到使用它的地方前面。';
  }
  if (name === 'TypeError') {
    if (/constant variable/.test(msg)) return 'const 声明的变量不能重新赋值。如果它的值需要改变，用 let 声明。';
    if ((m = msg.match(/^(.+) is not a function/))) return `${m[1]} 不是函数，不能加括号调用。检查名字是不是拼错了，或者它其实是个普通的值。`;
    if (/of undefined|of null/.test(msg)) return '对 undefined 或 null 取属性了。常见原因：数组下标超出范围，或者对象里没有这个属性。';
    return '类型不对：这个值不支持这样用。';
  }
  if (name === 'RangeError' && /call stack/.test(msg)) return '函数调用得太深了：检查递归有没有结束条件。';
  if (name === 'SyntaxError') {
    if (/Unterminated string|Unterminated template/.test(msg)) return '引号没有配对：字符串的开头和结尾要用同一种引号。';
    if (/Unexpected character/.test(msg)) return CN_TIP;
    if (/has already been declared|Identifier .* has already been declared/.test(msg)) return '同一个名字被声明了两次。第二次赋值时去掉 let / const。';
    return '语法错误：检查括号和引号是否成对、有没有多写或漏写符号、是不是用了中文标点。';
  }
  if (name === '输入用完了') return 'input() 读不到更多输入了：这一关给的输入次数是固定的。';
  return '';
}

function makeErr(name, msg, line, code) {
  const lines = code.split('\n');
  const text = line && line > 0 && line <= lines.length ? lines[line - 1].trim() : '';
  return { type: name, msg, line: line || null, text, tip: tipFor(name, msg, text) };
}
function rtErr(e, code) {
  if (e && e.__eof) return makeErr('输入用完了', 'input() 没有更多输入了', lineOf(e), code);
  const name = e && e.name || 'Error', msg = e && e.message !== undefined ? String(e.message) : String(e);
  return makeErr(name, msg, lineOf(e), code);
}

function topNames(ast) {
  const names = [];
  const pat = p => {
    if (!p) return;
    if (p.type === 'Identifier') names.push(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach(x => pat(x.value || x.argument));
    else if (p.type === 'ArrayPattern') p.elements.forEach(pat);
    else if (p.type === 'AssignmentPattern') pat(p.left);
    else if (p.type === 'RestElement') pat(p.argument);
  };
  for (const n of ast.body) {
    if (n.type === 'VariableDeclaration') n.declarations.forEach(d => pat(d.id));
    else if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) names.push(n.id.name);
  }
  return [...new Set(names)];
}

function runUser(code, inputs, echo) {
  const out = [];
  const q = (inputs || []).map(String);
  const log = (...a) => { out.push(a.map(x => fmt(x)).join(' ')); if (out.length > 5000) throw new Error('输出太多了，可能是死循环') };
  const con = { log, info: log, warn: log, error: log, debug: log, table: log };
  const input = (p) => {
    if (!q.length) { const e = new Error('input() 没有更多输入了'); e.__eof = true; throw e }
    const v = q.shift();
    if (echo) out.push((p === undefined ? '' : String(p)) + v);
    return v;
  };
  let names;
  try {
    const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowReturnOutsideFunction: true });
    names = topNames(ast);
  } catch (e) {
    const line = e.loc ? e.loc.line : null;
    return { out: '', U: null, err: makeErr('SyntaxError', String(e.message).replace(/\s*\(\d+:\d+\)$/, ''), line, code) };
  }
  const body = '"use strict";\n' + code + '\n;return {' + names.map(n => `${JSON.stringify(n)}:(typeof ${n}!=="undefined"?${n}:undefined)`).join(',') + '};';
  try {
    const U = new Function('console', 'input', 'prompt', body)(con, input, input);
    return { out: out.join('\n'), U, err: null };
  } catch (e) {
    return { out: out.join('\n'), U: null, err: rtErr(e, code) };
  }
}

function deq(a, b) {
  if (typeof b === 'number' && typeof a === 'number') return Number.isNaN(b) ? Number.isNaN(a) : Math.abs(a - b) < 1e-6;
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deq(x, b[i]));
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && kb.every(k => Object.prototype.hasOwnProperty.call(a, k) && deq(a[k], b[k]));
}

class Fail extends Error {}

function helpers(code, res) {
  const OUT = norm(res.out), SRC = code, U = res.U || {}, NC = stripComments(code);
  const fail = m => { throw new Fail(m) };
  const expect = (c, m) => { if (!c) fail(m) };
  const cmp = (got, exp, prefix) => {
    prefix = prefix || ''; got = norm(got); exp = norm(exp);
    if (got === exp) return;
    if (got === '') fail(prefix + '你的代码什么也没输出。期望输出：\n' + exp);
    const gl = got.split('\n'), el = exp.split('\n');
    for (let i = 0; i < Math.max(gl.length, el.length); i++) {
      const g = i < gl.length ? gl[i] : '（没有这一行）', x = i < el.length ? el[i] : '（不该有这一行）';
      if (g !== x) fail(`${prefix}输出第 ${i + 1} 行不对。\n期望：${x}\n实际：${g}`);
    }
  };
  const out_is = e => cmp(OUT, e);
  const cases = list => {
    for (const [inp, exp] of list) {
      const r = runUser(code, inp, false);
      const label = '输入 ' + inp.join(' / ') + ' 时，';
      if (r.err) fail(`${label}${r.err.line ? `第 ${r.err.line} 行` : ''}出错：${r.err.type}: ${r.err.msg}`);
      cmp(r.out, exp, label);
    }
  };
  const func = n => {
    const f = U[n];
    if (f === undefined) fail(`没找到 ${n}。名字要一模一样（区分大小写）。`);
    if (typeof f !== 'function') fail(`${n} 应该是函数，但它是 ${typeof f}。`);
    return f;
  };
  const variable = (n, ...e) => {
    if (!(n in U) || U[n] === undefined) fail(`没找到变量 ${n}。`);
    if (e.length && !deq(U[n], e[0])) fail(`变量 ${n} 应该是 ${show(e[0])}，你的是 ${show(U[n])}。`);
  };
  const callText = (n, args) => `${n}(${args.map(show).join(', ')})`;
  const clone = a => { try { return structuredClone(a) } catch (e) { return a } };
  const eq = (n, args, exp) => {
    const f = func(n);
    let got;
    try { got = f(...clone(args)) } catch (e) {
      if (e instanceof Fail) throw e;
      const er = rtErr(e, code);
      fail(`调用 ${callText(n, args)} 时出错${er.line ? `（第 ${er.line} 行）` : ''}：${er.type}: ${er.msg}`);
    }
    if (!deq(got, exp)) fail(`${callText(n, args)} 应该返回 ${show(exp)}，你的返回了 ${show(got)}。`);
  };
  const same = (g, e, l) => { if (!deq(g, e)) fail(`${l} 应该是 ${show(e)}，你的是 ${show(g)}。`) };
  const raises_call = (fn, label, msg) => {
    try { fn() } catch (e) {
      if (e instanceof Fail) throw e;
      if (msg && !String(e && e.message).includes(msg)) fail(`${label}：错误信息应该包含“${msg}”，你的是“${e && e.message}”。`);
      return;
    }
    fail(`${label}：应该抛出错误，但什么也没抛。`);
  };
  const raises = (n, args, msg) => { const f = func(n); raises_call(() => f(...args), callText(n, args), msg) };
  const uses = (t, m) => { if (!NC.includes(t)) fail(m || `这一关要用到 ${t}。`) };
  const avoid = (t, m) => { if (NC.includes(t)) fail(m || `这一关不能用 ${t}，试着自己写出来。`) };
  const match = (re, m) => { if (!(re instanceof RegExp)) re = new RegExp(re); if (!re.test(NC)) fail(m) };
  return { OUT, SRC, U, expect, out_is, cases, func, variable, eq, same, raises, raises_call, uses, avoid, match };
}

function runLevel(code, check, inputs, mode) {
  const r = runUser(code, inputs, false);
  const res = { out: r.out.slice(0, 20000), err: r.err, ok: null, fail: null };
  if (mode !== 'check') return res;
  if (r.err) { res.ok = false; res.fail = '代码运行出错了，先把下面的错误修好。'; return res }
  const quiet = runUser(code, inputs, false);
  const H = helpers(code, quiet.err ? r : quiet);
  try {
    new Function(...Object.keys(H), '"use strict";\n' + check)(...Object.values(H));
    res.ok = true;
  } catch (e) {
    res.ok = false;
    if (e instanceof Fail) res.fail = e.message;
    else { const er = rtErr(e, code); res.fail = `检查时出错${er.line ? '' : ''}：${er.type}: ${er.msg}\n${er.tip}`.trim() }
  }
  return res;
}

if (typeof self !== 'undefined' && typeof window === 'undefined') {
  self.onmessage = e => {
    const m = e.data;
    let r;
    try { r = runLevel(m.code, m.check || '', m.inputs || [], m.mode || 'run') }
    catch (err) { r = { out: '', err: { type: '内部错误', msg: String(err), line: null, text: '', tip: '' }, ok: false, fail: String(err) } }
    self.postMessage(r);
  };
}
