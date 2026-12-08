---
title: 循环
intro: 让程序重复做事：for、累加器、while 和 do while、break 和 continue，再用两层循环画图形。
---

## for 循环

### 讲解

要把一件事重复做很多遍时用**循环**。最常用的是 for：`for (int i = 1; i <= 5; i++) { ... }`，括号里三部分用分号隔开：

- `int i = 1`：开始前做一次，建一个计数用的变量 i
- `i <= 5`：每圈开始前检查，成立才继续转
- `i++`：每圈结束后做一次，`i++` 就是让 i 加 1

所以这个循环里 i 依次是 1、2、3、4、5，大括号里的代码运行 5 遍。

### 例子

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 3; i++) {
        cout << "第 " << i << " 杯奶茶做好了" << endl;
    }
    cout << "全部做好" << endl;
    return 0;
}
```

### 任务

健身打卡。读入天数 n，输出 n 行：`第 1 天：已打卡`、`第 2 天：已打卡`……一直到第 n 天（冒号是中文冒号）。

### 输入

```text
3
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // 在下面写循环

    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        cout << "第 " << i << " 天：已打卡" << endl;
    }
    return 0;
}
```

### 检查

```text
uses: for
case:
3
---
第 1 天：已打卡
第 2 天：已打卡
第 3 天：已打卡
case:
1
---
第 1 天：已打卡
case:
5
---
第 1 天：已打卡
第 2 天：已打卡
第 3 天：已打卡
第 4 天：已打卡
第 5 天：已打卡
```

### 提示

i 从 1 数到 n：for (int i = 1; i <= n; i++)。循环里输出 "第 " << i << " 天：已打卡"，别忘了 endl。

### 卡片

`for (int i = 1; i <= n; i++) { }` i 从 1 数到 n · `i++` 让 i 加 1

## 存钱挑战
type: fix

### 讲解

把一串数加起来，先在循环**外面**建一个变量 `int sum = 0;`，每转一圈写 `sum += i;`（这是 `sum = sum + i;` 的简写）。循环结束后 sum 就是总和。这种一路往上加的变量叫**累加器**。

写循环最常见的 bug 是**差一**：多转一圈或少转一圈。检查办法是拿最小的情况，比如 n = 1，在脑子里走一遍，看循环到底转了几圈。

### 任务

存钱挑战：第 1 天存 1 元，第 2 天存 2 元……第 n 天存 n 元。读入 n，输出 `共存 X 元`。比如 n 是 10，输出 `共存 55 元`。

现在算出来的钱总比实际少，修好它。

### 输入

```text
10
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int sum = 0;
    for (int i = 1; i < n; i++) {
        sum += i;
    }
    cout << "共存 " << sum << " 元" << endl;
    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    cout << "共存 " << sum << " 元" << endl;
    return 0;
}
```

### 检查

```text
case:
10
---
共存 55 元
case:
1
---
共存 1 元
case:
100
---
共存 5050 元
case:
30
---
共存 465 元
```

### 提示

用 n = 1 走一遍：i 从 1 开始，条件 i < 1 一开始就不成立，一圈都没转，sum 还是 0。第 n 天也要存，条件应该是 i <= n。

### 卡片

累加器：循环外 `int sum = 0;`，循环里 `sum += x;` · 写完用最小的情况走一遍，查是不是差一圈

## while 和 do while

### 讲解

for 适合事先知道要转几圈的情况。只知道“什么时候停”、不知道要转几圈时，用 `while (条件) { ... }`：每圈开始前检查条件，成立就转一圈，不成立就停。

大括号里一定要有让条件最终不成立的代码，不然会一直转下去，这叫**死循环**。

还有一种 `do { ... } while (条件);`：先运行一遍再检查条件，所以里面的代码至少运行一次。注意它最后有个分号。

### 例子

```cpp
#include <iostream>
using namespace std;

int main() {
    int water = 0;
    int cups = 0;
    while (water < 1000) {
        water += 300;
        cups++;
    }
    cout << "喝了 " << cups << " 杯，共 " << water << " 毫升" << endl;

    int n = 100;
    do {
        cout << "do while 至少运行一次" << endl;
    } while (n < 10);
    return 0;
}
```

### 任务

存钱买手机。读入手机价格和每个月能存的钱（都是整数），每月存一次，存的钱够了（大于等于价格）就停。输出 `需要 X 个月`。用 while 写。

比如价格 5000、每月存 800，6 个月才 4800 不够，第 7 个月够了，输出 `需要 7 个月`。

### 输入

```text
5000 800
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int price, save;
    cin >> price >> save;
    // 在下面用 while 算要几个月

    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int price, save;
    cin >> price >> save;
    int money = 0;
    int months = 0;
    while (money < price) {
        money += save;
        months++;
    }
    cout << "需要 " << months << " 个月" << endl;
    return 0;
}
```

### 检查

```text
uses: while
case:
5000 800
---
需要 7 个月
case:
1600 800
---
需要 2 个月
case:
100 300
---
需要 1 个月
case:
3999 1000
---
需要 4 个月
```

### 提示

准备两个变量：存了多少钱 money 和过了几个月 months，都从 0 开始。钱还不够就继续存：while (money < price) { money += save; months++; }，最后输出 months。

### 卡片

`while (条件) { }` 成立就再转一圈 · `do { } while (条件);` 先运行一次再检查 · 循环里要有让条件变成不成立的代码

## break 和 continue
type: quiz

### 代码

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 6; i++) {
        if (i == 3) {
            continue;
        }
        if (i == 5) {
            break;
        }
        cout << i;
    }
    cout << endl;
    cout << "结束" << endl;
    return 0;
}
```

### 问题

`continue;` 的意思是跳过这一圈剩下的代码，直接进入下一圈；`break;` 的意思是立刻结束整个循环。这段代码会输出什么？

### 选项

- `12456\n结束`
- [x] `124\n结束`
- `12\n结束`
- `1246\n结束`

### 解释

i 是 1、2 时正常输出。i 是 3 时遇到 continue，后面的 cout 被跳过，直接进入 i = 4 那一圈，输出 4。i 是 5 时遇到 break，整个循环结束，6 根本轮不到。循环结束后接着运行下面的代码，换行再输出 `结束`。

### 卡片

`continue;` 跳过这一圈剩下的，进入下一圈 · `break;` 立刻结束整个循环

## 打印三角形

### 讲解

循环里面还可以再套一个循环，叫**嵌套循环**。外层转一圈，内层要从头到尾转完一整轮。

画图形时，通常外层管“第几行”，内层管“这一行画几个”。一行画完后 `cout << endl;` 换行，再画下一行。

### 例子

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int row = 1; row <= 3; row++) {
        for (int col = 1; col <= 4; col++) {
            cout << "#";
        }
        cout << endl;
    }
    return 0;
}
```

### 任务

读入 n，用 `*` 画一个直角三角形：第 1 行 1 个 `*`，第 2 行 2 个……第 n 行 n 个。星号之间没有空格。

比如 n 是 3，输出：

- 第一行 `*`
- 第二行 `**`
- 第三行 `***`

### 输入

```text
4
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // 在下面用两层循环画三角形

    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) {
            cout << "*";
        }
        cout << endl;
    }
    return 0;
}
```

### 检查

```text
uses: for
case:
3
---
*
**
***
case:
1
---
*
case:
5
---
*
**
***
****
*****
```

### 提示

外层 for (int i = 1; i <= n; i++) 管第 i 行。第 i 行要画 i 个星号，所以内层写 for (int j = 1; j <= i; j++) { cout << "*"; }。内层结束后 cout << endl; 换行。

### 卡片

嵌套循环：外层管行，内层管这一行画几个 · 每行画完 `cout << endl;` 换行
