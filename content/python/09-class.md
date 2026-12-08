---
title: 类与对象
intro: 自己造一种数据类型：类、方法、继承。
---

## 第一个类

### 讲解

类就是“自己定义的数据类型”，把数据（属性）和操作（方法）放在一起。

`__init__` 在创建对象时自动运行，用来设置属性；每个方法的第一个参数 `self` 指向对象自己，所以写 `self.name = name` 就把数据存进了对象。用 `类名(参数)` 创建对象。

### 例子

```python
class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        return self.name + "：汪！"

d = Dog("旺财")
print(d.name)
print(d.bark())
```

### 任务

写类 `Rectangle`：创建时传入宽和高，存成属性 `w`、`h`。方法 `area()` 返回面积，`perimeter()` 返回周长，`is_square()` 返回它是不是正方形（True / False）。

### 初始代码

```python
class Rectangle:
    def __init__(self, w, h):
        # 把 w、h 存成属性
        pass

    # 在下面写 area、perimeter、is_square
```

### 答案

```python
class Rectangle:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h

    def perimeter(self):
        return 2 * (self.w + self.h)

    def is_square(self):
        return self.w == self.h
```

### 检查

```python
R = cls("Rectangle")
r = R(3, 4)
same(getattr(r, "w", None), 3, "Rectangle(3, 4).w")
same(getattr(r, "h", None), 4, "Rectangle(3, 4).h")
same(r.area(), 12, "Rectangle(3, 4).area()")
same(r.perimeter(), 14, "Rectangle(3, 4).perimeter()")
same(r.is_square(), False, "Rectangle(3, 4).is_square()")
same(R(5, 5).is_square(), True, "Rectangle(5, 5).is_square()")
```

### 提示

__init__ 里写 self.w = w、self.h = h；每个方法都以 self 作第一个参数，用 self.w 取值。

### 卡片

`class 名字:` 定义一个类 · `对象 = 类名(参数)` 创建对象
`def __init__(self, ...):` 创建对象时自动运行
`self.属性 = 值` 把数据存进对象，方法的第一个参数都是 `self`

## 会记账的对象

### 讲解

对象会“记住”自己的状态，方法可以修改它，比如存钱让余额变多。

`__str__` 是一个特殊方法，它决定 `print(对象)` 或 `str(对象)` 显示什么。前后两个下划线的方法都有特殊用途，Python 会在特定时候自动调用它们。

### 例子

```python
class Counter:
    def __init__(self):
        self.n = 0

    def add(self):
        self.n += 1

    def __str__(self):
        return f"计数器：{self.n}"

c = Counter()
c.add()
c.add()
print(c)
```

### 任务

写类 `Account(owner, balance=0)`，属性名用 `owner` 和 `balance`：

- `deposit(x)` 存钱，返回新余额
- `withdraw(x)` 取钱，返回新余额；余额不够时抛出 ValueError，余额保持不变
- `str(账户)` 返回 `小明的账户，余额 100 元` 这样的格式

### 初始代码

```python
class Account:
    def __init__(self, owner, balance=0):
        pass
```

### 答案

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, x):
        self.balance += x
        return self.balance

    def withdraw(self, x):
        if x > self.balance:
            raise ValueError("余额不足")
        self.balance -= x
        return self.balance

    def __str__(self):
        return f"{self.owner}的账户，余额 {self.balance} 元"
```

### 检查

```python
A = cls("Account")
a = A("小明")
same(getattr(a, "balance", None), 0, 'Account("小明").balance')
same(a.deposit(100), 100, "存 100 之后 deposit 的返回值")
same(a.withdraw(30), 70, "取 30 之后 withdraw 的返回值")
raises_call(ValueError, lambda: a.withdraw(1000), "余额不足时 withdraw(1000)")
same(a.balance, 70, "取款失败后的余额")
same(str(a), "小明的账户，余额 70 元", "str(账户)")
same(A("小红", 50).balance, 50, 'Account("小红", 50).balance')
```

### 提示

withdraw 里先判断 x > self.balance 就 raise，判断通过再扣钱。__str__ 用 f-string，逗号是中文逗号。

### 卡片

方法里改 `self.属性`，对象就记住了新状态
`def __str__(self):` 返回的文字就是 `print(对象)` 显示的内容

## 继承

### 讲解

`class 子类(父类):` 让子类自动拥有父类的全部方法，还可以**重写**同名方法换成自己的实现。

不同子类对同一个方法给出不同实现，调用的人不用关心对象具体是哪一类，统一调用就行，这叫多态。

### 例子

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "……"

    def intro(self):
        return f"{self.name} 说 {self.speak()}"

class Cat(Animal):
    def speak(self):
        return "喵"

print(Cat("咪咪").intro())
print(Animal("某物").intro())
```

### 任务

已经有父类 `Shape`。写两个子类：`Circle(r)` 的面积是 `3.14 * r * r`，`Square(a)` 的面积是 `a * a`，都重写 `area()`。再写函数 `total_area(shapes)`，返回列表里所有图形面积之和。

### 初始代码

```python
class Shape:
    name = "图形"

    def area(self):
        return 0

    def describe(self):
        return f"{self.name}，面积 {self.area()}"

# 在下面写 Circle、Square 和 total_area
```

### 答案

```python
class Shape:
    name = "图形"

    def area(self):
        return 0

    def describe(self):
        return f"{self.name}，面积 {self.area()}"


class Circle(Shape):
    name = "圆"

    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.14 * self.r * self.r


class Square(Shape):
    name = "正方形"

    def __init__(self, a):
        self.a = a

    def area(self):
        return self.a * self.a


def total_area(shapes):
    return sum(s.area() for s in shapes)
```

### 检查

```python
C = cls("Circle")
S = cls("Square")
Sh = cls("Shape")
expect(issubclass(C, Sh) and issubclass(S, Sh), "Circle 和 Square 都要继承 Shape：class Circle(Shape):")
same(round(C(2).area(), 2), 12.56, "Circle(2).area()")
same(S(3).area(), 9, "Square(3).area()")
t = func("total_area")
same(round(t([C(1), S(2), Sh()]), 2), 7.14, "total_area([Circle(1), Square(2), Shape()])")
same(t([]), 0, "total_area([])")
```

### 提示

class Circle(Shape): 里写 __init__(self, r) 存 self.r，再写 area。total_area 里遍历累加 s.area()。

### 卡片

`class 子类(父类):` 子类自动拥有父类的全部方法
子类里写同名方法就会替换父类的（重写）

## 类属性和实例属性
type: quiz

### 讲解

写在 class 里、方法外面的变量叫**类属性**，所有对象共用这一份，比如上一关 `Shape` 里的 `name = "图形"`。用 `self.名字 = 值` 存在某个对象身上的叫**实例属性**，只属于这一个对象。

读 `对象.名字` 时，Python 先在对象自己身上找，找不到再去类里找。

### 代码

```python
class Cup:
    size = "中杯"

a = Cup()
b = Cup()
a.size = "大杯"
print(a.size, b.size, Cup.size)
```

### 问题

这段代码会输出什么？

### 选项

- `大杯 大杯 大杯`
- [x] `大杯 中杯 中杯`
- `大杯 中杯 大杯`
- `中杯 中杯 中杯`

### 解释

`a.size = "大杯"` 是在对象 a 身上新存了一个实例属性，类里的 `size` 没有被改。读 `a.size` 时先找到 a 自己的“大杯”；b 身上没有 size，就去类里拿到“中杯”；`Cup.size` 直接读类属性，也是“中杯”。

### 卡片

class 里、方法外的变量是类属性，所有对象共用
`self.名字 = 值` 是实例属性，只属于这一个对象

## 大家共用一个购物袋
type: fix

### 讲解

上一关说过，类属性是所有对象共用的。如果类属性是一个列表，再用 `self.items.append(...)` 往里加东西，改的就是那个共用的列表，每个对象都会“看到”别人加的东西。

每个对象要有自己的列表，就得在 `__init__` 里写 `self.items = []`，创建一个对象就新建一个列表。

### 例子

```python
class Box:
    def __init__(self):
        self.things = []

x = Box()
y = Box()
x.things.append("书")
print(x.things, y.things)
```

### 任务

`Bag` 是超市的购物袋：`add(东西)` 往自己的袋子里放东西，`show()` 返回 `小明的袋子：牛奶` 这样的文字，多样东西用中文顿号 `、` 隔开。

现在小明只放了牛奶、小红只放了面包，运行出来两个人的袋子里都是 `牛奶、面包`。把它修好，让每个袋子各装各的。

### 初始代码

```python
class Bag:
    items = []

    def __init__(self, owner):
        self.owner = owner

    def add(self, thing):
        self.items.append(thing)

    def show(self):
        return f"{self.owner}的袋子：{'、'.join(self.items)}"


a = Bag("小明")
b = Bag("小红")
a.add("牛奶")
b.add("面包")
print(a.show())
print(b.show())
```

### 答案

```python
class Bag:
    def __init__(self, owner):
        self.owner = owner
        self.items = []

    def add(self, thing):
        self.items.append(thing)

    def show(self):
        return f"{self.owner}的袋子：{'、'.join(self.items)}"


a = Bag("小明")
b = Bag("小红")
a.add("牛奶")
b.add("面包")
print(a.show())
print(b.show())
```

### 检查

```python
out_is("小明的袋子：牛奶\n小红的袋子：面包")
B = cls("Bag")
x = B("甲")
y = B("乙")
x.add("苹果")
x.add("香蕉")
same(y.items, [], "新建的袋子乙，在甲放了东西之后的 items")
same(x.items, ["苹果", "香蕉"], "袋子甲的 items")
same(x.show(), "甲的袋子：苹果、香蕉", "袋子甲的 show()")
```

### 提示

items = [] 写在 class 下面，是所有袋子共用的一个列表。把它挪进 __init__，写成 self.items = []。

### 卡片

列表、字典这类会被修改的数据，不要放在类属性里共用
在 `__init__` 里写 `self.items = []`，每个对象各有一份

## 栈：括号配对

### 讲解

栈是“后进先出”的结构，就像一摞盘子：最后放上去的最先拿走。用类把列表包起来，只开放 push / pop 这几个操作，就能保证它总是被正确使用。

`__len__` 让 `len(对象)` 可以用。括号配对是栈的经典应用：遇到左括号就压进栈，遇到右括号就弹出栈顶，看是否是配对的那一个。

### 例子

```python
s = []
s.append(1)
s.append(2)
print(s.pop(), s)
print(s[-1])
```

### 任务

写类 `Stack`，有 `push(x)`、`pop()`（空栈时抛出 IndexError）、`peek()`（看栈顶但不弹出）、`is_empty()`、`__len__`。

再用它写函数 `balanced(s)`：判断字符串里的 `()[]{}` 是否正确配对，其他字符忽略。

### 初始代码

```python
class Stack:
    def __init__(self):
        self.items = []


def balanced(s):
    pass
```

### 答案

```python
class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        if not self.items:
            raise IndexError("栈是空的")
        return self.items.pop()

    def peek(self):
        return self.items[-1]

    def is_empty(self):
        return len(self.items) == 0

    def __len__(self):
        return len(self.items)


def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    st = Stack()
    for ch in s:
        if ch in "([{":
            st.push(ch)
        elif ch in pairs:
            if st.is_empty() or st.pop() != pairs[ch]:
                return False
    return st.is_empty()
```

### 检查

```python
St = cls("Stack")
s = St()
same(s.is_empty(), True, "新栈的 is_empty()")
s.push(1)
s.push(2)
same(len(s), 2, "push 两次后的 len(栈)")
same(s.peek(), 2, "peek()")
same(len(s), 2, "peek 之后的 len(栈)")
same(s.pop(), 2, "第一次 pop()")
same(s.pop(), 1, "第二次 pop()")
raises_call(IndexError, lambda: s.pop(), "空栈 pop()")
for t, v in [("([]{})", True), ("([)]", False), ("((", False), ("", True), ("a(b)c]", False), ("{[()()]}", True), (")(", False)]:
    eq("balanced", (t,), v)
```

### 提示

用字典 {")": "(", "]": "[", "}": "{"} 记住配对。遇到右括号时，栈空或弹出的不配对就 return False；最后栈必须是空的。

### 卡片

栈：后进先出，`append` 压进去、`pop()` 取最上面的
`def __len__(self):` 让 `len(对象)` 能用
