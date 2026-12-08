---
title: 字典与集合
intro: 按名字找东西：字典计数、集合去重、分组统计。
---

## 字典

### 讲解

字典存的是“键: 值”对：`d = {"苹果": 5, "香蕉": 3}`。用键取值 `d["苹果"]`，用 `d[键] = 值` 添加或修改。

键不存在时，`d[键]` 会报 KeyError；`d.get(键, 默认值)` 则会安全地返回默认值。`键 in d` 判断有没有这个键，`d.items()` 同时遍历键和值。

### 例子

```python
prices = {"苹果": 5, "香蕉": 3}
prices["橙子"] = 4
print(prices["苹果"], len(prices))
print(prices.get("西瓜", "没有"))
for k, v in prices.items():
    print(k, v)
```

### 任务

水果店的价目表存在字典里。读入一个水果名，有这种水果就输出 `苹果 5元` 这样的格式，没有就输出 `没有这种水果`。

### 输入

```text
苹果
```

### 初始代码

```python
prices = {"苹果": 5, "香蕉": 3, "橙子": 4, "葡萄": 12}
fruit = input()
# 在下面写代码
```

### 答案

```python
prices = {"苹果": 5, "香蕉": 3, "橙子": 4, "葡萄": 12}
fruit = input()
if fruit in prices:
    print(f"{fruit} {prices[fruit]}元")
else:
    print("没有这种水果")
```

### 检查

```python
cases([(["苹果"], "苹果 5元"), (["葡萄"], "葡萄 12元"), (["西瓜"], "没有这种水果")])
```

### 提示

if fruit in prices: 然后 f"{fruit} {prices[fruit]}元"。

### 卡片

`d[键]` 取值，键不存在会报错 · `d.get(键, 默认值)` 安全地取
`键 in d` 有没有这个键 · `for k, v in d.items():` 遍历键和值

## 同一个键写两次
type: quiz

### 代码

```python
prices = {"苹果": 5}
prices["苹果"] = 8
prices["香蕉"] = 3
print(prices, len(prices))
```

### 问题

苹果涨价了，店主又写了一次苹果的价格。这段代码会输出什么？

### 选项

- `{'苹果': 5, '苹果': 8, '香蕉': 3} 3`
- [x] `{'苹果': 8, '香蕉': 3} 2`
- `{'苹果': 5, '香蕉': 3} 2`

### 解释

字典里的键不会重复。键已经存在时，`d[键] = 值` 是**修改**，把旧值 5 换成 8；键不存在时才是**添加**。所以最后只有苹果和香蕉两个键。

### 卡片

`d[键] = 值`：键已有就修改，没有就添加，键永远不重复

## 用字典计数

### 讲解

用字典数数是最常用的技巧之一：`d[w] = d.get(w, 0) + 1`。第一次见到 w 时 get 返回 0，之后每次加 1。

字典会记住键的插入顺序，所以遍历时就是“第一次出现的顺序”。

### 例子

```python
counts = {}
for ch in "hello":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
```

### 任务

同事们在群里接龙点奶茶。读入一行，是每个人点的饮品，用空格隔开。按饮品**第一次出现的顺序**，每行输出 `饮品 杯数`，中间一个空格。

### 输入

```text
杨枝甘露 珍珠奶茶 杨枝甘露 柠檬茶 杨枝甘露 珍珠奶茶
```

### 初始代码

```python
drinks = input().split()
# 在下面写代码
```

### 答案

```python
drinks = input().split()
counts = {}
for d in drinks:
    counts[d] = counts.get(d, 0) + 1
for d, c in counts.items():
    print(d, c)
```

### 检查

```python
cases([(["杨枝甘露 珍珠奶茶 杨枝甘露 柠檬茶 杨枝甘露 珍珠奶茶"], "杨枝甘露 3\n珍珠奶茶 2\n柠檬茶 1"), (["美式"], "美式 1"), (["拿铁 拿铁 拿铁"], "拿铁 3")])
```

### 提示

准备一个空字典 counts，遍历时 counts[d] = counts.get(d, 0) + 1，最后 for d, c in counts.items(): print(d, c)。

### 卡片

`d[w] = d.get(w, 0) + 1` 用字典数数
字典按键第一次加入的顺序遍历

## 数票时报错了
type: fix

### 讲解

`d[键] += 1` 的意思是“先取出 `d[键]`，加 1 再存回去”。第一次遇到某个键时，字典里还没有它，取不出来，就会报 KeyError。

这种情况要么先用 `in` 判断，要么用 `get(键, 0)` 给它一个起始值 0。

### 任务

班里投票选班长，读入一行，是每张选票上写的名字，用空格隔开。按名字第一次出现的顺序，每行输出 `名字 票数`。

现在一运行就报 KeyError。把它修好。

### 输入

```text
小明 小红 小明 小刚 小明
```

### 初始代码

```python
votes = input().split()
counts = {}
for name in votes:
    counts[name] += 1
for name, n in counts.items():
    print(name, n)
```

### 答案

```python
votes = input().split()
counts = {}
for name in votes:
    counts[name] = counts.get(name, 0) + 1
for name, n in counts.items():
    print(name, n)
```

### 检查

```python
cases([(["小明 小红 小明 小刚 小明"], "小明 3\n小红 1\n小刚 1"), (["小红"], "小红 1"), (["甲 乙 乙"], "甲 1\n乙 2")])
```

### 提示

第一次读到“小明”时，counts 里还没有“小明”，counts["小明"] += 1 取不到旧值。改成 counts[name] = counts.get(name, 0) + 1。

### 卡片

`d[键] += 1` 键还不存在时会报 KeyError
数数用 `d[键] = d.get(键, 0) + 1`

## 直接遍历字典
type: quiz

### 代码

```python
stock = {"可乐": 3, "雪碧": 0}
for x in stock:
    print(x)
```

### 问题

这段代码会输出什么？

### 选项

- [x] `可乐\n雪碧`
- `3\n0`
- `可乐 3\n雪碧 0`
- `('可乐', 3)\n('雪碧', 0)`

### 解释

直接 `for x in 字典` 拿到的只是**键**。想同时拿到键和值，写 `for k, v in stock.items():`；只想要值，用 `stock.values()`。

### 卡片

`for k in d` 只拿键 · `d.items()` 键和值 · `d.values()` 只拿值

## 谁最多

### 讲解

`max(d, key=d.get)` 返回值最大的那个键；如果有几个一样大，返回最先出现的那个。

`sorted(d.items(), key=lambda kv: kv[1], reverse=True)` 能把字典按值从大到小排。`lambda kv: kv[1]` 是一个临时的小函数，意思是“取第 2 个元素”，函数那章会细讲。

### 例子

```python
votes = {"甲": 3, "乙": 5, "丙": 5}
print(max(votes, key=votes.get))
print(sorted(votes.items(), key=lambda kv: kv[1], reverse=True))
```

### 任务

读入一段文字（可能有中文），忽略空格，输出出现次数最多的字符和它的次数，用空格隔开。次数相同时取先出现的那个。

### 输入

```text
hello world
```

### 初始代码

```python
text = input()
# 在下面写代码
```

### 答案

```python
counts = {}
for ch in input():
    if ch == " ":
        continue
    counts[ch] = counts.get(ch, 0) + 1
best = max(counts, key=counts.get)
print(best, counts[best])
```

### 检查

```python
cases([(["hello world"], "l 3"), (["abab"], "a 2"), (["我爱我家 我家"], "我 3"), (["  z"], "z 1")])
```

### 提示

计数时跳过空格（continue），然后 best = max(counts, key=counts.get)。

### 卡片

`max(d, key=d.get)` 值最大的那个键
`sorted(d.items(), key=lambda kv: kv[1], reverse=True)` 按值从大到小排

## 集合

### 讲解

集合用 `set()` 或 `{1, 2}` 创建，元素**不重复、没有顺序**。最常见的用途是去重：`set(列表)`。

集合运算：`A & B` 交集（都有的），`A | B` 并集（全部），`A - B` 差集（A 有 B 没有）。集合没有顺序，要按顺序输出就先 `sorted()`。

### 例子

```python
a = {"Amy", "Bob", "Cat"}
b = {"Bob", "Dan"}
print(sorted(a & b))
print(len(a | b))
print(sorted(a - b))
print(set([1, 1, 2, 2, 3]))
```

### 任务

读入两行名单（名字用空格隔开），分别是篮球社和书法社的成员。第一行输出两个社都参加的人（按字母排序，空格隔开；没有就输出 `无`），第二行输出一共有多少个不同的人。

### 输入

```text
Amy Bob Cat Dan
Cat Eve Amy
```

### 初始代码

```python
a = input().split()
b = input().split()
# 在下面写代码
```

### 答案

```python
a = set(input().split())
b = set(input().split())
both = sorted(a & b)
if both:
    print(" ".join(both))
else:
    print("无")
print(len(a | b))
```

### 检查

```python
cases([(["Amy Bob Cat Dan", "Cat Eve Amy"], "Amy Cat\n5"), (["A B", "C"], "无\n3"), (["A A B", "B"], "B\n2")])
```

### 提示

先转成 set。空列表在 if 里相当于 False，可以直接写 if both:。

### 卡片

`set(列表)` 去重 · 集合没有顺序，输出前先 `sorted()`
`A & B` 都有 · `A | B` 全部 · `A - B` A 有 B 没有

## 嵌套数据：分组统计

### 讲解

真实数据常常是“列表里装字典”，每个字典是一条记录，就像表格里的一行。

分组统计的思路：准备两个字典，键是组名，一个累加总分，一个累加人数；最后再遍历一遍算平均。这正是数据分析里 group by 在做的事。

### 例子

```python
rows = [{"name": "甲", "cls": "一班", "score": 90},
        {"name": "乙", "cls": "二班", "score": 80}]
for r in rows:
    print(r["name"], r["cls"], r["score"])
```

### 任务

`students` 是一个记录列表。按班级第一次出现的顺序，每行输出 `班级 平均分`，平均分保留一位小数。

### 初始代码

```python
students = [
    {"name": "小明", "cls": "一班", "score": 88},
    {"name": "小红", "cls": "二班", "score": 92},
    {"name": "小刚", "cls": "一班", "score": 75},
    {"name": "小丽", "cls": "三班", "score": 81},
    {"name": "小强", "cls": "二班", "score": 67},
]
# 在下面写代码
```

### 答案

```python
students = [
    {"name": "小明", "cls": "一班", "score": 88},
    {"name": "小红", "cls": "二班", "score": 92},
    {"name": "小刚", "cls": "一班", "score": 75},
    {"name": "小丽", "cls": "三班", "score": 81},
    {"name": "小强", "cls": "二班", "score": 67},
]
total = {}
count = {}
for s in students:
    c = s["cls"]
    total[c] = total.get(c, 0) + s["score"]
    count[c] = count.get(c, 0) + 1
for c in total:
    print(f"{c} {total[c] / count[c]:.1f}")
```

### 检查

```python
out_is("一班 81.5\n二班 79.5\n三班 81.0")
uses("for")
```

### 提示

total[c] = total.get(c, 0) + s["score"]，count 同理；最后 for c in total: 输出 total[c] / count[c]。

### 卡片

分组统计：`total[组] = total.get(组, 0) + 值`，人数同理，最后相除

## 综合：记账本按类别汇总

### 讲解

记账软件里的“本月各类支出”就是一次分组求和：键是类别，值是这个类别花掉的钱。

`d.values()` 拿到字典里所有的值，`sum(d.values())` 就是全部加起来。排序时 `reverse=True` 也是稳定的，金额相同的类别会保持原来的先后顺序。

### 任务

第一行读入记账的笔数 N，后面 N 行每行是 `类别 金额`（金额是整数，中间一个空格）。

按每个类别的合计金额**从多到少**输出，每行 `类别 合计`；金额相同的，按类别第一次出现的顺序。最后一行输出 `总计 金额`。

### 输入

```text
5
餐饮 32
交通 6
餐饮 18
购物 59
交通 4
```

### 初始代码

```python
n = int(input())
total = {}
for i in range(n):
    cat, money = input().split()
    # 把这一笔加进 total
```

### 答案

```python
n = int(input())
total = {}
for i in range(n):
    cat, money = input().split()
    total[cat] = total.get(cat, 0) + int(money)
for cat, m in sorted(total.items(), key=lambda kv: kv[1], reverse=True):
    print(cat, m)
print("总计", sum(total.values()))
```

### 检查

```python
cases([
    (["5", "餐饮 32", "交通 6", "餐饮 18", "购物 59", "交通 4"], "购物 59\n餐饮 50\n交通 10\n总计 119"),
    (["3", "餐饮 10", "交通 10", "购物 5"], "餐饮 10\n交通 10\n购物 5\n总计 25"),
    (["1", "零食 8"], "零食 8\n总计 8"),
])
```

### 提示

循环里写 total[cat] = total.get(cat, 0) + int(money)，金额别忘了转成整数。输出时用 sorted(total.items(), key=lambda kv: kv[1], reverse=True)，最后 print("总计", sum(total.values()))。

### 卡片

`d.values()` 所有的值 · `sum(d.values())` 值的总和
