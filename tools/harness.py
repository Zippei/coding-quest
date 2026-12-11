import sys, io, json, ast, re, copy, traceback

FN = "<你的代码>"


class Fail(Exception):
    pass


TIPS = {
    "SyntaxError": "语法错误：Python 看不懂这一行。检查括号和引号是否成对、if/for/def/class 行尾有没有冒号。",
    "IndentationError": "缩进错误：同一层的代码要对齐；冒号后面的下一行要多缩进 4 个空格。",
    "TabError": "缩进里混用了 Tab 和空格，统一用 4 个空格。",
    "UnboundLocalError": "在函数里给这个变量赋值之前就用到了它。",
    "NameError": "用到了一个还没定义的名字。检查拼写和大小写；如果它本来是一段文字，要加引号。",
    "TypeError": "类型不对：比如字符串和数字不能直接相加（先用 int() 或 str() 转换），或者调用函数时参数个数不对。",
    "ValueError": "值不合适：比如 int(\"abc\") 没法变成整数。",
    "ZeroDivisionError": "除数是 0。",
    "IndexError": "下标超出范围：列表或字符串没有这么多元素。记住下标从 0 开始。",
    "KeyError": "字典里没有这个键。可以先用 in 判断，或者用 get()。",
    "AttributeError": "这个对象没有这个属性或方法。检查拼写，或者看看它是不是你以为的类型。",
    "RecursionError": "递归太深了：检查有没有结束条件，每次调用问题是不是在变小。",
    "EOFError": "input() 读不到更多输入了：这一关给的输入次数是固定的。",
    "ModuleNotFoundError": "找不到这个模块，检查名字拼写。",
    "FileNotFoundError": "找不到这个文件。检查文件名，或者先把它写出来。",
}
CN_TIP = "这一行有中文标点（比如 ，：（）“”）。代码里的符号必须用英文半角，只有引号里面的文字可以用中文。"


def _norm(s):
    lines = [l.rstrip() for l in str(s).replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    while lines and lines[0] == "":
        lines.pop(0)
    return "\n".join(lines)


def _explain(e, code):
    name = type(e).__name__
    line = None
    if isinstance(e, SyntaxError) and e.filename == FN:
        line, msg = e.lineno, e.msg
    else:
        msg = str(e)
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == FN:
                line = fr.lineno
    lines = code.split("\n")
    text = lines[line - 1].strip() if line and 0 < line <= len(lines) else ""
    tip = ""
    for c in type(e).__mro__:
        if c.__name__ in TIPS:
            tip = TIPS[c.__name__]
            break
    if isinstance(e, SyntaxError) and ("invalid character" in msg or re.search(r"[，。：；（）“”‘’！？【】]", text)):
        tip = CN_TIP
    return {"type": name, "msg": msg, "line": line, "text": text, "tip": tip}


def _exec(code, inputs, echo=True):
    buf = io.StringIO()
    q = [str(x) for x in (inputs or [])]

    def _input(prompt=""):
        if echo:
            buf.write(str(prompt))
        if not q:
            raise EOFError("输入已经用完了")
        v = q.pop(0)
        if echo:
            buf.write(v + "\n")
        return v

    ns = {"__name__": "__main__", "input": _input}
    old = sys.stdout
    sys.stdout = buf
    err = None
    try:
        exec(compile(code, FN, "exec"), ns)
    except SystemExit:
        pass
    except BaseException as e:
        err = _explain(e, code)
    finally:
        sys.stdout = old
    return buf.getvalue(), ns, err


def _nocomment(code):
    out = []
    for line in code.split("\n"):
        q, i, cut = None, 0, len(line)
        while i < len(line):
            c = line[i]
            if q:
                if c == "\\":
                    i += 2
                    continue
                if c == q:
                    q = None
            elif c in "\"'":
                q = c
            elif c == "#":
                cut = i
                break
            i += 1
        out.append(line[:cut])
    return "\n".join(out)


def _same(a, b):
    if b is None:
        return a is None
    if isinstance(b, bool):
        return isinstance(a, bool) and a == b
    if isinstance(b, (int, float)) and isinstance(a, (int, float)) and not isinstance(a, bool):
        return abs(a - b) < 1e-6
    if isinstance(b, list) and isinstance(a, tuple):
        a = list(a)
    try:
        return a == b
    except Exception:
        return False


def _helpers(code, out, ns):
    OUT = _norm(out)
    NC = _nocomment(code)

    def expect(cond, msg):
        if not cond:
            raise Fail(msg)

    def _cmp(got, exp, prefix=""):
        got, exp = _norm(got), _norm(exp)
        if got == exp:
            return
        if got == "":
            raise Fail(prefix + "你的代码什么也没输出。期望输出：\n" + exp)
        gl, el = got.split("\n"), exp.split("\n")
        for i in range(max(len(gl), len(el))):
            g = gl[i] if i < len(gl) else "（没有这一行）"
            x = el[i] if i < len(el) else "（不该有这一行）"
            if g != x:
                raise Fail(f"{prefix}输出第 {i + 1} 行不对。\n期望：{x}\n实际：{g}")

    def out_is(exp):
        _cmp(OUT, exp)

    def cases(lst):
        for inp, exp in lst:
            o, _, err = _exec(code, inp, echo=False)
            label = "输入 " + " / ".join(inp) + " 时，"
            if err:
                where = f"第 {err['line']} 行" if err["line"] else ""
                raise Fail(f"{label}{where}出错：{err['type']}: {err['msg']}")
            _cmp(o, exp, label)

    def func(name, kind="函数"):
        f = ns.get(name)
        if f is None:
            raise Fail(f"没找到{kind} {name}。名字要一模一样（区分大小写）。")
        if not callable(f):
            raise Fail(f"{name} 应该是{kind}，但它是 {type(f).__name__}。")
        if kind == "类" and not isinstance(f, type):
            raise Fail(f"{name} 应该用 class 定义成类。")
        return f

    def cls(name):
        return func(name, "类")

    def var(name, *exp):
        if name not in ns:
            raise Fail(f"没找到变量 {name}。")
        if exp and not _same(ns[name], exp[0]):
            raise Fail(f"变量 {name} 应该是 {exp[0]!r}，你的是 {ns[name]!r}。")

    def _call_text(name, args, kw):
        parts = [repr(a) for a in args] + [f"{k}={v!r}" for k, v in kw.items()]
        return f"{name}({', '.join(parts)})"

    def eq(name, args, exp, kw=None):
        f = func(name)
        kw = kw or {}
        call = _call_text(name, args, kw)
        try:
            got = f(*copy.deepcopy(args), **kw)
        except Exception as e:
            er = _explain(e, code)
            where = f"（第 {er['line']} 行）" if er["line"] else ""
            raise Fail(f"调用 {call} 时出错{where}：{er['type']}: {er['msg']}")
        if not _same(got, exp):
            raise Fail(f"{call} 应该返回 {exp!r}，你的返回了 {got!r}。")

    def same(got, exp, label):
        if not _same(got, exp):
            raise Fail(f"{label} 应该是 {exp!r}，你的是 {got!r}。")

    def raises_call(exc, fn, label, msg=None):
        try:
            fn()
        except exc as e:
            if msg and msg not in str(e):
                raise Fail(f"{label}：错误信息应该包含“{msg}”，你的是“{e}”。")
            return
        except Exception as e:
            raise Fail(f"{label}：应该抛出 {exc.__name__}，但抛出的是 {type(e).__name__}: {e}")
        raise Fail(f"{label}：应该抛出 {exc.__name__}，但什么也没抛。")

    def raises(exc, name, args, msg=None):
        f = func(name)
        raises_call(exc, lambda: f(*args), _call_text(name, args, {}), msg)

    def uses(tok, msg=None):
        if tok not in NC:
            raise Fail(msg or f"这一关要用到 {tok}。")

    def avoid(tok, msg=None):
        if tok in NC:
            raise Fail(msg or f"这一关不能用 {tok}，试着自己写出来。")

    def match(pat, msg):
        if not re.search(pat, NC):
            raise Fail(msg)

    def calls_self(name):
        tree = ast.parse(code)
        for node in ast.walk(tree):
            if isinstance(node, ast.FunctionDef) and node.name == name:
                for sub in ast.walk(node):
                    if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == name:
                        return
        raise Fail(f"{name} 里面要调用 {name} 自己（这一关练的是递归）。")

    def file_text(path):
        try:
            with open(path, encoding="utf-8") as f:
                return f.read()
        except FileNotFoundError:
            return None

    return {
        "OUT": OUT, "SRC": code, "U": ns, "Fail": Fail,
        "expect": expect, "out_is": out_is, "cases": cases, "func": func, "cls": cls,
        "var": var, "eq": eq, "same": same, "raises": raises, "raises_call": raises_call,
        "uses": uses, "avoid": avoid, "match": match, "calls_self": calls_self,
        "file_text": file_text,
    }


def run_level(code, check, inputs, mode):
    out, ns, err = _exec(code, inputs, echo=False)
    res = {"out": out[:20000], "err": err, "ok": None, "fail": None}
    if mode != "check":
        return res
    if err:
        res["ok"] = False
        res["fail"] = "代码运行出错了，先把下面的错误修好。"
        return res
    env = _helpers(code, out, ns)
    old = sys.stdout
    sys.stdout = io.StringIO()
    try:
        exec(check, env)
        res["ok"] = True
    except Fail as f:
        res["ok"] = False
        res["fail"] = str(f)
    except BaseException as e:
        er = _explain(e, code)
        where = f"（你代码的第 {er['line']} 行）" if er["line"] else ""
        res["ok"] = False
        res["fail"] = f"检查时出错{where}：{er['type']}: {er['msg']}\n{er['tip']}".strip()
    finally:
        sys.stdout = old
    return res


def run_level_json(s):
    a = json.loads(s)
    r = run_level(a["code"], a.get("check") or "", a.get("inputs") or [], a.get("mode") or "run")
    return json.dumps(r, ensure_ascii=False)
