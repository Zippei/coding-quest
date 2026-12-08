---
title: 函数与对象
intro: 把代码打包成函数，把相关的数据装进对象。
---

## function 和 return

### 讲解

同一段计算要在好几个地方用，就把它打包成**函数**：`function 名字(参数) { ... }`。**参数**是调用函数时传进去的值。`return 值;` 把结果交回给调用它的地方，函数运行到 return 就结束了。

分清两件事：console.log 只是把东西显示出来，return 才是把结果交出去，让别的代码能接着用。从这一关开始，检查器会直接调用你的函数，看它 return 了什么。

### 例子

```js
function area(w, h) {
  return w * h;
}

console.log(area(3, 4));
const big = area(10, 5) + 1;
console.log(big);
```

### 任务

写函数 `pay(price, count)`：先算单价乘数量；满 100 元（含 100）减 20，不满 100 不减。返回实付金额。

### 初始代码

```js
function pay(price, count) {
  // 在这里写，记得 return
}

console.log(pay(25, 4));
```

### 答案

```js
function pay(price, count) {
  const total = price * count;
  if (total >= 100) {
    return total - 20;
  }
  return total;
}

console.log(pay(25, 4));
```

### 检查

```js
eq("pay", [25, 4], 80)
eq("pay", [15, 2], 30)
eq("pay", [50, 3], 130)
eq("pay", [33, 3], 99)
eq("pay", [10, 0], 0)
```

### 提示

先 const total = price * count;。如果 total >= 100 就 return total - 20;，否则 return total;。

### 卡片

`function 名字(参数) { return 结果; }` · return 交出结果，console.log 只是显示

## 忘了 return
type: fix

### 讲解

函数里把值算好了，却没写 `return`，调用它得到的就是 `undefined`。这是写函数最常见的 bug：代码不报错，结果却是空的。

### 任务

打卡积分：每打卡 1 天得 10 分，连续打卡满 7 天（含 7 天）额外奖励 50 分。函数 `points(days)` 应该返回总积分，比如 `points(3)` 是 30，`points(7)` 是 120。

现在输出的都是 undefined。有两处问题，修好它。

### 初始代码

```js
function points(days) {
  let p = days * 10;
  if (days > 7) {
    p = p + 50;
  }
}

console.log(points(3));
console.log(points(7));
```

### 答案

```js
function points(days) {
  let p = days * 10;
  if (days >= 7) {
    p = p + 50;
  }
  return p;
}

console.log(points(3));
console.log(points(7));
```

### 检查

```js
eq("points", [3], 30)
eq("points", [7], 120)
eq("points", [10], 150)
eq("points", [6], 60)
eq("points", [0], 0)
```

### 提示

函数最后要加一句 return p;。加上以后会发现 points(7) 是 70 而不是 120：“满 7 天”包含 7 天本身，条件要写 days >= 7。

### 卡片

函数没写 return 就返回 `undefined` · “满 7 天”包含 7，写 `>= 7`

## 箭头函数

### 讲解

只有一句 return 的小函数，可以写得更短，叫**箭头函数**：

`const double = (n) => n * 2;`

`=>` 左边是参数，右边就是要返回的值，不用写 return 和大括号。它和 `function double(n) { return n * 2; }` 效果一样。上一章 map、filter 括号里的 `x => x + 2` 就是箭头函数，只有一个参数时可以省掉括号。

### 例子

```js
const double = (n) => n * 2;
const add = (a, b) => a + b;
console.log(double(21));
console.log(add(3, 4));
```

### 任务

奶茶第二杯半价。用箭头函数写 `twoCups`：参数是一杯的价格 price，返回买两杯一共多少钱（一杯原价加一杯半价）。

### 初始代码

```js
// 在这里用箭头函数写 twoCups

console.log(twoCups(20));
```

### 答案

```js
const twoCups = (price) => price + price / 2;

console.log(twoCups(20));
```

### 检查

```js
eq("twoCups", [20], 30)
eq("twoCups", [15], 22.5)
eq("twoCups", [9], 13.5)
eq("twoCups", [0], 0)
match(/=>/, "这一关要用箭头函数 => 来写")
```

### 提示

const twoCups = (price) => price + price / 2;

### 卡片

`const f = (a, b) => a + b;` 一句话的函数 · `=>` 右边就是返回值

## 对象

### 讲解

一杯奶茶有名字、价格、甜度好几项信息。**对象**把它们装在一起，每一项有自己的名字，叫**属性**：

`const tea = { name: "杨枝甘露", price: 18 };`

用点来读取或修改属性：`tea.name`，`tea.price = 20;`。读一个不存在的属性会得到 `undefined`，比如大小写写错的 `tea.Price`。用 const 声明的对象，属性照样能改。

### 例子

```js
const order = { food: "炒饭", price: 18 };
console.log(order.food);
console.log(order.Price);
order.price = 20;
order.spicy = true;
console.log(order);
```

### 任务

创建对象 `tea`，有三个属性：name 是 `芋泥波波`，price 是 16，sugar 是 `半糖`。

然后店里涨价了：另起一行，用点语法把 price 改成 18（不要回去改第一行）。最后输出 `芋泥波波 半糖 18 元`，三样都从 tea 里取，中间用空格隔开。

### 初始代码

```js
// 在下面写代码
```

### 答案

```js
const tea = { name: "芋泥波波", price: 16, sugar: "半糖" };
tea.price = 18;
console.log(`${tea.name} ${tea.sugar} ${tea.price} 元`);
```

### 检查

```js
variable("tea", { name: "芋泥波波", price: 18, sugar: "半糖" })
match(/price\s*:\s*16/, "创建 tea 时 price 先写 16")
match(/tea\.price\s*=\s*18/, "涨价要另起一行写 tea.price = 18;")
out_is("芋泥波波 半糖 18 元")
uses("tea.name", "名字要用 tea.name 取")
uses("tea.sugar", "甜度要用 tea.sugar 取")
```

### 提示

第一行 const tea = { name: "芋泥波波", price: 16, sugar: "半糖" };，第二行 tea.price = 18;，输出时用模板字符串把 tea.name、tea.sugar、tea.price 放进去。

### 卡片

`{ 名字: 值, ... }` 创建对象 · `obj.属性` 读取，`obj.属性 = 值` 修改 · 没有的属性是 `undefined`

## 综合：记账本

### 讲解

对象的属性也可以是函数，这种函数叫**方法**。一直在用的 `console.log`、`cart.push` 都是方法。在对象里写方法：`名字(参数) { ... }`，方法之间用逗号隔开。

方法里用 `this` 表示“这个对象自己”：`this.balance` 就是这个对象的 balance 属性。

### 例子

```js
const cat = {
  nickname: "咪咪",
  hunger: 3,
  eat(food) {
    this.hunger -= 1;
    console.log(`${this.nickname}吃了${food}`);
  },
};

cat.eat("小鱼干");
console.log(cat.hunger);
```

### 任务

记账本 wallet 有余额 balance 和收支记录 records（一个数组）。把两个方法写完整：

- `earn(money)`：余额加上 money，并把 money push 进 records
- `spend(money)`：余额够（余额大于等于 money）时，余额减去 money，把 `-money`（负数）push 进 records，返回 true；余额不够时什么都不改，返回 false

写好后运行，应该输出 `false`、`120` 和 `[ -30, 50 ]`。

### 初始代码

```js
const wallet = {
  balance: 100,
  records: [],
  earn(money) {
    // 余额加上 money，把 money 记进 records
  },
  spend(money) {
    // 余额够：余额减去 money，把 -money 记进 records，返回 true
    // 余额不够：什么都不改，返回 false
  },
};

wallet.spend(30);
wallet.earn(50);
console.log(wallet.spend(200));
console.log(wallet.balance);
console.log(wallet.records);
```

### 答案

```js
const wallet = {
  balance: 100,
  records: [],
  earn(money) {
    this.balance += money;
    this.records.push(money);
  },
  spend(money) {
    if (this.balance < money) {
      return false;
    }
    this.balance -= money;
    this.records.push(-money);
    return true;
  },
};

wallet.spend(30);
wallet.earn(50);
console.log(wallet.spend(200));
console.log(wallet.balance);
console.log(wallet.records);
```

### 检查

```js
const w = U.wallet;
expect(w && typeof w.earn === "function" && typeof w.spend === "function", "wallet 要保留 earn 和 spend 两个方法")
same(w.balance, 120, "运行完你的代码后，余额应该是 120")
same(w.records, [-30, 50], "运行完你的代码后，records 应该是 [-30, 50]")
same(w.spend(1000), false, "余额不够时 spend 要返回 false")
same(w.balance, 120, "余额不够时 spend 不能改余额")
same(w.spend(20), true, "余额够时 spend 要返回 true")
same(w.balance, 100, "spend(20) 之后余额应该少 20")
w.earn(5);
same(w.balance, 105, "earn(5) 之后余额应该多 5")
same(w.records, [-30, 50, -20, 5], "每一笔收入和支出都要记进 records")
uses("this.balance", "方法里用 this.balance 读写余额")
```

### 提示

earn 里写 this.balance += money; 和 this.records.push(money);。spend 里先判断 if (this.balance < money) return false;，够的话 this.balance -= money;、this.records.push(-money);，最后 return true;。

### 卡片

方法：写在对象里的函数，`obj.方法()` 调用 · 方法里的 `this` 指这个对象自己
