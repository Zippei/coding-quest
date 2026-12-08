---
title: 多表联查
intro: 把两张表按编号对起来看：JOIN ... ON 和 LEFT JOIN。
---

## 外卖不会说谎

### 讲解

5 号居民一周点了 5 单桂花云朵蛋糕，她就是住在 12 号楼上的美食博主白露。她最近在视频里说要“复刻小满的招牌”，住得又只隔一层楼。还有唐果，知道保险柜密码，案发前还回过店。两人都说案发时在家。

`orders` 里只有 `resident_id`，名字在 `residents` 里。`JOIN` 能把两张表按对应关系拼成一张：

`FROM orders JOIN residents ON orders.resident_id = residents.id`

`ON` 后面写两张表怎么对上：订单的下单人编号等于居民的 id。两张表都有的列名（比如 `id`）要写成 `表名.列名`，分清是哪张表的。

### 例子

```sql
SELECT residents.name, orders.item FROM orders JOIN residents ON orders.resident_id = residents.id WHERE orders.shop = '甜蜜蜜';
```

### 任务

查出 11 月 14 日（`day` 是 `'11-14'`）22:00 及以后签收的订单，输出下单人的 `name`，以及订单的 `item`、`time`、`rider`，共四列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT residents.name, orders.item, orders.time, orders.rider FROM orders JOIN residents ON orders.resident_id = residents.id WHERE orders.day = '11-14' AND orders.time >= '22:00';
```

### 提示

先照例子写好 FROM orders JOIN residents ON orders.resident_id = residents.id，再加 WHERE orders.day = '11-14' AND orders.time >= '22:00'。

### 卡片

`A JOIN B ON A.列 = B.列` 按对应关系拼两张表 · 同名列写成 `表名.列名`

## 刷卡记录换成人名
type: fix

### 讲解

22:52，骑手季风把牛肉面送上 12 号楼，开门的是穿着睡衣的白露；22:55，杨帆把麻辣烫送到梧桐路，唐果本人签收，从栗子巷骑车过去要 15 分钟。灰衣人 22:47 到 22:58 在店里，这两个人都不可能。

JOIN 一定要写 `ON`。少了它，数据库会把左表的每一行和右表的每一行都配一遍：10 条记录配 24 个人，就是 240 行。

### 任务

想把 21:30 以后的门禁记录换成人名（`door_logs` 的 `card_no` 对应 `residents` 的 `card_no`），输出 `name`、`door`、`action`、`time` 四列。下面这段查出了 240 行，把它修好。

### 初始代码

```sql
SELECT name, door, action, time FROM door_logs JOIN residents WHERE time > '21:30';
```

### 答案

```sql
SELECT name, door, action, time FROM door_logs JOIN residents ON door_logs.card_no = residents.card_no WHERE time > '21:30';
```

### 提示

在 JOIN residents 和 WHERE 之间补上 ON door_logs.card_no = residents.card_no。两张表都有 card_no，要写表名。

### 卡片

JOIN 后面别忘了 `ON 对应条件` · 少了 ON 会每行配每行

## 对不上的卡

### 讲解

修好以后只剩 7 行，T-03 的两次进出和保险柜那一条都不见了。`JOIN` 只留下两边都能对上的行，T-03 不在任何人名下，就被丢掉了。

`LEFT JOIN` 会保留左边那张表（写在 FROM 后面的）的每一行，右边对不上的，就填空值 NULL。

### 例子

```sql
SELECT residents.name, orders.item FROM residents LEFT JOIN orders ON orders.resident_id = residents.id WHERE residents.street = '梧桐路';
```

### 任务

用 LEFT JOIN 把 21:30 以后的门禁记录配上人名，对不上的也留着。输出 `door_logs` 的 `card_no`，以及 `name`、`door`、`action`、`time`，共五列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT door_logs.card_no, residents.name, door_logs.door, door_logs.action, door_logs.time FROM door_logs LEFT JOIN residents ON door_logs.card_no = residents.card_no WHERE door_logs.time > '21:30';
```

### 提示

把上一关的 JOIN 换成 LEFT JOIN，SELECT 最前面加上 door_logs.card_no。card_no 两张表都有，必须写表名。

### 卡片

`A LEFT JOIN B ON ...` 保留 A 的每一行，B 对不上的填 NULL

## 店里的三个人
type: quiz

### 讲解

林小满说，临时卡一共三张，T-01 到 T-03，平时放在前台抽屉里，送货的、修空调的都借过，谁拿走过一时说不清。老周让你先看看店里三个人的刷卡记录。

### 代码

```sql
SELECT residents.name, door_logs.time FROM residents LEFT JOIN door_logs ON residents.card_no = door_logs.card_no WHERE residents.job LIKE '小满甜品%';
```

### 问题

这条查询会返回几行？

### 选项

- 3 行
- 6 行
- [x] 7 行

### 解释

林小满 1 条（21:32 锁前门），唐果 5 条，一共 6 行。宋晴的 card_no 是 NULL，一条也对不上，但 LEFT JOIN 照样保留她，time 填空值，所以是 7 行。宋晴是两周前来的兼职，正式门禁卡还没办下来，21:00 就下班了。林小满说，她有时会从抽屉里拿临时卡用。

### 卡片

LEFT JOIN 时，左表里一条都对不上的行也会留下一行
