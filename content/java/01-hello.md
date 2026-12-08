---
title: 第一个程序
intro: 写出第一个 Java 程序：固定的模板、输出一句话、做算术。
---

## 你好，Java

### 讲解

Java 程序都要套一层固定的“外壳”，见下面例子的第 1、2 行和最后两行的大括号：

- `public class Main` 声明一个叫 Main 的**类**，暂时把它当成装代码的盒子。本游戏里类名必须叫 Main，写成别的名字会编译出错
- `public static void main(String[] args)` 是 **main 方法**，程序从这里开始运行
- 你的代码写在 main 后面那对大括号里

这几个单词现在先当成模板照抄，学到第 6 章“方法与类”就明白它们各是什么意思了。

`System.out.println("文字");` 输出一行文字。文字要用英文双引号包起来，每句代码末尾写一个英文分号 `;`。大括号 `{ }` 总是成对出现，标出一段代码从哪里开始、到哪里结束。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("你好，Java");
        System.out.println("今天也要好好学习");
    }
}
```

### 任务

奶茶店开张。输出三行，依次是：`欢迎光临`、`今日推荐：珍珠奶茶`、`第二杯半价`。第二行的冒号是中文冒号。

### 初始代码

```java
public class Main {
    public static void main(String[] args) {
        // 在下面写代码

    }
}
```

### 答案

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("欢迎光临");
        System.out.println("今日推荐：珍珠奶茶");
        System.out.println("第二杯半价");
    }
}
```

### 检查

```text
uses: System.out.println
case:
---
欢迎光临
今日推荐：珍珠奶茶
第二杯半价
```

### 提示

一行输出写一句 System.out.println("...");，三句按顺序写在 main 的大括号里。注意 System 的 S 是大写，引号和分号都要用英文的。

### 卡片

`System.out.println("文字");` 输出一行 · 代码写在 main 的大括号里 · 每句以 `;` 结尾

## print 和 println
type: quiz

### 讲解

`println` 输出完会换行，结尾的 ln 是 line（行）的缩写；`print` 输出完不换行，下一次输出接着写在同一行后面。

### 代码

```java
public class Main {
    public static void main(String[] args) {
        System.out.print("珍珠");
        System.out.print("奶茶");
        System.out.println("一杯");
        System.out.println("少糖");
        System.out.print("去冰");
    }
}
```

### 问题

这段代码会输出什么？

### 选项

- `珍珠\n奶茶\n一杯\n少糖\n去冰`
- [x] `珍珠奶茶一杯\n少糖\n去冰`
- `珍珠奶茶\n一杯\n少糖去冰`
- `珍珠奶茶一杯少糖\n去冰`

### 解释

前两句是 print，不换行，所以“珍珠”“奶茶”“一杯”连在同一行；“一杯”用的是 println，输出完才换行。“少糖”也是 println，输出后换行，于是“去冰”落在第三行。

### 卡片

`print` 输出后不换行 · `println` 输出后换行 · `System.out.println();` 只输出一个空行

## 漏了分号
type: fix

### 讲解

Java 程序运行前要先**编译**：编译器把整份代码从头检查一遍，翻译成电脑能运行的样子。只要有一处不合语法，程序一行都不会运行，只会给出报错。

新手最常见的两个错：

- 句末漏了分号，报错里写着 `';' expected`，意思是“这里应该有个分号”
- 输入法没切换，打成了中文分号 `；` 或中文引号，报错是 `illegal character`（不认识的字符）

报错会告诉你是第几行，问题通常出在那一行或者上一行的末尾。

### 任务

这段程序本来要输出外卖小票的三行：`店铺：好味麻辣烫`、`合计：28 元`、`预计 30 分钟送达`，现在编译不通过。找出问题修好它，文字内容不用改。

### 初始代码

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("店铺：好味麻辣烫");
        System.out.println("合计：28 元")
        System.out.println("预计 30 分钟送达")；
    }
}
```

### 答案

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("店铺：好味麻辣烫");
        System.out.println("合计：28 元");
        System.out.println("预计 30 分钟送达");
    }
}
```

### 检查

```text
case:
---
店铺：好味麻辣烫
合计：28 元
预计 30 分钟送达
```

### 提示

一共两处。第二句末尾少了分号；第三句末尾的分号是中文的“；”，删掉换成英文的“;”。引号里的中文标点不用管，那是要输出的文字。

### 卡片

句末要有英文分号 `;` · `';' expected` 是漏了分号 · `illegal character` 多半是混进了中文标点

## 做算术

### 讲解

`+` `-` `*` `/` 是加减乘除，`*` 是乘号。`%` 求余数，比如 `17 % 5` 是 2。println 的括号里直接写算式，输出的是算出来的结果。

用 `+` 把文字和数字放在一起，会把它们拼成一串：`"总价：" + 45` 得到 `总价：45`。

这里有个坑：计算从左往右进行，一旦左边已经是文字，后面的 `+` 都变成“拼接”。`"总价：" + 15 * 3 + 4` 先算乘法得 45，拼成 `总价：45`，再拼上 4，变成 `总价：454`。想先把数加起来，就给算式加括号。

### 例子

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(15 * 3 + 4);
        System.out.println("总价：" + 15 * 3 + 4);
        System.out.println("总价：" + (15 * 3 + 4));
        System.out.println(17 % 5);
    }
}
```

### 任务

点奶茶：珍珠奶茶 13 元一杯买 2 杯，杨枝甘露 16 元一杯买 1 杯，配送费 3 元。

输出两行：`商品 X 元` 和 `实付 Y 元`。X 是两种奶茶的钱，Y 再加上配送费。数字前后各有一个空格。

要用算式让程序去算，不要自己算好把结果写进代码。

### 初始代码

```java
public class Main {
    public static void main(String[] args) {
        // 在下面写代码

    }
}
```

### 答案

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("商品 " + (13 * 2 + 16) + " 元");
        System.out.println("实付 " + (13 * 2 + 16 + 3) + " 元");
    }
}
```

### 检查

```text
avoid: 42
avoid: 45
case:
---
商品 42 元
实付 45 元
```

### 提示

两种奶茶的钱是 13 * 2 + 16。要和文字拼在一起，整个算式加上括号："商品 " + (13 * 2 + 16) + " 元"。实付就在括号里再加 3。

### 卡片

`+ - * / %` 加减乘除取余 · `"文字" + 数字` 拼成一串 · 要先算的部分加括号
