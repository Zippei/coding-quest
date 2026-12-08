---
title: 数组与 ArrayList
intro: 把一串数据装在一起：数组的下标和遍历、越界报错，还有能变长的 ArrayList。
---

## 数组和下标
type: quiz

### 讲解

一周 7 天的步数，建 7 个变量太麻烦。**数组**把同一种类型的多个值按顺序装在一起，有两种建法：

- `int[] steps = {8000, 6500, 12000};` 直接写出里面的值
- `int[] cups = new int[4];` 先占好 4 个位置，int 数组的每个位置一开始都是 0

每个位置有个编号，叫**下标**，下标**从 0 开始数**：第一个是 `steps[0]`，第二个是 `steps[1]`。`steps.length` 是元素个数（后面不加括号），所以最后一个是 `steps[steps.length - 1]`。数组建好以后，长度就不能再变了。

### 代码

```java
public class Main {
    public static void main(String[] args) {
        int[] cups = new int[4];
        cups[1] = 3;
        cups[3] = cups[1] + 2;
        System.out.println(cups.length);
        System.out.println(cups[0]);
        System.out.println(cups[3]);
        System.out.println(cups[cups.length - 1] - cups[1]);
    }
}
```

### 问题

这段代码会输出什么？

### 选项

- [x] `4\n0\n5\n2`
- `3\n0\n5\n2`
- `4\n3\n5\n2`
- `4\n0\n5\n5`

### 解释

`new int[4]` 建了 4 个位置，下标是 0 到 3，一开始都是 0。`cups[1] = 3` 改的是第二个位置，第一个 `cups[0]` 还是 0。`cups[3]` 是 3 + 2 = 5。

length 是 4，最后一个的下标是 4 - 1 = 3，所以最后一行是 cups[3] - cups[1]，也就是 5 - 3 = 2。

### 卡片

`int[] a = {1, 2, 3};` 或 `new int[n]` · 下标从 0 开始 · `a.length` 个数，最后一个是 `a[a.length - 1]`

## 遍历数组

### 讲解

**遍历**就是把数组里的每个元素都过一遍。最常用的写法是让 i 从 0 走到 length - 1：`for (int i = 0; i < a.length; i++)`，循环里用 `a[i]` 取出当前这个。

只读不改时还有更省事的写法：`for (int x : a) { ... }`，读作“对 a 里的每一个 x”，每转一圈 x 就是下一个元素，不用管下标。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        String[] names = {"小王", "小李", "小张"};
        for (int i = 0; i < names.length; i++) {
            System.out.println((i + 1) + "号：" + names[i]);
        }
        int[] bills = {12, 35, 8};
        int total = 0;
        for (int b : bills) {
            total += b;
        }
        System.out.println("总共 " + total + " 元");
    }
}
```

### 任务

班级成绩。初始代码已经读入人数 n，并把 n 个成绩存进了数组 scores。

遍历 scores，输出两行：`最高分 X` 和 `及格 Y 人`。60 分及以上算及格。

找最高分的办法：先假设第一个就是最高分，之后每遇到一个更高的，就把它换上去。

### 输入

```text
5
72
95
58
60
88
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] scores = new int[n];
        for (int i = 0; i < n; i++) {
            scores[i] = sc.nextInt();
        }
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
        int[] scores = new int[n];
        for (int i = 0; i < n; i++) {
            scores[i] = sc.nextInt();
        }
        int max = scores[0];
        int pass = 0;
        for (int s : scores) {
            if (s > max) {
                max = s;
            }
            if (s >= 60) {
                pass++;
            }
        }
        System.out.println("最高分 " + max);
        System.out.println("及格 " + pass + " 人");
    }
}
```

### 检查

```text
case:
5
72
95
58
60
88
---
最高分 95
及格 4 人
case:
3
40
59
30
---
最高分 59
及格 0 人
case:
1
100
---
最高分 100
及格 1 人
case:
4
60
60
61
59
---
最高分 61
及格 3 人
```

### 提示

循环前准备 int max = scores[0]; 和 int pass = 0;。用 for (int s : scores) 遍历：s > max 时 max = s;，s >= 60 时 pass++;。两行输出写在循环外面。

### 卡片

`for (int i = 0; i < a.length; i++)` 按下标遍历 · `for (int x : a)` 依次取出每个元素

## 数组越界
type: fix

### 讲解

用了不存在的下标，比如 7 个元素的数组去取 `a[7]`，Java 会让程序当场停下，报 `ArrayIndexOutOfBoundsException`（数组下标越界）。

这种程序运行到一半出的错叫**异常**。报错后面跟着的数字，就是出问题的那个下标。

最常见的原因是循环条件写成了 `i <= a.length`：下标最大只到 length - 1，多转的那一圈就越界了。

### 任务

一周 7 天的步数，初始代码已经读进了数组 steps。程序要输出两行：`一周共 X 步` 和 `达标 Y 天`（8000 步及以上算达标）。

现在一运行就报 ArrayIndexOutOfBoundsException，修好它。

### 输入

```text
8200 5300 10100 7600 12000 3900 8000
```

### 初始代码

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] steps = new int[7];
        for (int i = 0; i < steps.length; i++) {
            steps[i] = sc.nextInt();
        }
        int total = 0;
        int good = 0;
        for (int i = 0; i <= steps.length; i++) {
            total += steps[i];
            if (steps[i] >= 8000) {
                good++;
            }
        }
        System.out.println("一周共 " + total + " 步");
        System.out.println("达标 " + good + " 天");
    }
}
```

### 答案

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] steps = new int[7];
        for (int i = 0; i < steps.length; i++) {
            steps[i] = sc.nextInt();
        }
        int total = 0;
        int good = 0;
        for (int i = 0; i < steps.length; i++) {
            total += steps[i];
            if (steps[i] >= 8000) {
                good++;
            }
        }
        System.out.println("一周共 " + total + " 步");
        System.out.println("达标 " + good + " 天");
    }
}
```

### 检查

```text
avoid: <= steps.length
case:
8200 5300 10100 7600 12000 3900 8000
---
一周共 55100 步
达标 4 天
case:
0 0 0 0 0 0 0
---
一周共 0 步
达标 0 天
case:
9000 9000 9000 9000 9000 9000 9000
---
一周共 63000 步
达标 7 天
case:
1 2 3 4 5 6 8000
---
一周共 8021 步
达标 1 天
```

### 提示

报错信息里的数字是 7，说明程序去取了 steps[7]，可 7 个元素的下标只有 0 到 6。看第二个 for 的条件，把 <= 改成 <。

### 卡片

下标范围是 0 到 `length - 1` · 越界会报 `ArrayIndexOutOfBoundsException` · 循环条件写 `i < a.length`

## ArrayList

### 讲解

数组的长度定死了，购物车这种随时往里加东西的场景不好用。**ArrayList** 是能自动变长的列表：

- 最上面写 `import java.util.ArrayList;`
- `ArrayList<String> cart = new ArrayList<>();` 建一个空列表，尖括号里写它装什么类型。装整数要写 `ArrayList<Integer>`，不能写 int
- `cart.add("牛奶")` 加到末尾，`cart.get(0)` 取第一个（下标同样从 0 开始），`cart.remove(0)` 删掉第一个
- `cart.size()` 是有几个。它是方法，要带括号，和数组的 length 不一样

直接 println 一个 ArrayList，会输出 `[牛奶, 面包]` 这样的格式。

### 例子

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> cart = new ArrayList<>();
        cart.add("牛奶");
        cart.add("面包");
        cart.add("鸡蛋");
        System.out.println(cart.size());
        System.out.println(cart.get(1));
        cart.remove(0);
        System.out.println(cart);
    }
}
```

### 任务

购物车。初始代码会一个一个读入商品名，读到 `结账` 就停下。

1. 在循环里把每个商品 add 进 cart
2. 循环结束后先输出 `共 N 件`，再按顺序每行输出一件，格式是 `序号. 商品名`，序号从 1 开始，点是英文句点，后面有一个空格，例如 `1. 牛奶`

### 输入

```text
牛奶
面包
辣条
结账
```

### 初始代码

```java
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ArrayList<String> cart = new ArrayList<>();
        String item = sc.next();
        while (!item.equals("结账")) {
            // 把 item 加进 cart

            item = sc.next();
        }
        // 在下面输出

    }
}
```

### 答案

```java
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ArrayList<String> cart = new ArrayList<>();
        String item = sc.next();
        while (!item.equals("结账")) {
            cart.add(item);
            item = sc.next();
        }
        System.out.println("共 " + cart.size() + " 件");
        for (int i = 0; i < cart.size(); i++) {
            System.out.println((i + 1) + ". " + cart.get(i));
        }
    }
}
```

### 检查

```text
uses: cart.add(
uses: cart.size()
uses: cart.get(
case:
牛奶
面包
辣条
结账
---
共 3 件
1. 牛奶
2. 面包
3. 辣条
case:
西瓜
结账
---
共 1 件
1. 西瓜
case:
结账
---
共 0 件
case:
米
油
盐
酱油
结账
---
共 4 件
1. 米
2. 油
3. 盐
4. 酱油
```

### 提示

循环里加一句 cart.add(item);。输出时先写 "共 " + cart.size() + " 件"，再用 for (int i = 0; i < cart.size(); i++) 遍历，每行输出 (i + 1) + ". " + cart.get(i)。

### 卡片

`ArrayList<String> list = new ArrayList<>();` · `add(x)` 加到末尾 · `get(i)` 取 · `size()` 个数 · `remove(i)` 删
