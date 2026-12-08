---
title: 循环
intro: 让程序重复做事：for、累加器、while、break 和 continue、嵌套循环。
---

## for 循环

### 讲解

同一件事要做很多遍，用**循环**，不用把代码复制好几份。

`for (int i = 1; i <= 5; i++) { ... }` 括号里三部分用分号隔开：

- `int i = 1` 起点：准备一个计数的变量 i，从 1 开始
- `i <= 5` 条件：成立就再转一圈，不成立就结束
- `i++` 每转完一圈做的事，`i++` 就是 `i = i + 1`

所以这个循环里 i 依次是 1、2、3、4、5，大括号里的代码运行 5 遍。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            System.out.println("第 " + i + " 杯奶茶做好了");
        }
        System.out.println("全部做好");
    }
}
```

### 任务

读入打卡天数 n，先输出 n 行 `第 1 天：已打卡`、`第 2 天：已打卡`……一直到第 n 天，最后一行输出 `连续打卡 n 天`（n 换成具体数字）。冒号是中文冒号。

### 输入

```text
3
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // 在下面写代码

    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            System.out.println("第 " + i + " 天：已打卡");
        }
        System.out.println("连续打卡 " + n + " 天");
    }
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
连续打卡 3 天
case:
1
---
第 1 天：已打卡
连续打卡 1 天
case:
5
---
第 1 天：已打卡
第 2 天：已打卡
第 3 天：已打卡
第 4 天：已打卡
第 5 天：已打卡
连续打卡 5 天
```

### 提示

循环写 for (int i = 1; i <= n; i++)，里面输出 "第 " + i + " 天：已打卡"。最后那行在循环的大括号外面写，不然每天都会输出一次。

### 卡片

`for (int i = 1; i <= n; i++) { }` 转 n 圈 · `i++` 就是 `i = i + 1`

## 累加器

### 讲解

求一串数的和，要准备一个变量当“账本”：循环开始前设成 0，每转一圈把新的数加进去。这种变量叫**累加器**。

`total += x;` 是 `total = total + x;` 的简写。

累加器一定要声明在循环**外面**。放进循环里，每一圈都会被重新设成 0，前面加的全白费。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 100; i++) {
            total += i;
        }
        System.out.println("1 加到 100 等于 " + total);
    }
}
```

### 任务

记账。先读入天数 n，再读入 n 天每天的花费（整数）。输出两行：`总共 X 元` 和 `日均 Y 元`，Y 保留两位小数。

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

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // 在下面写代码

    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int total = 0;
        for (int i = 0; i < n; i++) {
            total += sc.nextInt();
        }
        System.out.println("总共 " + total + " 元");
        System.out.printf("日均 %.2f 元\n", (double) total / n);
    }
}
```

### 检查

```text
uses: for
case:
5
12
35
8
50
23
---
总共 128 元
日均 25.60 元
case:
3
30
29
100
---
总共 159 元
日均 53.00 元
case:
1
7
---
总共 7 元
日均 7.00 元
case:
4
10
10
10
11
---
总共 41 元
日均 10.25 元
```

### 提示

循环前写 int total = 0;，循环转 n 圈，每圈 total += sc.nextInt();。日均用上一章的办法：(double) total / n，配合 printf 的 %.2f。

### 卡片

`int total = 0;` 写在循环外 · `total += x;` 累加 · 求平均先转 `double` 再除

## while 循环

### 讲解

有时候不知道要转几圈，只知道“到什么时候停”，这时用 **while**：`while (条件) { ... }`，条件成立就一直转，不成立就停。

循环里一定要有让条件变化的代码。条件永远成立，程序就会一直转下去停不下来，这叫**死循环**，在这里运行超时会被强行停止。

`money -= 15;` 是 `money = money - 15;` 的简写。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        int money = 50;
        int cups = 0;
        while (money >= 15) {
            money -= 15;
            cups++;
        }
        System.out.println("能买 " + cups + " 杯，剩 " + money + " 元");
    }
}
```

### 任务

攒钱买手机。读入目标金额和每周能存的钱（都是整数），从 0 元开始每周存一次，存到不少于目标为止。

输出 `第 N 周攒够，共 S 元`，N 是第几周攒够，S 是那时一共存了多少。逗号是中文逗号。

### 输入

```text
1000
300
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int target = sc.nextInt();
        int weekly = sc.nextInt();
        // 在下面写代码

    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int target = sc.nextInt();
        int weekly = sc.nextInt();
        int saved = 0;
        int weeks = 0;
        while (saved < target) {
            saved += weekly;
            weeks++;
        }
        System.out.println("第 " + weeks + " 周攒够，共 " + saved + " 元");
    }
}
```

### 检查

```text
uses: while
case:
1000
300
---
第 4 周攒够，共 1200 元
case:
900
300
---
第 3 周攒够，共 900 元
case:
50
100
---
第 1 周攒够，共 100 元
case:
2999
500
---
第 6 周攒够，共 3000 元
```

### 提示

准备两个变量：saved 存了多少、weeks 过了几周，都从 0 开始。条件是“还没攒够”：while (saved < target)，每圈 saved += weekly; weeks++;。

### 卡片

`while (条件) { }` 成立就一直转 · 循环里要让条件最终变成 false，不然是死循环

## break 和 continue
type: quiz

### 讲解

循环转到一半也能改变走向：

- `break;` 直接结束整个循环，跳到循环后面
- `continue;` 跳过这一圈剩下的代码，直接进入下一圈

### 代码

```java
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            if (i % 3 == 0) {
                continue;
            }
            if (i > 7) {
                break;
            }
            System.out.println(i);
        }
        System.out.println("结束");
    }
}
```

### 问题

这段代码会输出什么？

### 选项

- `1\n2\n结束`
- [x] `1\n2\n4\n5\n7\n结束`
- `1\n2\n4\n5\n7\n8\n10\n结束`
- `1\n2\n3\n4\n5\n6\n7\n结束`

### 解释

i 是 3 和 6 时能被 3 整除，continue 跳过了输出，但循环还在继续。i 到 8 时，8 不能被 3 整除，往下走到 `i > 7` 成立，break 让整个循环结束，9 和 10 都不会再轮到。最后输出循环后面的“结束”。

### 卡片

`break;` 结束整个循环 · `continue;` 跳过这一圈，进入下一圈

## 嵌套循环

### 讲解

循环里面再套一个循环，叫**嵌套循环**。外层转一圈，内层就要从头到尾完整转一遍。

它常用来处理“行和列”：外层管第几行，内层管这一行里的每一格。每行结束后用 `System.out.println();` 换行。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 2; row++) {
            for (int col = 1; col <= 3; col++) {
                System.out.print(row + "-" + col + " ");
            }
            System.out.println();
        }
    }
}
```

### 任务

给打卡日历画个星星三角形。读入 n，输出 n 行星号 `*`：第 1 行 1 个，第 2 行 2 个……第 n 行 n 个。星号之间不加空格。

### 输入

```text
3
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // 在下面写代码

    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= i; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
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

外层 for (int i = 1; i <= n; i++) 管第几行。第 i 行要 i 个星号，所以内层写 for (int j = 1; j <= i; j++)，里面用 print 输出一个 "*"。内层结束后 println() 换行。

### 卡片

外层转一圈，内层完整转一遍 · 内层次数可以跟着外层变，比如 `j <= i`
