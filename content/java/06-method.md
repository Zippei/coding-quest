---
title: 方法与类
intro: 把代码打包起来：写方法、返回值、方法重载，再自己设计一个类。
---

## 写一个方法

### 讲解

同一段计算要在好几个地方用，每次都抄一遍很容易抄错。可以把它打包成一个**方法**（别的语言里叫函数），起个名字，用的时候喊名字就行。

`static int pay(int total) { ... }` 从左往右看：

- `static` 这一关先照写，后面讲类的时候就知道它的意思了
- `int` 是**返回值**的类型：方法算完交回去的结果是整数。什么都不交回去就写 `void`
- `pay` 是方法名，括号里的 `int total` 是**参数**：调用时从外面传进来的值
- 方法里用 `return 结果;` 把结果交回给调用它的地方

方法写在 `class Main` 的大括号里、main 的外面。main 本身也是一个方法：“返回 void、名叫 main 的方法”，开头那句模板现在能看懂一大半了。

### 例子

```java
public class Main {
    static int square(int x) {
        return x * x;
    }

    static void hello(String name) {
        System.out.println("你好，" + name);
    }

    public static void main(String[] args) {
        System.out.println(square(5));
        System.out.println(square(3) + square(4));
        hello("小林");
    }
}
```

### 任务

外卖满减：满 100 元减 20，满 50 元减 8，不满 50 元不减。

写一个方法 `static int pay(int total)`，传入订单金额，返回实付金额。main 已经写好了，它会读入两个订单金额，分别调用 pay 并输出 `实付 X 元`。你只需要写 pay 方法。

### 输入

```text
120
60
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    // 在这里写 pay 方法


    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("实付 " + pay(a) + " 元");
        System.out.println("实付 " + pay(b) + " 元");
    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    static int pay(int total) {
        if (total >= 100) {
            return total - 20;
        } else if (total >= 50) {
            return total - 8;
        } else {
            return total;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("实付 " + pay(a) + " 元");
        System.out.println("实付 " + pay(b) + " 元");
    }
}
```

### 检查

```text
uses: return
case:
120
60
---
实付 100 元
实付 52 元
case:
100
50
---
实付 80 元
实付 42 元
case:
99
49
---
实付 91 元
实付 49 元
case:
30
200
---
实付 30 元
实付 180 元
```

### 提示

方法的第一行是 static int pay(int total) {。里面用 if / else if / else 分三种情况，每种情况都 return 一个结果：满 100 返回 total - 20，满 50 返回 total - 8，否则原样返回 total。

### 卡片

`static 返回类型 名字(参数) { return 值; }` · 不返回东西写 `void` · 方法写在 class 里、main 外

## 忘了 return
type: fix

### 讲解

方法声明了返回类型（比如 double），就必须用 return 交回一个这个类型的值。在方法里算出来的变量只在方法里面有效，不 return，外面拿不到。

如果编译器发现方法有一条路线走到最后都没碰到 return，会报 `missing return statement`（缺少 return 语句）。

### 任务

会员价：满 100 元打八折，不满 100 元打九折。方法 vipPrice 传入原价，返回会员价。程序读入原价（可能带小数），输出 `会员价 X 元`，X 保留两位小数。

现在编译不通过，修好它。

### 输入

```text
150
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    static double vipPrice(double price) {
        double result;
        if (price >= 100) {
            result = price * 0.8;
        } else {
            result = price * 0.9;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double price = sc.nextDouble();
        System.out.printf("会员价 %.2f 元\n", vipPrice(price));
    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    static double vipPrice(double price) {
        double result;
        if (price >= 100) {
            result = price * 0.8;
        } else {
            result = price * 0.9;
        }
        return result;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double price = sc.nextDouble();
        System.out.printf("会员价 %.2f 元\n", vipPrice(price));
    }
}
```

### 检查

```text
uses: return
case:
150
---
会员价 120.00 元
case:
50
---
会员价 45.00 元
case:
100
---
会员价 80.00 元
case:
88.8
---
会员价 79.92 元
```

### 提示

vipPrice 算出了 result，却没有交回去。在方法最后一个右大括号前面加一句 return result;。

### 卡片

声明了返回类型就要 `return` · `missing return statement` 是有路线没 return · 方法里的变量出了方法就拿不到

## 方法重载
type: quiz

### 讲解

同一个类里可以有好几个**同名**的方法，只要它们的参数不一样（个数不同，或者类型不同），这叫**方法重载**。调用时 Java 看你传了几个参数、各是什么类型，自动挑最合适的那一个。

你一直在用的 println 就是重载的：传整数、小数、文字它都能打印，其实是好几个同名的方法。

### 代码

```java
public class Main {
    static int total(int a, int b) {
        return a + b;
    }

    static double total(double a, double b) {
        return a + b;
    }

    static int total(int a, int b, int c) {
        return a + b + c;
    }

    public static void main(String[] args) {
        System.out.println(total(3, 4));
        System.out.println(total(1.5, 2));
        System.out.println(total(1, 2, 3));
    }
}
```

### 问题

这段代码会输出什么？

### 选项

- [x] `7\n3.5\n6`
- `7.0\n3.5\n6.0`
- `7\n3\n6`
- 编译出错，方法名重复了

### 解释

三个 total 参数不同，是合法的重载。

- `total(3, 4)` 两个整数，最合适的是第一个，返回 int 的 7
- `total(1.5, 2)` 有小数，int 版本放不下 1.5，只能用 double 版本，2 被当成 2.0，结果 3.5
- `total(1, 2, 3)` 三个参数，只有第三个对得上，结果 6

### 卡片

同名方法，参数个数或类型不同，叫重载 · 调用时按传入的参数自动挑一个

## 写一个类

### 讲解

**类**是自己设计的一种新类型，像一张图纸，规定这种东西有哪些数据、能做哪些事。照着图纸用 `new` 造出来的具体东西叫**对象**。

- **字段**：写在类里的变量，比如 `String name;`，每个对象都有自己的一份
- **构造方法**：名字和类名一样、不写返回类型的方法，`new` 的时候自动运行，用来给字段填上初始值。参数和字段同名时，`this.name` 指“这个对象自己的 name”
- 不带 static 的方法属于某个对象，要用 `对象.方法()` 来调用

新的类可以和 Main 写在同一个文件里，前面不加 public。到这里，开头模板里的 `class` 和 `static` 都有着落了：Main 也是一个类，main 带 static，所以不用先造 Main 对象就能运行。

### 例子

```java
class Cat {
    String name;
    int age;

    Cat(String name, int age) {
        this.name = name;
        this.age = age;
    }

    void hello() {
        System.out.println("我是" + name + "，今年 " + age + " 岁");
    }
}

public class Main {
    public static void main(String[] args) {
        Cat a = new Cat("咪咪", 2);
        Cat b = new Cat("大橘", 5);
        a.hello();
        b.hello();
        System.out.println(b.name);
    }
}
```

### 任务

奶茶点单。写一个类 Drink：

- 字段 `name`（String）和 `price`（int）
- 构造方法 `Drink(String name, int price)`，把两个参数存进字段
- 方法 `int total(int cups)`，返回买 cups 杯一共多少钱

main 已经写好了：读入名字、单价、杯数，造一个 Drink 对象，输出 `珍珠奶茶 3 杯，共 39 元` 这样的一行。你只需要写 Drink 类。

### 输入

```text
珍珠奶茶
13
3
```

### 初始代码

```java
import java.util.Scanner;

// 在这里写 Drink 类


public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        int price = sc.nextInt();
        int cups = sc.nextInt();
        Drink d = new Drink(name, price);
        System.out.println(d.name + " " + cups + " 杯，共 " + d.total(cups) + " 元");
    }
}
```

### 答案

```java
import java.util.Scanner;

class Drink {
    String name;
    int price;

    Drink(String name, int price) {
        this.name = name;
        this.price = price;
    }

    int total(int cups) {
        return price * cups;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        int price = sc.nextInt();
        int cups = sc.nextInt();
        Drink d = new Drink(name, price);
        System.out.println(d.name + " " + cups + " 杯，共 " + d.total(cups) + " 元");
    }
}
```

### 检查

```text
uses: class Drink
uses: this.
case:
珍珠奶茶
13
3
---
珍珠奶茶 3 杯，共 39 元
case:
柠檬茶
9
1
---
柠檬茶 1 杯，共 9 元
case:
杨枝甘露
16
2
---
杨枝甘露 2 杯，共 32 元
```

### 提示

照着例子里的 Cat 写：class Drink { } 里先写两个字段，再写构造方法 Drink(String name, int price) { this.name = name; this.price = price; }，最后写 int total(int cups) { return price * cups; }。

### 卡片

`class 名字 { 字段 构造方法 方法 }` · `new 类名(参数)` 造对象 · `this.name` 指对象自己的字段

## 综合：记账本

### 讲解

类能把数据和“改这些数据的规矩”放在一起。比如钱包余额不能被花成负数，就把检查写进花钱的方法里，外面的代码只管调用，不用每次都自己判断。

方法也可以返回 boolean，用 true 和 false 告诉调用它的地方“办成了没有”。

### 任务

写完钱包类 Wallet 的两个方法：

- `void income(int money)`：余额 balance 加上 money
- `boolean spend(int money)`：余额够就扣掉 money 并返回 true；不够就不扣，返回 false

再补完 main 里的循环：每次读入一笔记录，`type` 是 `收入` 或 `支出`，`money` 是金额。收入就调用 income；支出就调用 spend，花不出去时输出 `余额不足，X 元没花出去`（X 是这笔金额，逗号是中文逗号）。

输入先给初始余额，再给记录的条数，后面每行一条记录。最后一行的余额已经写好了。

### 输入

```text
100
3
支出 30
收入 50
支出 200
```

### 初始代码

```java
import java.util.Scanner;

class Wallet {
    int balance;

    Wallet(int balance) {
        this.balance = balance;
    }

    // 在这里写 income 和 spend 方法

}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Wallet w = new Wallet(sc.nextInt());
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String type = sc.next();
            int money = sc.nextInt();
            // 收入就调用 income，支出就调用 spend，花不出去时输出提示

        }
        System.out.println("余额 " + w.balance + " 元");
    }
}
```

### 答案

```java
import java.util.Scanner;

class Wallet {
    int balance;

    Wallet(int balance) {
        this.balance = balance;
    }

    void income(int money) {
        balance += money;
    }

    boolean spend(int money) {
        if (money > balance) {
            return false;
        }
        balance -= money;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Wallet w = new Wallet(sc.nextInt());
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String type = sc.next();
            int money = sc.nextInt();
            if (type.equals("收入")) {
                w.income(money);
            } else {
                boolean ok = w.spend(money);
                if (!ok) {
                    System.out.println("余额不足，" + money + " 元没花出去");
                }
            }
        }
        System.out.println("余额 " + w.balance + " 元");
    }
}
```

### 检查

```text
uses: void income
uses: boolean spend
uses: .equals(
case:
100
3
支出 30
收入 50
支出 200
---
余额不足，200 元没花出去
余额 120 元
case:
0
2
支出 5
收入 20
---
余额不足，5 元没花出去
余额 20 元
case:
50
1
支出 50
---
余额 0 元
case:
10
4
收入 10
支出 15
支出 6
收入 1
---
余额不足，6 元没花出去
余额 6 元
```

### 提示

income 里写 balance += money;。spend 里先判断 money > balance，成立就 return false;，否则 balance -= money; 再 return true;。main 的循环里用 type.equals("收入") 分两种情况；支出时 boolean ok = w.spend(money);，ok 是 false 就输出提示。

### 卡片

类把数据和操作数据的方法放在一起 · 方法可以返回 `boolean`，告诉调用者办成了没有
