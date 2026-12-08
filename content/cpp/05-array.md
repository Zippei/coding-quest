---
title: 数组、string 和 vector
intro: 把一串数据装在一起：数组和下标、string 的常用操作、会自己变长的 vector，还有排序。
---

## 数组和下标

### 讲解

菜单上有 5 种奶茶，建 5 个变量存价格太麻烦。**数组**是一排连在一起、类型相同的盒子：`int prices[5];` 一次建好 5 个 int 盒子。也可以建的时候直接放值：`int a[3] = {5, 8, 2};`。

每个盒子有个编号，叫**下标**，下标**从 0 开始数**：第一个是 `prices[0]`，第五个是 `prices[4]`。下标可以是变量，配合 for 循环就能挨个读、挨个改。

数组的长度建好后就固定了，不能再变长。

### 例子

```cpp
#include <iostream>
using namespace std;

int main() {
    int prices[4] = {12, 15, 9, 18};
    cout << prices[0] << endl;
    cout << prices[3] << endl;
    prices[1] = 16;
    for (int i = 0; i < 4; i++) {
        cout << prices[i] << " ";
    }
    cout << endl;
    return 0;
}
```

### 任务

菜单查价。先读入 5 种奶茶的价格（整数），存进数组 prices；再读入顾客要第几种 k（1 到 5）。输出 `第 k 种 X 元`，比如 `第 2 种 15 元`。

注意顾客说的“第 1 种”在数组里是下标 0。

### 输入

```text
12 15 9 18 20
2
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int prices[5];
    // 用 for 循环读入 5 个价格，再读入 k，输出第 k 种的价格

    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int prices[5];
    for (int i = 0; i < 5; i++) {
        cin >> prices[i];
    }
    int k;
    cin >> k;
    cout << "第 " << k << " 种 " << prices[k - 1] << " 元" << endl;
    return 0;
}
```

### 检查

```text
uses: prices[
case:
12 15 9 18 20
2
---
第 2 种 15 元
case:
12 15 9 18 20
5
---
第 5 种 20 元
case:
12 15 9 18 20
1
---
第 1 种 12 元
case:
7 8 9 10 11
3
---
第 3 种 9 元
```

### 提示

读入用 for (int i = 0; i < 5; i++) { cin >> prices[i]; }。再 int k; cin >> k;。第 k 种的下标比 k 小 1，是 prices[k - 1]。

### 卡片

`int a[5];` 5 个 int 的数组 · 下标从 0 开始，第 k 个是 `a[k - 1]` · 数组长度固定，不能变长

## 下标越界
type: quiz

### 问题

`int a[5];` 建了一个 5 个元素的数组。程序里写了 `a[5] = 10;`，运行时会发生什么？

### 选项

- 程序会提示“下标越界”，然后停下来
- 数组自动变长，多出第 6 个元素
- [x] 可能悄悄改掉别的数据，也可能直接崩溃，结果说不准
- 什么都不会发生，这句被自动忽略

### 解释

5 个元素的下标是 0 到 4，`a[5]` 已经出界了，这叫**下标越界**。C++ 为了跑得快，运行时不检查下标，它照着位置往后数，把 10 写进紧挨着数组的那块内存，而那块可能正属于别的变量。

结果可能是别的变量莫名其妙变了，也可能程序直接崩溃，换台电脑运行结果还可能不一样，这种 bug 最难查。编译器有时会给个警告，但不会拦着你。写循环时守住 `i < 长度`，别写成 `i <= 长度`。

### 卡片

下标范围是 0 到 长度-1 · 越界时 C++ 不会拦你，后果说不准 · 循环条件写 `i < 长度`

## string 的常用操作

### 讲解

string 除了存文字，还能做很多事：

- `s.size()`：有几个字符
- `s[0]`：第一个字符。和数组一样下标从 0 开始，最后一个是 `s[s.size() - 1]`，取出来的是一个 char
- `a + b`：把两段文字拼成一段；`s += "abc";` 把文字接在 s 末尾

一个汉字在 string 里要占好几个位置（通常是 3 个），所以数长度、取下标的时候先只用英文和数字。

### 例子

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string word = "hello";
    cout << word.size() << endl;
    cout << word[0] << word[4] << endl;
    string msg = word + " world";
    msg += "!";
    cout << msg << endl;
    return 0;
}
```

### 任务

快递取件码。读入一个取件码（只有英文字母和数字，没有空格），比如 `A3015`。输出三行：

- 第一行 `取件码 A3015`：先用 + 把 `"取件码 "` 和取件码拼成一个 string 变量，再输出这个变量
- 第二行 `共 5 位`：位数用 size() 算
- 第三行 `货架 A，尾号 5`：第一个字符是货架，最后一个字符是尾号（逗号是中文逗号）

### 输入

```text
A3015
```

### 初始代码

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string code;
    cin >> code;
    // 在下面写代码

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string code;
    cin >> code;
    string title = "取件码 " + code;
    cout << title << endl;
    cout << "共 " << code.size() << " 位" << endl;
    cout << "货架 " << code[0] << "，尾号 " << code[code.size() - 1] << endl;
    return 0;
}
```

### 检查

```text
uses: size()
case:
A3015
---
取件码 A3015
共 5 位
货架 A，尾号 5
case:
B12
---
取件码 B12
共 3 位
货架 B，尾号 2
case:
Z9
---
取件码 Z9
共 2 位
货架 Z，尾号 9
case:
C88886
---
取件码 C88886
共 6 位
货架 C，尾号 6
```

### 提示

拼接：string title = "取件码 " + code;。位数是 code.size()。第一个字符是 code[0]，最后一个是 code[code.size() - 1]。

### 卡片

`s.size()` 字符个数 · `s[0]` 第一个字符，`s[s.size() - 1]` 最后一个 · `a + b` 拼接，`s += x` 接在末尾

## vector

### 讲解

数组建好后长度就固定了，可是这个月记了几笔账，事先并不知道。**vector** 是会自己变长的数组，用它要在开头加 `#include <vector>`：

- `vector<int> v;`：建一个空的、装 int 的 vector，尖括号里写装什么类型
- `v.push_back(x);`：把 x 加到末尾，vector 自动变长一格
- `v.size()`：现在有几个元素
- `v[i]`：用下标取值，和数组一样从 0 开始

遍历还有一种省事的写法：`for (int x : v) { ... }`，每转一圈，x 依次是 v 里的一个元素，不用管下标，也不会越界。

### 例子

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    vector<string> cart;
    cart.push_back("牛奶");
    cart.push_back("面包");
    cart.push_back("鸡蛋");
    cout << cart.size() << endl;
    cout << cart[1] << endl;
    for (string item : cart) {
        cout << item << " ";
    }
    cout << endl;
    return 0;
}
```

### 任务

记账。先读入笔数 n，再读入 n 笔开销（整数），用 push_back 存进 vector bills。输出两行：`共 X 笔`（用 size() 算）和 `合计 Y 元`。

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

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> bills;
    int n;
    cin >> n;
    // 读入 n 笔开销放进 bills，再统计

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> bills;
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        bills.push_back(x);
    }
    int total = 0;
    for (int b : bills) {
        total += b;
    }
    cout << "共 " << bills.size() << " 笔" << endl;
    cout << "合计 " << total << " 元" << endl;
    return 0;
}
```

### 检查

```text
uses: push_back
uses: size()
case:
5
12
35
8
50
23
---
共 5 笔
合计 128 元
case:
3
30
29
100
---
共 3 笔
合计 159 元
case:
1
6
---
共 1 笔
合计 6 元
case:
0
---
共 0 笔
合计 0 元
```

### 提示

转 n 圈，每圈 int x; cin >> x; bills.push_back(x);。然后用累加器 int total = 0; 和 for (int b : bills) { total += b; } 求和。笔数是 bills.size()。

### 卡片

`vector<int> v;` 会变长的数组 · `v.push_back(x)` 加到末尾 · `v.size()` 元素个数 · `for (int x : v)` 依次取出每个

## 排序

### 讲解

成绩、价格、时间，经常要从小到大排一排。开头加 `#include <algorithm>`，然后一句 `sort(v.begin(), v.end());` 就把 vector 从小到大排好了。

`v.begin()` 和 `v.end()` 分别指 vector 的开头和结尾，合起来就是“从头到尾整段都排”。排完以后 `v[0]` 是最小的，`v[v.size() - 1]` 是最大的。

### 例子

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> scores = {88, 72, 95, 60};
    sort(scores.begin(), scores.end());
    for (int s : scores) {
        cout << s << " ";
    }
    cout << endl;
    cout << "最低 " << scores[0] << endl;
    cout << "最高 " << scores[scores.size() - 1] << endl;
    return 0;
}
```

### 任务

外卖配送时间。读入订单数 n（至少 1），再读入每单的配送用时（分钟，整数）。从快到慢排序后输出两行：

- 第一行：排好的用时，相邻两个之间一个空格（行末多一个空格没关系）
- 第二行：`最快 X 分钟，最慢 Y 分钟`（逗号是中文逗号）

### 输入

```text
5
32 18 45 25 18
```

### 初始代码

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> times;
    // 读入用时，排序后输出

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> times;
    for (int i = 0; i < n; i++) {
        int t;
        cin >> t;
        times.push_back(t);
    }
    sort(times.begin(), times.end());
    for (int t : times) {
        cout << t << " ";
    }
    cout << endl;
    cout << "最快 " << times[0] << " 分钟，最慢 " << times[times.size() - 1] << " 分钟" << endl;
    return 0;
}
```

### 检查

```text
uses: sort(
case:
5
32 18 45 25 18
---
18 18 25 32 45
最快 18 分钟，最慢 45 分钟
case:
1
30
---
30
最快 30 分钟，最慢 30 分钟
case:
4
60 5 40 20
---
5 20 40 60
最快 5 分钟，最慢 60 分钟
```

### 提示

先像上一关那样用 push_back 读进 times，再 sort(times.begin(), times.end());。排完后最快的是 times[0]，最慢的是 times[times.size() - 1]。

### 卡片

`sort(v.begin(), v.end());` 从小到大排序，要 `#include <algorithm>` · 排完 `v[0]` 最小，最后一个最大
