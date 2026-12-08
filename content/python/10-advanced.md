---
title: 进阶工具
intro: Python 的进阶好用工具：标准库、生成器、装饰器。
---

## 标准库

### 讲解

`import 模块名` 就能用 Python 自带的大量工具，不用自己从头写。`math` 有数学函数，`random` 生成随机数，`collections.Counter` 专门用来计数。

`from 模块 import 名字` 可以只导入需要的那个。`Counter(列表).most_common(n)` 直接给出出现最多的前 n 个，次数相同时按第一次出现的顺序。

### 例子

```python
import math
from collections import Counter

print(math.sqrt(16), round(math.pi, 4))
c = Counter("mississippi")
print(c["s"])
print(c.most_common(2))
```

### 任务

写 `top_words(text, n)`：把 text 转成小写、按空格切开，返回出现最多的 n 个 `(单词, 次数)` 组成的列表。

### 初始代码

```python
def top_words(text, n):
    pass

print(top_words("a b a c b a", 2))
```

### 答案

```python
from collections import Counter


def top_words(text, n):
    return Counter(text.lower().split()).most_common(n)

print(top_words("a b a c b a", 2))
```

### 检查

```python
eq("top_words", ("a b a c b a", 2), [("a", 3), ("b", 2)])
eq("top_words", ("The the THE cat", 1), [("the", 3)])
eq("top_words", ("x y z", 5), [("x", 1), ("y", 1), ("z", 1)])
```

### 提示

from collections import Counter，然后 return Counter(text.lower().split()).most_common(n)。

### 卡片

`import 模块` 导入整个模块 · `from 模块 import 名字` 只导入一个
`Counter(列表).most_common(n)` 出现最多的前 n 个

## 生成器

### 讲解

函数里用 `yield` 代替 `return`，它就变成了生成器：每次只交出一个值，然后暂停，等下次有人要时再从暂停的地方继续。

它不用一次把所有结果放进内存，甚至可以无限地产出下去。`next(g)` 取下一个值，`for` 循环会一直取到它结束。

### 例子

```python
def count_up(n):
    i = 1
    while i <= n:
        yield i
        i += 1

for x in count_up(3):
    print(x)
g = count_up(2)
print(next(g), next(g))
```

### 任务

写生成器 `fib_gen()`，无限地依次产出斐波那契数列 0, 1, 1, 2, 3, 5, 8……再写函数 `first_n(n)`，用 fib_gen 返回前 n 个数组成的列表。

### 初始代码

```python
def fib_gen():
    # 用 yield
    pass


def first_n(n):
    pass
```

### 答案

```python
def fib_gen():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b


def first_n(n):
    g = fib_gen()
    return [next(g) for _ in range(n)]
```

### 检查

```python
import inspect
expect(inspect.isgeneratorfunction(func("fib_gen")), "fib_gen 里要用 yield，让它成为生成器。")
eq("first_n", (10,), [0, 1, 1, 2, 3, 5, 8, 13, 21, 34])
eq("first_n", (0,), [])
g = func("fib_gen")()
vals = [next(g) for _ in range(30)]
same(vals[-1], 514229, "fib_gen 产出的第 30 个数")
```

### 提示

a, b = 0, 1；while True: yield a；a, b = b, a + b。first_n 里 g = fib_gen()，调用 n 次 next(g)。

### 卡片

函数里用 `yield 值` 就成了生成器：交出一个值，然后暂停
`next(g)` 取下一个值 · `for x in g` 一直取到结束

## 生成器只能走一遍
type: quiz

### 讲解

生成器像一卷只能往前放的磁带：每取一个值就往前走一格，走到头就结束了，不会自己倒回去。

`list(生成器)` 会一口气把剩下的值全取出来。想再来一遍，要重新调用一次生成器函数，得到一个新的生成器。

### 代码

```python
def evens(n):
    for i in range(0, n, 2):
        yield i

g = evens(7)
print(list(g))
print(list(g))
```

### 问题

这段代码会输出什么？

### 选项

- `[0, 2, 4, 6]\n[0, 2, 4, 6]`
- [x] `[0, 2, 4, 6]\n[]`
- `[0, 2, 4, 6]\nNone`
- `[0, 2, 4, 6]\n[6]`

### 解释

第一次 `list(g)` 已经把 0、2、4、6 全取走了，g 走到了头。第二次再取，一个值也没有了，得到空列表 `[]`。要重新数一遍，写 `list(evens(7))`。

### 卡片

生成器只能遍历一次，取完就空了
要重来就重新调用函数：`g = evens(7)`

## 装饰器

### 讲解

在 Python 里函数也是对象：可以当参数传，也可以当返回值返回，还能挂属性。

装饰器就是“接收一个函数、返回一个增强版函数”的函数。`@装饰器` 写在 def 上面，等于 `f = 装饰器(f)`。里面的 `wrapper(*args, **kwargs)` 负责把参数原样转交给原函数。

### 例子

```python
def shout(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@shout
def hello(name):
    return "hi " + name

print(hello("tom"))
```

### 任务

写装饰器 `count_calls`：被装饰的函数有一个 `calls` 属性，初始是 0，每被调用一次加 1，并且照常返回原函数的结果。

### 初始代码

```python
def count_calls(func):
    # 在这里写
    pass


@count_calls
def add(a, b):
    return a + b

add(1, 2)
add(3, 4)
print(add.calls)  # 应该是 2
```

### 答案

```python
def count_calls(func):
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper


@count_calls
def add(a, b):
    return a + b

add(1, 2)
add(3, 4)
print(add.calls)
```

### 检查

```python
dec = func("count_calls")
def sq(x):
    return x * x
sq = dec(sq)
expect(callable(sq), "count_calls 要返回一个函数（通常是里面的 wrapper）。")
same(getattr(sq, "calls", None), 0, "刚装饰完的 calls")
same(sq(3), 9, "被装饰的 sq(3) 的返回值")
sq(4)
same(sq.calls, 2, "调用两次后的 calls")
def kw(a, b=1):
    return a - b
kw = dec(kw)
same(kw(5, b=2), 3, "带关键字参数调用 kw(5, b=2)")
```

### 提示

在 count_calls 里定义 wrapper(*args, **kwargs)：先 wrapper.calls += 1，再 return func(*args, **kwargs)。定义完设 wrapper.calls = 0，最后 return wrapper。

### 卡片

`@装饰器` 写在 def 上面，等于 `f = 装饰器(f)`
`def wrapper(*args, **kwargs): return func(*args, **kwargs)` 原样转交参数

## 装饰器忘了交回函数
type: fix

### 讲解

装饰器里有两个 return，各管一件事，少一个都不行：

- `wrapper` 里的 `return func(*args, **kwargs)`：把原函数算出的结果交回去
- 装饰器最后的 `return wrapper`：把增强版函数交回去。忘了它，装饰器就返回 None，被装饰的名字变成了 None，一调用就报错

### 例子

```python
def twice(func):
    def wrapper(*args, **kwargs):
        func(*args, **kwargs)
        return func(*args, **kwargs)
    return wrapper

@twice
def hi():
    print("嗨")
    return "完"

print(hi())
```

### 任务

装饰器 `log_call` 本来该做的事：被装饰的函数每次被调用时，先输出一行 `调用 函数名`，然后照常返回原函数的结果。

现在运行会报错 `'NoneType' object is not callable`。把装饰器修好，让程序输出两行：`调用 add` 和 `5`。

### 初始代码

```python
def log_call(func):
    def wrapper(*args, **kwargs):
        print("调用", func.__name__)
        func(*args, **kwargs)


@log_call
def add(a, b):
    return a + b


print(add(2, 3))
```

### 答案

```python
def log_call(func):
    def wrapper(*args, **kwargs):
        print("调用", func.__name__)
        return func(*args, **kwargs)
    return wrapper


@log_call
def add(a, b):
    return a + b


print(add(2, 3))
```

### 检查

```python
out_is("调用 add\n5")
dec = func("log_call")
def mul(a, b=2):
    return a * b
m = dec(mul)
expect(callable(m), "log_call 最后要 return wrapper，把增强版函数交回去。")
same(m(3, 4), 12, "被装饰的 mul(3, 4) 的返回值")
same(m(5, b=3), 15, "被装饰的 mul(5, b=3) 的返回值")
```

### 提示

有两处要补：一是 log_call 的最后一行（和 def wrapper 对齐）加 return wrapper；二是 wrapper 里调用原函数的那一行前面加上 return，不然结果是 None。

### 卡片

装饰器最后一定要 `return wrapper`
`wrapper` 里要 `return func(*args, **kwargs)`，结果才交得回去

## 更多推导式

### 讲解

除了列表推导式，还有字典推导式 `{k: v for ...}` 和集合推导式 `{x for ...}`。

`any(...)` 只要有一个为真就是 True，`all(...)` 全部为真才是 True（空的时候是 True）。括号里可以直接写生成器表达式，比如 `all(x > 0 for x in nums)`。

### 例子

```python
words = ["apple", "kiwi", "fig"]
print({w: len(w) for w in words})
print({len(w) for w in words} == {3, 4, 5})
print(any(len(w) > 4 for w in words), all(len(w) > 3 for w in words))
```

### 任务

写三个函数：

- `invert(d)`：用字典推导式把键和值对调
- `group_by_len(words)`：返回字典 `{长度: 这个长度的单词列表}`，列表里保持原来的顺序
- `all_valid(nums)`：判断是不是所有数都在 0 到 100 之间（含两端），空列表返回 True

### 初始代码

```python
def invert(d):
    pass


def group_by_len(words):
    pass


def all_valid(nums):
    pass
```

### 答案

```python
def invert(d):
    return {v: k for k, v in d.items()}


def group_by_len(words):
    groups = {}
    for w in words:
        if len(w) not in groups:
            groups[len(w)] = []
        groups[len(w)].append(w)
    return groups


def all_valid(nums):
    return all(0 <= x <= 100 for x in nums)
```

### 检查

```python
eq("invert", ({"a": 1, "b": 2},), {1: "a", 2: "b"})
eq("group_by_len", (["hi", "yo", "hey", "a"],), {2: ["hi", "yo"], 3: ["hey"], 1: ["a"]})
eq("group_by_len", ([],), {})
eq("all_valid", ([0, 50, 100],), True)
eq("all_valid", ([1, 101],), False)
eq("all_valid", ([],), True)
match(r"\{[^}]*\bfor\b", "invert 要用字典推导式 {v: k for ...}")
```

### 提示

invert：{v: k for k, v in d.items()}；all_valid：all(0 <= x <= 100 for x in nums)。

### 卡片

`{k: v for ...}` 字典推导式 · `{x for ...}` 集合推导式
`any(...)` 有一个为真就是 True · `all(...)` 全部为真才是 True
