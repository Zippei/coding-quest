---
title: 进阶查询
intro: 查询里套一个查询，再按条件给结果贴标签：子查询和 CASE WHEN。
---

## 23:03 的电话

### 讲解

灰衣人 23:03 站在巷口路灯下打了两分钟电话。偷到配方后第一件事就是打电话，打给谁？

通话记录 `calls` 的列：`caller_id` 打电话的人，`receiver_id` 接电话的人（这两列都是 residents 里的 id），`day` 日期，`time` 开始时间，`minutes` 通话分钟数，0 表示没接通。

**子查询**就是把一条 SELECT 用括号括起来，放进另一条 SELECT 里。数据库先算括号里的，再用它的结果算外面的。比如 `WHERE id IN (SELECT receiver_id FROM calls WHERE ...)`：先查出接电话的人的编号，再去 residents 里找这些编号对应的人。

### 例子

```sql
SELECT name, age FROM residents WHERE age > (SELECT AVG(age) FROM residents) AND street = '栗子巷';
```

### 任务

11 月 14 日 23:00 到 23:05 之间（含两端）开始的电话，是打给谁的？用子查询查出接电话的人，输出 `name` 和 `job` 两列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT name, job FROM residents WHERE id IN (SELECT receiver_id FROM calls WHERE day = '11-14' AND time BETWEEN '23:00' AND '23:05');
```

### 提示

括号里先写 SELECT receiver_id FROM calls WHERE day = '11-14' AND time BETWEEN '23:00' AND '23:05'，外面写 SELECT name, job FROM residents WHERE id IN (……)。

### 卡片

`WHERE 列 IN (SELECT ...)` 先算括号里的查询，再用它的结果筛选

## 没接通的电话

### 讲解

电话打给了钱多多，那个 22:51 在下棋、已经排除了的竞争对手。监控里他 23:05 接完电话脸色很难看，又打出去两个电话。打给了谁，接通了没有？

`CASE WHEN 条件 THEN 值 ELSE 值 END` 按条件给每一行算出一个新值，意思是“如果……就……否则……”。可以连写好几个 `WHEN ... THEN ...`，从上往下，第一个成立的生效。

### 例子

```sql
SELECT name, age, CASE WHEN age >= 60 THEN '已退休年龄' ELSE '在职年龄' END FROM residents WHERE street = '栗子巷';
```

### 任务

列出 11 月 14 日 23:00 及以后开始的通话，输出 `caller_id`、`receiver_id`、`time`，再加第四列：`minutes` 是 0 的显示 `未接通`，否则显示 `接通`。按 `time` 从早到晚排。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT caller_id, receiver_id, time, CASE WHEN minutes = 0 THEN '未接通' ELSE '接通' END FROM calls WHERE day = '11-14' AND time >= '23:00' ORDER BY time;
```

### 检查

```text
ordered: true
```

### 提示

第四列写 CASE WHEN minutes = 0 THEN '未接通' ELSE '接通' END，别漏了最后的 END。最后加 ORDER BY time。

### 卡片

`CASE WHEN 条件 THEN 值 ELSE 值 END` 按条件算出新的一列 · 结尾要有 END

## 第一个成立的 WHEN
type: quiz

### 讲解

23:06 和 23:07，钱多多两次打给 1 号林小满，都没接通，她早睡了。老周找到钱多多，他承认：23:03 有个年轻女孩打来，说手里有小满甜品的招牌配方，问他要不要买。他当场挂了，想提醒林小满又打不通，怕说不清，就一直没吭声。钱多多从嫌疑人变成了证人。

CASE 里写了好几个 WHEN 时，顺序会影响结果。

### 代码

```sql
SELECT name, CASE WHEN age >= 30 THEN '30 岁以上' WHEN age >= 40 THEN '40 岁以上' ELSE '30 岁以下' END FROM residents WHERE name = '钱多多';
```

### 问题

钱多多 47 岁。第二列会显示什么？

### 选项

- [x] `30 岁以上`
- `40 岁以上`
- `30 岁以上` 和 `40 岁以上` 都显示

### 解释

CASE 从上往下检查，47 >= 30 已经成立，就用第一个 WHEN 的值，后面的不再看。想把 40 岁以上单独分出来，要把 `age >= 40` 写在前面。

### 卡片

CASE 从上往下找，第一个成立的 WHEN 生效 · 严格的条件写在前面
