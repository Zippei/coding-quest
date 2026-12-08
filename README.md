# 码上闯关

零基础学编程的闯关游戏。五门热门语言、两百多关，代码直接在浏览器里运行并自动判分，不用安装任何软件。

**在线玩：<https://zippei.github.io/coding-quest/>**

| 语言 | 关卡 | 地图主题 | 在浏览器里怎么运行 |
| --- | --- | --- | --- |
| Python | 112 关 | 小蛇每过一关长一节 | [Pyodide](https://pyodide.org) |
| JavaScript | 27 关 | 电流点亮电路板 | 浏览器自带，Web Worker 隔离运行 |
| SQL | 27 关 | 原创破案故事，证据墙 | [sql.js](https://sql.js.org)（SQLite） |
| Java | 27 关 | 咖啡店集章卡 | [CheerpJ](https://cheerpj.com) + JDK 8 javac |
| C++ | 27 关 | 赛车跑赛道 | [YoWASP Clang](https://yowasp.org)（WebAssembly 版 clang） |

## 特点

- **三种题型**：写代码、找 bug（修好一段有问题的程序）、猜输出（读代码选答案）。
- **真运行，真判分**：提交后用多组不同输入检查，写死答案过不了；报错会翻译成中文，指出第几行、可能是什么原因。
- **选语言之前先了解它**：每门语言都有介绍页，讲它能做什么、优点缺点，并和其他语言并排对比。不知道选哪个，可以先选“我想用编程做什么”。
- **学得下去**：知识卡片图鉴（过一关收一张，攒成速查表）、15 个成就、连续打卡、每日目标，还能生成学习进度分享图。
- **对新手友好**：语法高亮编辑器，自动缩进；卡住了有提示，失败两次后可以看答案。
- **纯静态网站**：没有后端，进度存在浏览器本地，可以导出进度码备份。

## 本地运行

需要 Python 3.10 及以上，不需要安装任何第三方包。

```bash
python tools/build.py       # 校验全部关卡，生成 site/data/
python tools/serve.py       # 打开 http://localhost:8000
```

请用 `tools/serve.py`，不要用 `python -m http.server`：Java 课的运行环境需要服务器支持分段下载（HTTP Range），后者不支持，会让 Java 一直卡在加载中。

想确认每一关都能通过，打开 `http://localhost:8000/selftest.html`，它会用网页里真实的运行环境把每一关跑一遍。

## 部署到 GitHub Pages

1. 把仓库推到 GitHub。
2. 仓库的 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。
3. 之后每次推送到 `main` 分支，`.github/workflows/pages.yml` 会先校验全部关卡，再部署 `site/` 目录。
4. 部署好以后，把网址填进 `site/index.html` 里的 `window.SITE`，分享卡片上就会印出这个网址。

## 参与贡献

新增或修改关卡只需要改 `content/` 下的 Markdown 文件，格式和判分工具见 [CONTRIBUTING.md](CONTRIBUTING.md)。

```
content/<语言>/     关卡内容，一章一个 Markdown 文件
tools/              构建、校验、本地服务器、Python 判分程序
site/               网页本体
```

## 致谢与许可

本项目代码和关卡内容以 [MIT 许可证](LICENSE) 发布。用到的第三方组件各自遵循自己的许可：

- [Pyodide](https://github.com/pyodide/pyodide)：MPL-2.0
- [sql.js](https://github.com/sql-js/sql.js)：MIT
- [Acorn](https://github.com/acornjs/acorn)：MIT
- [YoWASP Clang](https://github.com/YoWASP/clang)：Apache-2.0（含 LLVM 例外）
- [CheerpJ](https://cheerpj.com)：社区许可，开源非商业项目可免费使用。Built with CheerpJ。如果你的部署用于商业用途，请先查看 [CheerpJ 的授权说明](https://cheerpj.com/docs/licensing)。
- `site/vendor/tools.jar`：来自 OpenJDK 8 的 javac，GPLv2 附 Classpath 例外，取自 [leaningtech/javafiddle](https://github.com/leaningtech/javafiddle)。
- 字体来自 Google Fonts（站酷快乐体、站酷庆科黄油体、站酷小薇体、思源黑体、思源宋体、JetBrains Mono），均为 OFL 许可。
