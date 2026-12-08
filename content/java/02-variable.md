---
title: 变量与类型
intro: 给数据起名字：int、double、String、boolean，整数除法，还有从外面读入数据。
---

## 变量

### 讲解

**变量**是给一个值起的名字，之后用名字就能拿到这个值，要改也只改一处。

Java 声明变量时要先写**类型**，说明这个变量装哪一种数据，装错了编译就不通过：

- `int` 整数，比如 15
- `double` 小数，比如 12.5
- `String` 一串文字，比如 `"珍珠奶茶"`，注意 S 是大写
- `boolean` 只有 `true`（是）和 `false`（否）两种值

`int cups = 2;` 声明一个整数变量 cups，并把 2 放进去。这里的 `=` 叫**赋值**，意思是“把右边的值存进左边”，不是数学里的等于。之后再改值就不用写类型了：`cups = cups + 1;` 先算出右边的 3，再存回 cups。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        String name = "珍珠奶茶";
        int price = 13;
        int cups = 2;
        boolean hot = false;
        System.out.println(name + " " + cups + " 杯");
        cups = cups + 1;
        System.out.println("再加一杯，共 " + cups + " 杯，" + price * cups + " 元");
        System.out.println("热饮：" + hot);
    }
}
```

### 任务

小林在坚持跑步打卡，初始代码里记着他的名字和已经连续打卡的天数。今天他又打了一次卡。

先让 days 加 1，再用变量 name 和 days 拼出一句话输出：`小林已连续打卡 7 天`。

不要把 7 直接写进代码，让程序自己算。

### 初始代码

```java
public class Main {
    public static void main(String[] args) {
        String name = "小林";
        int days = 6;
        // 在下面写代码

    }
}
```

### 答案

```java
public class Main {
    public static void main(String[] args) {
        String name = "小林";
        int days = 6;
        days = days + 1;
        System.out.println(name + "已连续打卡 " + days + " 天");
    }
}
```

### 检查

```text
avoid: 7
uses: name +
case:
---
小林已连续打卡 7 天
```

### 提示

第一句写 days = days + 1;。输出时把变量和文字用 + 拼起来：name + "已连续打卡 " + days + " 天"，注意“打卡”后面和“天”前面各有一个空格。

### 卡片

`int` 整数 · `double` 小数 · `String` 文字 · `boolean` 真假 · `类型 名字 = 值;` 声明变量

## 小数要用 double
type: fix

### 讲解

Java 对类型很严格：int 只能装整数。把 12.5 放进 int 变量，编译器会报 `incompatible types: possible lossy conversion from double to int`，意思是“小数放进整数会丢掉小数部分，不让放”。有小数的值要用 double 装。

int 和 double 一起算时，结果是 double。double 打印出来总带着小数点，算出 28 也会显示成 `28.0`。

### 任务

一份酸辣粉 12.5 元，买 2 份，再加 3 元打包费。程序本来要输出 `合计 28.0 元`，现在编译不通过，修好它。

### 初始代码

```java
public class Main {
    public static void main(String[] args) {
        int price = 12.5;
        int count = 2;
        int pack = 3;
        System.out.println("合计 " + (price * count + pack) + " 元");
    }
}
```

### 答案

```java
public class Main {
    public static void main(String[] args) {
        double price = 12.5;
        int count = 2;
        int pack = 3;
        System.out.println("合计 " + (price * count + pack) + " 元");
    }
}
```

### 检查

```text
uses: double
case:
---
合计 28.0 元
```

### 提示

报错指向的是 price 那一行：12.5 是小数，不能放进 int。把这一行的 int 改成 double 就好，份数和打包费本来就是整数，不用改。

### 卡片

有小数用 `double` · `possible lossy conversion` 是把小数塞进了 int · double 打印带小数点，比如 `28.0`

## 整数除法
type: quiz

### 讲解

两个 int 相除，结果还是 int，小数部分直接砍掉，不四舍五入。只要有一边是 double，结果就是小数。

在值前面写 `(double)`，可以把整数临时当成小数用，这叫**强制转换**。反过来 `(int)` 会把小数的小数部分砍掉，变成整数。

### 代码

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7 / 2.0);
        System.out.println((double) 7 / 2);
        System.out.println((double) (7 / 2));
        System.out.println((int) 3.9);
    }
}
```

### 问题

这段代码会输出什么？

### 选项

- `3.5\n3.5\n3.5\n3.5\n4`
- `3\n3.5\n3.5\n3.5\n3`
- [x] `3\n3.5\n3.5\n3.0\n3`
- `3\n3.5\n3.0\n3.0\n4`

### 解释

- `7 / 2` 两边都是整数，3.5 被砍成 3
- `7 / 2.0` 有一边是小数，得 3.5
- `(double) 7 / 2` 先把 7 转成 7.0，再除以 2，得 3.5
- `(double) (7 / 2)` 括号里先算，整数除法得 3，再转成小数，打印成 3.0
- `(int) 3.9` 直接砍掉小数部分，是 3 不是 4

### 卡片

`int / int` 小数被砍掉，`7 / 2` 是 3 · `(double) x` 转成小数 · `(int) x` 砍掉小数部分

## 读入输入

### 讲解

程序常常要读外面给的数据，比如顾客点了什么、买几杯。Java 用 **Scanner**（扫描器）来读，分三步：

- 文件最上面写 `import java.util.Scanner;`。**import** 的意思是“把别处写好的工具借进来用”
- main 里写 `Scanner sc = new Scanner(System.in);`，造一个从输入里读数据的扫描器，起名叫 sc
- `sc.nextInt()` 读一个整数，`sc.nextDouble()` 读一个小数，`sc.next()` 读一个词（碰到空格或换行就停）

还有一个 `sc.nextLine()` 读一整行，它和 nextInt 混着用时容易读到一个空行，这门课先不用它。

运行时，程序读到的就是本关给出的输入。

### 例子

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        int price = sc.nextInt();
        System.out.println(name + " 单价 " + price + " 元");
    }
}
```

### 任务

奶茶下单。依次读入奶茶名字、单价（整数）、杯数（整数），输出 `名字 X 杯，共 Y 元`，例如 `珍珠奶茶 2 杯，共 26 元`。逗号是中文逗号。

### 输入

```text
珍珠奶茶
13
2
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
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
        String name = sc.next();
        int price = sc.nextInt();
        int cups = sc.nextInt();
        System.out.println(name + " " + cups + " 杯，共 " + price * cups + " 元");
    }
}
```

### 检查

```text
uses: sc.next()
uses: sc.nextInt()
case:
珍珠奶茶
13
2
---
珍珠奶茶 2 杯，共 26 元
case:
杨枝甘露
16
3
---
杨枝甘露 3 杯，共 48 元
case:
柠檬茶
9
1
---
柠檬茶 1 杯，共 9 元
```

### 提示

按顺序读：String name = sc.next(); int price = sc.nextInt(); int cups = sc.nextInt();。总价是 price * cups，拼进句子里。

### 卡片

`import java.util.Scanner;` 写在最上面 · `Scanner sc = new Scanner(System.in);` · `sc.nextInt()` 整数 · `sc.nextDouble()` 小数 · `sc.next()` 一个词

## 平均分

### 讲解

算平均分时，总分和科目数都是 int，直接相除小数会被砍掉。先把总分强制转换成 double 再除：`(double) sum / 3`。

小数位数太多不好看，可以用 `System.out.printf` 按格式输出。格式里的 `%.2f` 表示“这里放一个小数，保留两位，四舍五入”，`%d` 表示“这里放一个整数”，后面的值按顺序填进去。printf 不会自动换行，要在格式末尾写 `\n`，它代表换行。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        int sum = 256;
        System.out.println(sum / 3);
        System.out.println((double) sum / 3);
        System.out.printf("%.2f\n", (double) sum / 3);
        System.out.printf("共 %d 科，平均 %.1f 分\n", 3, (double) sum / 3);
    }
}
```

### 任务

读入三门课的成绩（整数），输出两行：`总分 X` 和 `平均分 Y`，Y 保留两位小数。

### 输入

```text
90
85
81
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        int c = sc.nextInt();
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
        int a = sc.nextInt();
        int b = sc.nextInt();
        int c = sc.nextInt();
        int sum = a + b + c;
        System.out.println("总分 " + sum);
        System.out.printf("平均分 %.2f\n", (double) sum / 3);
    }
}
```

### 检查

```text
uses: printf
case:
90
85
81
---
总分 256
平均分 85.33
case:
100
100
99
---
总分 299
平均分 99.67
case:
60
70
80
---
总分 210
平均分 70.00
case:
0
0
1
---
总分 1
平均分 0.33
```

### 提示

先算 int sum = a + b + c;。平均分如果写 sum / 3，256 分会算成 85.00。要写 (double) sum / 3，再放进 System.out.printf("平均分 %.2f\n", ...) 里。

### 卡片

`(double) sum / 3` 先转小数再除 · `printf("%.2f\n", x)` 保留两位小数 · `%d` 放整数
