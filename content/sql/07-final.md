---
title: 结案
intro: 把结论写进嫌疑人名单：INSERT、UPDATE，最后用一句查询指认真凶。
---

## 写进名单

### 讲解

老周的嫌疑人名单存在 `case_notes` 表里，列是：`id` 编号，`name` 姓名，`status` 状态。现在上面有唐果和白露，状态都是“嫌疑”。钱多多该作为证人记上去。

前面一直在查数据，`INSERT` 是往表里**加**数据：

`INSERT INTO 表名 (列1, 列2) VALUES (值1, 值2)`

列和值一一对应，文字照样加英文单引号。`id` 这种编号列不写，数据库会自动接着编号。INSERT 不会返回查询结果，这一关会在你的 SQL 执行完后，自动查一遍 case_notes 来检查。

### 例子

```sql
INSERT INTO case_notes (name, status) VALUES ('季风', '证人');
SELECT * FROM case_notes;
```

### 任务

往 `case_notes` 里加一行：`name` 是 `钱多多`，`status` 是 `证人`。只加这一行。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
INSERT INTO case_notes (name, status) VALUES ('钱多多', '证人');
```

### 检查

```text
verify: SELECT name, status FROM case_notes
```

### 提示

INSERT INTO case_notes (name, status) VALUES (……)，括号里依次写 '钱多多' 和 '证人'。

### 卡片

`INSERT INTO 表 (列1, 列2) VALUES (值1, 值2)` 往表里加一行

## 划掉排除的人

### 讲解

唐果 22:12 就离开了，22:55 在梧桐路签收外卖；白露 22:52 在楼上开门拿外卖。灰衣人 22:47 到 22:58 在店里，她们俩都不可能，可以从嫌疑里划掉了。

`UPDATE` 用来改已有的数据：

`UPDATE 表名 SET 列 = 新值 WHERE 条件`

只有符合 WHERE 条件的行会被改。WHERE 一定要写，不写的话整张表都会被改掉。

### 数据

```sql
INSERT INTO case_notes (name, status) VALUES ('钱多多', '证人');
```

### 例子

```sql
SELECT * FROM case_notes WHERE name IN ('唐果', '白露');
```

### 任务

把 `case_notes` 里唐果和白露的 `status` 改成 `排除`，钱多多那一行不要动。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
UPDATE case_notes SET status = '排除' WHERE name IN ('唐果', '白露');
```

### 检查

```text
verify: SELECT name, status FROM case_notes
```

### 提示

UPDATE case_notes SET status = '排除'，后面用 WHERE name IN ('唐果', '白露') 限定只改这两个人。

### 卡片

`UPDATE 表 SET 列 = 值 WHERE 条件` 改符合条件的行

## 忘了写 WHERE
type: quiz

### 讲解

改数据之前先想清楚会改到哪几行，这个习惯能省掉很多麻烦。

### 数据

```sql
INSERT INTO case_notes (name, status) VALUES ('钱多多', '证人');
```

### 代码

```sql
UPDATE case_notes SET status = '排除';
SELECT name, status FROM case_notes;
```

### 问题

名单上有唐果、白露（嫌疑）和钱多多（证人）。这段本来只想把唐果改成“排除”，结果写成了上面这样。执行完以后，有几行的 status 是“排除”？

### 选项

- 1 行
- 2 行
- [x] 3 行，整张表都改了

### 解释

没有 WHERE，UPDATE 会改掉表里的每一行，连证人钱多多也成了“排除”。写 UPDATE 和 DELETE（删除行）之前，先用同样的 WHERE 写一句 SELECT，看看会选中哪些行，确认无误再改。

### 卡片

UPDATE / DELETE 不写 WHERE 会改动整张表 · 改之前先用 SELECT 试一下条件

## 指认真凶

### 讲解

线索都摆在墙上了：灰衣人用临时卡 T-03 刷开后门，又用密码打开了保险柜。知道临时卡放在前台抽屉、又在旁边看过林小满按密码的，只能是店里的人；她用临时卡，说明她自己没有门禁卡；23:03 她在巷口给钱多多打电话卖配方。

把这三条写进一句查询。条件可以一路 `AND` 下去，`LIKE`、`IS NULL`、`IN (子查询)` 都能放在一起用。

### 任务

找出同时满足下面三个条件的居民，输出 `name` 和 `job` 两列：

- `job` 以 `小满甜品` 开头
- 没有门禁卡（`card_no` 是空值）
- 11 月 14 日 23:00 到 23:10 之间（含两端）打出过电话，也就是出现在 calls 的 `caller_id` 里

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT name, job FROM residents WHERE job LIKE '小满甜品%' AND card_no IS NULL AND id IN (SELECT caller_id FROM calls WHERE day = '11-14' AND time BETWEEN '23:00' AND '23:10');
```

### 提示

三个条件分别是 job LIKE '小满甜品%'、card_no IS NULL、id IN (SELECT caller_id FROM calls WHERE day = '11-14' AND time BETWEEN '23:00' AND '23:10')，用 AND 连起来。

### 卡片

多个条件用 AND 串起来：`LIKE`、`IS NULL`、`IN (子查询)` 可以混着用
