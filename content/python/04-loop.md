---
title: 循环
intro: 让电脑替你干重复的活：for、while、break。
---

## for 和 range

### 讲解

`for i in range(n):` 让缩进里的代码重复 n 次，i 依次是 0, 1, 2, …, n-1。

`range(a, b)` 是从 a 到 b-1；`range(a, b, step)` 还能指定步长，步长是负数就倒着数。

### 例子

```python
for i in range(3):
    print("第", i, "次")
for x in range(10, 0, -3):
    print(x)
```

### 任务

读入整数 n，输出 1 到 n 每个数的平方，每行一个。

### 输入

```text
5
```

### 初始代码

```python
n = int(input())
# 在下面写代码
```

### 答案

```python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```

### 检查

```python
cases([(["5"], "1\n4\n9\n16\n25"), (["1"], "1"), (["3"], "1\n4\n9")])
uses("for")
```

### 提示

range(1, n + 1) 才能取到 n。

### 卡片

`for i in range(n):` 重复 n 次，i 从 0 到 n-1 · `range(a, b)` 是 a 到 b-1 · `range(a, b, 步长)`

## 打卡打到第几天

type: quiz

### 代码

```python
for day in range(1, 4):
    print(f"第{day}天打卡")
```

### 问题

这段代码会输出什么？

### 选项

- `第1天打卡\n第2天打卡\n第3天打卡\n第4天打卡`
- `第0天打卡\n第1天打卡\n第2天打卡\n第3天打卡`
- [x] `第1天打卡\n第2天打卡\n第3天打卡`
- `第0天打卡\n第1天打卡\n第2天打卡`

### 解释

`range(1, 4)` 从 1 开始，到 4 之前停下，所以 day 依次是 1、2、3，一共 3 次。写了开头，就从开头算起，不是从 0；结尾那个数永远取不到。

### 卡片

`range(1, 4)` 是 1、2、3，不含 4

## 累加器

### 讲解

循环里最常用的套路：先准备一个“容器”变量，比如 `total = 0`，然后每一轮往里加一点。

`total += i` 是 `total = total + i` 的简写，同理还有 `-=`、`*=`。

### 例子

```python
total = 0
for i in range(1, 5):
    total += i
    print("加了", i, "现在是", total)
```

### 任务

读入 n，用循环求 1 到 n 中所有**奇数**的和并输出。不许用 sum()。

### 输入

```text
10
```

### 初始代码

```python
n = int(input())
# 在下面写代码
```

### 答案

```python
n = int(input())
total = 0
for i in range(1, n + 1, 2):
    total += i
print(total)
```

### 检查

```python
cases([(["10"], "25"), (["1"], "1"), (["100"], "2500"), (["7"], "16")])
avoid("sum(")
uses("for")
```

### 提示

range(1, n + 1, 2) 正好就是所有奇数；或者用 if i % 2 == 1 筛选。print 要写在循环外面（不缩进）。

### 卡片

循环前 `total = 0`，循环里 `total += x`，循环后输出 · `a += 1` 就是 `a = a + 1`

## 账本只记住最后一笔

type: fix

### 讲解

累加器的起始值只能设一次，要放在循环**前面**。放进循环里，每一轮都会被清零，前面加的全白干。

### 任务

记账小程序：先读入一共记了几笔 n，再读入 n 笔花费（每笔一行，整数），输出总花费。现在输入 3 笔 12、30、8，它输出的是 `8`，而不是 `50`。把它修好。

### 输入

```text
3
12
30
8
```

### 初始代码

```python
n = int(input())
for i in range(n):
    total = 0
    cost = int(input())
    total += cost
print(total)
```

### 答案

```python
n = int(input())
total = 0
for i in range(n):
    cost = int(input())
    total += cost
print(total)
```

### 检查

```python
cases([(["3", "12", "30", "8"], "50"), (["1", "25"], "25"), (["4", "10", "20", "30", "40"], "100"), (["2", "7", "0"], "7")])
```

### 提示

每一轮循环都会执行一次 total = 0，前面加的数就没了。把 total = 0 挪到 for 的上面，不缩进。

### 卡片

累加器在循环前设初值，别放进循环里

## 遍历字符串

### 讲解

for 不只能配合 range，还能直接遍历字符串的每个字符：`for ch in "abc":`，ch 依次是 a、b、c。

配合 `in` 判断很方便：`ch in "aeiou"` 就是“ch 是不是元音”。

### 例子

```python
count = 0
for ch in "hello":
    if ch == "l":
        count += 1
print(count)
```

### 任务

读入一个英文单词，数一数元音字母（a e i o u，不分大小写）有几个，输出个数。

### 输入

```text
banana
```

### 初始代码

```python
word = input()
# 在下面写代码
```

### 答案

```python
word = input().lower()
count = 0
for ch in word:
    if ch in "aeiou":
        count += 1
print(count)
```

### 检查

```python
cases([(["banana"], "3"), (["sky"], "0"), (["Education"], "5"), (["AEIOU"], "5")])
uses("for")
```

### 提示

先 lower()，再逐个字符判断 ch in "aeiou"。

### 卡片

`for ch in s:` 逐个取出字符 · `ch in "aeiou"` 判断是不是其中之一

## while 循环

### 讲解

`while 条件:` 只要条件为 True 就一直重复。适合“不知道要循环几次，只知道什么时候停”的情况。

一定要保证条件最终会变成 False，否则就是死循环。在这个游戏里，代码运行超过 6 秒会被自动停下。

### 例子

```python
n = 1
while n < 100:
    n = n * 3
print(n)
```

### 任务

一张纸厚 0.1 毫米，每对折一次厚度翻倍。读入一个高度（单位是**米**，可能带小数），输出至少要对折几次，纸的厚度才会**超过**这个高度。

### 输入

```text
8848
```

### 初始代码

```python
height = float(input())  # 单位：米
# 纸厚 0.1 毫米，注意单位换算
```

### 答案

```python
height = float(input()) * 1000
thick = 0.1
times = 0
while thick <= height:
    thick *= 2
    times += 1
print(times)
```

### 检查

```python
cases([(["8848"], "27"), (["1"], "14"), (["100"], "20")])
uses("while")
```

### 提示

先把米换成毫米（乘 1000）。while 厚度 <= 高度：厚度翻倍，次数加 1。

### 卡片

`while 条件:` 条件成立就一直重复 · 循环里要让条件最终变成 False

## 存钱罐要存几天

type: quiz

### 代码

```python
coins = 1
days = 0
while coins < 10:
    coins = coins * 2
    days += 1
print(coins, days)
```

### 问题

存钱罐里每天的钱翻一倍，存到不少于 10 元就停。这段代码会输出什么？

### 选项

- `8 3`
- [x] `16 4`
- `16 5`
- `10 4`

### 解释

一轮一轮看：1 → 2（第 1 天）→ 4（第 2 天）→ 8（第 3 天）→ 16（第 4 天）。到 8 的时候 8 < 10 还成立，所以还要再转一圈，变成 16；这时 16 < 10 不成立，循环才停。

### 卡片

while 每轮先检查条件，成立才进去 · 停下来时条件一定是 False

## break 和 continue

### 讲解

`break` 立刻跳出整个循环；`continue` 跳过这一轮剩下的代码，直接进入下一轮。

for 后面还能接 `else:`，它只在循环**正常走完、没被 break 打断**时运行。用来表达“找遍了都没找到”特别合适。

### 例子

```python
for i in range(1, 10):
    if i == 3:
        continue
    if i == 6:
        break
    print(i)
else:
    print("这行不会出现，因为被 break 了")
```

### 任务

读入整数 n（n ≥ 2），判断它是不是质数（只能被 1 和它自己整除）。是就输出 `质数`；不是就输出 `合数`，并在下一行输出它最小的因数（大于 1 的那个）。

### 输入

```text
91
```

### 初始代码

```python
n = int(input())
# 在下面写代码
```

### 答案

```python
n = int(input())
for d in range(2, n):
    if n % d == 0:
        print("合数")
        print(d)
        break
else:
    print("质数")
```

### 检查

```python
cases([(["7"], "质数"), (["12"], "合数\n2"), (["91"], "合数\n7"), (["2"], "质数"), (["97"], "质数"), (["121"], "合数\n11")])
```

### 提示

从 2 试到 n-1，第一个能整除的就是最小因数，输出后 break。for 的 else 分支输出“质数”。

### 卡片

`break` 跳出整个循环 · `continue` 跳过这一轮 · `for … else:` 没被 break 才运行 else

## 循环套循环

### 讲解

循环里还能再放循环：外层每走一步，内层从头完整走一遍。

`print(x, end=" ")` 让 print 结束时输出一个空格而不是换行，这样能把几个东西打在同一行；一个空的 `print()` 用来换行。

### 例子

```python
for i in range(1, 3):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()
```

### 任务

读入 n，输出 n 行乘法表。第 i 行有 i 个算式，形如 `1x3=3 2x3=6 3x3=9`，算式之间一个空格，乘号用小写字母 x。

### 输入

```text
3
```

### 初始代码

```python
n = int(input())
# 在下面写代码
```

### 答案

```python
n = int(input())
for i in range(1, n + 1):
    for j in range(1, i + 1):
        print(f"{j}x{i}={i * j}", end=" ")
    print()
```

### 检查

```python
def mt(n):
    return "\n".join(" ".join(f"{j}x{i}={i*j}" for j in range(1, i + 1)) for i in range(1, n + 1))
cases([([str(n)], mt(n)) for n in (3, 1, 5)])
```

### 提示

外层 i 从 1 到 n，内层 j 从 1 到 i，用 print(f"{j}x{i}={i * j}", end=" ")，内层结束后 print() 换行。

### 卡片

外层走一步，内层走一整遍 · `print(x, end=" ")` 不换行 · `print()` 换行

## FizzBuzz

### 讲解

经典面试题来了！它考的正是你刚学的：循环、取余、条件判断的顺序。

小技巧：先判断“同时满足”的情况，再判断单独的情况。否则 15 会先被“3 的倍数”截走。

### 例子

```python
for i in range(1, 4):
    print(i, i % 3 == 0)
```

### 任务

读入 n，从 1 输出到 n，每行一个：3 的倍数输出 `Fizz`，5 的倍数输出 `Buzz`，同时是 3 和 5 的倍数输出 `FizzBuzz`，其余输出数字本身。

### 输入

```text
15
```

### 初始代码

```python
n = int(input())
# 在下面写代码
```

### 答案

```python
n = int(input())
for i in range(1, n + 1):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)
```

### 检查

```python
def fb(n):
    r = []
    for i in range(1, n + 1):
        r.append("FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i))
    return "\n".join(r)
cases([([str(n)], fb(n)) for n in (15, 5, 1, 31)])
```

### 提示

第一个分支判断 i % 15 == 0。

### 卡片

多个条件可能同时成立时，先判断“同时满足”的那个
