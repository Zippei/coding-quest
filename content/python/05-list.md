---
title: 列表与元组
intro: 一次装下一串数据：列表、排序、推导式。
---

## 列表基础

### 讲解

列表用方括号装一串数据：`nums = [3, 1, 4]`，里面什么类型都能放。它和字符串一样能用索引、切片、`len()`。

不同的是列表**可以修改**：`append(x)` 加到末尾，`insert(i, x)` 插到第 i 位，`remove(x)` 删掉第一个 x，`pop()` 取出并删掉最后一个，`nums[0] = 9` 直接改某一位。

### 例子

```python
nums = [3, 1, 4]
nums.append(1)
nums.insert(0, 9)
print(nums)
nums.remove(1)
print(nums, len(nums))
print(nums.pop(), nums)
```

### 任务

这是一张买水果的清单，从 `fruits = ["苹果", "香蕉"]` 出发：在末尾加上 `橙子`，在最前面插入 `西瓜`，再把 `香蕉` 删掉。最后输出列表和它的长度（两行）。

### 初始代码

```python
fruits = ["苹果", "香蕉"]
# 在下面写代码
```

### 答案

```python
fruits = ["苹果", "香蕉"]
fruits.append("橙子")
fruits.insert(0, "西瓜")
fruits.remove("香蕉")
print(fruits)
print(len(fruits))
```

### 检查

```python
var("fruits", ["西瓜", "苹果", "橙子"])
out_is("['西瓜', '苹果', '橙子']\n3")
uses(".append(")
uses(".insert(")
```

### 提示

append("橙子")、insert(0, "西瓜")、remove("香蕉")，然后 print(fruits) 和 print(len(fruits))。

### 卡片

`nums.append(x)` 加到末尾 · `nums.insert(i, x)` 插到第 i 位
`nums.remove(x)` 删掉第一个 x · `nums.pop()` 取出并删掉最后一个

## b = a 之后
type: quiz

### 代码

```python
mine = ["牛奶", "面包"]
yours = mine
yours.append("鸡蛋")
print(mine)
```

### 问题

你把购物清单“交给”室友，室友在上面加了一样。这段代码会输出什么？

### 选项

- `['牛奶', '面包']`
- [x] `['牛奶', '面包', '鸡蛋']`
- `['鸡蛋']`

### 解释

`yours = mine` 不会复制出第二张清单，只是给同一张清单多起了一个名字。通过哪个名字修改，改的都是同一张，所以 `mine` 也多了鸡蛋。真想要一份独立的副本，写 `yours = mine.copy()`。

### 卡片

`b = a` 两个名字指向同一个列表 · `b = a.copy()` 复制出一份新的

## 数字列表的好帮手

### 讲解

处理数字列表有一组内置函数：`sum()` 求和、`max()` 最大、`min()` 最小、`len()` 个数、`sorted()` 返回排好序的新列表。

把一行输入变成数字列表的标准做法：先 `split()` 切开，再把每一块 `int()` 后 `append` 进新列表。

### 例子

```python
line = "80 92 67"
nums = []
for s in line.split():
    nums.append(int(s))
print(nums, sum(nums), max(nums), min(nums))
print(sorted(nums))
```

### 任务

读入一行用空格隔开的分数，输出三行：最高分、最低分、平均分（用 `:.2f` 保留两位小数）。

### 输入

```text
80 92 67 75
```

### 初始代码

```python
line = input()
# 在下面写代码
```

### 答案

```python
nums = []
for s in input().split():
    nums.append(int(s))
print(max(nums))
print(min(nums))
print(f"{sum(nums) / len(nums):.2f}")
```

### 检查

```python
cases([(["80 92 67 75"], "92\n67\n78.50"), (["100"], "100\n100\n100.00"), (["59 61"], "61\n59\n60.00")])
```

### 提示

平均分 = sum(nums) / len(nums)，用 f"{avg:.2f}" 输出。

### 卡片

`sum()` `max()` `min()` `len()` 求和、最大、最小、个数
`sorted(列表)` 返回排好序的新列表，原列表不变

## 自己找最大值

### 讲解

会用 `max()` 很好，但面试和真实问题经常需要你自己写“找最值”的逻辑：先假设第一个最大，然后挨个比，遇到更大的就替换。

`enumerate(列表)` 能在遍历时同时拿到下标和值：`for i, x in enumerate(nums):`。

### 例子

```python
nums = [4, 9, 2]
for i, x in enumerate(nums):
    print(i, x)
```

### 任务

读入一行整数，是最近几天每天的最低气温（冬天可能是负数）。**不用 max() 也不用 index()**，在同一行输出最暖和的那个气温和它第一次出现的下标，用空格隔开。

### 输入

```text
3 9 2 9
```

### 初始代码

```python
temps = []
for s in input().split():
    temps.append(int(s))
# 在下面写代码
```

### 答案

```python
temps = []
for s in input().split():
    temps.append(int(s))
best = temps[0]
pos = 0
for i, x in enumerate(temps):
    if x > best:
        best = x
        pos = i
print(best, pos)
```

### 检查

```python
cases([(["3 9 2 9"], "9 1"), (["5"], "5 0"), (["-3 -1 -7"], "-1 1")])
avoid("max(")
avoid(".index(")
```

### 提示

best = temps[0]，pos = 0。别从 best = 0 开始，全是负数的时候会出错。遍历时用 > 而不是 >=，这样相同的最大值会保留第一次出现的位置。

### 卡片

`for i, x in enumerate(列表):` 同时拿到下标和值
找最大：先 `best = 列表[0]`，遇到更大的就换掉

## 列表推导式

### 讲解

推导式用一行就能生成列表：`[表达式 for x in 列表 if 条件]`。

比如 `[x * 2 for x in nums]` 把每个数翻倍，`[x for x in nums if x > 0]` 只留下正数。上一关“把输入变成数字列表”也能写成一行：`[int(s) for s in input().split()]`。

### 例子

```python
nums = [1, 2, 3, 4, 5]
print([x * x for x in nums])
print([x for x in nums if x % 2 == 1])
print([int(s) for s in "7 8 9".split()])
```

### 任务

读入一行整数，用一个带 `if` 的列表推导式，输出其中所有偶数的平方组成的列表。

### 输入

```text
1 2 3 4 5 6
```

### 初始代码

```python
nums = [int(s) for s in input().split()]
# 在下面写代码
```

### 答案

```python
nums = [int(s) for s in input().split()]
print([x * x for x in nums if x % 2 == 0])
```

### 检查

```python
cases([(["1 2 3 4 5 6"], "[4, 16, 36]"), (["1 3"], "[]"), (["-2 0"], "[4, 0]")])
match(r"\[[^\]]*\bfor\b[^\]]*\bif\b", "这一关要用带 if 的列表推导式：[... for x in nums if ...]")
```

### 提示

[x * x for x in nums if x % 2 == 0]

### 卡片

`[x * 2 for x in nums]` 每个都变一变
`[x for x in nums if x > 0]` 只留下符合条件的

## 删不干净的 0
type: fix

### 讲解

`for x in 列表` 是按位置一格一格往后走的。如果在循环里 `remove` 掉一个元素，后面的元素会整体往前挪一格，而循环照样走向下一格，紧挨着的那个元素就被跳过了。

所以**不要一边遍历一边删**。想去掉一些元素，更稳妥的做法是用推导式挑出要留下的，生成一个新列表。

### 例子

```python
nums = [1, 0, 0, 2]
for x in nums:
    print("看到", x)
    if x == 0:
        nums.remove(x)
print(nums)
```

### 任务

读入一行整数，是购物车里每件商品的数量。数量减到 0 的商品要从购物车里去掉，然后输出剩下的数量列表。

现在输入 `2 0 0 3 0 1` 时，输出的是 `[2, 3, 0, 1]`，有一个 0 没删掉。把它修好。

### 输入

```text
2 0 0 3 0 1
```

### 初始代码

```python
qty = [int(s) for s in input().split()]
for q in qty:
    if q == 0:
        qty.remove(q)
print(qty)
```

### 答案

```python
qty = [int(s) for s in input().split()]
qty = [q for q in qty if q != 0]
print(qty)
```

### 检查

```python
cases([(["2 0 0 3 0 1"], "[2, 3, 1]"), (["0 0"], "[]"), (["5 0 4"], "[5, 4]"), (["1 2"], "[1, 2]")])
```

### 提示

两个 0 挨在一起时，删掉第一个，第二个就挪到了刚检查过的位置，被跳过了。别在循环里删，改成 qty = [q for q in qty if q != 0]。

### 卡片

不要边遍历边 `remove`，会跳过元素
`[x for x in 列表 if 要留下的条件]` 生成新列表来“删除”

## 排序

### 讲解

`sorted(列表)` 返回一个排好序的新列表，`列表.sort()` 则直接把原列表排好。加 `reverse=True` 就从大到小。

`key=len` 的意思是“按长度来排”。Python 的排序是**稳定**的：key 相同的元素保持原来的先后顺序。利用这一点，可以先按次要条件排一次，再按主要条件排一次。

### 例子

```python
words = ["pear", "fig", "banana", "kiwi"]
print(sorted(words))
print(sorted(words, key=len))
print(sorted([3, 1, 2], reverse=True))
```

### 任务

读入一行英文单词，按长度从短到长排序，长度相同的按字母顺序。用空格连起来输出。

### 输入

```text
pear fig banana kiwi apple
```

### 初始代码

```python
words = input().split()
# 在下面写代码
```

### 答案

```python
words = input().split()
result = sorted(sorted(words), key=len)
print(" ".join(result))
```

### 检查

```python
cases([(["pear fig banana kiwi apple"], "fig kiwi pear apple banana"), (["b a c"], "a b c"), (["dd ccc a bb"], "a bb dd ccc")])
```

### 提示

先 sorted(words) 按字母排好，再 sorted(..., key=len) 按长度排；稳定排序会保住字母顺序。

### 卡片

`sorted(列表)` 返回新列表 · `列表.sort()` 直接改原列表
`key=len` 按长度排 · `reverse=True` 从大到小

## sort() 交回了什么
type: quiz

### 代码

```python
prices = [18, 9, 25]
cheap_first = prices.sort()
print(cheap_first)
print(prices)
```

### 问题

想把价格从低到高排好，存进 `cheap_first`。这段代码会输出什么？

### 选项

- `[9, 18, 25]\n[9, 18, 25]`
- `[9, 18, 25]\n[18, 9, 25]`
- [x] `None\n[9, 18, 25]`
- `None\n[18, 9, 25]`

### 解释

`prices.sort()` 直接把 `prices` 自己排好，它不交回任何东西，所以 `cheap_first` 拿到的是 `None`（Python 里表示“什么都没有”的值）。想要一个排好序的新列表，用 `cheap_first = sorted(prices)`。

### 卡片

`列表.sort()` 返回 `None`，别把它赋给变量
要新列表用 `新 = sorted(列表)`

## 二维列表

### 讲解

列表里还能装列表，就像一张表格：`grid[1][2]` 是第 2 行第 3 列（都从 0 数）。遍历时外层拿到每一行，内层再遍历这一行。

`print(*列表)` 会把列表拆开，用空格隔开输出，比如 `print(*[1, 2, 3])` 输出 `1 2 3`。

### 例子

```python
grid = [[1, 2], [3, 4]]
print(grid[1][0])
for row in grid:
    print(row, sum(row))
print(*[1, 2, 3])
```

### 任务

给定 3×3 矩阵 `m`。第一行输出每一行的和，第二行输出每一列的和，第三行输出主对角线（左上到右下）的和。同一行的数用空格隔开。

### 初始代码

```python
m = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
# 在下面写代码
```

### 答案

```python
m = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
rows = []
for r in m:
    rows.append(sum(r))
print(*rows)
cols = []
for j in range(3):
    s = 0
    for i in range(3):
        s += m[i][j]
    cols.append(s)
print(*cols)
d = 0
for i in range(3):
    d += m[i][i]
print(d)
```

### 检查

```python
out_is("6 15 24\n12 15 18\n15")
uses("for")
```

### 提示

列的和：外层 j 是列号，内层 i 是行号，加 m[i][j]。对角线是 m[i][i]。

### 卡片

`grid[行][列]` 取表格里的一格，都从 0 数
`print(*列表)` 把列表拆开，用空格隔开输出

## 元组、解包和 zip

### 讲解

元组用圆括号：`p = (3, 4)`。它和列表很像，但**不能修改**，适合放一组固定的数据。

解包：`x, y = p` 一次拿出所有值；`a, b = b, a` 一行交换两个变量。`zip(A, B)` 把两个列表一一配对；`enumerate(..., start=1)` 让编号从 1 开始。

### 例子

```python
p = (3, 4)
x, y = p
print(x, y)
a, b = 1, 2
a, b = b, a
print(a, b)
for n, s in zip(["甲", "乙"], [90, 80]):
    print(n, s)
```

### 任务

给定 `names` 和 `scores` 两个列表，用 zip 配对，再用 enumerate 编号，按 `1. 张三 88` 的格式输出每个人。

### 初始代码

```python
names = ["张三", "李四", "王五"]
scores = [88, 95, 72]
# 在下面写代码
```

### 答案

```python
names = ["张三", "李四", "王五"]
scores = [88, 95, 72]
for i, (n, s) in enumerate(zip(names, scores), start=1):
    print(f"{i}. {n} {s}")
```

### 检查

```python
out_is("1. 张三 88\n2. 李四 95\n3. 王五 72")
uses("zip(")
```

### 提示

for i, (n, s) in enumerate(zip(names, scores), start=1): 注意 (n, s) 要加括号。

### 卡片

`x, y = p` 解包 · `a, b = b, a` 交换两个变量
`zip(A, B)` 两个列表一一配对 · `enumerate(..., start=1)` 从 1 开始编号

## 综合：购物车结算

### 讲解

这一关把本章学的串起来：把一行输入变成数字列表，用 `zip` 把两个列表配对，再求和。

**小计**就是一件商品的单价乘以购买数量。

### 任务

读入两行整数：第一行是购物车里每件商品的单价（元），第二行是对应的购买数量，两行一一对应。

输出两行：第一行是每件商品的小计，用空格隔开；第二行是 `合计 69` 这样的格式（“合计”和数字之间一个空格）。

### 输入

```text
12 5 30
2 3 1
```

### 初始代码

```python
prices = [int(s) for s in input().split()]
counts = [int(s) for s in input().split()]
# 在下面写代码
```

### 答案

```python
prices = [int(s) for s in input().split()]
counts = [int(s) for s in input().split()]
subtotals = [p * c for p, c in zip(prices, counts)]
print(*subtotals)
print("合计", sum(subtotals))
```

### 检查

```python
cases([(["12 5 30", "2 3 1"], "24 15 30\n合计 69"), (["8", "5"], "40\n合计 40"), (["3 4", "0 2"], "0 8\n合计 8")])
uses("zip(")
```

### 提示

先算出小计列表：[p * c for p, c in zip(prices, counts)]。第一行用 print(*subtotals)，第二行 print("合计", sum(subtotals))。

### 卡片

`[p * c for p, c in zip(A, B)]` 两个列表对应位置相乘
