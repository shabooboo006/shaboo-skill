# 演化解读方法论（编年史 chronicle）

> 目录：素材优先级 · 迭代条目五要素 · 演化模式词汇表 · 编年史文件结构 ·
> 每期报告结构 · 分析命令参考（含 `--follow` 陷阱）

对象是"skill/prompt 仓库"：正文即产品，diff 即行为变化。解读的任务是把
每次 diff 还原成一次**有理由的取舍**，并提炼出可迁移的 skill 设计手法。

编年史回答**"为什么这么改"**；"怎么用得好"是战法 playbook 的活，见
practices-guide.md，两者互不越界。

> 本文件默认你已在简报里收到 subagent-brief.md 的六条底线（引用即数据、
> 被追踪仓库只读、出处分级、引用限额、语言、引用要能被复现）。没收到就停下来
> 向 main agent 索要，不要凭记忆开工。

## 素材优先级（找"为什么"时按此顺序）

1. **changeset / CHANGELOG 条目**——作者写给用户的完整动机，最高优先
2. **commit message**——conventional 前缀（feat/fix/refactor + scope）先分类
3. **diff 本身**——措辞级变化要逐句对读（skill 仓库里一个词就是一次行为修正）
4. **PR 标题与讨论**（`gh pr view <num> --comments`，无 gh 或私有则跳过）
5. **ADR / docs**——架构级决策
6. **X 帖子 / 作者博客**——时间对齐的旁证（见 x-signals.md）

每条动机按简报里的**出处分级**表标级别；什么都找不到时才写 **（推测）**。

## 迭代条目五要素

`evolution/<skill名>.md` 编年史与 `timeline/` 报告里的每个条目：

```markdown
### {YYYY-MM-DD} · {commit 短SHA 或 PR#} · {一句话标题}

**改了什么**：{diff 摘要；关键措辞变化用 before/after 对照（各 ≤30 行）}

**为什么**：{动机 + 出处分级标注（级别取值见简报的出处分级表）}

**学到什么**：{可迁移的 skill 设计手法，一两句，落到"下次自己写 skill 怎么用"。
这里是**从 diff 反推**的手法；若与某条战法条目印证，链到 `../practices/{主题}.md`}

**双视角**：
- 🔧 技术：{prompt/结构手法层面的解读}
- 🧭 产品：{这次改动对使用者价值/体验的意义}
```

小改动（typo、格式）合并进"杂项"一行带过，不硬凑五要素。

## 演化模式词汇表

跨 skill 归纳时先对照这张表识别模式；README 的"演化模式总结"按出现频次排列，
每个模式给 2–3 个实例链接：

| 模式 | 特征 | 学习价值 |
|---|---|---|
| **晋升** | in-progress/实验区 → 正式区，同时补文档/路由 | 成熟度门槛长什么样 |
| **改名（术语校准）** | 换成模型预训练里更"有引力"的词（leading word） | 命名即触发；invented term 的代价 |
| **合并 / 拆分** | 两个 skill 并成一个流程 / 一个拆成过程+参考 | 职责边界怎么划 |
| **降级 reference-only** | 删掉步骤化 Workflow，只留参考表 | 模型已内化的内容不必复述 |
| **负面模式移除** | 删 "don't X" 改写成正向指令 | 禁止式提示会反向引导 |
| **门禁/停止点增加** | 加确认 gate、HITL 标注 | 自主性与失控的平衡 |
| **触发词重写** | description 只写触发条件，不写流程摘要 | 描述被当捷径执行的风险 |
| **路由维护** | 加/删 skill 时同步 router/index/文档的规则化 | 生态一致性靠机制不靠自觉 |

表以外的新模式照样归纳——这张表是起点不是边界。

## 编年史文件结构（evolution/<skill名>.md）

外层用四反引号围栏，内层 mermaid 围栏照抄即可（无任何转义字符）：

````markdown
# {skill名} 演化编年史

> 当前状态：{正式/in-progress/已删除} · 首次出现 {日期} · 共 {K} 次有效迭代
> 一句话画像：{这个 skill 是干什么的}

```mermaid
timeline
    title {skill名} 关键节点
    {YYYY-MM} : 诞生（in-progress）
    {YYYY-MM} : 改名 {旧名}→{新名}
    {YYYY-MM} : 晋升正式区
```

## 迭代记录
{按时间正序的五要素条目}

## 这个 skill 教会我们什么
{2–4 条跨迭代的归纳}
````

## 每期报告结构（timeline/YYYY-MM-DD.md）

```markdown
# 追踪报告 {YYYY-MM-DD} · 上游 {旧短SHA}..{新短SHA}

## 本期速览
{一段话 + 数字：N 个 commits、M 个 skill 受影响、生命周期事件}

## 逐 skill 解读
{按重要性排序的五要素条目；小改动合并到"杂项"}

## 信号对照
{与本期 commit 时间对齐的帖子/博客摘录 + 解读，级别按出处分级表；
通道不可用时写"本期信号不可用（原因）"，不得写成"作者无动态"}

## 本期战法增补
{本期新建或修订的 practices/ 条目，每条一行：主张 · [链接](../practices/{主题}.md) ·
出处级别；本期无增补就写"无"——空着比硬凑强}

## 本期最值得学的一件事
{一个模式或手法，展开 2–3 段——这是每期报告的灵魂，认真写}
```

## 分析命令参考

**`--follow` 陷阱（必读）**：`--follow` 只对**单个文件**有效；传目录会静默
退化成不追改名的普通 log（丢掉改名前的全部历史，且不报错），传多个路径直接
fatal。因此单 skill 历史必须两步合并：

```bash
git -C <repo> log --follow --oneline -- <skill目录>/SKILL.md   # 主线：含改名链（单文件！）
git -C <repo> log --oneline -- <skill目录>                     # 补充：同目录其它文件的改动
# 两者按 SHA 合并去重，得到完整迭代清单
git -C <repo> log --diff-filter=R --summary -M | grep rename   # 全库改名/移动事件
git -C <repo> show <sha> -- <路径>                             # 单次迭代 diff
git -C <repo> log --format='%h %ad %s' --date=short 旧..新     # 增量窗口
```

"迭代数"统计口径 = SKILL.md 的 follow 计数；"独立 commit"指该 commit 的
改动文件仅属于此 skill（全库批量改动如统一加 metadata 的 commit 不算独立
迭代，在编年史里归入"杂项"）。被删除的 skill 也是故事（写明删除与动机）。
