"""读取 content/<语言>/*.md，逐关校验，生成 site/data/*.json。

用法：
    python tools/build.py                                  # 校验全部语言并生成 site/data/
    python tools/build.py --only content/python/03-if.md   # 只校验指定文件（不写输出）
    python tools/build.py --lang sql                       # 只校验某一门语言（不写输出）

校验规则：
    Python：参考答案必须通过检查，初始代码必须不通过，例子必须能运行。
    SQL：用 Python 自带的 sqlite3 跑同样的检查；例子的结果表在这里算好。
    JavaScript：本机不一定有 Node，这里只检查格式；运行校验在浏览器里打开 site/selftest.html。
    猜输出题：恰好一个正确选项；能运行的语言会核对“和真实输出一样的选项必须是正确答案”。
"""
import json, os, re, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import harness, sqlcheck  # noqa: E402

CODE_SECTIONS = {"例子", "初始代码", "答案", "检查", "代码", "输入", "数据"}
FENCE = re.compile(r"^```[^\n]*\n(.*?)^```[ \t]*$", re.M | re.S)
TYPES = {"code", "fix", "quiz"}


class ContentError(Exception):
    pass


def parse_front(text):
    meta = {}
    if text.startswith("---"):
        end = text.index("\n---", 3)
        for line in text[3:end].strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        text = text[end + 4:]
    return meta, text


def fenced(body, where):
    m = FENCE.search(body + "\n")
    if not m:
        raise ContentError(f"{where} 里要有一个 ``` 代码块")
    return m.group(1).rstrip("\n")


def parse_options(body, where):
    opts, ans = [], None
    for line in body.splitlines():
        line = line.strip()
        if not line.startswith("- "):
            continue
        t = line[2:].strip()
        if t.startswith("[x]"):
            if ans is not None:
                raise ContentError(f"{where} 只能有一个 [x] 正确选项")
            ans = len(opts)
            t = t[3:].strip()
        opts.append(t)
    if not 2 <= len(opts) <= 5:
        raise ContentError(f"{where} 需要 2 到 5 个选项")
    if ans is None:
        raise ContentError(f"{where} 要用 [x] 标出正确选项")
    return opts, ans


def option_text(o):
    o = o.strip()
    if o.startswith("`") and o.endswith("`"):
        o = o[1:-1]
    return o.replace("\\n", "\n")


def parse_chapter(path, lang):
    with open(path, encoding="utf-8") as f:
        raw = f.read().replace("\r\n", "\n")
    meta, body = parse_front(raw)
    slug = os.path.splitext(os.path.basename(path))[0]
    if "title" not in meta:
        raise ContentError(f"{path} 开头缺少 title")
    blocks = re.split(r"^## (.+)$", body, flags=re.M)
    levels = []
    for i in range(1, len(blocks), 2):
        title, block = blocks[i].strip(), blocks[i + 1]
        where = f"{lang}/{os.path.basename(path)} 「{title}」"
        parts = re.split(r"^### (.+)$", block, flags=re.M)
        lmeta = {}
        for line in parts[0].strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                lmeta[k.strip()] = v.strip()
        sec = {}
        for j in range(1, len(parts), 2):
            name, content = parts[j].strip(), parts[j + 1].strip("\n")
            if name in CODE_SECTIONS:
                sec[name] = fenced(content, f"{where} 的「{name}」")
            elif name == "选项":
                sec[name] = parse_options(content, f"{where} 的「选项」")
            else:
                sec[name] = content.strip()
        typ = lmeta.get("type", "code")
        if typ not in TYPES:
            raise ContentError(f"{where} 的 type 只能是 code / fix / quiz")
        lv = {"key": f"{slug}/{lmeta.get('key', title)}", "type": typ, "t": title,
              "teach": sec.get("讲解", ""), "card": sec.get("卡片", ""), "where": where}
        if "数据" in sec:
            lv["data"] = sec["数据"]
        inp = sec.get("输入", "")
        lv["inp"] = inp.split("\n") if inp else []
        if typ == "quiz":
            for need in ("问题", "选项", "解释"):
                if need not in sec:
                    raise ContentError(f"{where} 缺少「{need}」")
            opts, ans = sec["选项"]
            lv.update(code=sec.get("代码", ""), q=sec["问题"], opts=opts, ans=ans, why=sec["解释"])
        else:
            needs = ("任务", "初始代码", "答案", "提示") + (() if lang == "sql" else ("检查",))
            for need in needs:
                if need not in sec:
                    raise ContentError(f"{where} 缺少「{need}」")
            lv.update(ex=sec.get("例子", ""), task=sec["任务"], start=sec["初始代码"] + "\n",
                      sol=sec["答案"] + "\n", check=sec.get("检查", ""), hint=sec["提示"])
        levels.append(lv)
    if not levels:
        raise ContentError(f"{path} 里一关都没有")
    titles = [l["t"] for l in levels]
    dup = {t for t in titles if titles.count(t) > 1}
    if dup:
        raise ContentError(f"{path} 有重名的关卡：{'、'.join(dup)}")
    return {"slug": slug, "title": meta["title"], "intro": meta.get("intro", "")}, levels


def validate_python(lv):
    errs = []
    if lv["type"] == "quiz":
        if lv["code"]:
            r = harness.run_level(lv["code"], "", lv["inp"], "run")
            out = harness._norm(r["out"])
            lv["out"] = r["out"] + (f"{r['err']['type']}: {r['err']['msg']}" if r["err"] else "")
            hits = [i for i, o in enumerate(lv["opts"]) if harness._norm(option_text(o)) == out]
            if hits and lv["ans"] not in hits:
                errs.append(f"真实输出是 {out!r}，对应的选项不是标了 [x] 的那个")
        return errs
    r = harness.run_level(lv["sol"], lv["check"], lv["inp"], "check")
    if not r["ok"]:
        errs.append(f"参考答案没通过：{r['fail']} {r['err'] or ''}")
    r = harness.run_level(lv["start"], lv["check"], lv["inp"], "check")
    if r["ok"]:
        errs.append("初始代码直接就通过了，检查太松")
    if lv["ex"]:
        r = harness.run_level(lv["ex"], "", lv["inp"], "run")
        if r["err"]:
            errs.append(f"例子运行出错：{r['err']}")
        lv["exo"] = r["out"]
    return errs


def validate_sql(lv, dataset):
    errs = []
    setup = dataset + "\n" + lv.get("data", "")
    if lv["type"] == "quiz":
        if lv["code"]:
            res, err = sqlcheck.run(setup, lv["code"])
            if err:
                errs.append(f"代码出错：{err}")
            lv["exo"] = res
        return errs
    ok, msg = sqlcheck.check(setup, lv["sol"], lv["sol"], lv["check"])
    if not ok:
        errs.append(f"参考答案有问题：{msg}")
    ok, _ = sqlcheck.check(setup, lv["start"], lv["sol"], lv["check"])
    if ok:
        errs.append("初始代码直接就通过了，检查太松")
    if lv["ex"]:
        res, err = sqlcheck.run(setup, lv["ex"])
        if err:
            errs.append(f"例子出错：{err}")
        lv["exo"] = res
    return errs


def parse_cases(text):
    """Java / C++ 的检查：case: 输入 --- 期望输出，外加 uses: / avoid:。"""
    cfg = {"uses": [], "avoid": [], "cases": []}
    cur, part = None, None
    for line in text.split("\n"):
        s = line.strip()
        if s == "case:":
            cur = {"in": [], "out": []}
            cfg["cases"].append(cur)
            part = "in"
        elif cur is not None and s == "---" and part == "in":
            part = "out"
        elif cur is None and s.startswith(("uses:", "avoid:")):
            k, v = s.split(":", 1)
            cfg[k].append(v.strip())
        elif cur is not None:
            cur[part].append(line)
    for c in cfg["cases"]:
        c["in"] = "\n".join(c["in"]).strip("\n")
        c["out"] = "\n".join(c["out"]).strip("\n")
    return cfg


def native_run(lang, code, stdin, workdir):
    import shutil, subprocess
    if lang == "cpp":
        exe = shutil.which("g++") or shutil.which("clang++")
        if not exe:
            return None
        src, binp = os.path.join(workdir, "main.cpp"), os.path.join(workdir, "main.out")
        with open(src, "w", encoding="utf-8") as f:
            f.write(code)
        r = subprocess.run([exe, "-std=c++17", "-fno-exceptions", "-O1", src, "-o", binp], capture_output=True, text=True)
        if r.returncode:
            return ("编译失败", r.stderr)
        r = subprocess.run([binp], input=stdin, capture_output=True, text=True, timeout=10)
        return (r.returncode, r.stdout)
    if lang == "java":
        javac, java = shutil.which("javac"), shutil.which("java")
        if not (javac and java):
            return None
        with open(os.path.join(workdir, "Main.java"), "w", encoding="utf-8") as f:
            f.write(code)
        r = subprocess.run([javac, "-encoding", "UTF-8", "--release", "8", "-d", workdir, os.path.join(workdir, "Main.java")],
                           capture_output=True, text=True)
        if r.returncode:
            return ("编译失败", r.stderr)
        r = subprocess.run([java, "-Dfile.encoding=UTF-8", "-cp", workdir, "Main"], input=stdin, capture_output=True,
                           text=True, timeout=10, encoding="utf-8")
        return (r.returncode, r.stdout)
    return None


NATIVE_SKIPPED = set()


def validate_compiled(lv, lang):
    errs = []
    if lv["type"] == "quiz":
        return errs
    cfg = parse_cases(lv["check"])
    if not cfg["cases"]:
        return ["「检查」里至少要有一组 case:"]
    if lang == "java" and "class Main" not in lv["sol"]:
        errs.append("Java 答案里要有 public class Main")
    if lv["sol"].strip() == lv["start"].strip():
        errs.append("初始代码和答案一模一样")
    work = tempfile.mkdtemp()

    def passes(code):
        for c in cfg["cases"]:
            r = native_run(lang, code, c["in"] + "\n", work)
            if r is None:
                return None
            if r[0] != 0 or harness._norm(r[1]) != harness._norm(c["out"]):
                return False, f"输入 {c['in']!r} 期望 {c['out']!r}，实际 {r}"
        nc = harness._nocomment(code)
        for u in cfg["uses"]:
            if u not in nc:
                return False, f"缺少 {u}"
        for a in cfg["avoid"]:
            if a in nc:
                return False, f"不该有 {a}"
        return True, ""

    r = passes(lv["sol"])
    if r is None:
        NATIVE_SKIPPED.add(lang)
        return errs
    if not r[0]:
        errs.append("参考答案没通过：" + r[1])
    r = passes(lv["start"])
    if r and r[0]:
        errs.append("初始代码直接就通过了，检查太松")
    return errs


def validate_js(lv):
    if lv["type"] != "quiz" and lv["sol"].strip() == lv["start"].strip():
        return ["初始代码和答案一模一样"]
    return []


def main():
    args = sys.argv[1:]
    only, only_lang = None, None
    if args[:1] == ["--only"]:
        only = {os.path.abspath(a) for a in args[1:]}
    elif args[:1] == ["--lang"]:
        only_lang = args[1]
    langs = []
    for d in os.listdir(os.path.join(ROOT, "content")):
        p = os.path.join(ROOT, "content", d, "_course.md")
        if os.path.isfile(p):
            with open(p, encoding="utf-8") as f:
                meta, body = parse_front(f.read().replace("\r\n", "\n"))
            parts = re.split(r"^### (.+)$", body, flags=re.M)
            info = {}
            for j in range(1, len(parts), 2):
                name, content = parts[j].strip(), parts[j + 1].strip()
                if name == "Hello World":
                    info["hello"] = fenced(content, f"{d}/_course.md 的 Hello World")
                elif all(l.strip().startswith("- ") for l in content.splitlines() if l.strip()):
                    info[name] = [l.strip()[2:] for l in content.splitlines() if l.strip()]
                else:
                    info[name] = content
            meta["info"] = info
            langs.append((int(meta.get("order", 99)), d, meta))
    langs.sort()
    cwd = os.getcwd()
    os.chdir(tempfile.mkdtemp())
    problems, courses, outputs = 0, [], {}
    for _, lang, meta in langs:
        if only_lang and lang != only_lang:
            continue
        cdir = os.path.join(ROOT, "content", lang)
        files = sorted(os.path.join(cdir, f) for f in os.listdir(cdir) if f.endswith(".md") and not f.startswith("_"))
        if only:
            files = [f for f in files if os.path.abspath(f) in only]
            if not files:
                continue
        dataset = ""
        if os.path.isfile(os.path.join(cdir, "_data.sql")):
            with open(os.path.join(cdir, "_data.sql"), encoding="utf-8") as f:
                dataset = f.read()
        chapters, levels, nocard = [], [], 0
        for path in files:
            try:
                ch, lvs = parse_chapter(path, lang)
            except ContentError as e:
                print("✗ 格式错误：", e)
                problems += 1
                continue
            for k, lv in enumerate(lvs, 1):
                if lang == "python":
                    errs = validate_python(lv)
                elif lang == "sql":
                    errs = validate_sql(lv, dataset)
                elif lang in ("java", "cpp"):
                    errs = validate_compiled(lv, lang)
                else:
                    errs = validate_js(lv)
                for e in errs:
                    print(f"✗ {lv['where']}：{e}")
                    problems += 1
                nocard += not lv["card"]
                lv["ch"] = len(chapters)
                lv["id"] = f"{len(chapters) + 1}-{k}"
                del lv["where"]
                levels.append(lv)
            ch["n"] = len(lvs)
            chapters.append(ch)
        kinds = {t: sum(1 for l in levels if l["type"] == t) for t in TYPES}
        print(f"{meta.get('name', lang)}：{len(chapters)} 章 {len(levels)} 关"
              f"（写代码 {kinds['code']}，找 bug {kinds['fix']}，猜输出 {kinds['quiz']}），缺卡片 {nocard} 关")
        data = {"chapters": chapters, "levels": levels}
        if lang == "python":
            with open(os.path.join(ROOT, "tools", "harness.py"), encoding="utf-8") as f:
                data["harness"] = f.read()
        if dataset:
            data["dataset"] = dataset
        outputs[lang] = data
        course = {k: v for k, v in meta.items() if k != "order"}
        course.update(lang=lang, chapters=len(chapters), levels=len(levels),
                      difficulty=int(meta.get("difficulty", 3)), speed=int(meta.get("speed", 3)))
        courses.append(course)
    os.chdir(cwd)
    if NATIVE_SKIPPED:
        print(f"提示：本机没有 {'、'.join(sorted(NATIVE_SKIPPED))} 的编译器，只检查了格式；运行校验请用 site/selftest.html")
    print(f"问题 {problems} 个")
    if only is None and only_lang is None and not problems:
        outdir = os.path.join(ROOT, "site", "data")
        os.makedirs(outdir, exist_ok=True)
        for lang, data in outputs.items():
            with open(os.path.join(outdir, f"{lang}.json"), "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False)
        with open(os.path.join(outdir, "courses.json"), "w", encoding="utf-8") as f:
            json.dump(courses, f, ensure_ascii=False)
        print("已生成 site/data/")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
