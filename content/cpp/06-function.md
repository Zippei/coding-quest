---
title: 函数与结构体
intro: 把常用的计算包成函数，用 & 让函数改到原来的变量，用 struct 把相关的数据打包。
---

## 函数

### 讲解

同一段计算要在好几个地方用，每次都抄一遍既啰嗦又容易抄错。**函数**把一段代码包起来、起个名字，要用的时候叫一声名字就行。

`int fare(int km) { ... }` 这一行里：

- 最前面的 `int` 是**返回值**的类型，也就是函数算完交回来的结果是个整数
- `fare` 是函数的名字
- 括号里的 `int km` 是**参数**，调用时传进来的值会放进 km

函数里写 `return 结果;` 把结果交回去。调用写成 `fare(5)`，整个式子就等于交回来的结果。

函数要写在 main 的**上面**，因为编译器从上往下读，main 里用到它时得已经认识它。不需要交回结果的函数，返回值类型写 `void`。写了返回 int 却忘了 return，编译器只给个警告，运行结果却说不准，写完一定检查每条路上都有 return。

### 例子

```cpp
#include <iostream>
using namespace std;

int boxFee(int count) {
    return count * 2;
}

int main() {
    cout << boxFee(3) << endl;
    int fee = boxFee(5) + 1;
    cout << fee << endl;
    return 0;
}
```

### 任务

打车费：起步价 10 元，包含 3 公里；超出的部分每公里 2 元。比如 5 公里是 10 + 2 × 2 = 14 元。

写一个函数 `int fare(int km)`，返回 km 公里的车费。main 已经写好了：读入两段行程的公里数，分别输出车费和合计。

### 输入

```text
2 5
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

// 在这里写 fare 函数


int main() {
    int a, b;
    cin >> a >> b;
    cout << "第一段 " << fare(a) << " 元" << endl;
    cout << "第二段 " << fare(b) << " 元" << endl;
    cout << "合计 " << fare(a) + fare(b) << " 元" << endl;
    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

int fare(int km) {
    if (km <= 3) {
        return 10;
    }
    return 10 + (km - 3) * 2;
}

int main() {
    int a, b;
    cin >> a >> b;
    cout << "第一段 " << fare(a) << " 元" << endl;
    cout << "第二段 " << fare(b) << " 元" << endl;
    cout << "合计 " << fare(a) + fare(b) << " 元" << endl;
    return 0;
}
```

### 检查

```text
uses: int fare(
case:
2 5
---
第一段 10 元
第二段 14 元
合计 24 元
case:
3 10
---
第一段 10 元
第二段 24 元
合计 34 元
case:
4 1
---
第一段 12 元
第二段 10 元
合计 22 元
case:
20 3
---
第一段 44 元
第二段 10 元
合计 54 元
```

### 提示

不超过 3 公里直接 return 10;。超过的话，多出来的是 km - 3 公里，车费是 10 + (km - 3) * 2。函数要写在 main 上面。

### 卡片

`int 名字(int 参数) { return 结果; }` 定义函数 · 函数写在 main 上面 · 不交回结果的函数用 `void`

## return 之后
type: quiz

### 代码

```cpp
#include <iostream>
using namespace std;

int twice(int x) {
    return x * 2;
    cout << "这行不会运行" << endl;
}

int main() {
    int a = twice(3);
    cout << a << endl;
    cout << twice(a) + 1 << endl;
    return 0;
}
```

### 问题

这段代码会输出什么？

### 选项

- `这行不会运行\n6\n这行不会运行\n13`
- [x] `6\n13`
- `6\n7`
- `6\n12`

### 解释

`return` 一边把结果交回去，一边让函数立刻结束，写在它后面的 cout 永远轮不到。

`twice(3)` 得到 6，存进 a。`twice(a)` 就是 `twice(6)`，得到 12，再加 1 是 13。

### 卡片

`return` 交回结果，并让函数立刻结束 · 调用 `f(x)` 整个式子就等于交回来的值

## 积分没加上
type: fix

### 讲解

调用函数时，参数默认是**传值**：函数拿到的是一份复印件，在函数里怎么改都只是改复印件，原来的变量纹丝不动。

想让函数直接改原来的变量，在参数类型后面加一个 `&`，这叫**传引用**：`void addPoints(int& points, int add)`。这时函数里的 points 就是原来那个变量本身，只是换了个名字。

### 任务

打卡积分：每打一天卡加 10 分；连续打卡 7 天及以上，再额外奖励 50 分。程序读入原有积分和连续打卡的天数，调用 addPoints 加分，最后输出 `现在积分 X`。

比如原有 100 分、打卡 3 天，输出 `现在积分 130`。现在输出的积分一直是原来的数，修好它。

### 输入

```text
100 3
```

### 初始代码

```cpp
#include <iostream>
using namespace std;

void addPoints(int points, int add) {
    points += add;
}

int main() {
    int points, days;
    cin >> points >> days;
    for (int i = 1; i <= days; i++) {
        addPoints(points, 10);
    }
    if (days >= 7) {
        addPoints(points, 50);
    }
    cout << "现在积分 " << points << endl;
    return 0;
}
```

### 答案

```cpp
#include <iostream>
using namespace std;

void addPoints(int& points, int add) {
    points += add;
}

int main() {
    int points, days;
    cin >> points >> days;
    for (int i = 1; i <= days; i++) {
        addPoints(points, 10);
    }
    if (days >= 7) {
        addPoints(points, 50);
    }
    cout << "现在积分 " << points << endl;
    return 0;
}
```

### 检查

```text
uses: &
case:
100 3
---
现在积分 130
case:
0 7
---
现在积分 120
case:
50 0
---
现在积分 50
case:
200 10
---
现在积分 350
```

### 提示

addPoints 里的 points 只是 main 里 points 的复印件，加完就扔了。在参数类型后面加 &，写成 int& points，函数改的就是 main 里那个 points。

### 卡片

传值：函数拿到复印件，改了不影响原变量 · `int& x` 传引用，改的就是原变量

## 结构体

### 讲解

一个同学有名字、语文成绩、数学成绩，拆成三个变量存，人一多就乱了。**结构体**（struct）把相关的几样数据打包成一种新的类型：

`struct Student { string name; int chinese; int math; };`

注意大括号后面还有一个分号。定义好以后，`Student s;` 就建了一个学生，用点号取里面的数据：`s.name`、`s.math`。里面的这几样叫**成员**。结构体也能装进 vector：`vector<Student> students;`。

### 例子

```cpp
#include <iostream>
#include <string>
using namespace std;

struct Drink {
    string name;
    int price;
};

int main() {
    Drink a;
    a.name = "芋泥波波";
    a.price = 18;
    cout << a.name << " " << a.price << " 元" << endl;
    Drink b = {"柠檬茶", 12};
    cout << b.name << " " << b.price << " 元" << endl;
    return 0;
}
```

### 任务

成绩单。定义结构体 `Student`，成员是 name（string）、chinese（int）、math（int）。

先读入人数 n，再读入 n 行，每行是 `姓名 语文 数学`，每人存成一个 Student 放进 vector。全部读完后，按输入顺序每人输出一行 `姓名 总分 X`，比如 `小王 总分 175`。

### 输入

```text
3
小王 90 85
小李 78 92
小张 60 70
```

### 初始代码

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// 在这里定义 Student 结构体


int main() {
    int n;
    cin >> n;
    // 读入 n 个同学放进 vector，再逐个输出总分

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Student {
    string name;
    int chinese;
    int math;
};

int main() {
    int n;
    cin >> n;
    vector<Student> students;
    for (int i = 0; i < n; i++) {
        Student s;
        cin >> s.name >> s.chinese >> s.math;
        students.push_back(s);
    }
    for (Student s : students) {
        cout << s.name << " 总分 " << s.chinese + s.math << endl;
    }
    return 0;
}
```

### 检查

```text
uses: struct Student
uses: push_back
case:
3
小王 90 85
小李 78 92
小张 60 70
---
小王 总分 175
小李 总分 170
小张 总分 130
case:
1
阿明 100 100
---
阿明 总分 200
case:
2
Tom 59 61
Amy 88 0
---
Tom 总分 120
Amy 总分 88
```

### 提示

先在 main 上面写 struct Student { string name; int chinese; int math; };。main 里建 vector<Student> students;，循环 n 次：Student s; cin >> s.name >> s.chinese >> s.math; students.push_back(s);。最后 for (Student s : students) 逐个输出。

### 卡片

`struct 名字 { 类型 成员; ... };` 打包数据，末尾有分号 · `s.name` 用点号取成员 · `vector<Student>` 装一组结构体

## 购物车结算

### 讲解

这一关把学过的东西合起来用：struct 存一件商品，vector 装整个购物车，函数算小计，累加器算合计，if 判断满减，`fixed` 和 `setprecision` 控制小数位数。

`cout << fixed << setprecision(2);` 单独写一次，之后输出的小数都会保留两位，整数不受影响。

不用一口气写完。按初始代码里的三步，写完一步就点运行看看对不对，再写下一步。

### 任务

初始代码已经定义好商品结构体 Item（名字 name、单价 price、数量 count）。

1. 写函数 `double subtotal(Item it)`，返回这件商品的小计：单价 × 数量
2. 读入商品种数 n，再读入 n 行 `商品名 单价 数量`（单价是小数，数量是整数），放进 vector
3. 每件商品输出一行 `商品名 x数量 小计 X`，比如 `牛奶 x2 小计 7.00`
4. 合计满 100 元（含 100）减 20 元。最后输出两行 `合计 X 元` 和 `实付 Y 元`

所有金额保留两位小数，x 是小写英文字母。

### 输入

```text
3
牛奶 3.5 2
牛排 45.8 2
面包 12.5 1
```

### 初始代码

```cpp
#include <iostream>
#include <iomanip>
#include <string>
#include <vector>
using namespace std;

struct Item {
    string name;
    double price;
    int count;
};

// 在这里写 subtotal 函数


int main() {
    int n;
    cin >> n;
    // 1. 读入 n 件商品放进 vector
    // 2. 逐行输出小计，同时累加合计
    // 3. 满 100 减 20，输出合计和实付

    return 0;
}
```

### 答案

```cpp
#include <iostream>
#include <iomanip>
#include <string>
#include <vector>
using namespace std;

struct Item {
    string name;
    double price;
    int count;
};

double subtotal(Item it) {
    return it.price * it.count;
}

int main() {
    int n;
    cin >> n;
    vector<Item> cart;
    for (int i = 0; i < n; i++) {
        Item it;
        cin >> it.name >> it.price >> it.count;
        cart.push_back(it);
    }
    cout << fixed << setprecision(2);
    double total = 0;
    for (Item it : cart) {
        double s = subtotal(it);
        cout << it.name << " x" << it.count << " 小计 " << s << endl;
        total += s;
    }
    double pay = total;
    if (total >= 100) {
        pay = total - 20;
    }
    cout << "合计 " << total << " 元" << endl;
    cout << "实付 " << pay << " 元" << endl;
    return 0;
}
```

### 检查

```text
uses: double subtotal(
uses: push_back
case:
3
牛奶 3.5 2
牛排 45.8 2
面包 12.5 1
---
牛奶 x2 小计 7.00
牛排 x2 小计 91.60
面包 x1 小计 12.50
合计 111.10 元
实付 91.10 元
case:
2
可乐 3 4
薯片 6.9 2
---
可乐 x4 小计 12.00
薯片 x2 小计 13.80
合计 25.80 元
实付 25.80 元
case:
2
书包 89.5 1
文具 10.5 1
---
书包 x1 小计 89.50
文具 x1 小计 10.50
合计 100.00 元
实付 80.00 元
case:
1
大米 50 2
---
大米 x2 小计 100.00
合计 100.00 元
实付 80.00 元
```

### 提示

subtotal 里一句 return it.price * it.count;。读入时每圈建一个 Item it;，cin >> it.name >> it.price >> it.count; 再 push_back。输出前先写一次 cout << fixed << setprecision(2);。合计用累加器 double total = 0;，最后 total >= 100 时实付是 total - 20，否则就是 total。

### 卡片

`cout << fixed << setprecision(2);` 写一次，之后的小数都保留两位 · 大程序拆成几步，写一步运行一次
