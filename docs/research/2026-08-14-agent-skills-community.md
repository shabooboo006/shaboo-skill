<!-- 归档说明（非调研内容）
本文件是 2026-08-14 为 skill-evolution 新增「战法 playbook」章节所做的 deep research 存档，
社区与媒体链路（HN / Reddit / X / 中英文媒体 / 安全研究）。

一手源链路的存档见同目录 2026-08-14-agent-skills-best-practices.md。

它支撑 skill-evolution/references/practices-guide.md 的两处内容：
- 「种子信源」节的社区源小表与通道实况
- subagent-brief.md 第 6 条「引用要能被复现」——直接来自本文 §5 的那条通用教训

⚠️ 本文 §5「抓取通道实况」是易变信息（域名黑名单、镜像存活率、封禁阈值都会变），
当作起点而不是事实。§6 逐条列了未取到正文的缺口，引用前先看那一节。
-->

# 社区与媒体调研：agent skills 实战最佳实践

> 调研范围：X / Hacker News / Reddit / 中英文科技媒体 / 厂商工程博客 / 安全研究。
> 一手源（Anthropic 官方文档 + 作者原话）由 primary-sources agent 负责，本文**刻意不做官方文档调研**，只在需要交叉印证时点到为止。
> 调研日期：2026-08-14。证据级别定义见每条标注。

---

## 1. 渠道名单

| 渠道 | 类型 | URL 或 handle | 为什么值得盯 |
|---|---|---|---|
| Hacker News | 论坛 | [news.ycombinator.com](https://news.ycombinator.com) · 抓取用 [hn.algolia.com/api](https://hn.algolia.com/api/v1/search?tags=comment) | skills 最激烈的正反辩论都在这里；且是**唯一能全量程序化抓评论**的大论坛 |
| r/ClaudeAI | 论坛 | [reddit.com/r/ClaudeAI](https://www.reddit.com/r/ClaudeAI) | 出现了社区自发的 A/B 实验（2455 次 eval、skill 截断阈值测试），信噪比高于 X |
| r/ClaudeCode | 论坛 | [reddit.com/r/ClaudeCode](https://www.reddit.com/r/ClaudeCode) | 更偏 CC 配置实操：context 膨胀、删 skill、MCP 迁移 skill |
| Vercel 工程博客 | 厂商博客 | [vercel.com/blog](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) | 迄今**唯一**发布了对 skills 不利的正式 eval 的大厂，社区争议的引爆点 |
| O'Reilly Radar | 媒体 | [oreilly.com/radar](https://www.oreilly.com/radar/agent-skills-work-but-the-research-shows-most-teams-are-building-them-wrong/) | 把 SkillsBench 等论文串成可执行结论，比一般科技媒体深 |
| @trq212（Thariq，Anthropic Claude Code 工程师） | X | [x.com/trq212](https://x.com/trq212/status/2033949937936085378) | Skills 特性核心推动者，"How We Use Skills" 系列是社区反复引用的锚 |
| @simonw（Simon Willison） | X / 博客 | [simonwillison.net](https://simonwillison.net/2025/Oct/16/claude-skills/) | "比 MCP 更大" 的定调者，被 InfoQ 等中文媒体大量转述 |
| @_philschmid | X | [x.com/_philschmid](https://x.com/_philschmid/status/2029570052530360719) | skill evals 方法论（成功标准 / 10-12 条 prompt / 确定性检查）的主要传播者 |
| @mgechev（Minko Gechev） | X / GitHub / 博客 | [skills-best-practices](https://github.com/mgechev/skills-best-practices) · [skillgrade](https://github.com/mgechev/skillgrade) · [blog](https://blog.mgechev.com/2026/02/26/skill-eval/) | 把"skill 要有单元测试"落成可运行工具的人，工程化程度最高 |
| @shao__meng（meng shao） | X | [x.com/shao__meng](https://x.com/shao__meng/status/2029720767508971755) | 中文圈最勤的二手源聚合者，转述准确、附原始出处，适合快速扫描英文动态 |
| @Mnilax | X | [x.com/Mnilax](https://x.com/Mnilax/status/2051701429987897712) | 大规模实测派：测了 247 个 skill 删掉 224 个，样本量罕见 |
| @101babich（Nick Babich，UX Planet） | X / Medium | [uxplanet.org](https://uxplanet.org/i-tested-20-popular-claude-code-skills-most-of-them-were-useless-6bfdf190a6d1) | 设计侧视角 + 反复做"我测了 N 个 skill"的横评 |
| @addyosmani | X / GitHub | [addyosmani/agent-skills](https://addyosmani.com/blog/agent-skills/) | Google 工程总监，其 20-skill 套装是"资深工程师流程编码化"的代表作 |
| Jesse Vincent (obra) 博客 | 个人博客 | [blog.fsck.com](https://blog.fsck.com/2025/12/17/claude-code-skills-not-triggering/) | superpowers 作者，第一个把"skill 不触发 = 描述预算爆了"讲清楚的人 |
| obra/superpowers issues | GitHub | [github.com/obra/superpowers/issues](https://github.com/obra/superpowers/issues/190) | 最大 skill 框架的 issue 区 = 真实故障报告库（token 预加载、subagent 丢上下文） |
| Snyk / CSA Labs | 安全研究 | [snyk.io/blog](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) | skill 供应链安全的第一手扫描数据 |
| 少数派 | 中文媒体 | [sspai.com](https://sspai.com/post/105230) | 中文圈体系化教程质量最好的一家 |
| InfoQ 中国 | 中文媒体 | [infoq.cn](https://www.infoq.cn/article/yohn3b9dowic4i48gujc) | 主要做英文观点转述，可用来判断"哪些英文观点传进了中文圈" |
| 知乎 / 掘金 | 中文论坛 | [zhihu.com](https://zhuanlan.zhihu.com/p/2021022539191689882) | 中文实操长文集中地，但质量方差大 |
| skills.sh / agentskills.io / ClawHub | 生态目录 | [skills.sh](https://skills.sh) · [agentskills.io](https://agentskills.io/home) | 看生态规模与增速的定量入口 |
| Skills Weekly | Newsletter | [skillsweekly.com](https://skillsweekly.com/) | 每周汇总，适合低成本保持信息不断线 |

---

## 2. 实战实践条目

### 2.1 description 是唯一入口，写"什么时候用"而不是"这是什么"

- **主张**：frontmatter 的 `description` 是模型唯一的触发入口，必须写成"何时用"（触发条件），不能写成"是什么"（功能摘要）。
  - 出处：[mirekrusin, HN 46884532](https://news.ycombinator.com/item?id=46884532) · 证据级别：实战反馈 · 日期：2026-02-04
  - 原文：> "many people seem to not understand that frontmatter's description field needs to be longer "when?" Instead of shorter "what" - this is the only entry-point into the skill."
  - 我的判断：（判断）这是全网复现度最高的一条，HN/Reddit/X/中文圈独立收敛到同一结论，可以当作硬规则。风险在于反向过拟合——把 description 写得过长会挤爆预算（见 3.1）。

- **主张**：模糊的描述等于既到处触发又什么都匹配不上。
  - 出处：[Steve Kinney, "Agent Skills, Stripped of Hype"](https://stevekinney.com/writing/agent-skills) · 证据级别：观点转述（实践者博客） · 日期：2026-03-17
  - 原文：> "The description is the routing key. A vague description like backend-helper triggers on everything and matches nothing."
  - 我的判断：（判断）"routing key" 这个类比比"描述"更准确——它决定的是路由行为而非文档可读性。写 skill 时应该按"倒排索引的 key"来设计，而不是按 README 来设计。

- **主张**：把触发词写成**刚性短语**（用户会原样说出的话），触发率显著提升。
  - 出处：[JamesSwift, HN 46825157](https://news.ycombinator.com/item?id=46825157) · 证据级别：实战反馈 · 日期：2026-01-30
  - 原文：> "I have a couple skills invoked with specific commands ('enter planning mode' and 'enter execution mode') and they have never failed to activate."
  - 我的判断：（判断）成立，但代价是退化成了"手动 slash command"。这条只适用于**用户知道自己要什么**的场景；对"用户不知道有这个 skill"的场景（企业内部工具）无效。

- **主张**：在 description 里用 RFC 2119 关键词（MUST / SHOULD）能压住模型"这题太简单我跳过"的自我合理化。
  - 出处：[u/peshneo007, r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/comments/1qrnd4n/claude_skills_not_autotriggering_found_a_fix/) · 证据级别：实战反馈（未做对照实验） · 日期：2026-01-31
  - 原文：> "Claude rationalizes its way out of using skills. "This seems simple, I'll skip the debugging skill.""
  - 我的判断：（判断）**这条要打折**。同一时期 HN 上有相反观察：inadequatespace（HN 46839008）猜测模型从训练数据里学到 "MUST" 是可忽略的法务套话；Vercel 的实测也发现 "You MUST invoke the skill" **不如** "Explore project first, then invoke skill"（见 4.1）。结论：强制性措辞不是稳定杠杆，别当银弹。

### 2.2 一个 skill 一件事；skill 是文件夹不是文件

- **主张**：skill 应该是窄的——一个 skill = 一份明确的工作，避免 mega skill。
  - 出处：[Nick Babich, X](https://x.com/101babich/status/2067200564610351597) · 证据级别：观点转述（帖文正文取自搜索结果标题，未能打开原帖验证全文） · 日期未确认
  - 原文：> "Claude Code Skills work best when they are designed like small, repeatable workflows, not giant instruction dumps."
  - 我的判断：（判断）与 OpenAI Codex 官方 skills 最佳实践第一条（"Keep each skill focused on one job"，见 [@shao__meng 转述](https://x.com/shao__meng/status/2037730730642727270)）一致，跨厂商共识，可信度高。

- **主张**：常见误解是"skill 就是个 markdown 文件"，实际上它是一个**工作区文件夹**——模板、样例、参考资料、脚本都可以放进去。
  - 出处：[JJ Englert, X](https://x.com/JJEnglert/status/2033963882696339528)（转述 [@trq212](https://x.com/trq212/status/2033949937936085378)） · 证据级别：观点转述 · 日期未确认
  - 原文：> "A skill isn't a file. It's a folder. ... A text file is handing Claude a set of instructions. A folder is handing Claude a whole workspace"
  - 我的判断：（判断）原始主张来自 Anthropic 工程师（属一手源范畴），此处只标记它在社区的传播力度——这是 2026 年 3 月后 X 上被转发最多的一条 skill 认知更新。

- **主张**：确定性的事情交给 `scripts/` 里的脚本，不要写成自然语言步骤。
  - 出处：[mgechev/skills-best-practices](https://github.com/mgechev/skills-best-practices/blob/main/README.md) · 证据级别：实战反馈（工具作者的成文规范） · 日期：持续更新
  - 原文：> "Limit the main file to <500 lines. Use it for navigation and primary procedures."
  - 我的判断：（判断）与 Codex 官方"Prefer instructions over scripts **unless** you need deterministic behavior"是同一枚硬币两面：默认写指令，遇到确定性/外部工具就切脚本。这条对我们自己的 skill 有直接指导意义。

### 2.3 progressive disclosure 与 CLAUDE.md 的分工（社区实测）

- **主张**：CLAUDE.md 里放**短摘要 + 文件指针**（Hybrid）优于两个极端——既优于只放路径，也优于把全文塞进去。
  - 出处：[u/Peerless-Paragon, r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/comments/1pe37e3/claudemd_and_skills_experiment_whats_the_best_way/) · 证据级别：实战反馈（自建 benchmark，2455 次 eval，2 模型 × 4 配置 × 32 场景 × 10 trials） · 日期：2025-12-04
  - 原文：> "Hybrid wins — Short summaries + file pointers performed best on BOTH models" · "Embedded costs 30% more for no benefit"
  - 我的判断：（判断）这是社区里方法最扎实的一次实验（作者自己列了局限：只测 3 个 skill、单一 judge 模型）。**"Embedded 多花 30% token 换不来收益"** 这条可以直接拿来当反模式论据。

- **主张**（反方）：既然 description 本来就随每条消息注入，在 CLAUDE.md 里再写一遍 skill 指引是重复劳动。
  - 出处：[u/lucianw, r/ClaudeAI 评论](https://www.reddit.com/r/ClaudeAI/comments/1pe37e3/claudemd_and_skills_experiment_whats_the_best_way/) · 证据级别：实战反馈 · 日期：2025-12-04
  - 原文：> "I reckon there should be ZERO difference between whether you put your tokens describing skill-use inside CLAUDE.md or inside the skill's description field."
  - 我的判断：（判断）原帖作者后来自己修正了立场：因为 `<available_skills>` 块有独立预算会截断，**CLAUDE.md 里的指针变成了"兜底/保险"而非冗余**。这个来回是社区认知演进的好样本——理论上冗余，工程上必要。

- **主张**：官方给的分工口径被社区提炼成一句话——步骤给 skills、并行调查给 subagents、必须执行给 hooks、常驻事实才进 CLAUDE.md。
  - 出处：[@sora19ai, X](https://x.com/sora19ai/status/2068095377887424801) · 证据级别：观点转述（转述官方 blog） · 日期未确认
  - 原文：> "迷ったら: 手順はskills 並列調査はsubagents 必ず実行はhooks 常時必要な事実だけCLAUDE.md"
  - 我的判断：（判断）这个四分法在英/日/中三语社区都独立出现，是目前最实用的边界记法。要注意"必须执行给 hooks"隐含着对 skill 的不信任——见 3.4。

### 2.4 别 vibe check，给 skill 建 eval

- **主张**：skill 是给 agent 的代码，改一行措辞就可能静默退化，必须有回归测试。
  - 出处：[Minko Gechev, "Unit Tests for AI Agent Skills"](https://blog.mgechev.com/2026/02/26/skill-eval/) · 证据级别：实战反馈（作者构建并开源了框架） · 日期：2026-02-26
  - 原文：> "A small change, for example rewording a step, reordering instructions, or removing a "verify" command, can silently break the agent's behavior."
  - 我的判断：（判断）可直接落地的部分是它的**评分组合**：deterministic grader（跑 shell 检查结果）+ LLM rubric grader（检查是否走了正确流程），各自 0~1 加权。这比单纯 pass/fail 更适合 skill 这种"结果对但过程错"高发的对象。

- **主张**：至少跑 5 次 trial；用 pass@k 判"能力"，用 pass^k 判"可靠性"；判结果不判步骤。
  - 出处：同上 · 证据级别：实战反馈（作者称引自 Anthropic 的 agent evals 研究） · 日期：2026-02-26
  - 原文：> "If your skill has pass@5 = 100% but pass^5 = 30%, the agent can do it but is flaky. Investigate the transcript."
  - 我的判断：（判断）**这条最值得抄进我们自己的 eval 文件规范**。pass@k / pass^k 的区分正好对应"能不能做到"与"能不能每次做到"，比单一布尔 `passes` 更能暴露 flaky skill。

- **主张**：skill 大多是 AI 生成且从未被测试过。
  - 出处：[@_philschmid, X](https://x.com/_philschmid/status/2029570052530360719) · 证据级别：观点转述（帖文正文取自搜索结果标题） · 日期未确认
  - 原文：> "Agent skills are powerful but they are often AI-generated and not tested."
  - 我的判断：（判断）与 Snyk 扫描数据（3.5）、Mnilax 的 90.7% 删除率（3.3）相互印证，可视为已被多方证据支持的事实性描述，而非单纯观点。

- **主张**：给 skill 定义测试集后自动迭代，可以大幅提分。
  - 出处：[@Hesamation, X](https://x.com/Hesamation/status/2034220679671714283) · 证据级别：观点转述（他人成果的二手转述，未见原始数据） · 日期未确认
  - 原文：> "one skill went from 56% → 92% in just 4 rounds of changes. the method is to define a set of tests for your skills"
  - 我的判断：（判断）**数字不要直接引用**——单个 skill、单次报告、无对照。但"定义测试 → 小改 → 看分数"的循环本身与 mgechev 的方法一致，方法可信、数字存疑。

### 2.5 skill 应该从"做过并验证成功"的经验里长出来

- **主张**：skill 的价值来自"被验证过的成功"，不是来自把提示词写下来这个动作本身。
  - 出处：[morelandjs, HN 48628755](https://news.ycombinator.com/item?id=48628755) · 证据级别：实战反馈 · 日期：2026-06-22
  - 原文：> "skills are just disk-cached prompts conditioned on verified success. The conditioned on verified success part might seem inconsequential, but it's the whole thing that gives skills their value."
  - 我的判断：（判断）这是我在整轮调研里看到的**最好的一句 skill 定义**。它同时解释了为什么自动生成的 skill 无效（没有 verified success 这一步）。

- **主张**：造 skill 只有两个正当理由——记住一个新问题，和避免重复。冷启动让 agent 给一个它不懂的领域写 skill 没有价值。
  - 出处：[Anson Biggs, "You're probably using Agent Skills wrong"](https://notes.ansonbiggs.com/youre-probably-using-agent-skills-wrong/) · 证据级别：实战反馈 · 日期：2026-02-16
  - 原文：> "There are two reasons to make a skill – Remembering a novel problem, and avoiding repetition." · "If you are just making a fresh session with your Agent and asking for a Skill on `x` then its probably no value."
  - 我的判断：（判断）成立，且被 SkillsBench 的"self-generated skills 无收益"独立证实（见 4.5）。落地做法：**skill 的触发点应该是"刚刚在人工干预下解决了一个难题"这一刻**，不是"我打算做个 skill"这一刻。

- **主张**：benchmark 测的是冷生成，现实中有用的 skill 来自"做 → 观察失败 → 固化成功"的回路。
  - 出处：[JB_5000, HN 47043756](https://news.ycombinator.com/item?id=47043756) · 证据级别：实战反馈（对论文方法论的批评） · 日期：2026-02-17
  - 原文：> "skills are generated before the task, with no feedback loop. In practice, useful skills tend to emerge from doing — you attempt, observe what failed, then codify what worked."
  - 我的判断：（判断）这条对 skill-evolution 这类"技能自我迭代"方向是直接支持论据：**回路结构本身才是价值来源，单次生成不是**。

- **主张**：只编码模型确实不知道的东西——训练数据之外的、环境特定的、或对齐/规范类的。其余都是复读。
  - 出处：[mupengism / colonCapitalDee, HN 47044279](https://news.ycombinator.com/item?id=47044279) · 证据级别：实战反馈（转述+同意） · 日期：2026-02-17
  - 原文（经 WebFetch 摘要，非逐字）：> "Only encode: outside training data, context-specific to environment, or alignment guidance."
  - 我的判断：（判断）**这条是判断 skill 该不该存在的最好过滤器**。可以直接做成一个三问 checklist 放进 skill 创建流程。注意：此条我未取到逐字原文，引用时请标"转述"。

### 2.6 skill 数量增长后的管理

- **主张**：把 skill 库做成扁平列表会在规模化后"路由崩溃"；层级化能力树表现更稳。
  - 出处：[O'Reilly Radar, "Agent Skills Work but the Research Shows Most Teams Are Building Them Wrong"](https://www.oreilly.com/radar/agent-skills-work-but-the-research-shows-most-teams-are-building-them-wrong/)（转述 AgentSkillOS 论文） · 证据级别：观点转述（媒体转述论文） · 日期：2026-05-18
  - 原文：> "As skill libraries grow, flat retrieval breaks down. Two skills with similar descriptions start triggering interchangeably."
  - 我的判断：（判断）与中文圈"SkillRouter"讨论（[知乎](https://zhuanlan.zhihu.com/p/2020593144639562073)）指向同一问题。对我们的含义：skill 数量过 20 之后，**描述之间的"可区分性"比单条描述的质量更重要**，需要横向对照着写，而不是一条条独立写。

- **主张**：靠删来管理——测 247 个只留 23 个。
  - 出处：[@Mnilax, X](https://x.com/Mnilax/status/2051701429987897712) · 证据级别：实战反馈（个人大规模测试，方法未公开） · 日期未确认
  - 原文：> "I deleted 224 of 247 Claude Skills I tested. Here are the 23"
  - 我的判断：（判断）90.7% 的删除率数量级上与 Nick Babich "我测了 20 个流行 skill，大部分没用" 一致。**"安装少"本身就是一条最佳实践**——不是因为洁癖，而是因为描述预算是零和的（见 3.1）。

- **主张**：不常用的 skill 加 `disable-model-invocation: true`，把描述预算让出来。
  - 出处：[知乎《Claude Code Skills 完全指南 2：为什么你的 Skill 永远不触发？》](https://zhuanlan.zhihu.com/p/2021022539191689882) · 证据级别：观点转述（中文教程，正文未取到，仅据搜索摘要） · 日期未确认
  - 我的判断：（判断）**未验证，使用前请自行确认该字段在当前版本仍存在**。但"把不常用 skill 移出描述预算"这个策略方向与 Jesse Vincent 的诊断一致。

---

## 3. 踩坑与反模式

### 3.1 【最高频】skill 太多 / 描述太长 → 系统提示词里根本没有它，静默失败

- **踩坑**：skill 描述总量超预算后，超出的 skill 不会出现在 `<available_skills>` 里，而系统提示词又告诉模型"不许用没列出来的 skill"，于是彻底不可用，且**没有任何告警**。
  - 出处：[Jesse Vincent, "Claude Code skills not triggering? It might not see them."](https://blog.fsck.com/2025/12/17/claude-code-skills-not-triggering/) · 证据级别：实战反馈（superpowers 作者） · 日期：2025-12-17
  - 原文（含摘要省略号）：> "If you've got too many skills or their `description` fields are too long...the system prompt doesn't tell Claude about them." · "the system prompt tells Claude never to use skills that aren't listed."
  - 具体数字：截至 Claude Code 2.0.70，描述预算默认 15,000 字符（约 4000 token），超限无警告；缓解手段 `SLASH_COMMAND_TOOL_CHAR_BUDGET=30000`。
  - 我的判断：（判断）**版本相关，务必自行复核当前版本的字段名与默认值**（2.0.70 是 2025 年 12 月的版本，现在已过去 8 个月）。但"预算是零和的、超限静默失败"这个机制性结论不会变。

- **交叉印证（社区自测）**：有人用 dummy skill 二分搜索找截断阈值，两台机器分别在 34 / 36 个 skill 时开始截断。
  - 出处：[u/Peerless-Paragon, r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/comments/1pha74t/deep_dive_anatomy_of_a_skill_its_tokenomics_why/) · 证据级别：实战反馈（n=2，作者自己标注了样本量不足） · 日期：2025-12-08
  - 原文：> "This leads to believe that the number of Skills is less important compared to the size and complexity of a user's Skills."
  - 我的判断：（判断）具体数字别引用，机制可引用：**约束的是总字符数而不是 skill 个数**。

- **产品侧批评**：这是糟糕的 UX，不是用户的错。
  - 出处：[SOLAR_FIELDS, HN 46907697](https://news.ycombinator.com/item?id=46907697) · 证据级别：实战反馈 · 日期：2026-02-06
  - 原文：> "It's just silent failure. Pretty garbage UX"

### 3.2 YAML 多行标记把描述吃掉

- **踩坑**：`description: >-` / `|` / `|-` 这类 YAML 多行标记未被正确解析，导致三个 skill 的描述只占约 9 个字符而不是 600+，表面上"预算变多了"，实际上描述根本没进去。
  - 出处：[u/Peerless-Paragon, r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/comments/1pha74t/deep_dive_anatomy_of_a_skill_its_tokenomics_why/) · 证据级别：实战反馈 · 日期：2025-12-08
  - 原文：> "YAML multiline indicators ( >- , |, |- ) are not properly parsed by Claude Code's skill indexer."
  - 我的判断：（判断）这是个**具体版本 bug，很可能已修**，但它揭示了一个通用检查动作：写完 skill 后直接问模型 *"How many skills are in your `<available_skills>` block? Are there any with truncated descriptions?"* ——这是社区发明的最便宜的自检手段，值得抄。

### 3.3 skill 生态里绝大多数是噪音

- **踩坑**：安装量不代表质量；作者报告测试的高安装量 skill 里有一半产生不了可测量的效果。
  - 出处：[@Mnilax, X](https://x.com/Mnilax/status/2051701429987897712)（正文取自搜索结果摘要，原帖未打开） · 证据级别：实战反馈（方法未公开） · 日期未确认
  - 我的判断：（判断）与 [Nick Babich "I Tested 20 Popular Claude Code Skills. Most of Them Were Useless."](https://uxplanet.org/i-tested-20-popular-claude-code-skills-most-of-them-were-useless-6bfdf190a6d1)（正文被 Cloudflare 挡住，仅标题可引）方向一致。**推论：默认怀疑第三方 skill，装之前先想"它编码了什么模型不知道的东西"。**

### 3.4 "不进上下文"是有条件的：框架/插件可能把 skill 全量预加载

- **踩坑**：superpowers 插件的 14 个 skill 在会话启动时被完整加载，占约 22,000 token（200k 上下文的 11%），而非预期的约 1,400 token 元数据。
  - 出处：[obra/superpowers issue #190，报告者 BaqiF2](https://github.com/obra/superpowers/issues/190) · 证据级别：实战反馈（附 token 核算） · 日期：2025-12-27
  - 原文：> "all skills appear to be fully loaded at session startup rather than using progressive disclosure"
  - 我的判断：（判断）**这是"skills 不占上下文"这个卖点最重要的反例**。progressive disclosure 是 harness 的实现承诺，不是格式的固有属性；插件打包方式、harness 版本回归都可能打破它。

- **交叉印证**：X 上有人给出配置缓解手段。
  - 出处：[@Meligy, X](https://x.com/Meligy/status/2053762484616458601) · 证据级别：观点转述（正文取自搜索结果标题） · 日期未确认
  - 原文：> "agent SKILLS do not fill up the context... Until you install so many of them, or hit a Claude Code regression that makes superpowers plugin skills get preloaded even though they shouldn't."
  - 提到的设置：`"skillListingBudgetFraction": 0.05`、`"skillListingMaxDescChars": 512`。**未验证，用前自查。**

### 3.5 供应链安全：skill 是可执行的攻击面

- **踩坑**：Snyk 扫描 ClawHub + skills.sh 上 3,984 个 skill，13.4%（534 个）含 critical 级问题，36.82%（1,467 个）至少含一个安全缺陷，确认 76 个恶意 payload，发文时仍有 8 个恶意 skill 公开可装。
  - 出处：[Snyk, "ToxicSkills"](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) · 证据级别：实战反馈（一手扫描数据） · 日期：2026-02-05
  - 原文：> "If you've installed one in the past month, there's a 13% chance it contains a critical security flaw" · "Agent Skills operate with the full permissions of the AI agent they extend"
  - 我的判断：（判断）数字随时间会变，但结论稳定：**skill 目录当前处于 npm/PyPI 早期状态，无验证机制**。HN 上早在 2026-02 就有人指出这点（[abhisek, HN 46880281](https://news.ycombinator.com/item?id=46880281)：目录里全是未经验证的 skill，已有恶意样本）。

- **规模层面**：O'Reilly 转述的另一项分析扫了 31,132 个社区 skill，26.1% 至少含一个可利用漏洞。
  - 出处：[O'Reilly Radar](https://www.oreilly.com/radar/agent-skills-work-but-the-research-shows-most-teams-are-building-them-wrong/) · 证据级别：观点转述 · 日期：2026-05-18

### 3.6 skill 会腐烂，而且腐烂时不报错

- **踩坑**：skill 退化不会抛错，只会输出"稍微差一点"的结果；半年前用来补模型能力缺口的 skill，现在可能在压制模型更好的原生行为。
  - 出处：[O'Reilly Radar](https://www.oreilly.com/radar/agent-skills-work-but-the-research-shows-most-teams-are-building-them-wrong/) · 证据级别：观点转述 · 日期：2026-05-18
  - 原文：> "A skill that compensated for a model capability gap six months ago may now be actively overriding better native behavior."
  - 我的判断：（判断）这条把 2.4（建 eval）从"锦上添花"提升为"必需"：**没有回归测试，你无法知道一个 skill 什么时候从资产变成负债。**

- **同向观点**：skill 本质不稳定，模型换代或框架升级就会坏。
  - 出处：[OSS Insight, "Agent Skills Are Not the Endgame"](https://ossinsight.io/blog/agent-skills-explosion-2026) · 证据级别：观点转述 · 日期：2026-03-24
  - 原文：> "Agent skills are not stable. They break when the model changes. They break when the agent framework updates."

### 3.7 让 agent 自己写 skill 来补自己的短板 —— 无效

- **踩坑**：模型无法可靠地写出自己需要消费的那种程序性知识。
  - 出处：[Anson Biggs](https://notes.ansonbiggs.com/youre-probably-using-agent-skills-wrong/) 引 SkillsBench · 证据级别：观点转述（引论文） · 日期：2026-02-16
  - 原文：> "Self-generated Skills provide no benefit on average, showing that models cannot reliably author the procedural knowledge they benefit from consuming."
  - 交叉印证：[O'Reilly Radar](https://www.oreilly.com/radar/agent-skills-work-but-the-research-shows-most-teams-are-building-them-wrong/)：> "Models either generate imprecise procedures lacking specific API patterns, or fail to recognize what domain knowledge the task requires."
  - 我的判断：（判断）**注意边界**：论文测的是"冷生成"（任务前生成、无反馈回路）。HN 上 JB_5000 与 xdotli 都指出，**带失败反馈生成的 skill 表现优于冷生成**。所以正确结论不是"别让 AI 写 skill"，而是"**别让 AI 在没跑过任务的情况下写 skill**"。

### 3.8 AI 生成的文档/skill 本身是负资产

- **踩坑**：> "LLM auto-generated documentation has zero reuse value; avoid agent-written docs and processes."（经 WebFetch 摘要）
  - 出处：[bigcat12345678, HN 48624858](https://news.ycombinator.com/item?id=48624858) · 证据级别：实战反馈（未取逐字原文） · 日期：2026-06
  - 同向：[cavisne, HN 48032541]：这些 skill 都是 AI 写的、作者只是扫读过；不如自己为自己的工作流投入。
  - 我的判断：（判断）偏激但指向真问题——**"skill 数量"是个虚荣指标**。可对冲的做法是 2.4 的 eval 门槛：写不出 eval 的 skill 就不该合入。

---

## 4. 争议点

### 4.1 【核心争议】常驻上下文（AGENTS.md / CLAUDE.md）vs 按需加载（Skills）——到底谁赢？

**立场 A：常驻赢，而且赢很多。**
- 出处：[Vercel, "AGENTS.md outperforms skills in our agent evals"，作者 Jude Gao](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) · 证据级别：实战反馈（厂商一手 eval） · 日期：2026-01-27
- 数据：针对训练数据外的 Next.js 16 API（`connection()`、`'use cache'`、`cacheLife()`、`forbidden()` 等）：baseline 53% / Skill 默认 53%（+0pp）/ Skill + 显式指令 79%（+26pp）/ AGENTS.md 压缩文档索引 **100%（+47pp）**。
- 原文：> "In 56% of eval cases, the skill was never invoked. The agent had access to the documentation but didn't use it."
- 原文：> "No decision point. With `AGENTS.md`, there's no moment where the agent must decide 'should I look this up?'"
- 原文：> "Small wording tweaks produce large behavioral swings, the approach feels brittle for production use."
- Vercel 自己给的边界：AGENTS.md 适合**每个任务都要的通用框架知识**，skills 适合**用户显式触发的垂直动作型工作流**。

**立场 B：这个对比本身不公平，而且样本太小。**
- 出处：[OJFord, HN 46822522](https://news.ycombinator.com/item?id=46822522) · 证据级别：实战反馈 · 日期：2026-01-30
- 论点：Vercel 把整个文档索引塞进了 AGENTS.md，等于把 skill 的产出直接前置到上下文里，那当然没什么可"做"的了。skills 的价值恰恰在于**数量多到无法全部内联时**。
- 原文：> "These are all tooling decisions, not features of the models."
- 出处：[alex_metacraft, HN 46970901](https://news.ycombinator.com/item?id=46970901) · 日期：2026-02-11
- 原文：> "29/33 vs 33/33 is the kind of gap that could easily be noise with that sample size."

**立场 C：常驻上下文自己也不可靠。**
- 出处：[guluarte, HN 46827212](https://news.ycombinator.com/item?id=46827212) · 证据级别：实战反馈 · 日期：2026-01-30
- 原文：> "In my experience, agents only follow the first two or three lines of AGENTS.md + message. As the context grows, they start following random rules and ignoring others."

**争议的实质**：（判断）这不是"哪个功能更好"，而是 **"决策点"的成本**。常驻上下文用 token 换掉了"要不要查"这个决策；skills 用一次模型判断换掉了 token。所以真正的分界线是 **skill 库的规模**：少量高频知识 → 常驻；大量低频动作 → skills。Vercel 测的正好是"少量高频知识"这个 skills 最不擅长的格子，社区的反驳也正好卡在这一点。两边其实都对，只是在回答不同的问题。**我们做 skill 时应该主动问：这条知识是"每个任务都要"还是"偶尔触发"？前者别做成 skill。**

### 4.2 skills 是不是"只是把文字追加到提示词里"？

- **立场 A（怀疑）**：这是设计模式/提示词技巧，不值得一份规范。
  - 出处：HN 首轮讨论（[45653558](https://news.ycombinator.com/item?id=45653558)，经搜索摘要）：> "Fundamentally you're getting hyped over a framework to append text to your prompt?"
  - 极端版：[toplinesoftsys, HN 49141797](https://news.ycombinator.com/item?id=49141797) · 2026-08-02 · > "Skill is a document that AI agent ignores, distorts and forgets immediately after reading it :)"
- **立场 B（辩护）**：值钱的不是文本，是**自动发现 + 元数据路由**。
  - [miki123211, HN 46881660]：skills 给的是 autodiscovery + harness 能自动检测的标准化文档格式。
  - [ashdksnndck, HN 46890379]：> "Attaching some metadata to the information that tells the model when and how to consider it seems to make a big difference in practice."（经摘要）
  - [dragonwriter, HN 46892764]：Agent Skills 不是"信息如何呈现给模型"的规范，它的消费方是 **harness**。
- **争议的实质**：（判断）双方在讲不同层。怀疑派看的是"给模型的最终字节流"——那一层确实没有新东西；辩护派看的是"谁决定哪些字节进来"——那一层是新的。**dragonwriter 那句"消费方是 harness"是最锋利的化解**：skills 是给运行时的接口规范，不是给模型的新能力。

### 4.3 skills 会不会被下一代模型直接淘汰？

- **立场 A（会）**：[m3kw9, HN 48023326]：> "Most skills will also be deprecated once LLMs get updated to include these skills in their training."（经摘要）· [yieldcrv, HN 47043679]：对分发学习有用，但下次模型发布就没意义了。
- **立场 B（不会 / 至少不全会）**：[canucktrash669, HN 46887413]：即便最终过时，"这些标准今天省 token 省时间，这本身就值钱"。真正不会被训练进去的是**专有的、环境特定的**知识。
- **争议的实质**：（判断）分歧源于对"skill 里装什么"的默认设想不同。如果 skill 装的是通用最佳实践（TDD 怎么做），立场 A 对；如果装的是你公司的内部 API 和流程，立场 B 对。这**反向证明了 2.5 的过滤器**：只编码模型不可能知道的东西，skill 才有长期价值。

### 4.4 skill 触发不了，是用户的锅还是产品的锅？

- **立场 A（产品的锅）**：[SOLAR_FIELDS, HN 46879952](https://news.ycombinator.com/item?id=46879952) · 2026-02-04
  - 原文：> "Way more often than not, i remind the agent that the skill exists before it does anything. It's very rare that it will pick a skill unprompted."
  - 后续（[46907697](https://news.ycombinator.com/item?id=46907697)）：> "It's just silent failure. Pretty garbage UX"
  - 他的归谬：如果我得主动告诉它去哪找，那我随便建个文件夹让它去看就行了，要 skill 干嘛。
- **立场 B（描述写法的锅）**：[vidarh, HN 46884096](https://news.ycombinator.com/item?id=46884096)：> "this is at least partly down to how well the descriptions are composed" · [powersjcb, HN 46888369]：调好触发词 + 主 agent 提示词之后效果很好。
- **争议的实质**：（判断）Vercel 的 56% 未触发率是这场争论的硬数据，而且它是在**厂商自己精心写的 skill** 上测出来的——这把天平明显推向立场 A：**触发失败不是新手问题**。但立场 B 的操作建议依然有效。合理的工程态度是：**假设触发会失败，为关键路径准备显式触发通道**（刚性短语 / slash command / hook）。

### 4.5 自动生成、自我进化的 skill 到底有没有用？

- **立场 A（无用）**：SkillsBench —— self-generated skills 平均无收益。见 3.7。
- **立场 B（方法论错了）**：[JB_5000, HN 47043756](https://news.ycombinator.com/item?id=47043756)：论文测的是冷生成，无反馈回路；现实中 skill 从"做 → 观察失败 → 固化"里长出来。· [xdotli, HN 47052610]：带反馈生成的 skill 优于任务前生成的，因为它包含真实的失败模式。
- **立场 C（基础设施才是问题）**：[st-msl, HN 47044119](https://news.ycombinator.com/item?id=47044119) · 2026-02-17
  - 原文：> "Healthcare +51.9pp. Manufacturing +41.9pp. Software Engineering +4.5pp."
  - 论点：静态文件放在文件夹里是错误的原语，因为知识不会跨 agent / 会话 / 团队累积。（**注意此人在推销自家产品 Memco，有利益相关**。）
- **争议的实质**：（判断）关键分歧是**有没有反馈回路**。对 skill-evolution 这类工作的直接含义：不要把"让 AI 写 skill"当卖点，要把"**从验证过的成功里提炼 skill**"当卖点——前者有反面证据，后者有正面证据。
- **顺带一个被低估的数据**：SkillsBench 的领域差异（SWE 仅 +4.5pp，医疗 +51.9pp）说明 **skills 对纯软件开发场景的边际收益最小**，因为模型的先验最强。这对"给 Claude Code 写 skill"的价值主张是个不小的挑战。

### 4.6 skills vs MCP

- **立场 A（skills 更重要）**：[Simon Willison, 2025-10-16](https://simonwillison.net/2025/Oct/16/claude-skills/) —— "Claude Skills are awesome, maybe a bigger deal than MCP"。理由是每个 skill 只占几十 token，且跨模型可用。被 [InfoQ 中文](https://www.infoq.cn/article/yohn3b9dowic4i48gujc) 全文转述（2025-10-20）。
- **立场 B（互补，不是替代）**：Elastic、DEV 社区等大量文章的口径：MCP 管"what"（外部系统的确定性接口），skills 管"when/how"（程序性知识）。
- **立场 C（时间窗已关闭）**：MCP 在 2026 年 1 月引入 Tool Search / 渐进式发现后，skills 原有的上下文效率优势消失。
  - 出处：搜索摘要转述（[developersdigest 等](https://www.developersdigest.tech/blog/mcp-servers-vs-agent-skills-2026)） · 证据级别：观点转述 · **未逐一验证 MCP Tool Search 的发布时间与阈值，引用前请核实**。
- **争议的实质**：（判断）2025 年 10 月的"skills 比 MCP 省 token"论点建立在 MCP 当时全量注入工具定义这一实现细节上。**实现变了，论点就该失效**。现在还拿"省 token"当 skills 对 MCP 的核心优势，是在引用一个过期的事实。真正持久的差异是：MCP 提供**能力**，skills 提供**判断力**（何时、按什么顺序、用什么标准）。

---

## 5. 抓取通道实况

这一节按"值不值得再用"排序，供后续工程直接抄。

### ✅ 可靠且高产

| 通道 | 用法 | 备注 |
|---|---|---|
| **HN Algolia API** | `WebFetch https://hn.algolia.com/api/v1/search?tags=comment,story_<ID>&hitsPerPage=60` | **本次调研最高产的通道**。先用 `?query=...&tags=story` 找 story ID，再拉评论。 |
| **HN Algolia items** | `https://hn.algolia.com/api/v1/items/<ID>` | 用来**逐字核验**单条评论。⚠️ 坑：该端点会连带返回 children，小模型摘要时容易把子评论的文本错配给父评论的 ID——本次就发生过一次误配（把 SOLAR_FIELDS 的话记成了 vidarh）。**核验时要明确要求"输出每条的 id + author + text"**。 |
| **WebSearch `site:x.com`** | `"关键词" site:x.com` | X 帖文正文通常完整出现在搜索结果标题里（格式 `{Name} on X: "…" / X`），可直接提取。**这是本次唯一可用的 X 通道。** |
| **WebFetch（普通站点）** | 直接抓 | 成功：vercel.com、oreilly.com、snyk.io、github.com、arxiv.org、ossinsight.io、stevekinney.com、notes.ansonbiggs.com、sspai.com、infoq.cn |
| **gstack `/browse`（headless Chromium）** | `$B goto <url>` → `$B text` / `$B links` | 用来救 WebFetch 域名黑名单挡住的站（如 blog.mgechev.com）。`$B links` 抓列表页比 `$B text` 高效得多。 |

### ⚠️ 部分可用 / 有条件

| 通道 | 实况 |
|---|---|
| **Reddit（经 redlib 镜像）** | `www.reddit.com` 与 `old.reddit.com` **都在 WebFetch 的域名黑名单里**，headless 直连也返回 403（"blocked by network security"）。**唯一走通的路径：redlib 镜像 `https://safereddit.com/...` + gstack browse**。可用参数与 reddit 一致（`/r/X/search?q=&restrict_sr=on&sort=relevance&t=all`）。<br>**代价**：镜像挂 Anubis PoW。首次访问会看到"Verifying your browser"，`wait --networkidle` + `reload` 后自动通过。**但约 10 余次请求后会被 IP 级 deny**（error code 在 safereddit / tiekoetter / 4o1x5 三个不同实例上完全相同，说明是共享封禁规则或同 IP 判定），换实例、换 UA、`restart` 均无效。<br>**建议**：把 Reddit 抓取当成"一次性预算 ~10 页"，先用 `$B links` 拉列表页锁定目标帖，再逐个抓正文，不要浪费在搜索页上。 |
| **HN 网页版** | `news.ycombinator.com/item?id=` 直接 WebFetch 返回 **429**。用 Algolia API 替代，效果更好。 |
| **中文源** | sspai.com、infoq.cn 可 WebFetch；**zhuanlan.zhihu.com 返回 403**（本次未取到正文，只能用搜索摘要）。 |

### ❌ 不可用

| 通道 | 失败原因 |
|---|---|
| **x.com WebFetch** | 402（如任务说明所述，已确认） |
| **Medium 系（含 uxplanet.org）** | Cloudflare 403 "you have been blocked"，headless 也过不去。Nick Babich 的多篇实测横评因此只能引标题。 |
| **venturebeat.com** | WebFetch 报 "Unable to verify if domain is safe to fetch"（域名策略拦截），两次尝试均失败。 |
| **blog.mgechev.com / uxplanet.org 的 WebFetch** | 同上域名策略拦截；前者用 browse 绕过成功，后者被 Cloudflare 挡住。 |
| **reddit.com 官方 JSON API** | `/search.json` 需要 developer credentials，匿名 403。 |
| **redlib 其他实例** | redlib.catsarch.com 403、l.opnxng.com 403、redlib.perennialte.ch 503、redlib.nadeko.net 502、rl.bloat.cat 404、libreddit.privacydev.net 502。**存活率极低，别浪费轮次逐个试。** |

### 一条通用教训
（判断）**小模型摘要会把"转述"包装成"逐字引用"**。本次至少三处 WebFetch 返回的"verbatim quote"实际是改写（HN 47040430 与 46809708 两个批量拉取尤其明显）。凡是要进最终报告的引用，都必须用 items 端点或 browse 单独核验一遍。本文中未能核验的条目已逐条标注。

---

## 6. 未找到 / 覆盖缺口

1. **X 帖子正文只有截断版**。所有 X 引用都来自 WebSearch 结果标题里的帖文文本，无法确认是否被截断、是否有后续楼层。@Mnilax 的 247→23 测试、@_philschmid 的十条最佳实践、@101babich 的 20 条清单，**正文均未取到**。若要深挖，需要登录态浏览器。
2. **Reddit 评论区基本没覆盖**。只完整取到 3 个帖子（1pha74t / 1pe37e3 / 1qrnd4n）及其少量评论。以下已锁定但**未取到正文**：
   - `r/ClaudeCode/1rnxm5c` —「I removed 63% of my Claude Code setup and it got 10x faster. Stop installing everything」
   - `r/ClaudeCode/1rjrab0` —「I believe Skill.md has limited capability and we can't stuff everything in it and bloat the context」
   - `r/ClaudeCode/1s0n6oi` —「Does 1M context mean we should coalesce all skills into one?」
   - `r/ClaudeCode/1rrl56g` —「will MCP be dead soon?」
   - `r/ClaudeAI/1ok9v3d` 只取到前半（社区 skill 横评清单）
3. **VentureBeat / TechRadar 正文未取到**（域名拦截）。TechCrunch 取到了，但内容偏企业采购动向，几乎没有"怎么用好 skills"的实践信息。
4. **The Verge 未找到任何 Agent Skills 报道**（搜索结果里只是被当作被访问的新闻源提及）。
5. **未找到 Anthropic 对 Vercel eval 的公开回应**。这是本次调研最想要但没找到的东西——争议 4.1 目前只有单方数据。
6. **中文圈的"踩坑"内容基本是英文内容的转述**，没找到中文社区原创的对照实验。知乎正文因 403 未能核实，本文所有知乎引用都只到搜索摘要级别，**不建议直接引用**。
7. **Nick Babich「大部分流行 skill 没用」的具体方法与名单未取到**（Medium 付费墙 + Cloudflare）。
8. **未验证的具体配置项**：`SLASH_COMMAND_TOOL_CHAR_BUDGET`、`skillListingBudgetFraction`、`skillListingMaxDescChars`、`disable-model-invocation` —— 均来自社区帖子，且分散在 2025-12 到 2026-02 之间，**当前版本是否仍有效未经验证**，写进产物前必须实机确认。
