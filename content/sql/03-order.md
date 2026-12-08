---
title: 排序与去重
intro: 把结果按时间排好、去掉重复的值、给列起个好认的名字。
---

## 案发时间线

### 讲解

能刷开 12 号楼的登记卡只有四张：店主林小满 A-01、唐果 A-02、楼上的白露 B-05、小学老师吴佳 B-09。临时卡 T-03 不在任何人名下。老周说，把 22:40 以后的监控按时间排一排，看那个灰衣人是怎么走的。

`ORDER BY 列` 写在 WHERE 后面，按这一列从小到大排（也就是从早到晚）。在列名后面加 `DESC` 就反过来，从大到小。还能按好几列排：`ORDER BY 列1, 列2 DESC`，先按列1排，列1相同的再按列2从大到小。

不写 ORDER BY 时，数据库不保证结果的顺序。

### 例子

```sql
SELECT name, age FROM residents WHERE street = '栗子巷' ORDER BY age DESC;
```

### 任务

查出 22:40 及以后的监控记录，输出 `time`、`camera`、`description` 三列，按 `time` 从早到晚排。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT time, camera, description FROM cctv WHERE time >= '22:40' ORDER BY time;
```

### 检查

```text
ordered: true
```

### 提示

WHERE time >= '22:40' 之后接 ORDER BY time。从早到晚是默认顺序，不用写 DESC。

### 卡片

`ORDER BY 列` 从小到大 · `ORDER BY 列 DESC` 从大到小 · 写在 WHERE 后面

## 后门进出过几张卡
type: quiz

### 讲解

时间线连起来了：22:44 一个穿灰色连帽衫、戴黑口罩的人走进巷子，22:47 刷卡进后门，22:58 抱着牛皮纸信封出来，23:03 站在巷口路灯下打电话。配方卡多半就在那个信封里。

`SELECT DISTINCT 列` 会去掉重复的值，一样的只留一行。想知道“一共有哪几种”时很好用。

### 代码

```sql
SELECT DISTINCT card_no FROM door_logs WHERE door = '后门';
```

### 问题

当晚后门一共有 7 条刷卡记录。这条查询会返回几行？

### 选项

- 7 行
- [x] 2 行
- 1 行

### 解释

7 条记录里，5 条是唐果的 A-02，2 条是临时卡 T-03。DISTINCT 去掉重复后只剩 A-02 和 T-03 两行。整晚从后门进出的，只有这两张卡。

### 卡片

`SELECT DISTINCT 列` 去掉重复的值

## 灰色连帽衫
type: fix

### 讲解

结果里的列名默认就是原来的列名。`列 AS 别名` 可以给结果的列换个名字，别名可以是中文。它只改结果里显示的名字，表本身不变。

列和列之间必须用**英文逗号** `,`。开着中文输入法很容易打出中文逗号 `，`，数据库不认识它，会报语法错误。

### 任务

老周想要一张“灰色连帽衫”出现过的记录：两列，`time` 显示成 `时间`，`description` 显示成 `画面`。下面这段一运行就报错，把它修好。

### 初始代码

```sql
SELECT time AS 时间，description AS 画面 FROM cctv WHERE description LIKE '%灰色连帽衫%';
```

### 答案

```sql
SELECT time AS 时间, description AS 画面 FROM cctv WHERE description LIKE '%灰色连帽衫%';
```

### 提示

报错的位置在“时间”附近。看看它后面那个逗号是不是中文的，换成英文逗号。

### 卡片

`列 AS 别名` 给结果的列改名 · 列之间用英文逗号 `,`
