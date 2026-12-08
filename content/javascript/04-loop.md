---
title: 循环
intro: 让电脑重复干活：for、累加器、while、break 和 continue。
---

## for 循环

### 讲解

同一件事要做很多遍，不用把代码复制很多行，用**循环**。最常用的是 for：

`for (let i = 1; i <= 5; i++) { ... }`

括号里三部分用分号隔开：

- `let i = 1`：开始前做一次，计数器 i 从 1 开始
- `i <= 5`：每一圈开始前检查，成立才继续转
- `i++`：每一圈结束后做，让 i 加 1（`i++` 是 `i = i + 1` 的简写）

### 例子

```js
for (let i = 1; i <= 3; i++) {
  console.log(`第 ${i} 杯奶茶做好了`);
}
console.log("全部做完");
```

### 任务

读入一个数 n，输出 n 行打卡记录：`第 1 天已打卡`、`第 2 天已打卡`……一直到 `第 n 天已打卡`。数字两边各有一个空格。

### 输入

```text
3
```

### 初始代码

```js
const n = Number(input());
// 在下面写代码
```

### 答案

```js
const n = Number(input());
for (let i = 1; i <= n; i++) {
  console.log(`第 ${i} 天已打卡`);
}
```

### 检查

```js
cases([[["3"], "第 1 天已打卡\n第 2 天已打卡\n第 3 天已打卡"], [["1"], "第 1 天已打卡"], [["5"], "第 1 天已打卡\n第 2 天已打卡\n第 3 天已打卡\n第 4 天已打卡\n第 5 天已打卡"]])
uses("for", "这一关要用 for 循环")
```

### 提示

for (let i = 1; i <= n; i++)，循环里用模板字符串输出 第 ${i} 天已打卡。

### 卡片

`for (let i = 1; i <= n; i++) { }` 转 n 圈 · `i++` 就是 i 加 1

## 存钱挑战
type: fix

### 讲解

想把一串数加起来，要用**累加器**：循环开始前准备一个变量 `let total = 0;`，每一圈用 `total += 数;` 往里加（`+=` 是 `total = total + 数` 的简写）。循环结束后，total 就是总和。

写累加器常见两种错：每圈写成 `total = 数`，把之前攒的覆盖掉了；循环条件差一点，少转了最后一圈。

### 任务

存钱挑战：第 1 天存 1 元，第 2 天存 2 元……第 n 天存 n 元。读入 n，输出 n 天一共存了多少钱。

比如 n 是 4，应该输出 10（1 + 2 + 3 + 4），现在输出的却是 3。修好它。

### 输入

```text
4
```

### 初始代码

```js
const n = Number(input());
let total = 0;
for (let i = 1; i < n; i++) {
  total = i;
}
console.log(total);
```

### 答案

```js
const n = Number(input());
let total = 0;
for (let i = 1; i <= n; i++) {
  total += i;
}
console.log(total);
```

### 检查

```js
cases([[["4"], "10"], [["1"], "1"], [["10"], "55"], [["100"], "5050"]])
```

### 提示

有两处。循环条件 i < n 跑不到第 n 天，要改成 i <= n。total = i 每圈都把旧的覆盖了，要改成 total += i。

### 卡片

累加器：循环前 `let total = 0;`，循环里 `total += x;` · 想包含第 n 圈要写 `i <= n`

## while 循环

### 讲解

for 适合事先知道要转几圈的情况。不知道转几圈、只知道“到什么时候停”，就用 `while (条件) { ... }`：条件成立就运行一圈，然后回来再检查，直到条件不成立。

循环里一定要让条件有机会变成 false，不然循环永远停不下来，叫**死循环**。这个游戏里运行超过 5 秒会被强制停止。

### 例子

```js
let money = 50;
let cups = 0;
while (money >= 15) {
  money -= 15;
  cups++;
}
console.log(`买了 ${cups} 杯，剩 ${money} 元`);
```

### 任务

攒钱买东西。读入目标金额和每天能存的钱（都是正整数）。每天存一次，存的总数大于等于目标就算攒够了。输出 `需要 X 天`。

### 输入

```text
100
30
```

### 初始代码

```js
const target = Number(input());
const perDay = Number(input());
// 在下面用 while 写
```

### 答案

```js
const target = Number(input());
const perDay = Number(input());
let saved = 0;
let days = 0;
while (saved < target) {
  saved += perDay;
  days++;
}
console.log(`需要 ${days} 天`);
```

### 检查

```js
cases([[["100", "30"], "需要 4 天"], [["90", "30"], "需要 3 天"], [["5", "10"], "需要 1 天"], [["1000", "1"], "需要 1000 天"]])
uses("while", "这一关要用 while 循环")
```

### 提示

准备 saved 和 days 两个变量，都从 0 开始。while (saved < target) 时，每圈 saved += perDay，days++。循环结束后输出 days。

### 卡片

`while (条件) { }` 条件成立就一直转 · 循环里要让条件最终变成 false

## break 和 continue
type: quiz

### 代码

```js
for (let i = 1; i <= 6; i++) {
  if (i === 3) {
    continue;
  }
  if (i === 5) {
    break;
  }
  console.log(i);
}
```

### 问题

这段代码会输出什么？

### 选项

- `1\n2`
- [x] `1\n2\n4`
- `1\n2\n4\n5`
- `1\n2\n4\n6`

### 解释

`continue` 跳过这一圈剩下的代码，直接进入下一圈；`break` 直接结束整个循环。

i 是 3 时执行 continue，下面的 console.log 被跳过，所以没有 3。i 是 5 时执行 break，循环到此结束，5 和 6 都不会输出。

### 卡片

`continue` 跳过这一圈 · `break` 结束整个循环
