---
title: 数组
intro: 把一串数据装在一起：下标、push 和 pop、遍历，还有 map、filter、reduce。
---

## 数组和下标

### 讲解

购物车里有好几样东西，每样建一个变量太麻烦。**数组**把多个值按顺序装在一起：`["牛奶", "面包"]`，用方括号包起来，逗号隔开。

每个位置有个编号，叫**下标**，下标**从 0 开始数**：第一个是 `arr[0]`，第二个是 `arr[1]`。`arr.length` 是数组里有几个元素，所以最后一个的下标是 `arr.length - 1`。

### 例子

```js
const fruits = ["苹果", "香蕉", "橙子"];
console.log(fruits[0]);
console.log(fruits[2]);
console.log(fruits.length);
fruits[1] = "葡萄";
console.log(fruits);
```

### 任务

奶茶店的菜单在 menu 里。输出三行：第一种、最后一种、一共有几种。

最后一种要用 length 算出下标，不要直接写 `menu[3]`，因为菜单以后可能会变长。

### 初始代码

```js
const menu = ["珍珠奶茶", "杨枝甘露", "柠檬茶", "芋泥波波"];
// 在下面写代码
```

### 答案

```js
const menu = ["珍珠奶茶", "杨枝甘露", "柠檬茶", "芋泥波波"];
console.log(menu[0]);
console.log(menu[menu.length - 1]);
console.log(menu.length);
```

### 检查

```js
out_is("珍珠奶茶\n芋泥波波\n4")
uses("menu[0]", "第一种用 menu[0] 取")
match(/menu\[\s*menu\.length\s*-\s*1\s*\]/, "最后一种用 menu[menu.length - 1] 取")
```

### 提示

第一种是 menu[0]。最后一种的下标比个数小 1，写 menu[menu.length - 1]。一共几种是 menu.length。

### 卡片

`arr[0]` 第一个，下标从 0 开始 · `arr.length` 元素个数 · 最后一个是 `arr[arr.length - 1]`

## 下标越界
type: quiz

### 代码

```js
const cart = ["牛奶", "面包", "鸡蛋"];
console.log(cart.length);
console.log(cart[3]);
console.log(cart.includes("面包"));
```

### 问题

这段代码会输出什么？

### 选项

- `3\n鸡蛋\ntrue`
- [x] `3\nundefined\ntrue`
- `2\nundefined\nfalse`
- `3\nundefined\n面包`

### 解释

3 个元素的下标是 0、1、2，`cart[3]` 已经超出范围了。JavaScript 不会报错，而是给你 `undefined`，意思是“这里什么都没有”。正因为不报错，这种 bug 更难发现：拿 undefined 去做加法会得到 `NaN`。

`includes(值)` 检查数组里有没有这个值，有就是 true，没有就是 false。

### 卡片

下标超出范围得到 `undefined`，不报错 · `arr.includes(x)` 数组里有没有 x

## push 和 pop

### 讲解

数组建好以后还能变长变短。`arr.push(值)` 把值加到末尾；`arr.pop()` 把最后一个拿掉，并且把拿掉的那个交给你，可以存进变量。

用 const 声明的数组照样能 push 和 pop。const 只保证这个名字一直指着同一个数组，不管数组里装了什么。

### 例子

```js
const cart = [];
cart.push("牛奶");
cart.push("面包");
console.log(cart.length);
const last = cart.pop();
console.log(last);
console.log(cart);
```

### 任务

购物车。先读入商品数量 n，再读入 n 个商品名，依次 push 进 cart。最后一件买错了，用 pop 拿掉。

输出两行：`拿掉了 X`（X 是拿掉的商品）和 `还剩 Y 件`。

### 输入

```text
3
牛奶
面包
辣条
```

### 初始代码

```js
const cart = [];
const n = Number(input());
// 在下面写代码
```

### 答案

```js
const cart = [];
const n = Number(input());
for (let i = 0; i < n; i++) {
  cart.push(input());
}
const removed = cart.pop();
console.log(`拿掉了 ${removed}`);
console.log(`还剩 ${cart.length} 件`);
```

### 检查

```js
cases([[["3", "牛奶", "面包", "辣条"], "拿掉了 辣条\n还剩 2 件"], [["1", "西瓜"], "拿掉了 西瓜\n还剩 0 件"], [["4", "米", "油", "盐", "酱油"], "拿掉了 酱油\n还剩 3 件"]])
uses("push", "商品要用 push 放进 cart")
uses("pop", "最后一件要用 pop 拿掉")
```

### 提示

用 for 循环转 n 圈，每圈 cart.push(input())。循环结束后 const removed = cart.pop();，再输出 removed 和 cart.length。

### 卡片

`arr.push(x)` 加到末尾 · `arr.pop()` 拿掉最后一个，并把它交出来

## for...of 遍历

### 讲解

要把数组里的每个元素都处理一遍，可以用下标从 0 循环到 length - 1，但更省事的写法是：

`for (const x of arr) { ... }`

每转一圈，x 就依次是数组里的一个元素，不用管下标，也不会越界。

### 例子

```js
const names = ["小王", "小李", "小张"];
for (const who of names) {
  console.log(`${who}，今天打卡了吗？`);
}
```

### 任务

记账。初始代码已经把读入的每笔开销放进了数组 bills。用 for...of 算出总开销，再数一数有几笔是 30 元及以上的大额开销。

输出两行：`总共 X 元` 和 `大额 Y 笔`。

### 输入

```text
5
12
35
8
50
23
```

### 初始代码

```js
const bills = [];
const n = Number(input());
for (let i = 0; i < n; i++) {
  bills.push(Number(input()));
}
// 在下面用 for...of 计算
```

### 答案

```js
const bills = [];
const n = Number(input());
for (let i = 0; i < n; i++) {
  bills.push(Number(input()));
}
let total = 0;
let big = 0;
for (const b of bills) {
  total += b;
  if (b >= 30) {
    big++;
  }
}
console.log(`总共 ${total} 元`);
console.log(`大额 ${big} 笔`);
```

### 检查

```js
cases([[["5", "12", "35", "8", "50", "23"], "总共 128 元\n大额 2 笔"], [["3", "30", "29", "100"], "总共 159 元\n大额 2 笔"], [["2", "5", "6"], "总共 11 元\n大额 0 笔"], [["0"], "总共 0 元\n大额 0 笔"]])
match(/for\s*\(\s*(const|let)\s+\w+\s+of\s+bills\b/, "用 for (const b of bills) 遍历 bills")
```

### 提示

准备两个累加器 total 和 big，都从 0 开始。for (const b of bills) 里先 total += b，再判断 b >= 30 时 big++。

### 卡片

`for (const x of arr) { }` 依次取出每个元素

## map、filter 和 reduce

### 讲解

数组有三个常用的批量处理方法。括号里要放一个小函数，告诉它对每个元素做什么。小函数写成 `x => x + 2`，读作“x 变成 x + 2”，下一章会细讲这种写法。

- `arr.map(x => x + 2)`：每个元素都加工一下，得到一个新数组
- `arr.filter(x => x >= 30)`：只留下让条件成立的元素，得到一个新数组
- `arr.reduce((sum, x) => sum + x, 0)`：sum 从 0 开始，把元素一个个加进去，最后得到一个数

它们都不会改动原来的数组。

### 例子

```js
const nums = [1, 2, 3, 4];
console.log(nums.map(x => x * 10));
console.log(nums.filter(x => x % 2 === 0));
console.log(nums.reduce((sum, x) => sum + x, 0));
```

### 任务

外卖订单里几样菜的价格在 prices 里。

- 每样加 2 元打包费，结果存进 `withBox`（用 map）
- 从 withBox 里挑出 20 元及以上的，存进 `expensive`（用 filter）
- 把 withBox 全部加起来，存进 `total`（用 reduce）

三个变量都用 const 声明。

### 初始代码

```js
const prices = [18, 6, 25, 12];
// 在这里算出 withBox、expensive、total

console.log(withBox);
console.log(expensive);
console.log(total);
```

### 答案

```js
const prices = [18, 6, 25, 12];
const withBox = prices.map(p => p + 2);
const expensive = withBox.filter(p => p >= 20);
const total = withBox.reduce((sum, p) => sum + p, 0);

console.log(withBox);
console.log(expensive);
console.log(total);
```

### 检查

```js
variable("withBox", [20, 8, 27, 14])
variable("expensive", [20, 27])
variable("total", 69)
uses(".map(", "withBox 要用 map 算")
uses(".filter(", "expensive 要用 filter 算")
uses(".reduce(", "total 要用 reduce 算")
```

### 提示

const withBox = prices.map(p => p + 2);。expensive 用 withBox.filter(p => p >= 20)。total 用 withBox.reduce((sum, p) => sum + p, 0)。

### 卡片

`arr.map(x => ...)` 每个都加工 · `arr.filter(x => 条件)` 留下符合的 · `arr.reduce((s, x) => s + x, 0)` 求和
