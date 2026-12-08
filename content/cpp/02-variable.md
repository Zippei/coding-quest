---
title: 变量与输入
intro: 用变量存数据，认识几种常用类型，再用 cin 读入用户的输入。
---

## 变量和类型

### 讲解

**变量**是一个起了名字的盒子，用来存数据，后面可以反复使用。C++ 规定一个盒子只能装一种类型的数据，建盒子时就要写明类型：

- `int`：整数，比如 `int cups = 3;`
- `double`：小数，比如 `double price = 12.5;`
- `string`：一串文字，放在双引号里，比如 `string name = "芋泥波波";`。用它要在开头加 `#include <string>`
- `bool`：真假，只有 `true` 和 `false` 两个值
- `char`：单个字符，放在单引号里，比如 `char size = 'L';`

这里的 `=` 意思是“把右边的值放进左边的盒子”，不是数学里的等于。之后再写 `cups = 5;` 就是换一个新值进去，这时不用再写类型。

### 例子

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "小王";
    int age = 20;
    double height = 1.75;
    char level = 'A';
    cout << name << " " << age << " 岁，身高 " << height << " 米，等级 " << level << endl;
    age = age + 1;
    cout << "明年 " << age << " 岁" << endl;
    return 0;
}
```

### 任务

建三个变量：`name` 是 string，存 `芋泥波波`；`price` 是 double，存 `12.5`；`cups` 是 int，存 `3`。

然后用这三个变量输出一行 `芋泥波波 x3 共 37.5 元`。其中 x 是小写英文字母，总价要用 price * cups 算出来，不要直接写 37.5。

### 初始代码

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    // 在这里建变量，再输出

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "芋泥波波";
    double price = 12.5;
    int cups = 3;
    cout << name << " x" << cups << " 共 " << price * cups << " 元" << endl;
    return 0;
}
```

### 检查

```text
uses: string name
uses: double price
uses: int cups
avoid: 37.5
case:
---
芋泥波波 x3 共 37.5 元
```

### 提示

建变量的写法是“类型 名字 = 值;”，比如 double price = 12.5;。输出时把文字和变量用 << 连起来：cout << name << " x" << cups << " 共 " << price * cups << " 元" << endl;

### 卡片

`int` 整数 · `double` 小数 · `string` 文字 · `bool` 真假 · `char` 单个字符 · `类型 名字 = 值;` 建变量

## 整数除法
type: quiz

### 代码

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << 7 / 2 << endl;
    cout << 7 % 2 << endl;
    cout << 7.0 / 2 << endl;
    cout << 6.0 / 2 << endl;
    return 0;
}
```

### 问题

这段代码会输出什么？

### 选项

- `3.5\n1\n3.5\n3.0`
- [x] `3\n1\n3.5\n3`
- `3\n1\n3.5\n3.0`
- `3.5\n0.5\n3.5\n3`

### 解释

两个**整数**相除，结果还是整数，小数部分直接扔掉（不是四舍五入），所以 `7 / 2` 是 3。`%` 叫取余，算的是余数：7 除以 2 商 3 余 1。

只要有一边是小数，比如 `7.0`，就按小数算，得到 3.5。cout 输出小数时会省掉末尾没用的 0，所以 `6.0 / 2` 的结果 3.0 显示成 `3`。

### 卡片

整数 / 整数 = 整数，小数部分直接丢掉 · `a % b` 求余数 · 有一边是小数就按小数算

## cin 读输入

### 讲解

写死在程序里的数字只能算一种情况。`cin >> 变量;` 让程序等用户输入，再把输入的内容存进变量。`>>` 的箭头方向和 cout 相反：数据从 cin 流进变量。

变量要先建好，再交给 cin 去装，比如 `int age; cin >> age;`。一句也可以连着读好几个：`cin >> a >> b;`，输入时用空格或换行隔开都行。读 string 时遇到空格就停，所以一次只读到一个词。

### 任务

手机统计了你今天刷短视频的分钟数。读入这个分钟数（整数），换算成小时和分钟，输出 `X 小时 Y 分钟`。

比如输入 135，输出 `2 小时 15 分钟`。

### 输入

```text
135
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int minutes;
    // 用 cin 读入分钟数，再换算

    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int minutes;
    cin >> minutes;
    cout << minutes / 60 << " 小时 " << minutes % 60 << " 分钟" << endl;
    return 0;
}
```

### 检查

```text
uses: cin >>
case:
135
---
2 小时 15 分钟
case:
60
---
1 小时 0 分钟
case:
59
---
0 小时 59 分钟
case:
200
---
3 小时 20 分钟
```

### 提示

先写 cin >> minutes; 把数读进来。1 小时是 60 分钟：minutes / 60 是整小时数（整数除法正好扔掉零头），minutes % 60 是剩下的分钟。

### 卡片

`cin >> x;` 读入一个值存进 x · `cin >> a >> b;` 连着读 · 读 string 遇到空格就停

## AA 制
type: fix

### 讲解

两个 int 相除会丢掉小数，哪怕结果存进 double 也救不回来：`double avg = 100 / 3;` 先算出整数 33，再放进 double，变成 33.0。

办法是先把其中一个数变成小数再除：`(double)100 / 3`。在前面写 `(double)` 叫**类型转换**，意思是把这个 int 临时当成 double 用。反过来 `(int)3.9` 得到 3，同样是直接扔掉小数。

想让小数固定显示两位，开头加 `#include <iomanip>`，输出时写 `cout << fixed << setprecision(2) << 数;`，会四舍五入到两位，位数不够的补 0。

### 任务

聚餐 AA。读入总金额和人数（都是整数），输出 `每人 X 元`，X 保留两位小数。比如输入 `100 3`，输出 `每人 33.33 元`。

`int total, people;` 是一次建两个 int 变量。现在程序编译不通过，改好后算出来的结果也不对，两处 bug 都要改。

### 输入

```text
100 3
```

### 初始代码

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int total, people;
    cin << total >> people;
    double each = total / people;
    cout << "每人 " << fixed << setprecision(2) << each << " 元" << endl;
    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int total, people;
    cin >> total >> people;
    double each = (double)total / people;
    cout << "每人 " << fixed << setprecision(2) << each << " 元" << endl;
    return 0;
}
```

### 检查

```text
case:
100 3
---
每人 33.33 元
case:
90 4
---
每人 22.50 元
case:
50 2
---
每人 25.00 元
case:
10 3
---
每人 3.33 元
```

### 提示

第一处：cin 后面的箭头要是 >>，写成 << 编译器就不认识了。第二处：total / people 两边都是整数，小数部分先被扔掉了，再存进 double 也没用。改成 (double)total / people。

### 卡片

`(double)x` 把 x 当小数用 · `(int)x` 扔掉小数部分 · `fixed << setprecision(2)` 保留两位小数，要 `#include <iomanip>`
