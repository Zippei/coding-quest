---
title: 数据处理入门
intro: 不装任何软件，用 Python 自带的工具读表格、筛选、排序、汇总、出报表。
---

## 用 csv 模块读表格

### 讲解

第 8 章自己用 `split(",")` 拆过 CSV。可要是某个字段里本身就有逗号，比如商品名叫 `薯片,大包`，CSV 会用引号把它包起来写成 `"薯片,大包"`，这时 split 就切错了。

Python 自带的 `csv` 模块专门对付这些情况。`csv.DictReader(文件)` 把每一行变成一个字典，键就是表头。它要读的是“文件”，手上只有一段文字时，用 `io.StringIO(文字)` 包一下：它能让一段文字假装成文件。

注意：读出来的值**全是字符串**，数字要自己用 `int()` 转。

### 例子

```python
import csv
import io

text = '商品,单价\n"薯片,大包",8\n可乐,3\n'
for row in csv.DictReader(io.StringIO(text)):
    print(row)
    print(row["商品"], int(row["单价"]) * 2)
```

### 任务

小店的销量表是一段 CSV 文字，表头是 `商品,单价,数量`。写函数 `load_sales(text)`：

- 用 csv 模块读 text
- 每一行变成一个字典，`单价` 和 `数量` 转成整数，`商品` 保持文字
- 按原来的顺序放进列表返回；只有表头没有数据时返回空列表

比如 `"商品,单价,数量\n奶茶,15,3\n"` 要返回 `[{"商品": "奶茶", "单价": 15, "数量": 3}]`。

### 初始代码

```python
import csv
import io


def load_sales(text):
    rows = []
    # 用 csv.DictReader 读 text，把每一行的数字转好再放进 rows
    return rows


data = '商品,单价,数量\n奶茶,15,3\n"薯片,大包",8,2\n'
print(load_sales(data))
```

### 答案

```python
import csv
import io


def load_sales(text):
    rows = []
    for row in csv.DictReader(io.StringIO(text)):
        rows.append({"商品": row["商品"], "单价": int(row["单价"]), "数量": int(row["数量"])})
    return rows


data = '商品,单价,数量\n奶茶,15,3\n"薯片,大包",8,2\n'
print(load_sales(data))
```

### 检查

```python
eq("load_sales", ("商品,单价,数量\n奶茶,15,3\n可乐,3,10\n",), [{"商品": "奶茶", "单价": 15, "数量": 3}, {"商品": "可乐", "单价": 3, "数量": 10}])
eq("load_sales", ('商品,单价,数量\n"薯片,大包",8,2\n',), [{"商品": "薯片,大包", "单价": 8, "数量": 2}])
eq("load_sales", ("商品,单价,数量\n",), [])
uses("csv.", "这一关要用 csv 模块：csv.DictReader(io.StringIO(text))")
```

### 提示

for row in csv.DictReader(io.StringIO(text)): 每个 row 是字典，row["单价"] 是字符串，用 int() 转了再放进新字典，append 到 rows。

### 卡片

`csv.DictReader(文件)` 每行读成一个字典，键是表头
`io.StringIO(文字)` 让一段文字假装成文件
csv 读出来的值都是字符串，数字要 `int()`

## 写出 CSV 文件

### 讲解

整理好的数据存成 CSV 文件，Excel、WPS 都能直接打开。

`csv.writer(文件)` 得到一个“写手”，`writerow([...])` 写一行，逗号和引号它会自动加好。打开要写的文件时加上 `newline=""`，不然在有的电脑上每行之间会多出一个空行。

读回来用 `csv.reader(文件)`，每一行是一个字符串列表。`next(reader)` 先取走第一行，常用来跳过表头。

### 例子

```python
import csv

with open("demo.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["姓名", "城市"])
    w.writerow(["小明", "武汉"])

with open("demo.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    print("表头：", next(reader))
    for row in reader:
        print(row)
```

### 任务

`records` 是这几天的步数打卡记录。分两步做：

- 第一步：用 `csv.writer` 把它写进文件 `steps.csv`：第一行是表头 `日期,步数`，之后每条记录一行
- 第二步：重新打开 `steps.csv`，用 `csv.reader` 读出来，跳过表头，数一数步数达到 8000（含 8000）的有几天，输出 `达标 2 天` 这样的一行（数字前后各有一个空格）

### 初始代码

```python
import csv

records = [("12-01", 8200), ("12-02", 5300), ("12-03", 10050), ("12-04", 7999)]
# 1. 写 steps.csv
# 2. 读回来，数达标的天数
```

### 答案

```python
import csv

records = [("12-01", 8200), ("12-02", 5300), ("12-03", 10050), ("12-04", 7999)]

with open("steps.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["日期", "步数"])
    for day, steps in records:
        w.writerow([day, steps])

count = 0
with open("steps.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    next(reader)
    for row in reader:
        if int(row[1]) >= 8000:
            count += 1
print(f"达标 {count} 天")
```

### 检查

```python
txt = file_text("steps.csv")
expect(txt is not None, "没找到 steps.csv，先用 open(\"steps.csv\", \"w\", newline=\"\", encoding=\"utf-8\") 把它写出来。")
same(txt.splitlines(), ["日期,步数", "12-01,8200", "12-02,5300", "12-03,10050", "12-04,7999"], "steps.csv 按行切开")
uses("csv.writer", "写文件要用 csv.writer。")
uses("csv.reader", "读回来要用 csv.reader。")
expect(SRC.count("open(") >= 2, "要打开两次文件：一次写，一次读。")
out_is("达标 2 天")
```

### 提示

写：w = csv.writer(f)，先 w.writerow(["日期", "步数"])，再循环 w.writerow([day, steps])。读：reader = csv.reader(f)，next(reader) 跳过表头，row[1] 是字符串，要 int(row[1]) 再和 8000 比。

### 卡片

`open(文件名, "w", newline="", encoding="utf-8")` 写 CSV 时加 `newline=""`
`w = csv.writer(f)` · `w.writerow([...])` 写一行
`csv.reader(f)` 每行读成列表 · `next(reader)` 跳过表头

## 筛选外卖订单

### 讲解

用 csv 读进来的表格，在 Python 里就是“列表套字典”：列表里的每个元素是一行，每一行是一个字典。

筛选就是挑出满足条件的那些行，相当于 Excel 里的“筛选”按钮。用循环加 if，或者带 if 的列表推导式都行；好几个条件同时要满足，就用 `and` 连起来。

### 例子

```python
orders = [
    {"编号": 1, "店铺": "老王面馆", "金额": 32.5},
    {"编号": 2, "店铺": "小李奶茶", "金额": 18},
    {"编号": 3, "店铺": "老王面馆", "金额": 21},
]
print([o["编号"] for o in orders if o["金额"] >= 20])
print([o["编号"] for o in orders if o["店铺"] == "老王面馆" and o["金额"] < 30])
```

### 任务

写函数 `pick_orders(orders, shop, min_amount)`：orders 是外卖订单列表，每单是一个字典，有 `编号`、`店铺`、`金额` 三个键。

- 挑出店铺等于 shop、并且金额**不少于** min_amount 的订单
- 返回这些订单的**编号**组成的列表，保持原来的顺序
- 一单都没有时返回空列表

### 初始代码

```python
def pick_orders(orders, shop, min_amount):
    pass


orders = [
    {"编号": 101, "店铺": "老王面馆", "金额": 32.5},
    {"编号": 102, "店铺": "小李奶茶", "金额": 18},
    {"编号": 103, "店铺": "老王面馆", "金额": 21},
    {"编号": 104, "店铺": "老王面馆", "金额": 45},
]
print(pick_orders(orders, "老王面馆", 30))
```

### 答案

```python
def pick_orders(orders, shop, min_amount):
    return [o["编号"] for o in orders if o["店铺"] == shop and o["金额"] >= min_amount]


orders = [
    {"编号": 101, "店铺": "老王面馆", "金额": 32.5},
    {"编号": 102, "店铺": "小李奶茶", "金额": 18},
    {"编号": 103, "店铺": "老王面馆", "金额": 21},
    {"编号": 104, "店铺": "老王面馆", "金额": 45},
]
print(pick_orders(orders, "老王面馆", 30))
```

### 检查

```python
O = [
    {"编号": 101, "店铺": "老王面馆", "金额": 32.5},
    {"编号": 102, "店铺": "小李奶茶", "金额": 18},
    {"编号": 103, "店铺": "老王面馆", "金额": 21},
    {"编号": 104, "店铺": "老王面馆", "金额": 45},
    {"编号": 105, "店铺": "小李奶茶", "金额": 30},
]
eq("pick_orders", (O, "老王面馆", 30), [101, 104])
eq("pick_orders", (O, "小李奶茶", 30), [105])
eq("pick_orders", (O, "小李奶茶", 0), [102, 105])
eq("pick_orders", (O, "阿珍炸鸡", 0), [])
eq("pick_orders", (O, "老王面馆", 100), [])
eq("pick_orders", ([], "老王面馆", 10), [])
```

### 提示

两个条件：o["店铺"] == shop，o["金额"] >= min_amount，用 and 连起来。返回的是 o["编号"]，不是整个字典。

### 卡片

表格读进来就是“列表套字典”，一行一个字典
`[行["编号"] for 行 in 表 if 条件1 and 条件2]` 筛选并取出一列

## 成绩前三名
type: fix

### 讲解

“排序取前 N”是报表里最常见的操作：`sorted(列表, key=..., reverse=True)` 从大到小排好，再用切片 `[:n]` 取前 n 个。切片不怕 n 比列表还长，有几个就取几个。

列表套字典时，key 写成 `lambda r: r["成绩"]`，意思是“按每一行的成绩来排”。Python 的排序是稳定的，成绩一样的保持原来的先后顺序。

### 例子

```python
rows = [{"姓名": "甲", "成绩": 80}, {"姓名": "乙", "成绩": 95}, {"姓名": "丙", "成绩": 80}]
ranked = sorted(rows, key=lambda r: r["成绩"], reverse=True)
print([r["姓名"] for r in ranked[:2]])
```

### 任务

`top_n(text, n)` 本来该做的事：text 是班级成绩的 CSV 文字（表头 `姓名,成绩`），返回成绩最高的 n 个人的名字，从高到低；成绩一样的保持表里原来的顺序。

现在小红考了 100 分，却没进前三，输出的是 `['小明', '小美', '小刚']`。找出原因并修好。

### 初始代码

```python
import csv
import io


def top_n(text, n):
    rows = list(csv.DictReader(io.StringIO(text)))
    ranked = sorted(rows, key=lambda r: r["成绩"], reverse=True)
    return [r["姓名"] for r in ranked[:n]]


text = "姓名,成绩\n小明,95\n小红,100\n小刚,88\n小美,92\n小强,79\n"
print(top_n(text, 3))
```

### 答案

```python
import csv
import io


def top_n(text, n):
    rows = list(csv.DictReader(io.StringIO(text)))
    ranked = sorted(rows, key=lambda r: int(r["成绩"]), reverse=True)
    return [r["姓名"] for r in ranked[:n]]


text = "姓名,成绩\n小明,95\n小红,100\n小刚,88\n小美,92\n小强,79\n"
print(top_n(text, 3))
```

### 检查

```python
eq("top_n", ("姓名,成绩\n小明,95\n小红,100\n小刚,88\n小美,92\n小强,79\n", 3), ["小红", "小明", "小美"])
eq("top_n", ("姓名,成绩\n甲,9\n乙,10\n丙,100\n", 2), ["丙", "乙"])
eq("top_n", ("姓名,成绩\n甲,80\n乙,90\n丙,80\n", 3), ["乙", "甲", "丙"])
eq("top_n", ("姓名,成绩\n甲,60\n", 5), ["甲"])
```

### 提示

csv 读出来的成绩是字符串。字符串是一位一位比字符的："9" 比 "1" 大，所以 "95" 排在了 "100" 前面。排序时把成绩转成整数：key=lambda r: int(r["成绩"])。

### 卡片

`sorted(表, key=lambda r: int(r["成绩"]), reverse=True)[:n]` 取前 n 名
数字存成字符串时排序会出错：`"95" > "100"`

## 按店铺汇总

### 讲解

汇总回答的是“每个店各卖了多少”这类问题，Excel 里的数据透视表做的就是这件事。

做法：准备一个空字典，遍历每一行，按店铺名把数字累加进去。第一次遇到某个店铺时它还不在字典里，要先给它放一个初始值。

### 例子

```python
orders = [
    {"店铺": "老王面馆", "金额": 32.5},
    {"店铺": "小李奶茶", "金额": 18},
    {"店铺": "老王面馆", "金额": 20},
]
total = {}
for o in orders:
    shop = o["店铺"]
    total[shop] = total.get(shop, 0) + o["金额"]
print(total)
```

### 任务

写函数 `shop_summary(orders)`：orders 是外卖订单列表，每单有 `店铺` 和 `金额`。返回一个字典，键是店铺名，值是这个店铺的小字典 `{"单数": 几单, "金额": 金额合计}`。

比如两单老王面馆（32.5 元和 20 元）、一单小李奶茶（18 元），要返回 `{"老王面馆": {"单数": 2, "金额": 52.5}, "小李奶茶": {"单数": 1, "金额": 18}}`。没有订单时返回空字典。

### 初始代码

```python
def shop_summary(orders):
    result = {}
    # 在这里写
    return result


orders = [
    {"店铺": "老王面馆", "金额": 32.5},
    {"店铺": "小李奶茶", "金额": 18},
    {"店铺": "老王面馆", "金额": 20},
]
print(shop_summary(orders))
```

### 答案

```python
def shop_summary(orders):
    result = {}
    for o in orders:
        shop = o["店铺"]
        if shop not in result:
            result[shop] = {"单数": 0, "金额": 0}
        result[shop]["单数"] += 1
        result[shop]["金额"] += o["金额"]
    return result


orders = [
    {"店铺": "老王面馆", "金额": 32.5},
    {"店铺": "小李奶茶", "金额": 18},
    {"店铺": "老王面馆", "金额": 20},
]
print(shop_summary(orders))
```

### 检查

```python
eq("shop_summary", ([{"店铺": "老王面馆", "金额": 32.5}, {"店铺": "小李奶茶", "金额": 18}, {"店铺": "老王面馆", "金额": 20}],), {"老王面馆": {"单数": 2, "金额": 52.5}, "小李奶茶": {"单数": 1, "金额": 18}})
eq("shop_summary", ([{"店铺": "阿珍炸鸡", "金额": 40}],), {"阿珍炸鸡": {"单数": 1, "金额": 40}})
eq("shop_summary", ([{"店铺": "甲", "金额": 10}, {"店铺": "乙", "金额": 5.5}, {"店铺": "甲", "金额": 0.5}, {"店铺": "甲", "金额": 9}],), {"甲": {"单数": 3, "金额": 19.5}, "乙": {"单数": 1, "金额": 5.5}})
eq("shop_summary", ([],), {})
```

### 提示

遍历时先看店铺在不在 result 里，不在就放一个 {"单数": 0, "金额": 0}。然后 result[shop]["单数"] += 1，result[shop]["金额"] += o["金额"]。

### 卡片

分组汇总：空字典 + 循环 + 按键累加
第一次遇到某个键，先放初始值：`if k not in d: d[k] = {...}`

## 平均数和中位数
type: quiz

### 讲解

`statistics` 是 Python 自带的统计模块。`statistics.mean(列表)` 算平均数；`statistics.median(列表)` 算中位数，也就是把数从小到大排好后正中间的那个，个数是偶数时取中间两个的平均。

平均数会被一个特别大的数拉高，中位数不会，所以想看“平常是什么水平”时，中位数往往更靠谱。

### 代码

```python
import statistics

steps = [6000, 7000, 8000, 9000, 50000]
print(statistics.mean(steps))
print(statistics.median(steps))
```

### 问题

一周里有一天去爬了山，走了 5 万步。这段代码会输出什么？

### 选项

- [x] `16000\n8000`
- `16000\n50000`
- `8000\n16000`
- `16000\n16000`

### 解释

平均数是 80000 ÷ 5 = 16000，被爬山那一天拉得很高；中位数是排好序后正中间的 8000，更像平常一天的步数。

### 卡片

`import statistics`
`statistics.mean(列表)` 平均数 · `statistics.median(列表)` 中位数

## 打卡周报

### 讲解

日期没法直接拿文字相减。`datetime` 模块里的 `date` 表示一个日期：`date.fromisoformat("2026-12-01")` 把 `年-月-日` 格式的文字变成日期。

两个日期相减，得到它们之间隔了多久，`.days` 就是相差的天数。大月小月、闰年二月，它都替你算好了。

报表的每一行先放进一个列表，最后用 `"\n".join(行列表)` 拼成一段多行文字。

### 例子

```python
from datetime import date

a = date.fromisoformat("2026-12-01")
b = date.fromisoformat("2027-01-01")
print((b - a).days)
print(a.year, a.month, a.day)
lines = ["第一行", "第二行"]
print("\n".join(lines))
```

### 任务

写函数 `report(records)`：records 是步数打卡记录，每条是 `(日期文字, 步数)`，已经按日期先后排好，至少有一条。返回三行文字，逗号是中文逗号，数字前后各有一个空格。拿初始代码里的 records 来说：

- 第一行 `统计 2026-12-01 到 2026-12-07，共 7 天`：第一条和最后一条记录的日期；共几天 = 两个日期相差的天数 + 1（头尾两天都算）
- 第二行 `打卡 5 天，漏打 2 天`：打卡天数就是记录的条数，漏打天数 = 共几天 − 打卡天数
- 第三行 `平均 8110 步，中位数 8200 步`：用 statistics 算步数的平均数和中位数，都用 `round()` 取整

### 初始代码

```python
import statistics
from datetime import date


def report(records):
    lines = []
    # 第一行：日期范围和一共几天
    # 第二行：打卡和漏打
    # 第三行：平均数和中位数
    return "\n".join(lines)


records = [("2026-12-01", 8200), ("2026-12-02", 5300), ("2026-12-04", 10050), ("2026-12-05", 7999), ("2026-12-07", 9000)]
print(report(records))
```

### 答案

```python
import statistics
from datetime import date


def report(records):
    first = records[0][0]
    last = records[-1][0]
    days = (date.fromisoformat(last) - date.fromisoformat(first)).days + 1
    steps = [s for d, s in records]
    lines = [
        f"统计 {first} 到 {last}，共 {days} 天",
        f"打卡 {len(records)} 天，漏打 {days - len(records)} 天",
        f"平均 {round(statistics.mean(steps))} 步，中位数 {round(statistics.median(steps))} 步",
    ]
    return "\n".join(lines)


records = [("2026-12-01", 8200), ("2026-12-02", 5300), ("2026-12-04", 10050), ("2026-12-05", 7999), ("2026-12-07", 9000)]
print(report(records))
```

### 检查

```python
eq("report", ([("2026-12-01", 8200), ("2026-12-02", 5300), ("2026-12-04", 10050), ("2026-12-05", 7999), ("2026-12-07", 9000)],), "统计 2026-12-01 到 2026-12-07，共 7 天\n打卡 5 天，漏打 2 天\n平均 8110 步，中位数 8200 步")
eq("report", ([("2026-02-28", 3000)],), "统计 2026-02-28 到 2026-02-28，共 1 天\n打卡 1 天，漏打 0 天\n平均 3000 步，中位数 3000 步")
eq("report", ([("2028-02-27", 6000), ("2028-03-01", 7004)],), "统计 2028-02-27 到 2028-03-01，共 4 天\n打卡 2 天，漏打 2 天\n平均 6502 步，中位数 6502 步")
eq("report", ([("2026-12-30", 10000), ("2026-12-31", 12000), ("2027-01-02", 8000)],), "统计 2026-12-30 到 2027-01-02，共 4 天\n打卡 3 天，漏打 1 天\n平均 10000 步，中位数 10000 步")
uses("statistics.", "平均数和中位数要用 statistics.mean() 和 statistics.median() 来算。")
```

### 提示

日期：first = records[0][0]，last = records[-1][0]，天数 = (date.fromisoformat(last) - date.fromisoformat(first)).days + 1。步数列表：[s for d, s in records]。三行分别用 f-string 写好放进 lines。

### 卡片

`from datetime import date` · `date.fromisoformat("2026-12-01")` 文字变日期
`(日期2 - 日期1).days` 相差几天
`"\n".join(行列表)` 把多行拼成一段文字
