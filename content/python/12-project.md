---
title: 实战小项目
intro: 每关一个完整的小程序：记账本、待办清单、猜数字、密码检查、购物车、文字统计。
---

## 记账本

### 讲解

写一个完整的小程序之前，先想清楚两件事：数据怎么存，要哪几个功能。

记账本的数据用一个字典存：`{类别: 累计金额}`。每个功能写成一个函数，把这个字典当参数传进去。函数里改了传进来的字典，函数外面也能看到改动，因为两边拿着的是同一个字典。

### 例子

```python
def add_one(d, key):
    d[key] = d.get(key, 0) + 1
    return d[key]

counts = {}
add_one(counts, "奶茶")
print(add_one(counts, "奶茶"))
print(counts)
```

### 任务

book 是记账用的字典 `{类别: 累计金额}`。写 4 个函数：

- `add(book, category, amount)`：把一笔支出记进 book，返回这个类别新的累计金额。amount 不大于 0 时抛出 ValueError，book 保持不变
- `total(book)`：返回总支出，没有记录时返回 0
- `top_category(book)`：返回花钱最多的类别；一样多时取先记进去的那个；没有记录时返回 `None`
- `report(book)`：返回多行文字。每个类别一行，格式 `餐饮：55.5 元`（中文冒号，金额保留 1 位小数），按金额从多到少排，金额一样的保持先记的在前；最后一行是 `合计：63.5 元`。没有记录时只返回 `还没有记账`

### 初始代码

```python
def add(book, category, amount):
    pass


def total(book):
    pass


def top_category(book):
    pass


def report(book):
    pass


book = {}
add(book, "餐饮", 25.5)
add(book, "交通", 4)
add(book, "餐饮", 30)
print(report(book))
```

### 答案

```python
def add(book, category, amount):
    if amount <= 0:
        raise ValueError("金额要大于 0")
    book[category] = book.get(category, 0) + amount
    return book[category]


def total(book):
    return sum(book.values())


def top_category(book):
    if not book:
        return None
    return max(book, key=book.get)


def report(book):
    if not book:
        return "还没有记账"
    lines = []
    for cat, money in sorted(book.items(), key=lambda kv: kv[1], reverse=True):
        lines.append(f"{cat}：{money:.1f} 元")
    lines.append(f"合计：{total(book):.1f} 元")
    return "\n".join(lines)


book = {}
add(book, "餐饮", 25.5)
add(book, "交通", 4)
add(book, "餐饮", 30)
print(report(book))
```

### 检查

```python
add = func("add")
b = {}
same(add(b, "餐饮", 25.5), 25.5, '第一次 add(b, "餐饮", 25.5) 的返回值')
same(add(b, "交通", 4), 4, 'add(b, "交通", 4) 的返回值')
same(add(b, "餐饮", 30), 55.5, '再记一笔 add(b, "餐饮", 30) 的返回值')
same(b, {"餐饮": 55.5, "交通": 4}, "记了三笔之后的 book")
raises_call(ValueError, lambda: add(b, "餐饮", 0), 'add(b, "餐饮", 0)')
raises_call(ValueError, lambda: add(b, "娱乐", -5), 'add(b, "娱乐", -5)')
same(b, {"餐饮": 55.5, "交通": 4}, "记账失败之后的 book（不应该变）")
eq("total", ({"餐饮": 55.5, "交通": 4},), 59.5)
eq("total", ({},), 0)
eq("top_category", ({"餐饮": 55.5, "交通": 4},), "餐饮")
eq("top_category", ({"交通": 20, "餐饮": 20, "购物": 5},), "交通")
eq("top_category", ({},), None)
eq("report", ({"交通": 4, "餐饮": 55.5, "购物": 4},), "餐饮：55.5 元\n交通：4.0 元\n购物：4.0 元\n合计：63.5 元")
eq("report", ({"房租": 1200},), "房租：1200.0 元\n合计：1200.0 元")
eq("report", ({},), "还没有记账")
```

### 提示

add 里先判断 amount <= 0 就 raise，再 book[category] = book.get(category, 0) + amount。top_category 用 max(book, key=book.get)。report 用 sorted(book.items(), key=lambda kv: kv[1], reverse=True)，金额写成 f"{money:.1f}"。

### 卡片

先想数据怎么存，再把每个功能写成一个函数
函数里改传进来的字典，外面也会跟着变

## 待办清单

### 讲解

几乎所有软件的骨架都是“增删改查”：增加、删除、修改、查询。

每件事给一个编号，以后删、改都按编号找，标题重复也不怕。用字典 `{编号: 事项}` 存最方便；再用一个属性记住“下一个编号是几”，每加一件就加 1，删掉的编号不再用，就不会撞号。

### 例子

```python
class Shelf:
    def __init__(self):
        self.books = {}
        self.next_id = 1

    def add(self, name):
        num = self.next_id
        self.books[num] = name
        self.next_id += 1
        return num

s = Shelf()
print(s.add("三体"), s.add("活着"))
del s.books[1]
print(s.add("围城"), s.books)
```

### 任务

写类 `TodoList`：

- `add(title)`：添加一件事，返回它的编号。编号从 1 开始，每加一件加 1，删掉的编号不再用。标题要去掉首尾空格再存；去掉后是空的，抛出 ValueError
- `done(num)`：把编号 num 的事标成已完成
- `rename(num, title)`：把编号 num 的标题改成 title，同样去掉首尾空格，空的抛出 ValueError
- `remove(num)`：删掉编号 num 的事
- `pending()`：返回还没完成的事的标题列表，按编号从小到大
- `str(清单)`：每件事一行，按编号从小到大，没完成的是 `[ ] 1. 买菜`，完成了的是 `[x] 2. 写作业`；一件事都没有时返回 `清单是空的`
- done、rename、remove 遇到不存在的编号，抛出 KeyError

### 初始代码

```python
class TodoList:
    def __init__(self):
        self.items = {}
        self.next_id = 1


todo = TodoList()
todo.add("买菜")
todo.add("写作业")
todo.done(2)
print(todo)
```

### 答案

```python
class TodoList:
    def __init__(self):
        self.items = {}
        self.next_id = 1

    def _clean(self, title):
        title = title.strip()
        if not title:
            raise ValueError("标题不能是空的")
        return title

    def add(self, title):
        title = self._clean(title)
        num = self.next_id
        self.items[num] = {"title": title, "done": False}
        self.next_id += 1
        return num

    def done(self, num):
        self.items[num]["done"] = True

    def rename(self, num, title):
        if num not in self.items:
            raise KeyError(num)
        self.items[num]["title"] = self._clean(title)

    def remove(self, num):
        del self.items[num]

    def pending(self):
        return [self.items[n]["title"] for n in sorted(self.items) if not self.items[n]["done"]]

    def __str__(self):
        if not self.items:
            return "清单是空的"
        lines = []
        for n in sorted(self.items):
            item = self.items[n]
            mark = "x" if item["done"] else " "
            lines.append(f"[{mark}] {n}. {item['title']}")
        return "\n".join(lines)


todo = TodoList()
todo.add("买菜")
todo.add("写作业")
todo.done(2)
print(todo)
```

### 检查

```python
T = cls("TodoList")
t = T()
same(str(t), "清单是空的", "新清单的 str()")
same(t.pending(), [], "新清单的 pending()")
same(t.add("买菜"), 1, '第一次 add("买菜") 返回的编号')
same(t.add("  写作业 "), 2, '第二次 add 返回的编号')
same(t.add("跑步"), 3, '第三次 add 返回的编号')
t.done(2)
same(t.pending(), ["买菜", "跑步"], "把 2 号标成完成后的 pending()")
same(str(t), "[ ] 1. 买菜\n[x] 2. 写作业\n[ ] 3. 跑步", "str(清单)")
t.remove(1)
same(t.add("洗衣服"), 4, "删掉 1 号之后再 add 返回的编号")
t.rename(3, " 夜跑 ")
same(str(t), "[x] 2. 写作业\n[ ] 3. 夜跑\n[ ] 4. 洗衣服", "删除、改名之后的 str(清单)")
raises_call(KeyError, lambda: t.done(1), "done(1)（1 号已经删掉了）")
raises_call(KeyError, lambda: t.remove(99), "remove(99)")
raises_call(KeyError, lambda: t.rename(99, "看书"), 'rename(99, "看书")')
raises_call(ValueError, lambda: t.add("   "), 'add("   ")')
raises_call(ValueError, lambda: t.rename(3, ""), 'rename(3, "")')
same(t.pending(), ["夜跑", "洗衣服"], "出错之后的 pending()（不应该变）")
same(t.add("看书"), 5, "出错之后再 add 返回的编号")
```

### 提示

items 里每件事存成 {"title": 标题, "done": False}。字典里没有的键，self.items[num] 会自己抛出 KeyError，done 和 remove 直接用就行。__str__ 里遍历 sorted(self.items)，mark = "x" if 已完成 else " "。

### 卡片

增删改查：add / remove / rename / 查询
`self.next_id` 记下一个编号，用过就加 1，删掉的不复用
`d[不存在的键]`、`del d[不存在的键]` 都会抛出 KeyError

## 猜数字游戏

### 讲解

游戏的骨架是一个循环：读一次猜测，判断，给提示，猜中或者机会用完就停下。停下的条件不止一个时，常写成 `while True:`，在循环里该停的地方 `break`。

真实的游戏里答案用 `random.randint(1, 100)` 随机生成。可随机数没法检查对错，所以这一关的答案由第一行输入给出。玩家乱输时，用 `try / except ValueError` 接住 `int()` 的错误，`continue` 跳过这一轮。

### 例子

```python
import random

print(random.randint(1, 100) <= 100)
for text in ["12", "abc"]:
    try:
        print(int(text) + 1)
    except ValueError:
        print(text, "不是整数")
```

### 任务

写一个猜数字游戏：

- 第一行输入是答案，1 到 100 的整数
- 之后每次读一个猜测：猜大了输出 `大了`，猜小了输出 `小了`
- 猜中了输出 `猜对了，用了 3 次`（中文逗号，3 是算进次数的猜测次数），游戏结束
- 输入转不成整数（`int()` 会出错）时输出 `请输入数字`；是整数但不在 1 到 100 之间时输出 `请输入 1 到 100 之间的数`。这两种都不算次数
- 最多算 7 次。第 7 次还没猜中，在这次的 `大了` 或 `小了` 后面再输出一行 `机会用完了，答案是 42`，游戏结束
- `input()` 里不要写提示文字

### 输入

```text
42
50
25
abc
42
```

### 初始代码

```python
answer = int(input())
tries = 0
# 在下面写游戏循环
```

### 答案

```python
answer = int(input())
tries = 0
while True:
    text = input()
    try:
        guess = int(text)
    except ValueError:
        print("请输入数字")
        continue
    if guess < 1 or guess > 100:
        print("请输入 1 到 100 之间的数")
        continue
    tries += 1
    if guess > answer:
        print("大了")
    elif guess < answer:
        print("小了")
    else:
        print(f"猜对了，用了 {tries} 次")
        break
    if tries == 7:
        print(f"机会用完了，答案是 {answer}")
        break
```

### 检查

```python
cases([
    (["42", "50", "25", "abc", "42"], "大了\n小了\n请输入数字\n猜对了，用了 3 次"),
    (["100", "100"], "猜对了，用了 1 次"),
    (["30", "abc", "0", "31", "30"], "请输入数字\n请输入 1 到 100 之间的数\n大了\n猜对了，用了 2 次"),
    (["50", "-5", "3.5", "101", "50"], "请输入 1 到 100 之间的数\n请输入数字\n请输入 1 到 100 之间的数\n猜对了，用了 1 次"),
    (["1", "100", "90", "80", "70", "60", "50", "40", "1"], "大了\n大了\n大了\n大了\n大了\n大了\n大了\n机会用完了，答案是 1"),
    (["60", "10", "20", "30", "40", "50", "55", "60"], "小了\n小了\n小了\n小了\n小了\n小了\n猜对了，用了 7 次"),
])
```

### 提示

while True: 里先 input()，用 try: guess = int(text) / except ValueError: 输出提示后 continue。范围不对也 continue。合法的猜测才 tries += 1，再比大小。猜中 break；没猜中且 tries == 7 时输出“机会用完了”再 break。

### 卡片

`while True:` + `break`：停下的条件不止一个时好用
`try: int(text)` / `except ValueError:` 接住乱输的内容
`random.randint(1, 100)` 随机整数，两头都包含

## 密码强度检查

### 讲解

检查“有没有某一类字符”，`any()` 最顺手：`any(ch.isdigit() for ch in pw)`，只要有一个字符是数字就是 True。

字符串自带一组判断方法：`isdigit()` 是不是数字，`islower()` 是不是小写字母，`isupper()` 是不是大写字母。符号没有现成的方法，就准备一个符号字符串，用 `ch in SYMBOLS` 判断。

### 例子

```python
pw = "abc123"
print(any(ch.isdigit() for ch in pw))
print(any(ch.isupper() for ch in pw))
print("!" in "!@#", " " in pw)
```

### 任务

写两个函数，SYMBOLS 已经在初始代码里给好了。

`problems(pw)`：按下面的顺序列出密码不满足的规则，返回列表；全都满足就返回空列表。

- 长度少于 8 位：`长度不足 8 位`
- 包含空格：`不能包含空格`
- 没有小写字母：`缺少小写字母`
- 没有大写字母：`缺少大写字母`
- 没有数字：`缺少数字`
- 没有 SYMBOLS 里的符号：`缺少符号`

`strength(pw)`：返回 `弱`、`中` 或 `强`。

- 长度不足 8 位，或者包含空格，一律是 `弱`
- 否则数一数小写字母、大写字母、数字、符号这四类里有了几类：4 类是 `强`，3 类是 `中`，2 类及以下是 `弱`

### 初始代码

```python
SYMBOLS = "!@#$%^&*?_-"


def problems(pw):
    pass


def strength(pw):
    pass


print(problems("abc"), strength("abc"))
print(problems("Abcdefg1!"), strength("Abcdefg1!"))
```

### 答案

```python
SYMBOLS = "!@#$%^&*?_-"


def problems(pw):
    result = []
    if len(pw) < 8:
        result.append("长度不足 8 位")
    if " " in pw:
        result.append("不能包含空格")
    if not any(ch.islower() for ch in pw):
        result.append("缺少小写字母")
    if not any(ch.isupper() for ch in pw):
        result.append("缺少大写字母")
    if not any(ch.isdigit() for ch in pw):
        result.append("缺少数字")
    if not any(ch in SYMBOLS for ch in pw):
        result.append("缺少符号")
    return result


def strength(pw):
    if len(pw) < 8 or " " in pw:
        return "弱"
    kinds = 0
    for check in (str.islower, str.isupper, str.isdigit):
        if any(check(ch) for ch in pw):
            kinds += 1
    if any(ch in SYMBOLS for ch in pw):
        kinds += 1
    if kinds == 4:
        return "强"
    if kinds == 3:
        return "中"
    return "弱"


print(problems("abc"), strength("abc"))
print(problems("Abcdefg1!"), strength("Abcdefg1!"))
```

### 检查

```python
eq("problems", ("abc",), ["长度不足 8 位", "缺少大写字母", "缺少数字", "缺少符号"])
eq("problems", ("",), ["长度不足 8 位", "缺少小写字母", "缺少大写字母", "缺少数字", "缺少符号"])
eq("problems", ("Abcdefg1!",), [])
eq("problems", ("abcdefg1!",), ["缺少大写字母"])
eq("problems", ("Abc 1234!",), ["不能包含空格"])
eq("problems", ("Ab1!",), ["长度不足 8 位"])
eq("problems", ("ABCDEFG1",), ["缺少小写字母", "缺少符号"])
eq("problems", ("密码Abc123!",), [])
eq("strength", ("abc",), "弱")
eq("strength", ("Ab1!",), "弱")
eq("strength", ("Abc 1234!",), "弱")
eq("strength", ("Abcdefg1!",), "强")
eq("strength", ("abcdefg1!",), "中")
eq("strength", ("abcdEFGH@",), "中")
eq("strength", ("abcdefgh1",), "弱")
eq("strength", ("ABCDEFG1",), "弱")
eq("strength", ("密码Abc123!",), "强")
```

### 提示

problems 里按顺序写 6 个 if，不满足就 append 对应的文字。strength 先处理“太短或有空格”直接 return "弱"，再用 4 个 any(...) 数出有几类，最后按 4 / 3 / 其他返回。

### 卡片

`any(ch.isdigit() for ch in pw)` 有没有数字
`isdigit()` 数字 · `islower()` 小写 · `isupper()` 大写

## 购物车结算

### 讲解

算钱的程序最怕规则含糊。先把规则按顺序一条条写下来，再一条条翻译成代码：先算小计，再算满减，最后在满减后的金额上打会员折扣。

小数运算会有极小的误差，比如 `0.1 + 0.2` 得到 `0.30000000000000004`，所以算钱的结果最后用 `round(金额, 2)` 保留两位。“满了几个 100”正好用整除 `//` 来算。

### 例子

```python
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
print(259 // 100, 99 // 100)
```

### 任务

写 `checkout(cart, prices, member=False)`：cart 是购物车 `{商品: 数量}`，prices 是价目表 `{商品: 单价}`。按顺序算：

- 第一步，小计 = 每样商品的 单价 × 数量，全部加起来
- 第二步，满减：小计每满 100 元减 15 元（满 200 减 30，以此类推）
- 第三步，会员优惠：member 是 True 时，在“小计 − 满减”的基础上打 9 折，优惠的就是这部分的 10%；不是会员时是 0
- 第四步，实付 = 小计 − 满减 − 会员优惠

返回字典 `{"小计": ..., "满减": ..., "会员优惠": ..., "实付": ...}`，四个金额都用 `round(金额, 2)` 保留两位小数。

出错和特殊情况：

- 有商品不在价目表里：抛出 ValueError，错误信息是 `没有这个商品：西瓜` 这样（中文冒号）
- 有商品数量不是正数（≤ 0）：抛出 ValueError
- 购物车是空的：四项都是 0

### 初始代码

```python
def checkout(cart, prices, member=False):
    pass


prices = {"牛奶": 12.5, "面包": 8, "鸡蛋": 15, "大米": 59.9}
print(checkout({"大米": 2, "鸡蛋": 4}, prices, member=True))
```

### 答案

```python
def checkout(cart, prices, member=False):
    subtotal = 0
    for item, qty in cart.items():
        if item not in prices:
            raise ValueError(f"没有这个商品：{item}")
        if qty <= 0:
            raise ValueError(f"{item} 的数量要大于 0")
        subtotal += prices[item] * qty
    subtotal = round(subtotal, 2)
    cut = subtotal // 100 * 15
    vip = round((subtotal - cut) * 0.1, 2) if member else 0
    pay = round(subtotal - cut - vip, 2)
    return {"小计": subtotal, "满减": cut, "会员优惠": vip, "实付": pay}


prices = {"牛奶": 12.5, "面包": 8, "鸡蛋": 15, "大米": 59.9}
print(checkout({"大米": 2, "鸡蛋": 4}, prices, member=True))
```

### 检查

```python
P = {"牛奶": 12.5, "面包": 8, "鸡蛋": 15, "大米": 59.9}
f = func("checkout")
def bill(cart, member, exp):
    label = f"checkout({cart!r}, 价目表, member={member})"
    try:
        got = f(dict(cart), dict(P), member=member)
    except Exception as e:
        raise Fail(f"{label} 出错了：{type(e).__name__}: {e}")
    expect(isinstance(got, dict), f"{label} 应该返回字典，你的返回了 {got!r}。")
    for k in ("小计", "满减", "会员优惠", "实付"):
        expect(k in got, f"{label} 返回的字典里缺少键“{k}”。")
        v = got[k]
        expect(isinstance(v, (int, float)) and abs(v - exp[k]) < 0.001, f"{label} 的{k}应该是 {exp[k]}，你的是 {v!r}。")
bill({"牛奶": 2, "面包": 3}, False, {"小计": 49, "满减": 0, "会员优惠": 0, "实付": 49})
bill({"牛奶": 2, "面包": 3}, True, {"小计": 49, "满减": 0, "会员优惠": 4.9, "实付": 44.1})
bill({"大米": 2, "鸡蛋": 4}, False, {"小计": 179.8, "满减": 15, "会员优惠": 0, "实付": 164.8})
bill({"大米": 2, "鸡蛋": 4}, True, {"小计": 179.8, "满减": 15, "会员优惠": 16.48, "实付": 148.32})
bill({"牛奶": 8}, False, {"小计": 100, "满减": 15, "会员优惠": 0, "实付": 85})
bill({"大米": 1, "牛奶": 1, "鸡蛋": 1, "面包": 1}, False, {"小计": 95.4, "满减": 0, "会员优惠": 0, "实付": 95.4})
bill({"鸡蛋": 14}, True, {"小计": 210, "满减": 30, "会员优惠": 18, "实付": 162})
bill({}, True, {"小计": 0, "满减": 0, "会员优惠": 0, "实付": 0})
raises_call(ValueError, lambda: f({"牛奶": 1, "西瓜": 1}, dict(P)), '购物车里有价目表没有的“西瓜”', "没有这个商品：西瓜")
raises_call(ValueError, lambda: f({"牛奶": 0}, dict(P)), "牛奶数量是 0")
raises_call(ValueError, lambda: f({"面包": -2}, dict(P)), "面包数量是 -2")
```

### 提示

先遍历 cart.items()：不在 prices 里就 raise ValueError(f"没有这个商品：{item}")，数量 <= 0 也 raise，其余累加 prices[item] * qty。满减 = 小计 // 100 * 15。会员优惠 = (小计 - 满减) * 0.1。每一项都 round(..., 2)。

### 卡片

规则先按顺序写下来，再一条条翻译成代码
算钱最后用 `round(金额, 2)` · `金额 // 100` 满了几个 100

## 文字统计报告

### 讲解

写周报、发朋友圈之前想知道字数，这个小工具就能做。难点在于判断一个字符属于哪一类。

`isalpha()` 对汉字也返回 True，所以“英文字母”要用范围比较：`"a" <= ch <= "z" or "A" <= ch <= "Z"`。常用汉字的编码都在 `"\u4e00"` 到 `"\u9fff"` 之间，`\u` 后面跟的是字符的编码。`ch.isspace()` 判断是不是空格、换行这类空白字符。

### 例子

```python
for ch in "A中1 ":
    print(repr(ch), ch.isalpha(), "a" <= ch <= "z" or "A" <= ch <= "Z", "\u4e00" <= ch <= "\u9fff", ch.isspace())
```

### 任务

写 `text_report(text)`，返回 6 行文字（冒号都是中文冒号）。按顺序是下面 6 行，括号里是初始代码那段文字的结果：

- 字符数（`字符数：17`）：不算空白字符（`isspace()` 为 True 的，比如空格、换行），其余字符都算，标点也算
- 汉字（`汉字：9`）：编码在 `"\u4e00"` 到 `"\u9fff"` 之间的字符个数
- 英文字母（`英文字母：4`）：a 到 z、A 到 Z 的个数
- 数字（`数字：2`）：0 到 9 的个数
- 非空行（`非空行：2`）：按行切开后，去掉首尾空白还有内容的行数
- 最常见的汉字（`最常见的汉字：的（2 次）`）：出现次数最多的汉字和次数，括号是中文括号；次数一样时取先出现的；一个汉字都没有时这一行写 `最常见的汉字：无`

### 初始代码

```python
def text_report(text):
    pass


print(text_report("我的猫叫 Mimi，3岁。\n\n它的狗5岁\n"))
```

### 答案

```python
from collections import Counter


def text_report(text):
    chars = [ch for ch in text if not ch.isspace()]
    han = [ch for ch in chars if "\u4e00" <= ch <= "\u9fff"]
    letters = [ch for ch in chars if "a" <= ch <= "z" or "A" <= ch <= "Z"]
    digits = [ch for ch in chars if "0" <= ch <= "9"]
    lines = [line for line in text.splitlines() if line.strip()]
    if han:
        ch, n = Counter(han).most_common(1)[0]
        top = f"{ch}（{n} 次）"
    else:
        top = "无"
    return "\n".join([
        f"字符数：{len(chars)}",
        f"汉字：{len(han)}",
        f"英文字母：{len(letters)}",
        f"数字：{len(digits)}",
        f"非空行：{len(lines)}",
        f"最常见的汉字：{top}",
    ])


print(text_report("我的猫叫 Mimi，3岁。\n\n它的狗5岁\n"))
```

### 检查

```python
eq("text_report", ("我的猫叫 Mimi，3岁。\n\n它的狗5岁\n",), "字符数：17\n汉字：9\n英文字母：4\n数字：2\n非空行：2\n最常见的汉字：的（2 次）")
eq("text_report", ("",), "字符数：0\n汉字：0\n英文字母：0\n数字：0\n非空行：0\n最常见的汉字：无")
eq("text_report", ("Hello 2026\n   \nOK!",), "字符数：12\n汉字：0\n英文字母：7\n数字：4\n非空行：2\n最常见的汉字：无")
eq("text_report", ("天地天地 人",), "字符数：5\n汉字：5\n英文字母：0\n数字：0\n非空行：1\n最常见的汉字：天（2 次）")
eq("text_report", ("ÀB甲乙乙",), "字符数：5\n汉字：3\n英文字母：1\n数字：0\n非空行：1\n最常见的汉字：乙（2 次）")
```

### 提示

先挑出不是空白的字符：[ch for ch in text if not ch.isspace()]，再从里面分别挑出汉字、字母、数字。非空行用 text.splitlines() 加 line.strip()。最常见的汉字用 Counter(han).most_common(1)，han 是空列表时单独处理。

### 卡片

`isalpha()` 对汉字也是 True，英文字母用 `"a" <= ch <= "z"` 判断
汉字范围 `"\u4e00" <= ch <= "\u9fff"` · `ch.isspace()` 空白字符
`Counter(列表).most_common(1)[0]` 出现最多的那个和次数
