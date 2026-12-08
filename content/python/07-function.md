---
title: 函数
intro: 把代码打包反复用：参数、返回值、lambda、递归。
---

## 定义函数

### 讲解

函数把一段代码打包起来，可以反复调用。`def 名字(参数):` 定义，缩进里写函数体，`return` 把结果交回给调用的地方。

注意区分：`print` 只是显示在屏幕上，`return` 才是“交出结果”，让别的代码能接着用。从这一章开始，检查器会直接调用你的函数，看它 return 了什么。

### 例子

```python
def area(w, h):
    return w * h

print(area(3, 4))
x = area(2, 5) + 1
print(x)
```

### 任务

写函数 `bmi(weight, height)`：体重单位千克、身高单位米，返回 BMI（体重 ÷ 身高的平方），用 `round(值, 1)` 保留 1 位小数。

### 初始代码

```python
def bmi(weight, height):
    # 在这里写，记得 return
    pass

print(bmi(70, 1.75))
```

### 答案

```python
def bmi(weight, height):
    return round(weight / height ** 2, 1)

print(bmi(70, 1.75))
```

### 检查

```python
eq("bmi", (70, 1.75), 22.9)
eq("bmi", (50, 1.6), 19.5)
eq("bmi", (90, 1.8), 27.8)
```

### 提示

return round(weight / height ** 2, 1)

### 卡片

`def 名字(参数):` 定义函数 · `return 值` 把结果交回去
`print` 只是显示，`return` 才能让别的代码接着用

## 忘了 return 会怎样
type: quiz

### 代码

```python
def add(a, b):
    print(a + b)

result = add(2, 3)
print(result)
```

### 问题

这段代码会输出什么？

### 选项

- `5\n5`
- [x] `5\nNone`
- `5`
- `None`

### 解释

`add` 里只有 `print`，没有 `return`。调用它时屏幕上会显示 5，但函数什么也没交回来。没写 return 的函数，交回的是 `None`（Python 里表示“什么都没有”的值），所以 `result` 是 None。

### 卡片

函数没写 `return`，调用结果就是 `None`

## 积分对不上
type: fix

### 讲解

函数里用 `print` 显示结果，看起来像是“算出来了”，可调用它的地方拿到的是 `None`。拿 `None` 去做加法，就会报 TypeError。

函数的结果要给别人用，就得 `return`。

### 任务

奶茶店的会员积分规则：消费每满 10 元积 1 分，单笔满 100 元积分翻倍。`points(money)` 应该返回一笔消费能积几分。

程序最后应该只输出一行 `今天一共攒了 27 分`，可现在先冒出两个数字，然后报 TypeError。把它修好。

### 初始代码

```python
def points(money):
    p = money // 10
    if money >= 100:
        p = p * 2
    print(p)

today = points(35) + points(120)
print("今天一共攒了", today, "分")
```

### 答案

```python
def points(money):
    p = money // 10
    if money >= 100:
        p = p * 2
    return p

today = points(35) + points(120)
print("今天一共攒了", today, "分")
```

### 检查

```python
eq("points", (35,), 3)
eq("points", (120,), 24)
eq("points", (9,), 0)
eq("points", (100,), 20)
out_is("今天一共攒了 27 分")
```

### 提示

points 里算好了 p，却只是 print 出来，没有交回去。把 print(p) 改成 return p。

### 卡片

结果要给别的代码用，就 `return`，别只 `print`

## 默认参数

### 讲解

参数可以有默认值：`def f(x, n=2):`，调用时不传 n 就用 2。

调用时还可以写出参数名：`f(3, n=5)`，这叫关键字参数，代码一看就懂。有默认值的参数要排在没有默认值的后面。

### 例子

```python
def power(x, n=2):
    return x ** n

print(power(3))
print(power(2, n=10))
```

### 任务

写函数 `price(amount, discount=1.0, vip=False)`：先乘上折扣 discount；如果是 vip，再打 9 折。返回结果，用 round 保留 2 位小数。

### 初始代码

```python
def price(amount, discount=1.0, vip=False):
    pass

print(price(100, 0.8, vip=True))
```

### 答案

```python
def price(amount, discount=1.0, vip=False):
    p = amount * discount
    if vip:
        p *= 0.9
    return round(p, 2)

print(price(100, 0.8, vip=True))
```

### 检查

```python
eq("price", (100,), 100)
eq("price", (100, 0.8), 80)
eq("price", (100,), 90, {"vip": True})
eq("price", (59.9, 0.75), 40.43, {"vip": True})
```

### 提示

p = amount * discount；if vip: p *= 0.9；return round(p, 2)。

### 卡片

`def f(x, n=2):` 不传 n 就用 2 · `f(3, n=5)` 写出参数名来传
有默认值的参数放在后面

## 默认值是一个列表
type: quiz

### 代码

```python
def add_item(item, cart=[]):
    cart.append(item)
    return cart

print(add_item("牛奶"))
print(add_item("面包"))
```

### 问题

两次调用都没传 `cart`，想着每次都从一个空购物车开始。这段代码会输出什么？

### 选项

- `['牛奶']\n['面包']`
- [x] `['牛奶']\n['牛奶', '面包']`
- `['面包']\n['牛奶', '面包']`

### 解释

默认值只在定义函数的那一刻创建**一次**，之后每次调用用的都是同一个列表。第一次往里放了牛奶，第二次接着往同一个列表里放面包。

所以默认值不要用列表、字典这类能修改的东西。常见写法是 `cart=None`，函数里再写 `if cart is None: cart = []`，这样每次调用都会新建一个空列表。

### 卡片

默认值只创建一次，别用 `[]` `{}` 当默认值
改用 `cart=None`，函数里 `if cart is None: cart = []`

## 返回多个值

### 讲解

`return a, b` 其实返回的是一个元组。调用时可以直接解包：`lo, hi = f()`。

这让函数能一次交出好几个相关的结果，比如商和余数、最小值和最大值。

### 例子

```python
def div_mod(a, b):
    return a // b, a % b

q, r = div_mod(17, 5)
print(q, r)
print(div_mod(9, 2))
```

### 任务

写函数 `stats(nums)`，返回 `(最小值, 最大值, 平均值)`，平均值用 round 保留 2 位小数。

### 初始代码

```python
def stats(nums):
    pass

print(stats([3, 1, 4, 1, 5]))
```

### 答案

```python
def stats(nums):
    return min(nums), max(nums), round(sum(nums) / len(nums), 2)

print(stats([3, 1, 4, 1, 5]))
```

### 检查

```python
eq("stats", ([3, 1, 4, 1, 5],), (1, 5, 2.8))
eq("stats", ([10],), (10, 10, 10))
eq("stats", ([1, 2],), (1, 2, 1.5))
```

### 提示

return min(nums), max(nums), round(sum(nums) / len(nums), 2)

### 卡片

`return a, b` 交回一个元组 · `x, y = f()` 接住并解包

## 任意个参数

### 讲解

`*args` 接收任意多个位置参数，打包成一个元组；`**kwargs` 接收任意多个关键字参数，打包成一个字典。名字可以随便起，关键是星号。

写在 `*args` 后面的参数只能用关键字传，比如 `def f(*nums, tax=0)` 里的 tax。

### 例子

```python
def show(*args, **kwargs):
    print(args)
    print(kwargs)

show(1, 2, name="小明")
```

### 任务

写函数 `total(*nums, tax=0)`：把传进来的所有数加起来，再乘以 `(1 + tax)`，返回用 round 保留 2 位小数的结果。一个数都没传时返回 0。

### 初始代码

```python
def total(*nums, tax=0):
    pass

print(total(100, 50, tax=0.1))
```

### 答案

```python
def total(*nums, tax=0):
    return round(sum(nums) * (1 + tax), 2)

print(total(100, 50, tax=0.1))
```

### 检查

```python
eq("total", (1, 2, 3), 6)
eq("total", (), 0)
eq("total", (100, 50), 165, {"tax": 0.1})
eq("total", (10,), 10.5, {"tax": 0.05})
```

### 提示

nums 是元组，sum(nums) 直接能用；空元组的和是 0。

### 卡片

`*args` 收任意多个参数，是元组 · `**kwargs` 收关键字参数，是字典
写在 `*args` 后面的参数只能用关键字传

## lambda 和排序 key

### 讲解

`lambda 参数: 表达式` 是一行写完的小函数，最常配合 `sorted`、`max`、`min` 的 `key` 使用。

key 返回元组时会依次比较：`key=lambda s: (-s[1], s[0])` 表示先按第 2 项从大到小（取负号），再按第 1 项从小到大。另外，`map(f, 列表)` 对每个元素调用 f，`filter(f, 列表)` 留下让 f 为真的元素。

### 例子

```python
pts = [(1, 5), (3, 2), (2, 5)]
print(sorted(pts, key=lambda p: p[1]))
print(sorted(pts, key=lambda p: (-p[1], p[0])))
print(list(map(lambda x: x * 10, [1, 2])))
print(list(filter(lambda x: x > 1, [1, 2, 3])))
```

### 任务

写函数 `rank(students)`，students 是 `(名字, 分数)` 元组组成的列表。返回名字列表：分数高的在前，分数相同的按名字字母顺序。

### 初始代码

```python
def rank(students):
    pass

print(rank([("Bob", 90), ("Amy", 95), ("Cat", 90)]))
```

### 答案

```python
def rank(students):
    ordered = sorted(students, key=lambda s: (-s[1], s[0]))
    return [name for name, score in ordered]

print(rank([("Bob", 90), ("Amy", 95), ("Cat", 90)]))
```

### 检查

```python
eq("rank", ([("Bob", 90), ("Amy", 95), ("Cat", 90), ("Dan", 60)],), ["Amy", "Bob", "Cat", "Dan"])
eq("rank", ([],), [])
eq("rank", ([("Zed", 80), ("Abe", 80)],), ["Abe", "Zed"])
```

### 提示

sorted(students, key=lambda s: (-s[1], s[0]))，再用推导式取出名字。

### 卡片

`lambda x: 表达式` 一行的小函数
`key=lambda s: (-s[1], s[0])` 先按第 2 项从大到小，再按第 1 项从小到大

## 递归

### 讲解

函数可以调用自己，这叫递归。写递归要抓住两点：一个**不再调用自己的结束条件**；每次调用都让问题**变小一点**。

比如阶乘：n! = n × (n-1)!，而 0! = 1。直接翻译成代码就行。

### 例子

```python
def countdown(n):
    if n == 0:
        print("发射！")
        return
    print(n)
    countdown(n - 1)

countdown(3)
```

### 任务

用递归写 `fact(n)`，返回 n 的阶乘。`fact(0)` 是 1。

### 初始代码

```python
def fact(n):
    pass

print(fact(5))
```

### 答案

```python
def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)

print(fact(5))
```

### 检查

```python
eq("fact", (0,), 1)
eq("fact", (1,), 1)
eq("fact", (5,), 120)
eq("fact", (10,), 3628800)
calls_self("fact")
```

### 提示

if n == 0: return 1；否则 return n * fact(n - 1)。

### 卡片

递归：函数调用自己
要有结束条件，每次调用让问题变小一点

## 挑战：拍平套娃

### 讲解

递归特别适合处理“套娃”结构：列表里有列表，列表里还有列表，你不知道有几层。

`isinstance(x, list)` 判断 x 是不是列表。思路：遍历每个元素，是列表就递归拍平后整体加进结果，不是就直接加。`a.extend(b)` 把列表 b 的元素全加进 a。

### 例子

```python
print(isinstance([1], list), isinstance(1, list))
a = [1]
a.extend([2, 3])
print(a)
```

### 任务

写 `flatten(lst)`，把任意层嵌套的列表拍平成一层。比如 `[1, [2, [3, 4]], 5]` 变成 `[1, 2, 3, 4, 5]`。

### 初始代码

```python
def flatten(lst):
    pass

print(flatten([1, [2, [3, 4]], 5]))
```

### 答案

```python
def flatten(lst):
    result = []
    for x in lst:
        if isinstance(x, list):
            result.extend(flatten(x))
        else:
            result.append(x)
    return result

print(flatten([1, [2, [3, 4]], 5]))
```

### 检查

```python
eq("flatten", ([1, [2, [3, 4]], 5],), [1, 2, 3, 4, 5])
eq("flatten", ([],), [])
eq("flatten", ([[[]]],), [])
eq("flatten", ([[1], [2, [3, [4, [5]]]]],), [1, 2, 3, 4, 5])
eq("flatten", (["a", ["b"]],), ["a", "b"])
```

### 提示

result = []；遍历 x：是列表就 result.extend(flatten(x))，否则 result.append(x)。

### 卡片

`isinstance(x, list)` x 是不是列表 · `a.extend(b)` 把 b 的元素全加进 a

## 综合：外卖满减

### 讲解

一个函数可以调用另一个函数。把“算满减”单独写成一个函数，结账函数里直接用它，每个函数只管一件事，出了问题也好查。

### 例子

```python
def tax(money):
    return money * 0.1

def with_tax(money):
    return money + tax(money)

print(with_tax(200))
```

### 任务

外卖平台的满减规则：菜价合计满 50 元减 12 元，满 30 元减 5 元，不满 30 元不减。满减只看菜价，不算配送费。写两个函数：

- `discount(food)`：food 是菜价合计，返回能减多少钱。
- `checkout(prices, delivery=3)`：prices 是每道菜的价格列表，delivery 是配送费，默认 3 元。返回实付金额 = 菜价合计 − 满减 + 配送费，用 round 保留 2 位小数。`checkout` 里要调用 `discount`。

### 初始代码

```python
def discount(food):
    pass

def checkout(prices, delivery=3):
    pass

print(checkout([18, 15]))
```

### 答案

```python
def discount(food):
    if food >= 50:
        return 12
    if food >= 30:
        return 5
    return 0

def checkout(prices, delivery=3):
    food = sum(prices)
    return round(food - discount(food) + delivery, 2)

print(checkout([18, 15]))
```

### 检查

```python
eq("discount", (29.9,), 0)
eq("discount", (30,), 5)
eq("discount", (49.5,), 5)
eq("discount", (50,), 12)
eq("checkout", ([12, 15],), 30)
eq("checkout", ([18, 15],), 31)
eq("checkout", ([28.5, 22],), 41.5)
eq("checkout", ([30],), 25, {"delivery": 0})
expect(SRC.count("discount(") >= 2, "checkout 里要调用 discount(...) 来算满减，别把规则再写一遍。")
```

### 提示

discount 里先判断 food >= 50，再判断 food >= 30，顺序反了的话满 50 也只会减 5。checkout 里先 food = sum(prices)，再 return round(food - discount(food) + delivery, 2)。

### 卡片

函数里可以调用别的函数，一个函数只管一件事
多档判断先写条件最严的那档
