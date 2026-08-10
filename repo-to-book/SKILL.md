---
name: repo-to-book
description: Use when the user wants to deeply study a GitHub open-source project and produce systematic, book-style learning materials — triggered by requests like "解读这个开源项目"、"深入学习这个仓库"、"生成学习教材/学习资料"、"repo-to-book"、"turn this repo into a book/study guide"、"deep-dive learning materials for this codebase", or when given a repo URL/path with a request to learn it thoroughly. NOT for quick questions about a single file/function, ordinary code review, or debugging.
---

# repo-to-book：把开源项目变成一本可实验的书

## 概述

输入一个 GitHub 仓库（URL 或本地路径），产出**双轨**书籍式学习教材——
**技术轨**（面向工程师：分章正文 + 每章配套**可运行实验** + 证据台账）与
**产品轨**（面向 AI 产品经理：定位、能力边界、体验拆解、可借鉴机制）——
外加思考题与参考答案、学习路径指南，以及一个克莱因蓝风格的多页 HTML 阅读站。

**核心原则：证据驱动。** 正文中每个关键论断都对应一个实际跑通的实验；结论与
实验结果不符时，修改正文而不是修饰结果，并在台账中诚实记录。

教材是一个**独立的私有 git 仓库**，与目标仓库解耦但版本锚定（记录上游 SHA），
上游演进时可增量更新而不是重写。

## 交付物结构

在目标仓库的**同级目录**创建 `<repo名>-book/`（固定命名规则，绝不在目标仓库
内部生成任何文件）：

```
<repo名>-book/
├── README.md              # 总导航：核心公式、章节表、运行说明、上游仓库 URL+SHA+许可证声明
├── book.yaml              # 机器可读清单：上游锚点、章↔源码模块映射、实验↔门禁映射
├── CHANGELOG.md           # 教材版本与上游 SHA 对照的更新记录
├── LEARNING.md            # 学习路径：篇章分组、难度分级、实践建议
├── book/                  # 技术轨正文
│   ├── introduction.md    # 引言：项目是什么、核心公式、全书地图
│   ├── chapter1..N.md     # 各章正文（内嵌实验框 + mermaid 图）
│   └── reference-answers.md
├── product/               # 产品轨：overview + chapterP1..M + evidence-map（证据对照）
├── labs/
│   └── ch{N}-{slug}/      # 每章实验目录：README（实验表）+ 各实验子目录 + LEDGER.md
│                          # slug 取 book.yaml 定义的英文短名；实验子目录 {N}-{M}-{slug}
├── <repo名>-book.pdf      # 全书 PDF：侧边书签大纲 + 可点击跳转的目录页
└── site/                  # 克莱因蓝 HTML 阅读站：index 双入口 + 每章一页（左侧全书
                           # 目录栏）+ print.html（PDF 打印源）+ assets/（含交互脚本）
```

## 分工原则

**Main agent 只做：规划、派发协调、收敛冲突、收集产物、最后封版**（统一修订、
验收、发布）。调研扫描、逐章生产、HTML 页面生成等生产性工作一律派给 subagent
并行执行。Main agent 不亲自写章节正文——它的上下文要留给全书一致性。

## 六阶段流程

### 阶段 ①：调研

0. **定基准目录**：输入是本地路径 → 基准 = 该克隆的父目录；输入是 URL 且
   找不到现成克隆 → 基准 = 用户指定目录，未指定则用当前目录（若 cwd 在某个
   git 仓库内部，改用该仓库的父目录，绝不嵌套）。向用户回显基准目录与交付
   范围（双轨/单轨、章数量级）后再动手（用户已授权全自主时只回显不等待）。
1. 若 `<基准>/<repo名>-book/` 已存在，进入**更新模式**（读
   `references/update-guide.md`），不要覆盖重建。
2. URL 则 `git clone` 到 `<基准>/<repo名>`；clone 失败（私有/404/网络）即停，
   报告用户。复用已有克隆前检查 `git status --porcelain`，脏则告知用户并
   只做只读实验。记录 `git rev-parse HEAD`，写作期间不更新目标仓库。
3. **可实验性体检**：能否装依赖、跑起最小示例？纯文档仓库、需 GPU 集群、
   本机缺语言工具链、巨型 monorepo 等情况→预估 ✅ 实验占比；预计低于一半时
   必须停下向用户报告，提供选项（纯走读版 / 只出产品轨 / 换目标 / 继续），
   不得静默全员降级。
4. 并行派出 3–4 个只读 subagent 分别扫描：架构与入口 / 核心机制 / 测试与
   工程化 / 文档与生态，各自返回结构化笔记；主流程汇总。
5. 提炼**核心公式**：一句 "X = A + B + C" 形式的主线（例如 "编辑器 = 缓冲区 +
   渲染 + 命令分发"），全书围绕它层层递进。

### 阶段 ②：大纲确认（双轨一起规划）

- **技术轨**：按项目规模定章数（小 4–6、中 6–8、大 8–12）。章节表：章号 |
  主题 | 一句话核心（每章一个明确论点，不是内容罗列）；每章计划实验清单：
  编号、一句话说明、类型（✅/📖/🚧）、难度（★/★★/★★★）
- **产品轨**：3–6 章，编号 P1..PM，框架见 `references/product-track.md`；
  标注哪些产品章节依赖哪些技术实验的结论（决定生产顺序）

**大纲必须交用户确认后再动笔**（用户明确要求全自主时除外）。

### 阶段 ③：逐章生产（并行为硬性要求）

**每章派一个 subagent，并发 3–4 个一批**——并行不是可选优化，只有用户显式
要求串行时才允许放弃。每个章节 agent 的输入：全书大纲（含所有章的一句话核心，保证呼应）、
本章实验计划、目标仓库路径，以及 `references/chapter-template.md`（正文格式）
和 `references/experiment-guide.md`（实验设计与台账格式）。每个 agent 完成闭环：

1. 写正文：概念讲解 → 源码走读（`file:line` 引用）→ 内嵌实验框
2. 写实验代码到 `labs/ch{N}-{slug}/{N}-{M}-{slug}/`，**实际运行**，输出证据写入 LEDGER.md
3. 结论对齐：正文中关于行为的每个论断以实验输出为准
4. 画 1–3 张 mermaid 图（架构/流程/时序）
5. 写本章小结与思考题，思考题答案单独返回

实验需要端口时按章偏移（如 8100+N），不写死公共端口。

**产品轨章节**同样按批并行（agent 读 `references/product-track.md`）；依赖
技术实验结论的产品章节（能力边界）排在对应技术章之后的批次。

**主流程收尾（不可省略）**：汇总各章答案到 `book/reference-answers.md`；核对
`product/evidence-map.md` 中每条产品论断的实验引用；做统一修订 pass——术语
一致、章间承上启下、实验编号与交叉引用核对；批量调用 **baoyu-infographic**
skill 生成各章章首信息图（调用参数、产物搬运与生成失败时的降级规则见
`references/site-guide.md`——信息图失败不阻塞发布）。

### 阶段 ④：汇编

读 `references/scaffold-templates.md`（README/LEARNING/book.yaml/CHANGELOG
模板）和 `references/site-guide.md`（HTML 生成规范）：

1. Main agent 写总 README.md、LEARNING.md、book.yaml，补全 introduction.md
2. 调用 baoyu-infographic 生成全书总览信息图
3. **派 subagent 写 `scripts/build-site.py`（纯标准库），用它生成整站**——
   markdown 是唯一真相源，**绝不手工逐页拼 HTML**（手工维护会让每次修订改两
   遍，且无法校验一致性）。脚本按 `assets/` 三个骨架填充占位符，`style.css`、
   `site.js` 原样复制（左侧目录、图表点击放大、代码复制等交互由 site.js 提供），
   不现场改配色改脚本；下载 mermaid UMD 到 `site/assets/vendor/mermaid.min.js`
   （本地优先、CDN 兜底，见 site-guide）。脚本必须带 **`--check` 模式**：校验
   章号连续性、实验编号与 labs 目录一致、相对链接可达、锚点存在、信息图在位，
   有问题非零退出——**这是全书一致性的唯一防线**，务必修到零问题
4. 用 headless Chrome 从 print.html 打出全书 PDF（命令见 site-guide；带
   `--generate-pdf-document-outline` 生成书签大纲）

### 阶段 ⑤：验收

- LEDGER 核对：每个 ✅ 实验的 `evidence/run.log` 含完整命令、时间戳与
  `exit_code=0`；未复现/降级/失败项有原因说明
- **复跑抽查**：main agent 亲自重跑 2 个 ✅ 实验（不同章），关键输出行与
  evidence 比对；不符则该章打回重做——"读了代码确认能跑"不算跑通
- 证据对照：`product/evidence-map.md` 每条论断的实验编号真实存在且状态一致
- 链接检查：README 双轨章节表、章间导航、labs 相对路径全部可达
- HTML 检查：`cd site && python3 -m http.server` 起站后打开 index 与技术轨/
  产品轨各至少一个章节页——mermaid 渲染、信息图显示、左侧目录高亮跟随、
  图片/图表点击放大、思考题可展开（完整清单见 site-guide 验收节）
- PDF 检查：书签大纲存在、目录页可点击跳转、mermaid 是图不是源码
- 一致性抽查：随机抽 3 个正文论断，核对与实验输出一致
- **跨章口径扫描**：各章 agent 常各自实测出与调研笔记不同的数字/结论（组件
  个数、行数、机制边界）。封版前用 grep 扫一遍关键数字与结论表述，确保没有
  哪一章还沿用被推翻的旧值；被推翻的预设集中列进 CHANGELOG（"实验推翻了什么"
  是这类教材最有说服力的一节）

### 阶段 ⑥：发布（封版）

1. 在 `<repo名>-book/` 内 `git init`，按模板写 `.gitignore`（venv、
   `__pycache__`、`.env`、`node_modules` 等；evidence/ 要入库），提交全部交付物
2. 用本地 `gh` 创建私有远端并推送：
   `gh repo create <repo名>-book --private --source . --push`
   （`gh` 未安装或未登录时保留本地仓库，告知用户手动创建远端）
3. 提交信息与 CHANGELOG.md 记录本次锚定的上游 SHA

## 更新模式（上游演进后）

目标仓库持续更新是常态。当 `<repo名>-book/` 已存在时不重建，而是增量更新：
fetch 上游 → diff 旧锚点与新 HEAD → 用 book.yaml 的章↔源码映射定位受影响
章节 → **并行重跑受影响章节的 ✅ 实验（实验即回归测试）** → 修订失效论断与
台账 → CHANGELOG 记录 → 提交推送。完整流程读 `references/update-guide.md`。

## 硬性规则

| 规则 | 说明 |
|---|---|
| 不编造实验结果 | 实验没跑通就不能在正文中声称结果；降级为 📖 并说明原因 |
| 结论跟着实验走 | 实验推翻预期时改正文，台账记录"预期 vs 实际" |
| 大纲先确认 | 除非用户授权全自主，阶段②必须等用户确认 |
| 目标仓库只读 | 绝不在用户的克隆里新建/修改文件；插桩实验一律在独立 `git worktree add` 出的临时工作树中做，跑完 `git worktree remove --force` 清理（天然支持并行、不碰用户改动） |
| 不覆盖已有教材 | `<repo名>-book/` 已存在时走更新模式，禁止删除重建 |
| 秘密卫生 | `.env`/密钥不入库；evidence 写入前检查并抹去 key、token、个人信息 |
| 风格统一 | 全书信息图同一 layout×style 组合；HTML 用内置克莱因蓝主题，不现场发明配色 |
| 语言 | 正文默认中文，术语首次出现标注英文原文；代码注释跟随目标项目语言 |

## 快速参考

| 记号 | 含义 |
|---|---|
| ✅ / 📖 / 🚧 | 实验类型：可独立运行 / 复现指南（需外部资源）/ 设计文档 |
| ★ / ★★ / ★★★ | 实验与思考题难度：入门 / 进阶 / 挑战 |
| 🟢🔵🟣🔴 | 章节难度分级：入门 / 进阶 / 高级 / 专家（用于 LEARNING.md） |
| 实验框 | 正文中 `> **实验 N-M ★★：标题**` 开头的引用块，格式见 chapter-template |
| 章编号 | 技术轨 1..N；产品轨 P1..PM；产品轨体验实验目录前缀 chP |

## references 索引

| 文件 | 什么时候读 |
|---|---|
| chapter-template.md | 阶段③写技术轨正文前 |
| product-track.md | 阶段②规划产品轨、阶段③写产品轨前 |
| experiment-guide.md | 阶段③写/跑实验前 |
| scaffold-templates.md | 阶段④写 README/LEARNING/book.yaml 前 |
| site-guide.md | 阶段③信息图、阶段④生成 HTML 前 |
| update-guide.md | 检测到已有教材（更新模式）时 |
