---
title: 字符串
intro: 文字处理是编程最常干的活：切片、查找、替换、拆分。
---

## 索引与切片

### 讲解

字符串里每个字符都有编号，叫**索引**，从 0 开始数；`-1` 是最后一个，`-2` 是倒数第二个。

`s[1:4]` 叫切片，取第 1 到第 3 个字符（不含 4）。`s[:3]` 是前三个，`s[2:]` 是从第 2 个到最后。`len(s)` 是长度。

### 例子

```python
s = "Python"
print(s[0], s[-1])
print(s[1:4])
print(s[:2], s[2:])
print(len(s))
```

### 任务

读入一个单词，分三行输出：第一个字母、最后一个字母、前三个字母。

### 输入

```text
programming
```

### 初始代码

```python
word = input()
# 在下面写代码
```

### 答案

```python
word = input()
print(word[0])
print(word[-1])
print(word[:3])
```

### 检查

```python
cases([(["programming"], "p\ng\npro"), (["python"], "p\nn\npyt"), (["cat"], "c\nt\ncat")])
```

### 提示

word[0]、word[-1]、word[:3]。

### 卡片

`s[0]` 第一个 · `s[-1]` 最后一个 · `s[a:b]` 取 a 到 b-1 · `len(s)` 长度

## 从 0 开始数

type: quiz

### 代码

```python
s = "外卖小哥"
print(s[1])
print(s[1:3])
```

### 问题

这段代码会输出什么？

### 选项

- `外\n外卖小`
- [x] `卖\n卖小`
- `卖\n卖小哥`
- `外\n外卖`

### 解释

索引从 0 开始：外是 0，卖是 1，小是 2，哥是 3。所以 s[1] 是“卖”。切片 s[1:3] 取 1 和 2，**不含** 3，得到“卖小”。

### 卡片

索引从 0 数起 · 切片 `s[a:b]` 包含 a，不包含 b

## 字符串方法

### 讲解

方法是“跟在值后面的函数”，用点来调用：`s.upper()` 变大写、`s.lower()` 变小写、`s.strip()` 去掉两头的空白、`s.replace(旧, 新)` 替换、`s.count(x)` 数出现次数。

方法不会改动原来的字符串，而是返回一个新的，所以通常要把结果存起来：`s = s.strip()`。方法还能连着写：`s.strip().upper()`。

### 例子

```python
s = "  Hello World  "
print(s.strip())
print(s.strip().upper())
print(s.replace("World", "Python"))
print("banana".count("a"))
```

### 任务

读入一行文字，先去掉两头的空格，然后输出三行：全大写的样子、长度、字母 o 出现的次数（大小写都算）。

### 输入

```text
  Hello World
```

### 初始代码

```python
s = input()
# 在下面写代码
```

### 答案

```python
s = input().strip()
print(s.upper())
print(len(s))
print(s.lower().count("o"))
```

### 检查

```python
cases([(["  Hello World  "], "HELLO WORLD\n11\n2"), (["Good Food"], "GOOD FOOD\n9\n4"), (["  OOPs "], "OOPS\n4\n2")])
```

### 提示

先 s = s.strip()；数 o 的时候先 lower() 再 count("o")，大写的 O 也就算进去了。

### 卡片

`s.upper()` `s.lower()` 大小写 · `s.strip()` 去两头空白 · `s.replace(旧, 新)` · `s.count(x)`

## 方法不改原来的

type: quiz

### 代码

```python
s = "hello"
s.upper()
print(s)
```

### 问题

这段代码会输出什么？

### 选项

- `HELLO`
- [x] `hello`
- `Hello`
- `hello HELLO`

### 解释

`s.upper()` 会算出一个新的 `"HELLO"`，但第二行没把它存起来，算完就丢了，s 本身还是 `"hello"`。想让 s 变成大写，要写 `s = s.upper()`。

### 卡片

字符串方法返回新字符串，原来的不变 · 要保留结果：`s = s.upper()`

## split 和 join

### 讲解

`s.split()` 按空白把字符串切开，得到一个**列表**（下一章细讲，现在把它当成“一串东西”就行）；`s.split(",")` 则按逗号切。

反过来，`"-".join(列表)` 用 `-` 把列表里的字符串连成一个。`len(列表)` 是里面有几个元素。

### 例子

```python
words = "我 爱 Python".split()
print(words)
print(len(words))
print("-".join(words))
print("a,b,c".split(","))
```

### 任务

购物车里的商品写成一行，用空格隔开。第一行输出一共有几件商品，第二行把商品名用 ` / ` 连起来输出（斜杠两边各一个空格）。

### 输入

```text
奶茶 薯条 汉堡 可乐
```

### 初始代码

```python
line = input()
# 在下面写代码
```

### 答案

```python
line = input()
items = line.split()
print(len(items))
print(" / ".join(items))
```

### 检查

```python
cases([(["奶茶 薯条 汉堡 可乐"], "4\n奶茶 / 薯条 / 汉堡 / 可乐"), (["咖啡"], "1\n咖啡"), (["面包  牛奶 鸡蛋"], "3\n面包 / 牛奶 / 鸡蛋")])
```

### 提示

items = line.split()，然后 " / ".join(items)。注意 split() 不带参数时，连续多个空格也会被当成一个。

### 卡片

`s.split()` 按空白切成列表 · `s.split(",")` 按逗号切 · `"-".join(列表)` 连起来

## 查找与判断

### 讲解

`x in s` 判断 s 里有没有 x，结果是 `True` 或 `False`。

`s.find(x)` 返回 x 第一次出现的位置，找不到返回 `-1`。把它和切片配合，就能截取“某个符号前面/后面的部分”。`s.startswith(x)`、`s.endswith(x)` 判断开头和结尾。

### 例子

```python
email = "tom@example.com"
print("@" in email)
at = email.find("@")
print(at)
print(email[:at])
print("x".find("y"))
```

### 任务

读入一个邮箱，第一行输出 @ 前面的用户名，第二行输出 @ 后面的部分，第三行输出它是不是以 `.com` 结尾（True 或 False）。

### 输入

```text
tom@example.com
```

### 初始代码

```python
email = input()
# 在下面写代码
```

### 答案

```python
email = input()
at = email.find("@")
print(email[:at])
print(email[at + 1:])
print(email.endswith(".com"))
```

### 检查

```python
cases([(["tom@example.com"], "tom\nexample.com\nTrue"), (["li.lei@school.edu.cn"], "li.lei\nschool.edu.cn\nFalse"), (["a@b.com"], "a\nb.com\nTrue")])
```

### 提示

at = email.find("@")；后半部分从 at + 1 开始切，这样不会带上 @。

### 卡片

`x in s` 有没有 · `s.find(x)` 第一次出现的位置，找不到是 -1 · `s.startswith(x)` `s.endswith(x)`

## 站名多了个横杠

type: fix

### 讲解

`find` 找到的是符号**本身**的位置。从这个位置开始切，切出来的第一个字符就是这个符号。想跳过它，要从下一个位置开始。

### 任务

地铁站牌写成 `线路-站名` 的样子，比如 `2号线-江汉路`。程序应该分两行输出线路和站名，可现在第二行变成了 `-江汉路`，前面多了一个横杠。把它修好。

### 输入

```text
2号线-江汉路
```

### 初始代码

```python
sign = input()
dash = sign.find("-")
print(sign[:dash])
print(sign[dash:])
```

### 答案

```python
sign = input()
dash = sign.find("-")
print(sign[:dash])
print(sign[dash + 1:])
```

### 检查

```python
cases([(["2号线-江汉路"], "2号线\n江汉路"), (["1号线-人民广场"], "1号线\n人民广场"), (["10号线-机场"], "10号线\n机场")])
```

### 提示

dash 是横杠自己的位置，sign[dash:] 会把横杠也切进去。站名从横杠后面一个开始：sign[dash + 1:]。

### 卡片

`s[at + 1:]` 取某个符号后面的部分，不带符号本身

## 倒过来读

### 讲解

切片还能写第三个数，叫步长：`s[::2]` 隔一个取一个，`s[::-1]` 把整个字符串倒过来。

`==` 比较两个值是否相等，结果是 True 或 False，可以直接 print。

### 例子

```python
s = "abcdef"
print(s[::2])
print(s[::-1])
print("abc" == "abc", "abc" == "ABC")
```

### 任务

读入一个单词，判断它是不是回文（正着读和倒着读一样，不分大小写），输出 True 或 False。

### 输入

```text
level
```

### 初始代码

```python
word = input()
# 在下面写代码
```

### 答案

```python
word = input().lower()
print(word == word[::-1])
```

### 检查

```python
cases([(["level"], "True"), (["Python"], "False"), (["Racecar"], "True"), (["ab"], "False")])
```

### 提示

先统一成小写，再和 word[::-1] 比较。

### 卡片

`s[::-1]` 倒过来 · `s[::2]` 隔一个取一个 · `==` 比较是否相等
