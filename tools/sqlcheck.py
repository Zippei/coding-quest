"""SQL 关卡的运行与比较。网页里的 site/runners.js 用同样的规则实现了一遍，两边要保持一致。

规则：
- 依次执行玩家 SQL 里的每一句，最后一句“有结果列”的查询（通常是 SELECT）就是玩家的答案。
- 只比较值，不比较列名；整数和等值的小数算相等，小数保留 6 位比较。
- 检查里写 ordered: true 时行的顺序也要一致，否则只比较“有哪些行”。
- 检查里写 verify: <一句 SELECT> 时，比较的是执行完玩家 SQL 之后再跑这句查询的结果（用来检查 INSERT / UPDATE / DELETE / CREATE）。
"""
import json, sqlite3


def split_sql(sql):
    out, buf, q, i = [], [], None, 0
    while i < len(sql):
        c = sql[i]
        if q:
            buf.append(c)
            if c == q:
                q = None
        elif c in "'\"":
            q = c
            buf.append(c)
        elif c == "-" and sql[i:i + 2] == "--":
            j = sql.find("\n", i)
            i = len(sql) if j < 0 else j
            continue
        elif c == ";":
            s = "".join(buf).strip()
            if s:
                out.append(s)
            buf = []
        else:
            buf.append(c)
        i += 1
    s = "".join(buf).strip()
    if s:
        out.append(s)
    return out


def parse_check(text):
    cfg = {"ordered": False, "verify": ""}
    for line in (text or "").splitlines():
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        k, v = k.strip().lower(), v.strip()
        if k == "ordered":
            cfg["ordered"] = v.lower() in ("true", "yes", "1", "是")
        elif k == "verify":
            cfg["verify"] = v
    return cfg


def norm(v):
    if isinstance(v, float):
        v = round(v, 6)
        if v == int(v):
            return int(v)
    if isinstance(v, bytes):
        return v.hex()
    return v


def run(setup, sql, verify=""):
    """返回 (结果 or None, 错误信息 or None)。结果是 {"cols": [...], "rows": [[...], ...]}"""
    con = sqlite3.connect(":memory:")
    try:
        con.executescript(setup)
    except sqlite3.Error as e:
        return None, f"数据初始化失败：{e}"
    last = None
    try:
        for st in split_sql(sql):
            cur = con.execute(st)
            if cur.description:
                last = {"cols": [d[0] for d in cur.description], "rows": [[norm(v) for v in r] for r in cur.fetchall()]}
        if verify:
            cur = con.execute(verify)
            last = {"cols": [d[0] for d in cur.description], "rows": [[norm(v) for v in r] for r in cur.fetchall()]}
    except sqlite3.Error as e:
        return None, str(e)
    finally:
        con.close()
    return last, None


def _key(r):
    return json.dumps(r, ensure_ascii=False, sort_keys=True)


def compare(got, exp, ordered):
    """返回 None 表示一致，否则返回中文说明。"""
    if got is None:
        return "你的 SQL 没有返回结果。最后一句要是一个查询（SELECT）。"
    if len(got["cols"]) != len(exp["cols"]):
        return f"结果应该有 {len(exp['cols'])} 列，你的有 {len(got['cols'])} 列（{', '.join(got['cols'])}）。"
    if len(got["rows"]) != len(exp["rows"]):
        return f"结果应该有 {len(exp['rows'])} 行，你的有 {len(got['rows'])} 行。"
    if ordered:
        for i, (g, e) in enumerate(zip(got["rows"], exp["rows"])):
            if _key(g) != _key(e):
                return f"第 {i + 1} 行不对。\n期望：{' | '.join(map(str, e))}\n实际：{' | '.join(map(str, g))}"
        return None
    gs, es = sorted(map(_key, got["rows"])), sorted(map(_key, exp["rows"]))
    if gs != es:
        extra = [json.loads(k) for k in gs if k not in es][:3]
        miss = [json.loads(k) for k in es if k not in gs][:3]
        msg = "结果里的行不对。"
        if miss:
            msg += "\n缺少：" + "；".join(" | ".join(map(str, r)) for r in miss)
        if extra:
            msg += "\n多出：" + "；".join(" | ".join(map(str, r)) for r in extra)
        return msg
    return None


def check(setup, user_sql, sol_sql, check_text):
    cfg = parse_check(check_text)
    exp, err = run(setup, sol_sql, cfg["verify"])
    if err:
        return False, f"参考答案出错：{err}"
    got, err = run(setup, user_sql, cfg["verify"])
    if err:
        return False, f"SQL 出错：{err}"
    msg = compare(got, exp, cfg["ordered"])
    return msg is None, msg
