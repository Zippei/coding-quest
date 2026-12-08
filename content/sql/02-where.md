---
title: WHERE 筛选
intro: 只留下符合条件的行：等于、比较、AND/OR、IN、BETWEEN、LIKE 和空值。
---

## 住在栗子巷的人

### 讲解

小满甜品开在栗子巷。老周说，先看看住在店附近的都有谁。

`WHERE 条件` 写在 `FROM 表名` 后面，只留下条件成立的行。判断“等于”用一个 `=`。

文字要用**英文单引号**括起来：`street = '栗子巷'`；数字不用：`age = 24`。文字忘了加引号，数据库会把它当成列名，报错 `no such column`。

### 例子

```sql
SELECT name, age FROM residents WHERE age = 24;
```

### 任务

查出住在栗子巷（`street` 是 `栗子巷`）的居民，输出 `name` 和 `job` 两列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT name, job FROM residents WHERE street = '栗子巷';
```

### 提示

先写 SELECT name, job FROM residents，再在后面加 WHERE street = '栗子巷'。引号是英文的单引号。

### 卡片

`WHERE 列 = '文字'` 只留下条件成立的行 · 文字加英文单引号，数字不加

## 后门和保险柜

### 讲解

栗子巷住着 8 个人，其中有对街「甜蜜蜜」甜品店的老板钱多多，还有住在 12 号楼上的美食博主白露。店主林小满说，她 21:32 锁门回家，第二天一早发现保险柜开着。

门禁记录 `door_logs` 记的是案发当晚 12 号楼每一次刷卡或开锁：`card_no` 卡号，`door` 哪扇门（前门、后门、楼道门、保险柜），`action` 进、出或开，`time` 时间。

比大小用 `>` `<` `>=` `<=`，不等于用 `!=`。时间都写成 `'22:05'` 这样的两位数格式，按文字比大小正好就是比先后。

`AND` 表示两边都成立，`OR` 表示有一边成立就行。两个混着用时 AND 先算，所以要把 OR 那部分用括号括起来：`(条件1 OR 条件2) AND 条件3`。

### 例子

```sql
SELECT * FROM door_logs WHERE door = '楼道门' AND action = '进';
```

### 任务

查出 21:30 以后（不含 21:30）、门是 `后门` 或 `保险柜` 的记录，输出 `card_no`、`door`、`action`、`time` 四列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT card_no, door, action, time FROM door_logs WHERE (door = '后门' OR door = '保险柜') AND time > '21:30';
```

### 提示

三个条件：door 是后门、door 是保险柜、time > '21:30'。前两个用 OR 连起来并加上括号，再 AND 第三个。不加括号的话，21:30 以前的后门记录也会混进来。

### 卡片

`AND` 都成立 · `OR` 有一个成立 · 混用时给 OR 加括号

## 案发前后一小时

### 讲解

保险柜 22:51 被打开，那一行的卡号是空的：保险柜输密码开，不用刷卡。A-02 是甜品师唐果的卡，她 21:40 下班，22:05 又回来，22:12 才走。还有一张临时卡 T-03，22:47 进、22:58 出，正好把 22:51 夹在中间。

监控记录 `cctv` 的列：`camera` 摄像头位置（栗子巷口、小满甜品门口、后巷、便利店门口），`time` 时间，`description` 画面描述。

两个省事的写法：

- `列 IN ('A', 'B')`：等于括号里任意一个，比一串 OR 短。
- `列 BETWEEN 小 AND 大`：在这两个值之间，**两端都算**。

### 例子

```sql
SELECT name, age, street FROM residents WHERE age BETWEEN 20 AND 25 AND street IN ('柳湾街', '梧桐路');
```

### 任务

查出摄像头在 `后巷` 或 `小满甜品门口`、时间在 22:00 到 23:00 之间（含两端）的监控记录，输出 `camera`、`time`、`description` 三列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT camera, time, description FROM cctv WHERE camera IN ('后巷', '小满甜品门口') AND time BETWEEN '22:00' AND '23:00';
```

### 提示

camera IN ('后巷', '小满甜品门口') AND time BETWEEN '22:00' AND '23:00'。

### 卡片

`列 IN (值1, 值2)` 等于其中任意一个 · `列 BETWEEN 小 AND 大` 两端都算

## 红围巾

### 讲解

后巷拍到一个穿灰色连帽衫的人 22:47 刷卡进了后门，22:58 抱着一个牛皮纸信封出来。门口还有一条：22:20 有个系红围巾的中年男人来回张望。林小满一眼认出来：对街甜蜜蜜的老板钱多多，一年四季都系那条红围巾。

只记得内容里有某几个字时，用 `LIKE` 模糊查找。`%` 代表任意多个字（零个也行）：

- `'%红围巾%'`：中间某处有“红围巾”
- `'小满甜品%'`：以“小满甜品”开头

### 例子

```sql
SELECT name, job FROM residents WHERE job LIKE '%骑手%';
```

### 任务

查出画面描述（`description`）里提到 `红围巾` 的监控记录，输出 `camera`、`time`、`description` 三列。

### 初始代码

```sql
-- 在下面写 SQL

```

### 答案

```sql
SELECT camera, time, description FROM cctv WHERE description LIKE '%红围巾%';
```

### 提示

WHERE description LIKE '%红围巾%'，两边的 % 都不能少。

### 卡片

`列 LIKE '%字%'` 包含 · `列 LIKE '字%'` 以它开头 · `%` 代表任意多个字

## 谁有门禁卡
type: fix

### 讲解

钱多多 22:20 在店门口张望，22:24 就和便利店老板在门口摆开了象棋，一直下到 23:15。保险柜 22:51 被打开时，他坐在棋盘边上，不是他。不过 23:05 那条有点怪：他接了个电话，脸色很难看。先记下。

再看谁能刷开 12 号楼的门。居民档案里没有卡的人，`card_no` 是**空值 NULL**，意思是“这里没有值”。NULL 和任何东西比较都不算成立，连 `= NULL`、`!= NULL` 也一样，所以查空值要用专门的写法：

- `列 IS NULL`：是空值
- `列 IS NOT NULL`：不是空值

### 任务

下面这段想查出有门禁卡的居民（`card_no` 不是空值），输出 `name` 和 `card_no`，可是一行也查不出来。把它修好。

### 初始代码

```sql
SELECT name, card_no FROM residents WHERE card_no != NULL;
```

### 答案

```sql
SELECT name, card_no FROM residents WHERE card_no IS NOT NULL;
```

### 提示

和 NULL 比较不能用 = 或 !=。把 != NULL 换成 IS NOT NULL。

### 卡片

`列 IS NULL` 是空值 · `列 IS NOT NULL` 不是空值 · 不能写 `= NULL`
