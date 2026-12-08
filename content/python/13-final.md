---
title: 毕业挑战
intro: 把学过的全部用上：几道经典面试题。
---

## 两数之和

### 讲解

很多题用两层循环暴力能做，但数据一大就慢得受不了：1 万个数就要比 5000 万次。

用字典记住“见过的数和它的位置”，一遍循环就能找到答案。这种“用空间换时间”的思路是面试的常客。

### 例子

```python
seen = {}
for i, x in enumerate([5, 7, 5]):
    if x in seen:
        print(x, "之前出现在", seen[x])
    seen[x] = i
```

### 任务

写 `two_sum(nums, target)`：返回两个**不同位置**的下标 `[i, j]`（i < j），使得 `nums[i] + nums[j] == target`。有多组时返回 j 最小的那组（j 相同就取 i 最小的）；找不到返回 `None`。

检查里有一个 2 万个数的列表，两层循环会超时。

### 初始代码

```python
def two_sum(nums, target):
    pass
```

### 答案

```python
def two_sum(nums, target):
    seen = {}
    for j, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], j]
        if x not in seen:
            seen[x] = j
    return None
```

### 检查

```python
eq("two_sum", ([2, 7, 11, 15], 9), [0, 1])
eq("two_sum", ([3, 2, 4], 6), [1, 2])
eq("two_sum", ([3, 3], 6), [0, 1])
eq("two_sum", ([1, 2], 10), None)
eq("two_sum", ([1, 5, 1, 5], 6), [0, 1])
big = list(range(20000))
same(func("two_sum")(big, 39997), [19998, 19999], "2 万个数的大列表")
```

### 提示

遍历到 x 时，看 target - x 是否已经在 seen 里；只在第一次见到 x 时记录它的位置。

### 卡片

用字典记住“见过的值 → 位置”，一遍循环代替两层循环
`if target - x in seen:` 字典查找很快，不用挨个比

## 罗马数字

### 讲解

难题的第一步是把规则拆清楚，再动手写代码。

罗马数字：I=1，V=5，X=10，L=50，C=100，D=500，M=1000。通常从左到右依次相加；但如果一个较小的数字写在较大的左边（比如 IV、IX、XL、CM），这个小数字就要减去。

### 例子

```python
values = {"I": 1, "V": 5, "X": 10}
s = "XIV"
for i, ch in enumerate(s):
    print(i, ch, values[ch])
```

### 任务

写 `roman_to_int(s)`，把罗马数字字符串转成整数。

### 初始代码

```python
def roman_to_int(s):
    pass

print(roman_to_int("MCMXCIV"))
```

### 答案

```python
def roman_to_int(s):
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        v = values[ch]
        if i + 1 < len(s) and values[s[i + 1]] > v:
            total -= v
        else:
            total += v
    return total

print(roman_to_int("MCMXCIV"))
```

### 检查

```python
for s, v in [("III", 3), ("IV", 4), ("IX", 9), ("LVIII", 58), ("MCMXCIV", 1994), ("MMXXVI", 2026), ("XL", 40)]:
    eq("roman_to_int", (s,), v)
```

### 提示

看当前字符的右边一位：右边更大就减，否则加。注意最后一位没有右边，要先判断 i + 1 < len(s)。

### 卡片

先把规则拆清楚再写代码
看右边一位要先判断 `i + 1 < len(s)`，防止下标越界

## 凯撒密码

### 讲解

`ord(字符)` 得到字符的编码，`chr(编码)` 反过来把编码变回字符。`ord("a")` 是 97，`ord("A")` 是 65。

把字母变成 0–25 的位置，加上偏移量，对 26 取余，再变回字母，就实现了“循环移位”。Python 的 `%` 对负数也能得到 0–25 之间的结果。

### 例子

```python
print(ord("a"), ord("z"), chr(98))
print((25 + 3) % 26)
print(-2 % 26)
```

### 任务

写 `caesar(text, shift)`：把每个英文字母向后移 shift 位（z 之后回到 a），保持大小写，其他字符原样不变。shift 可能是负数，也可能大于 26。

### 初始代码

```python
def caesar(text, shift):
    pass

print(caesar("Hello, World!", 5))
```

### 答案

```python
def caesar(text, shift):
    result = ""
    for ch in text:
        if "a" <= ch <= "z":
            result += chr((ord(ch) - 97 + shift) % 26 + 97)
        elif "A" <= ch <= "Z":
            result += chr((ord(ch) - 65 + shift) % 26 + 65)
        else:
            result += ch
    return result

print(caesar("Hello, World!", 5))
```

### 检查

```python
eq("caesar", ("abc", 1), "bcd")
eq("caesar", ("xyz", 3), "abc")
eq("caesar", ("Hello, World!", 5), "Mjqqt, Btwqi!")
eq("caesar", ("Mjqqt", -5), "Hello")
eq("caesar", ("abc", 27), "bcd")
eq("caesar", ("你好 a", 1), "你好 b")
```

### 提示

小写：chr((ord(ch) - 97 + shift) % 26 + 97)；大写把 97 换成 65；其他字符原样加上。

### 卡片

`ord("a")` 字符变编码（97）· `chr(97)` 编码变字符
`(位置 + 偏移) % 26` 循环移位，负数也能取到 0–25

## 成绩簿

### 讲解

最后一组挑战，把类、字典、排序、异常、字符串格式化放在一起，写一个小系统。

先想清楚每个方法要做什么、返回什么，再动手。方法之间可以互相调用，比如 `report()` 可以直接用 `top()` 排好的顺序。

### 例子

```python
scores = {"Bob": 80, "Amy": 95}
for name, s in sorted(scores.items(), key=lambda kv: (-kv[1], kv[0])):
    print(f"{name}: {s}")
```

### 任务

写类 `Gradebook`：

- `add(name, score)`：记录成绩；同一个人再次 add 就覆盖旧成绩；score 不在 0 到 100 之间时抛出 ValueError
- `average()`：返回平均分（round 保留 1 位），没有人时返回 0
- `top(n)`：返回分数最高的 n 个名字（分数相同按名字字母顺序）
- `report()`：返回多行字符串，每行 `名字: 分数`，按 top 的顺序排列

### 初始代码

```python
class Gradebook:
    def __init__(self):
        self.scores = {}
```

### 答案

```python
class Gradebook:
    def __init__(self):
        self.scores = {}

    def add(self, name, score):
        if not 0 <= score <= 100:
            raise ValueError("分数要在 0 到 100 之间")
        self.scores[name] = score

    def average(self):
        if not self.scores:
            return 0
        return round(sum(self.scores.values()) / len(self.scores), 1)

    def top(self, n):
        items = sorted(self.scores.items(), key=lambda kv: (-kv[1], kv[0]))
        return [name for name, s in items[:n]]

    def report(self):
        lines = [f"{name}: {self.scores[name]}" for name in self.top(len(self.scores))]
        return "\n".join(lines)
```

### 检查

```python
G = cls("Gradebook")
g = G()
same(g.average(), 0, "空成绩簿的 average()")
g.add("Bob", 80)
g.add("Amy", 95)
g.add("Cat", 80)
g.add("Bob", 85)
same(g.average(), 86.7, "average()")
same(g.top(2), ["Amy", "Bob"], "top(2)")
same(g.top(10), ["Amy", "Bob", "Cat"], "top(10)")
same(g.report(), "Amy: 95\nBob: 85\nCat: 80", "report()")
raises_call(ValueError, lambda: g.add("Dan", 101), "add(\"Dan\", 101)")
raises_call(ValueError, lambda: g.add("Dan", -1), "add(\"Dan\", -1)")
same(g.top(10), ["Amy", "Bob", "Cat"], "添加失败后的 top(10)")
```

### 提示

用字典 self.scores 存；top 用 sorted 加 key=lambda kv: (-kv[1], kv[0])；report 用 "\n".join(...)。

### 卡片

`sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))` 先按值从大到小，再按键排
方法之间可以互相调用：`self.top(n)`

## 二维列表的陷阱
type: quiz

### 讲解

下一关要建一个全是 0 的网格。有一种写法看着很省事：`[[0] * 3] * 2`，可它和推导式写出来的网格并不一样。

`列表 * 2` 是把**同一个**列表放两次，不是复制出两个新列表。推导式 `[[0] * 3 for _ in range(2)]` 每循环一次都新建一行，各行互不相干。

### 代码

```python
a = [[0] * 3] * 2
b = [[0] * 3 for _ in range(2)]
a[0][0] = 1
b[0][0] = 1
print(a)
print(b)
```

### 问题

这段代码会输出什么？

### 选项

- `[[1, 0, 0], [0, 0, 0]]\n[[1, 0, 0], [0, 0, 0]]`
- [x] `[[1, 0, 0], [1, 0, 0]]\n[[1, 0, 0], [0, 0, 0]]`
- `[[1, 0, 0], [0, 0, 0]]\n[[1, 0, 0], [1, 0, 0]]`
- `[[1, 1, 1], [0, 0, 0]]\n[[1, 0, 0], [0, 0, 0]]`

### 解释

a 的两行其实是同一个列表，改了 `a[0][0]`，`a[1][0]` 跟着变。b 的两行是推导式分别新建的，改第一行不影响第二行。建网格要用 b 的写法。

### 卡片

`[[0] * 3] * 2` 两行是同一个列表，改一行两行都变
建网格用 `[[0] * cols for _ in range(rows)]`

## 生命游戏

### 讲解

最终关：康威生命游戏。网格里每个格子是活（1）或死（0），每一代所有格子同时更新：

活格子周围 8 个邻居里有 2 个或 3 个活的，就继续活，否则死去；死格子周围恰好有 3 个活邻居，就复活。网格边界外的都当作死格子。

关键：新一代要根据**旧网格**来算，不能边算边改，所以要先建一个新网格。

### 例子

```python
for dr in (-1, 0, 1):
    for dc in (-1, 0, 1):
        if dr == 0 and dc == 0:
            continue
        print(dr, dc, end=" | ")
print()
new = [[0] * 3 for _ in range(2)]
print(new)
```

### 任务

写 `step(grid)`，返回下一代网格（一个新的二维列表）。不要修改传进来的 grid。网格不一定是正方形。

### 初始代码

```python
def step(grid):
    pass
```

### 答案

```python
def step(grid):
    rows, cols = len(grid), len(grid[0])
    new = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            n = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    rr, cc = r + dr, c + dc
                    if 0 <= rr < rows and 0 <= cc < cols:
                        n += grid[rr][cc]
            if grid[r][c] == 1 and n in (2, 3):
                new[r][c] = 1
            elif grid[r][c] == 0 and n == 3:
                new[r][c] = 1
    return new
```

### 检查

```python
import copy
eq("step", ([[0, 1, 0], [0, 1, 0], [0, 1, 0]],), [[0, 0, 0], [1, 1, 1], [0, 0, 0]])
eq("step", ([[1, 1], [1, 1]],), [[1, 1], [1, 1]])
eq("step", ([[0]],), [[0]])
glider = [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
eq("step", (glider,), [[0, 0, 0, 0, 0], [1, 0, 1, 0, 0], [0, 1, 1, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0]])
eq("step", ([[1, 1, 1], [0, 0, 0]],), [[0, 1, 0], [0, 1, 0]])
g = [[0, 1, 0], [0, 1, 0], [0, 1, 0]]
keep = copy.deepcopy(g)
func("step")(g)
same(g, keep, "调用 step 之后，传进去的 grid（不应该被修改）")
```

### 提示

new = [[0] * cols for _ in range(rows)]；对每个格子数 8 个邻居（注意边界），按规则在 new 里写结果。

### 卡片

新一代按旧网格来算，先建新网格再填，不要边算边改
数邻居时用 `0 <= rr < rows` 判断有没有出界
