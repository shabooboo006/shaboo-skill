# 脚手架模板

> 目录：README.md · watch.yaml · CHANGELOG.md · guide/00-前置.md（导读）·
> .gitignore · 其它文件的格式在哪

`{占位}` 按实际内容替换；相对链接以 `<repo名>-evolution/` 为根。含代码块的
模板外层用四反引号围栏包住，内层围栏照抄即可（模板中无任何转义字符）。

## README.md

````markdown
# {仓库名} 演化追踪：skill 迭代史里的设计课

> 追踪对象：[{owner}/{repo}]({URL})（⭐ {star数或 unknown} · 许可证 {license 或 unknown}）
> 当前锚点：`{短SHA}`（{日期}）· 深度追踪 {K} 个 skill · 已出 {期数} 期报告
>
> ⚠️ 本仓库必须保持 **private**；含上游与 X 逐字引文，转 public 前须逐条重审。

**为什么追踪迭代**：skill 的每次改名、合并、晋升、措辞重写都是一次被验证的
取舍。终版只告诉你"是什么"，迭代史告诉你"为什么"。

## 信号源

| 类型 | 来源 |
|---|---|
| Git 史 | commits / changesets / CHANGELOG / ADR / PR |
| X 动态 | @{handle}（通道：{watch.yaml signals.capability}）· 归档见 [signals/](signals/) |

## 演化模式总结（跨 skill 归纳，持续更新）

| 模式 | 出现次数 | 实例 |
|---|---|---|
| {改名（术语校准）} | {n} | [{skill A}](evolution/{skillA}.md) · [{skill B}](evolution/{skillB}.md) |

## 从哪读起

**新读者先读 [前置导读](guide/00-前置.md)**——仓库画像、skill 地图、术语表、
三条阅读路线都在那里。

## 深度追踪的 skill

| skill | 状态 | 迭代数 | 生命周期事件 | 编年史 | 相关战法 |
|---|---|:--:|---|:--:|---|
| {名} | {正式} | {k} | {改名 / 晋升 / …} | [读](evolution/{名}.md) | [{主题}](practices/{主题}.md) |

## 战法 playbook

作者与社区在仓库之外讲的用法，[总表在这里](practices/INDEX.md)（{N} 条 ·
{M} 个主题）；长期值得盯的信源见 [SOURCES.md](practices/SOURCES.md)。

| 主题 | 条数 | 最有用的一条 |
|---|:--:|---|
| [{主题}](practices/{主题}.md) | {n} | {一句话主张} |

## 追踪报告

| 期 | 上游区间 | 亮点 |
|---|---|---|
| [{YYYY-MM-DD}](timeline/{YYYY-MM-DD}.md) | {旧}..{新} | {本期最值得学的一件事标题} |

## HTML 阅读站

```bash
cd site && python3 -m http.server 8000
```

> 上游内容版权归原作者（许可证见 [LICENSE-upstream](LICENSE-upstream)），
> 引文均附出处；X 帖文摘录版权归各发帖人。
````

## watch.yaml

枚举值一律写成**纯标量 + 注释列出取值**（不要用花括号——那会被 YAML 解析成
mapping，"机器可读"就失效了）；含冒号的列表项必须加引号。

````yaml
upstream:
  url: {URL}
  sha: {SHA}            # 当前锚点，每期追踪后更新
  default_branch: {main}
  license: {license 或 unknown}
  stars: {n 或 unknown}
tracker:
  initialized_at: "{YYYY-MM-DD}"
  last_run: "{YYYY-MM-DDTHH:MM:SSZ}"   # X 窗口与增量起点
signals:
  x_handles:
    - handle: {handle}
      who: {主作者}
      reason: {纳入理由，如"仓库唯一作者"}
      discovered_via: {README 链接 / GitHub profile}
  capability: bird       # hermes-x-search | bird | browser | websearch | none
  keywords:              # 相关性过滤关键词，每期追加本期 commit 专有名词
    - {仓库名}
    - {skill名…}
research:                # deep research 双链路，①探测后写入
  primary: research               # research | websearch | none —— 一手源
  community: huashu-info-search   # huashu-info-search | websearch | none —— 社区二手
practices:               # 战法主题，②敲定后写入，每期可增补
  - topic: {主题名}
    file: practices/{主题}.md
    entries: {n}         # 当前条目数，每期更新
skills:                  # 深度追踪对象
  - name: {skill名}
    path: {skills/engineering/xxx}     # 当前目录路径；--follow 用 path/SKILL.md
    status: active       # active | in-progress | deleted
    lifecycle:
      - "renamed-from: {旧名}"
      - "promoted: {YYYY-MM-DD}"
watchlist:               # 观察名单（尚无故事，不建档案）
  - name: {skill名}
    path: {路径}
infographics:
  layout: {baoyu-infographic 实际选定的 layout，④生成后回填}
  style: {实际选定的 style，④生成后回填}
````

## CHANGELOG.md

````markdown
# 追踪运行记录

## {YYYY-MM-DD} · 初始化，锚定 {短SHA}
- 深度追踪 {K} 个 skill，观察名单 {J} 个；X 通道：{capability}
- 战法 {C} 条 / {M} 个主题；deep research 通道：{primary} + {community}

## {YYYY-MM-DD} · 第 {n} 期，上游 {旧}..{新}
- 受影响 skill：{列表}；晋升入追踪：{列表或无}
- X 信号 {m} 条（撤下 {t} 条）；战法新增 {a} 条 / 修订 {b} 条
- 报告见 timeline/{YYYY-MM-DD}.md
````

## guide/00-前置.md（导读 primer）

main agent 亲自写，而且**最后写**——等编年史、演化模式、战法都齐了，你才知道
该把读者往哪引。写完过 shuorenhua（场景 `docs`）。

````markdown
# 前置：读这本教材之前

> {仓库名} · ⭐ {star} · 共 {N} 个 skill · 本教材深度追踪 {K} 个 · 锚点 `{短SHA}`

## 这仓库在解决什么问题

{两三句：上游想让 agent 多出什么能力、给谁用、跟同类项目比特别在哪。
从上游 README/docs 提炼，附出处}

## 作者的设计哲学

{2–4 条，每条一句主张 + 出处链接。这几条是后面所有 diff 的解释框架——
读者带着它去读编年史，才不会把每次改动看成孤立事件}

## skill 地图

```mermaid
{按功能分组的全景，深度追踪的那几个标出来}
```

## 上游术语对照

| 术语 | 上游的意思 | 哪里第一次出现 |
|---|---|---|
| {term} | {解释} | [{文件}]({URL}) |

## 三条阅读路线

- **想学 skill 怎么写** → [{编年史A}](../evolution/{A}.md) →
  [{编年史B}](../evolution/{B}.md) → README 的演化模式总结
- **今天就想用起来** → [{战法主题}](../practices/{主题}.md) 的前 {n} 条
- **只想跟进变化** → timeline/ 倒序读，每期只看"本期最值得学的一件事"

## 怎么读证据标记

{一句话说清三层各回答什么；再一句说清出处分级——读者看到"（推测）"要知道
那是从 diff 反推的，看到"作者明说"要知道背后有链接可查}
````

## .gitignore

````gitignore
.env
.DS_Store
__pycache__/
node_modules/
*.log
raw/
scratch/
cookies*
*token*
````

## 其它文件的格式在哪

timeline 与 evolution 见 evolution-guide.md；signals 见 x-signals.md；
practices/ 的三种文件（INDEX / SOURCES / 主题页）见 practices-guide.md。
