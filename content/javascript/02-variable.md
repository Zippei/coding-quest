---
title: 变量与类型
intro: 给数据起名字：let、const、模板字符串、类型转换和读入输入。
---

## let 和 const

### 讲解

变量就是给一个值起个名字，后面用这个名字就能取出它。第一次创建变量叫**声明**，JavaScript 有两种写法：

- `let 名字 = 值;` 以后还能改
- `const 名字 = 值;` 定下来就不能再改（const 是英文“常量”的缩写）

`=` 的意思是“把右边的值存进左边的名字里”，不是数学里的相等。改值的时候不用再写 let，直接 `cups = cups + 1;`。变量必须先声明再用。

### 例子

```js
const price = 12;
let count = 1;
count = count + 2;
console.log(count);
console.log(price * count);
```

### 任务

奶茶 15 元一杯。用 const 声明单价 `price` 等于 15，用 let 声明杯数 `cups` 等于 2。朋友又要了一杯，用 `cups = cups + 1;` 把杯数加 1。最后输出总价（price 乘 cups）。

### 初始代码

```js
// 在下面写代码
```

### 答案

```js
const price = 15;
let cups = 2;
cups = cups + 1;
console.log(price * cups);
```

### 检查

```js
variable("price", 15)
variable("cups", 3)
out_is("45")
match(/const\s+price\b/, "单价 price 不会变，用 const 声明")
match(/let\s+cups\b/, "杯数 cups 后面要改，用 let 声明")
match(/cups\s*=\s*cups\s*\+\s*1|cups\s*\+=\s*1|cups\s*\+\+/, "先让 cups 等于 2，再用 cups = cups + 1; 加 1，不要直接写 3")
avoid("45", "总价要用 price * cups 算出来，不要直接写 45")
```

### 提示

四行：const price = 15; 然后 let cups = 2; 然后 cups = cups + 1; 最后 console.log(price * cups);

### 卡片

`let x = 1;` 以后能改 · `const y = 2;` 不能再改 · 改值直接写 `x = x + 1;`

## 改不动的 const
type: fix

### 讲解

用 const 声明的变量，再给它赋新值就会报错，提示不能给常量重新赋值。值以后要变的，就用 let。

另外，JavaScript 要求变量先声明再用。前面没有 let 或 const 就直接写 `spend = 30;`，会报错说 `spend is not defined`（spend 没有定义）。

### 任务

钱包里有 100 元，买奶茶花了 30 元。程序本来应该输出两行 `余额 100` 和 `买完奶茶，余额 70`，现在一运行就报错。有两处问题，修好它。

### 初始代码

```js
const balance = 100;
spend = 30;
console.log("余额 " + balance);
balance = balance - spend;
console.log("买完奶茶，余额 " + balance);
```

### 答案

```js
let balance = 100;
const spend = 30;
console.log("余额 " + balance);
balance = balance - spend;
console.log("买完奶茶，余额 " + balance);
```

### 检查

```js
out_is("余额 100\n买完奶茶，余额 70")
match(/let\s+balance\b/, "balance 后面要改，得用 let 声明")
match(/(let|const)\s+spend\b/, "spend 用之前要先用 let 或 const 声明")
```

### 提示

第二行 spend 前面加上 const（它不会变）。balance 在第四行被改了，所以第一行的 const 要换成 let。

### 卡片

值会变用 `let`，不会变用 `const` · 没声明就用会报 `is not defined`

## 模板字符串

### 讲解

用 `+` 拼一长句很容易漏空格、漏引号。**模板字符串**更方便：整句用反引号包起来（键盘左上角、数字 1 左边那个键），需要放变量的地方写 `${变量}`。

`${}` 里面还能写算式，比如 `${cups * 15}`。

### 例子

```js
const user = "小林";
const cups = 2;
console.log(`${user}点了 ${cups} 杯奶茶，共 ${cups * 15} 元`);
```

### 任务

初始代码里已经有打卡人 `user` 和连续打卡天数 `days`。用模板字符串输出：

`小周已经连续打卡 7 天，再坚持 3 天就满 10 天`

其中名字用 `${user}`，7 用 `${days}`，3 要用 `10 - days` 算出来。数字两边各有一个空格，逗号是中文逗号。

### 初始代码

```js
const user = "小周";
const days = 7;
// 在下面用模板字符串输出
```

### 答案

```js
const user = "小周";
const days = 7;
console.log(`${user}已经连续打卡 ${days} 天，再坚持 ${10 - days} 天就满 10 天`);
```

### 检查

```js
out_is("小周已经连续打卡 7 天，再坚持 3 天就满 10 天")
match(/\$\{\s*user\s*\}/, "名字要用 ${user} 放进去")
match(/\$\{\s*days\s*\}/, "天数要用 ${days} 放进去")
match(/\$\{\s*10\s*-\s*days\s*\}/, "还差几天要写成 ${10 - days}，让电脑算")
```

### 提示

整句用反引号包起来，不是单引号也不是双引号。名字处写 ${user}，天数处写 ${days}，还差的天数写 ${10 - days}。

### 卡片

反引号字符串里用 `${变量}` 放进值 · `${}` 里可以写算式

## 看看是什么类型
type: quiz

### 代码

```js
const a = "8";
const b = Number(a);
const c = String(5);
console.log(typeof a, typeof b, typeof c);
console.log(a + 2, b + 2, c + 2);
```

### 问题

这段代码会输出什么？

### 选项

- [x] `string number string\n82 10 52`
- `string number number\n82 10 7`
- `number number string\n10 10 52`
- `string number string\n10 10 7`

### 解释

`typeof` 告诉你一个值是什么**类型**：字符串是 `string`，数字是 `number`。`Number()` 把字符串变成数字，`String()` 把数字变成字符串。

所以 a 和 c 是字符串，`+ 2` 是拼接，得到 `82` 和 `52`；b 是数字 8，`+ 2` 才是加法，得到 10。console.log 里用逗号隔开几个值，它们会输出在同一行，中间隔一个空格。

### 卡片

`typeof x` 看类型：`string` 或 `number` · `Number("8")` 转成数字 · `String(5)` 转成字符串

## 读入数字

### 讲解

程序要能接收用户给的数据。这个游戏提供了 `input()`：每调用一次，读进一行输入。点“运行”时，它依次读到题目给的输入。

重点：input() 读进来的**永远是字符串**，哪怕输入的是 100。直接相加会变成拼接，`"100" + "20"` 得到 `10020`。要先用 `Number()` 转成数字。转不成数字时会得到 `NaN`，意思是“不是一个数”。

### 例子

```js
const a = input();
console.log(typeof a);
console.log(a + 1);
console.log(Number(a) + 1);
```

### 任务

抢红包。先读入钱包里原来有多少钱，再读入抢到的红包金额（都是整数），输出 `现在有 X 元`，X 是两者之和。

### 输入

```text
100
20
```

### 初始代码

```js
const money = input();
const hongbao = input();
// 在下面写代码
```

### 答案

```js
const money = Number(input());
const hongbao = Number(input());
console.log(`现在有 ${money + hongbao} 元`);
```

### 检查

```js
cases([[["100", "20"], "现在有 120 元"], [["0", "66"], "现在有 66 元"], [["35", "200"], "现在有 235 元"], [["8", "8"], "现在有 16 元"]])
```

### 提示

读进来的是字符串，先转成数字：const money = Number(input());，hongbao 也一样。输出可以用模板字符串，X 的位置写 ${money + hongbao}。

### 卡片

`input()` 读入一行，得到的是字符串 · 要算数先 `Number(input())`
