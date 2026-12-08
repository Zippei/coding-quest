---
title: 异常与文件
intro: 出错了也不慌：异常处理，以及读写文件和 CSV。
---

## try / except

### 讲解

程序出错时会“抛出异常”并停下。把可能出错的代码放进 `try:`，用 `except 错误类型:` 接住它，程序就能继续往下走。

常见的类型：`ValueError`（比如 `int("abc")`）、`ZeroDivisionError`（除以 0）、`TypeError`（类型不对）、`KeyError`、`IndexError`。可以写好几个 except 分别处理。

### 例子

```python
for s in ["12", "abc", "0"]:
    try:
        print(10 / int(s))
    except ValueError:
        print(s, "不是数字")
    except ZeroDivisionError:
        print("不能除以 0")
```

### 任务

写 `safe_div(a, b)`：正常时返回 `a / b`；b 是 0 时返回 `None`；如果 a 或 b 不是数字导致 TypeError，返回字符串 `"类型错误"`。

### 初始代码

```python
def safe_div(a, b):
    pass

print(safe_div(10, 2), safe_div(1, 0))
```

### 答案

```python
def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    except TypeError:
        return "类型错误"

print(safe_div(10, 2), safe_div(1, 0))
```

### 检查

```python
eq("safe_div", (10, 2), 5.0)
eq("safe_div", (1, 0), None)
eq("safe_div", ("1", 2), "类型错误")
eq("safe_div", (7, "x"), "类型错误")
uses("try")
uses("except")
```

### 提示

try: return a / b，再写两个 except 分支。

### 卡片

`try:` 放可能出错的代码 · `except 错误类型:` 出了这种错就运行这里
`ValueError` 值不对 · `ZeroDivisionError` 除以 0 · `TypeError` 类型不对

## 出错之后哪几行会运行
type: quiz

### 代码

```python
try:
    n = int("十")
    print("转换成功")
except ValueError:
    print("不是数字")
print("结束")
```

### 问题

这段代码会输出什么？

### 选项

- `转换成功\n结束`
- `不是数字`
- [x] `不是数字\n结束`
- `转换成功\n不是数字\n结束`

### 解释

`int("十")` 出错的那一刻，try 里剩下的代码（`print("转换成功")`）直接跳过，跑去运行对应的 except。except 处理完，程序不会停，接着运行 try 结构后面的代码，所以还会输出“结束”。

### 卡片

try 里一出错，剩下的行跳过，直接进 except
except 处理完，程序接着往下走

## 接错了的异常
type: fix

### 讲解

`except` 只接住**写明的那种**错误，别的错误照样会让程序停下。

不知道该写哪种？先故意让它出错一次，报错信息开头的那个词（比如 `ValueError`）就是要写在 except 后面的名字。

### 任务

奶茶每杯 15 元。读入要买几杯：输入的是整数，就输出 `共 3 杯，应付 45 元` 这样的格式；输入的不是整数（比如 `两杯`），就输出 `请输入数字`。

现在输入 `两杯` 时程序直接报错停下了，没有输出提示。把它修好。

### 输入

```text
两杯
```

### 初始代码

```python
cups = input()
try:
    n = int(cups)
    print(f"共 {n} 杯，应付 {n * 15} 元")
except TypeError:
    print("请输入数字")
```

### 答案

```python
cups = input()
try:
    n = int(cups)
    print(f"共 {n} 杯，应付 {n * 15} 元")
except ValueError:
    print("请输入数字")
```

### 检查

```python
cases([(["3"], "共 3 杯，应付 45 元"), (["两杯"], "请输入数字"), (["1"], "共 1 杯，应付 15 元"), (["2.5"], "请输入数字")])
```

### 提示

运行一下，看报错信息开头是哪种错误。int("两杯") 抛出的是 ValueError，不是 TypeError。

### 卡片

`except` 只接住写明的那种错误
不知道写哪种，就看报错信息开头的名字

## 主动抛出异常

### 讲解

你也可以自己抛异常：`raise ValueError("说明")`。

当函数收到不合理的参数时，抛异常比悄悄返回一个错误值更好：调用者马上就知道出了什么问题，而不是带着错误数据继续跑。

### 例子

```python
def sqrt(x):
    if x < 0:
        raise ValueError("负数不能开平方")
    return x ** 0.5

try:
    sqrt(-1)
except ValueError as e:
    print("出错了：", e)
```

### 任务

写 `withdraw(balance, amount)`，返回取款后的余额。amount ≤ 0 时抛出 `ValueError("金额必须大于0")`；amount 超过 balance 时抛出 `ValueError("余额不足")`。

### 初始代码

```python
def withdraw(balance, amount):
    pass

print(withdraw(100, 30))
```

### 答案

```python
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("金额必须大于0")
    if amount > balance:
        raise ValueError("余额不足")
    return balance - amount

print(withdraw(100, 30))
```

### 检查

```python
eq("withdraw", (100, 30), 70)
eq("withdraw", (50, 50), 0)
raises(ValueError, "withdraw", (100, 0), "金额必须大于0")
raises(ValueError, "withdraw", (100, -5), "金额必须大于0")
raises(ValueError, "withdraw", (100, 200), "余额不足")
```

### 提示

先检查 amount <= 0，再检查 amount > balance，都没问题才 return balance - amount。

### 卡片

`raise ValueError("说明")` 自己抛出异常
`except ValueError as e:` 接住，`e` 里是说明文字

## 读写文件

### 讲解

`open(文件名, 模式, encoding="utf-8")` 打开文件。模式 `"w"` 是写（会清空原内容）、`"a"` 是追加、`"r"` 是读（默认）。

配合 `with` 使用，离开缩进块时文件会自动关闭。`f.write(文字)` 写入，它不会自动换行，要自己加 `\n`；`f.read()` 读出全部内容，`for line in f` 一行一行读，`.splitlines()` 把文字按行切成列表。

### 例子

```python
with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

with open("hello.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

### 任务

把 `todo` 列表里的每一项写进 `todo.txt`，每项一行。然后**重新打开这个文件读出来**，输出两行：一共有几行，以及最后一行的内容。

### 初始代码

```python
todo = ["买菜", "写作业", "跑步"]
# 先写文件，再读文件
```

### 答案

```python
todo = ["买菜", "写作业", "跑步"]
with open("todo.txt", "w", encoding="utf-8") as f:
    for item in todo:
        f.write(item + "\n")

with open("todo.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
print(len(lines))
print(lines[-1])
```

### 检查

```python
txt = file_text("todo.txt")
expect(txt is not None, "没找到 todo.txt，先用 open(..., \"w\") 把它写出来。")
same(txt.splitlines(), ["买菜", "写作业", "跑步"], "todo.txt 按行切开")
out_is("3\n跑步")
expect(SRC.count("open(") >= 2, "要打开两次文件：一次写，一次读。")
```

### 提示

写：for item in todo: f.write(item + "\n")。读：lines = f.read().splitlines()。

### 卡片

`with open(名, "w", encoding="utf-8") as f:` 写 · `"a"` 追加 · 不写模式就是读
`f.write(文字 + "\n")` 换行要自己加 · `f.read().splitlines()` 读成一行一项的列表

## 写两次会怎样
type: quiz

### 代码

```python
with open("note.txt", "w", encoding="utf-8") as f:
    f.write("买牛奶\n")

with open("note.txt", "w", encoding="utf-8") as f:
    f.write("交电费\n")

with open("note.txt", encoding="utf-8") as f:
    print(f.read().splitlines())
```

### 问题

想在备忘录里先记“买牛奶”，再补一条“交电费”。这段代码会输出什么？

### 选项

- `['买牛奶', '交电费']`
- [x] `['交电费']`
- `['买牛奶']`

### 解释

`"w"` 模式一打开文件就把原来的内容清空，所以第二次写入时“买牛奶”已经没了。想在原内容后面接着写，要用 `"a"`（追加）模式。

### 卡片

`"w"` 打开就清空原内容 · `"a"` 接在末尾追加

## 解析 CSV

### 讲解

CSV 是最常见的数据格式：每行一条记录，字段之间用逗号隔开，第一行通常是表头。

自己解析的套路：按行切开，跳过表头（`lines[1:]`），跳过空行，每行再 `split(",")`，数字字段记得转成 int。以后用 pandas 读 CSV，它在背后做的也是这些事。

### 例子

```python
text = "name,age\n小明,20\n小红,22"
lines = text.strip().split("\n")
header = lines[0].split(",")
for line in lines[1:]:
    print(dict(zip(header, line.split(","))))
```

### 任务

写 `parse_scores(text)`：text 是一段 CSV 文本，表头是 `name,score`。返回字典 `{名字: 分数}`，分数是整数。文本里可能有空行，要跳过。

### 初始代码

```python
def parse_scores(text):
    pass

print(parse_scores("name,score\nAmy,90\nBob,85\n"))
```

### 答案

```python
def parse_scores(text):
    result = {}
    lines = text.strip().split("\n")
    for line in lines[1:]:
        line = line.strip()
        if not line:
            continue
        name, score = line.split(",")
        result[name] = int(score)
    return result

print(parse_scores("name,score\nAmy,90\nBob,85\n"))
```

### 检查

```python
eq("parse_scores", ("name,score\nAmy,90\nBob,85\n",), {"Amy": 90, "Bob": 85})
eq("parse_scores", ("name,score\n\nCat,70\n\nDan,100",), {"Cat": 70, "Dan": 100})
eq("parse_scores", ("name,score",), {})
```

### 提示

lines = text.strip().split("\n")，从 lines[1:] 开始；空行 strip 后是空字符串，用 if not line: continue 跳过。

### 卡片

CSV：一行一条记录，逗号隔开，第一行是表头
`lines[1:]` 跳过表头 · `if not line: continue` 跳过空行

## 综合：运动打卡记录

### 讲解

这一关把异常和文件放在一起用：先检查输入对不对，对了才往文件里追加一条，最后把整个文件读出来做统计。

追加用 `"a"` 模式，它不会清空原来的记录，新内容接在末尾。

### 任务

`checkin.txt` 是运动打卡记录，每行一条，格式是 `日期,分钟数`。初始代码已经写好了前三天的记录。

读入两行：今天的日期、今天运动了多少分钟。

- 分钟数是整数：把 `日期,分钟数` 追加到 `checkin.txt` 末尾（别忘了换行）。
- 分钟数不是整数：输出 `分钟数要是整数`，不写入文件。

最后读出整个文件，输出两行：`共打卡 4 天` 和 `累计 135 分钟` 这样的格式（数字两边各一个空格）。

### 输入

```text
12-04
40
```

### 初始代码

```python
# 前三天的记录（这几行不用改）
with open("checkin.txt", "w", encoding="utf-8") as f:
    f.write("12-01,30\n12-02,45\n12-03,20\n")

day = input()
minutes = input()
# 在下面写代码
```

### 答案

```python
# 前三天的记录（这几行不用改）
with open("checkin.txt", "w", encoding="utf-8") as f:
    f.write("12-01,30\n12-02,45\n12-03,20\n")

day = input()
minutes = input()
try:
    m = int(minutes)
    with open("checkin.txt", "a", encoding="utf-8") as f:
        f.write(f"{day},{m}\n")
except ValueError:
    print("分钟数要是整数")

with open("checkin.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
total = 0
for line in lines:
    d, mm = line.split(",")
    total += int(mm)
print(f"共打卡 {len(lines)} 天")
print(f"累计 {total} 分钟")
```

### 检查

```python
txt = file_text("checkin.txt")
expect(txt is not None, "没找到 checkin.txt，初始代码里写文件的那几行不要删。")
same(txt.splitlines(), ["12-01,30", "12-02,45", "12-03,20", "12-04,40"], "checkin.txt 按行切开")
match(r"open\([^)]*[\"']a[\"']", "追加记录要用 \"a\" 模式打开文件。")
cases([
    (["12-04", "40"], "共打卡 4 天\n累计 135 分钟"),
    (["12-04", "四十"], "分钟数要是整数\n共打卡 3 天\n累计 95 分钟"),
    (["12-05", "0"], "共打卡 4 天\n累计 95 分钟"),
])
```

### 提示

先用 try 把 int(minutes) 包起来，转换成功再用 "a" 模式打开文件，写入 f"{day},{m}\n"；except ValueError 时输出提示。最后读出所有行，每行 split(",") 后把分钟数加起来。

### 卡片

先检查输入，没问题再写文件
`"a"` 追加不会清空原记录，写入时记得加 `\n`
