---
title: 聚合统计
intro: 数一数、加一加、分组算：COUNT、SUM、AVG、MAX、MIN、GROUP BY、HAVING。
---

## 招牌卖了多少份

### 讲解

灰色连帽衫一共出现 5 次。最早一次是 21:00：一个扎马尾、穿灰色连帽衫的人从小满甜品里出来。那会儿店还没打烊，和 22:44 那个是同一个人吗？老周让你先放一放，从另一头查：这份配方到底值多少，谁会惦记它。

外卖订单 `orders` 的列：`resident_id` 下单人的居民编号（就是 residents 里的 id），`shop` 店名，`item` 商品，`price` 价格（元），`day` 日期（`'11-14'` 表示 11 月 14 日），`time` 骑手送达、本人签收的时间，`rider` 送餐骑手。

`COUNT(*)` 数一共有多少行。像这样把很多行汇总成一个数的函数，叫**聚合函数**。

### 例子

```sql
SELECT COUNT(*) FROM residents WHERE street = '梧桐路';
```

### 任务

统计 `orders` 里 `item` 是 `桂花云朵蛋糕` 的订单一共多少单，只输出这一个数。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT COUNT(*) FROM orders WHERE item = '桂花云朵蛋糕';
```

### 提示

SELECT COUNT(*) FROM orders，再加上 WHERE item = '桂花云朵蛋糕'。

### 卡片

`COUNT(*)` 数行数 · 加上 WHERE 就是“符合条件的有几行”

## 小满甜品的账

### 讲解

一周 9 单，桂花云朵蛋糕是全城外卖里最常被点的甜品。老周想看看小满甜品一周的外卖账。

另外几个常用的聚合函数，括号里写列名：

- `SUM(列)` 求和
- `AVG(列)` 平均值
- `MAX(列)` 最大值，`MIN(列)` 最小值

一句里可以同时算好几个，用逗号隔开。

### 例子

```sql
SELECT MAX(age), MIN(age), AVG(age) FROM residents WHERE street = '栗子巷';
```

### 任务

只看 `shop` 是 `小满甜品` 的订单，算出 `price` 的总和、平均值、最大值、最小值，按这个顺序输出四列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT SUM(price), AVG(price), MAX(price), MIN(price) FROM orders WHERE shop = '小满甜品';
```

### 提示

SELECT SUM(price), AVG(price), MAX(price), MIN(price) FROM orders，再加 WHERE 只留小满甜品。

### 卡片

`SUM(列)` 求和 · `AVG(列)` 平均 · `MAX(列)` / `MIN(列)` 最大 / 最小

## 两家甜品店

### 讲解

小满甜品一周外卖 504 元，平均一单 36 元。对街钱多多的甜蜜蜜呢？

想按店对比，就要**分组**。`GROUP BY 列` 把这一列值相同的行归成一组，聚合函数对每一组各算一次。SELECT 里通常写分组用的列，再加聚合函数。

### 例子

```sql
SELECT street, COUNT(*) FROM residents GROUP BY street;
```

### 任务

统计每家店（`shop`）各有多少单，输出 `shop` 和订单数两列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT shop, COUNT(*) FROM orders GROUP BY shop;
```

### 提示

SELECT shop, COUNT(*) FROM orders GROUP BY shop。

### 卡片

`GROUP BY 列` 按这一列分组，聚合函数每组算一次

## 哪样卖得最好
type: fix

### 讲解

小满甜品 14 单，甜蜜蜜只有 5 单。钱多多的生意被对门抢了不少，他确实有动机，只是 22:51 他在下棋。

按两列分组写成 `GROUP BY 列1, 列2`，两列都一样的行才归成一组。SELECT 里出现的普通列（没套在聚合函数里的）都要写进 GROUP BY。漏了的话 SQLite 不报错，会从每组里随便挑一个值显示，结果就悄悄错了。

### 任务

想统计每家店的每种商品各卖了几单，输出 `shop`、`item`、单数三列。下面这段只查出 4 行，商品也对不上。把它修好。

### 初始代码

```sql
SELECT shop, item, COUNT(*) FROM orders GROUP BY shop;
```

### 答案

```sql
SELECT shop, item, COUNT(*) FROM orders GROUP BY shop, item;
```

### 提示

SELECT 里有 shop 和 item 两个普通列，GROUP BY 只写了 shop。把 item 也加进去。

### 卡片

`GROUP BY 列1, 列2` 两列都相同才算一组 · SELECT 里的普通列都要写进 GROUP BY

## 最爱这款蛋糕的人

### 讲解

桂花云朵蛋糕一周卖了 9 单，是小满甜品卖得最好的。有没有人点得特别勤？

`WHERE` 在分组**之前**筛选行，用不了 COUNT 这种分组后才算出来的结果。想筛选分组后的结果，用 `HAVING`，写在 GROUP BY 后面，比如 `HAVING COUNT(*) >= 3`。

### 例子

```sql
SELECT shop, COUNT(*) FROM orders GROUP BY shop HAVING COUNT(*) >= 5;
```

### 任务

在 `item` 是 `桂花云朵蛋糕` 的订单里，按 `resident_id` 分组，找出点了 3 单及以上的人，输出 `resident_id` 和单数两列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT resident_id, COUNT(*) FROM orders WHERE item = '桂花云朵蛋糕' GROUP BY resident_id HAVING COUNT(*) >= 3;
```

### 提示

顺序是 WHERE → GROUP BY → HAVING：先 WHERE item = '桂花云朵蛋糕'，再 GROUP BY resident_id，最后 HAVING COUNT(*) >= 3。

### 卡片

`HAVING 条件` 筛选分组后的结果 · WHERE 筛行，HAVING 筛组
