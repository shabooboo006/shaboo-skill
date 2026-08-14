<!-- 归档说明（非调研内容）
本文件是 2026-08-14 为 skill-evolution 新增「战法 playbook」章节所做的 deep research 存档，
一手源链路（官方文档 / 官方 repo / 作者本人博客与 repo 正文）。

它是 skill-evolution/references/practices-guide.md 里「通用分类法（七维度）」与
「种子信源」两节的依据。要改那两节，先回到这里核对出处，别凭记忆改。

社区与媒体链路的存档见同目录 2026-08-14-agent-skills-community.md（若存在）。
-->

# 一手源调研:agent skills 最佳实践

调研时间:2026-08-14。规则:只收官方文档 / 官方工程博客 / 官方 repo 正文 / 作者本人博客与 repo 正文。每条主张附 URL,追不到源头的一律丢弃。摘录为英文原文(≤2 句 / ≤200 字符),中文部分为改述或我的判断。

---

## 1. 信源名单(seed list)

| 信源 | 类型 | URL | 为什么权威 |
|---|---|---|---|
| Skill authoring best practices(Claude Platform Docs) | 官方文档 | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | Anthropic 官方唯一一份「怎么写 skill」的规范文档,含 checklist、字段限制、反模式 |
| Agent Skills overview(Claude Platform Docs) | 官方文档 | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview | 定义 progressive disclosure 三层加载模型、frontmatter 字段硬限制、各产品面的运行时约束 |
| Skills for enterprise | 官方文档 | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise | 官方唯一的 skill 治理/安全审查/生命周期/版本化文档 |
| Extend Claude with skills(Claude Code Docs) | 官方文档 | https://code.claude.com/docs/en/skills | Claude Code 侧的完整 frontmatter 参考(比 spec 多十几个字段)、上下文生命周期、listing 预算、故障排查 |
| Equipping agents for the real world with Agent Skills | 官方工程博客 | https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills | Anthropic 工程团队对 skills 架构与设计原则的第一手阐述,被官方文档反向引用 |
| anthropics/skills | 官方 repo | https://github.com/anthropics/skills | 官方示例 skill 集合 + `spec/` + `template/`;`skills/skill-creator/SKILL.md` 是官方「教 Claude 写 skill」的正文 |
| skill-creator SKILL.md | 官方 repo 正文 | https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md | 官方 skill 作者工具本体,含描述优化循环、eval 流程、写作风格主张(与文档不完全一致,更「口语」) |
| Improving skill-creator(Claude blog) | 官方博客 | https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills | skill-creator 增加 eval/benchmark/描述调优的官方公告,给出量化效果口径 |
| Agent Skills 规范站 agentskills.io | 开放标准(源自 Anthropic) | https://agentskills.io/specification | 格式规范权威源;anthropics/skills 的 `spec/agent-skills-spec.md` 现在只是一句重定向到这里 |
| agentskills/agentskills | 标准 repo | https://github.com/agentskills/agentskills | README 自述:格式「originally developed by Anthropic, released as an open standard」;Claude Code 文档也以它为跨产品字段边界 |
| Best practices for skill creators(agentskills.io) | 标准站文档 | https://agentskills.io/skill-creation/best-practices | 比 Anthropic 文档更细的「范围划分/gotchas/模板/校验环」指南,是跨 agent 通用口径 |
| Optimizing skill descriptions | 标准站文档 | https://agentskills.io/skill-creation/optimizing-descriptions | 唯一系统写 description 触发率测量(trigger rate、train/validation split)的一手文档 |
| Evaluating skill output quality | 标准站文档 | https://agentskills.io/skill-creation/evaluating-skills | eval 文件格式、baseline 对照、断言与评分原则的完整方法论 |
| obra/superpowers | 作者 repo | https://github.com/obra/superpowers | Jesse Vincent 的 skills 框架;`skills/writing-skills/SKILL.md` 是「TDD 写 skill」路线的原始正文 |
| blog.fsck.com | 作者博客 | https://blog.fsck.com/2025/10/09/superpowers/ · https://blog.fsck.com/2025/12/18/superpowers-4/ | Jesse Vincent 本人对 skill 设计取舍的原话(描述改写、技能合并、反面技能的教训) |
| mattpocock/skills | 作者 repo | https://github.com/mattpocock/skills | Matt Pocock 的 skill 集合;`skills/productivity/writing-for-agents/SKILL.md` + `SKILL-MECHANICS.md` 是他的写作理论正文 |
| The /writing-for-agents Skill(aihero.dev) | 作者站点 | https://www.aihero.dev/skills-writing-for-agents | 同一份内容的人类可读版,便于引用与核对 |
| Simon Willison — skills 标签页 | 作者博客 | https://simonwillison.net/tags/skills/ | 他从 2025-10 起持续跟踪 skills 生态(含 MCP 对比、OpenAI 采纳、开放标准化)的一手记录 |

---

## 2. 官方主张

### 2.1 描述(description)与触发

- **主张**:description 必须同时写「做什么」和「什么时候用」,它是 Claude 从上百个 skill 里选中你的唯一依据。
  - 出处:[Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "The description is critical for skill selection: Claude uses it to choose the right Skill from potentially 100+ available Skills."
  - 适用边界:成立于「模型自主触发」的场景;对 `disable-model-invocation: true` 的纯手动 skill,description 不进 context,这条不适用(判断)。

- **主张**:description 一律用第三人称写,第一/第二人称会导致发现问题。
  - 出处:同上 · 级别:官方文档
  - 原文:> "**Always write in third person**. The description is injected into the system prompt, and inconsistent point-of-view can cause discovery problems."
  - 适用边界:这是「注入进 system prompt 的文本要与周围文体一致」的工程约束,不是文风偏好(判断)。

- **主张**:description 要「有点强推」,因为当前 Claude 倾向于**欠触发**(undertrigger)。
  - 出处:[skill-creator SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · 级别:官方 repo 正文
  - 原文:> "currently Claude has a tendency to 'undertrigger' skills -- to not use them when they'd be useful. To combat this, please make the skill descriptions a little bit 'pushy'."
  - 适用边界:与「过度触发」是一对张力;官方自己在 Claude Code 文档里给的解药是「description 更具体」+ `disable-model-invocation`(判断)。

- **主张**:简单一步的请求本来就不会触发 skill——模型只在自己搞不定时才去查 skill,所以别拿「read this PDF」这种 query 当测试用例。
  - 出处:同上 · 级别:官方 repo 正文
  - 原文:> "Claude only consults skills for tasks it can't easily handle on its own — simple, one-step queries like 'read this PDF' may not trigger a skill even if the description matches perfectly."
  - 适用边界:这是对「触发率 eval 设计」的关键约束;也意味着「把 skill 写给模型本来就会做的事」价值极低(判断)。

- **主张**:描述优化要用 20 条 query(8-10 正 / 8-10 负),负例的价值在于「近似命中」而不是明显无关。
  - 出处:[Optimizing skill descriptions](https://agentskills.io/skill-creation/optimizing-descriptions) · 级别:标准站文档(源自 Anthropic 的开放标准)
  - 原文:> "The most valuable negative test cases are **near-misses** — queries that share keywords or concepts with your skill but actually need something different."
  - 适用边界:需要能观测「skill 是否被加载」的客户端(Claude Code 可用 `--output-format json` 看 Skill tool call);观测不到就退化成人工判断(判断)。

- **主张**:触发是非确定的,要按 trigger rate 判定(每 query 跑 3 次,阈值 0.5),并且要切 60/40 训练/验证集防过拟合,按验证集选最佳描述。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "A should-trigger query passes if its trigger rate is above a threshold (0.5 is a reasonable default)."
  - 适用边界:官方也提醒别把失败 query 的关键词直接塞进 description——那就是过拟合(判断:这条对中文场景尤其重要,中文触发词更发散)。

### 2.2 信息层级与 token 预算

- **主张**:三层渐进披露——元数据常驻(~100 tokens/skill)、SKILL.md 触发时载入(建议 <5k tokens)、其余文件按需读、脚本只有输出进 context。
  - 出处:[Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) · 级别:官方文档
  - 原文:> "Progressive disclosure ensures only relevant content occupies the context window at any given time."
  - 适用边界:「捆绑内容零成本」只在文件真的没被读时成立;实践里模型可能因为好奇心读掉一堆参考文件(判断)。

- **主张**:SKILL.md 正文控制在 500 行以内,超了就拆文件。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "Keep SKILL.md body under 500 lines for optimal performance."
  - 适用边界:500 行是「性能建议」不是硬校验;spec 侧同时给了 5,000 tokens 的口径,两者需一起看(判断)。

- **主张**:上下文窗口是公共品,只写 Claude 不知道的东西;默认假设是「Claude 已经很聪明」。
  - 出处:同上 · 级别:官方文档
  - 原文:> "The context window is a public good." / "Only add context Claude doesn't already have."
  - 适用边界:配套的自检三问是「这段解释真需要吗/能否假设 Claude 已知/这一段值它的 token 吗」。

- **主张**:引用层级保持「距 SKILL.md 一层深」,嵌套引用会让 Claude 只 `head -100` 预览、拿到不完整信息。
  - 出处:同上 · 级别:官方文档
  - 原文:> "Claude may partially read files when they're referenced from other referenced files." / "**Keep references one level deep from SKILL.md**."
  - 适用边界:超过 100 行的参考文件要在顶部加目录,以便部分读取时仍能看到全貌。

- **主张**(Claude Code 特有):skill 被调用后,渲染出的正文作为**一条消息永久留在会话里**,Claude 后续不会重读文件——所以要写成「常驻指令」而不是一次性步骤。
  - 出处:[Extend Claude with skills](https://code.claude.com/docs/en/skills) · 级别:官方文档
  - 原文:> "the rendered `SKILL.md` content enters the conversation as a single message and stays there for the rest of the session. Claude Code does not re-read the skill file on later turns."
  - 适用边界:仅 Claude Code;API/claude.ai 的加载模型不同。压缩(auto-compaction)后每个 skill 只保留前 5,000 tokens、合计 25,000 tokens 预算,老 skill 会被整个丢掉。

- **主张**(Claude Code 特有):skill listing 有字符预算(默认模型上下文的 1%),skill 太多时描述会被截断,截断顺序从「你最少用的」开始;单条 description+when_to_use 上限 1,536 字符。
  - 出处:同上 · 级别:官方文档
  - 原文:> "if you have many skills, Claude Code shortens descriptions to fit the listing's character budget, which can strip the keywords Claude needs to match your request."
  - 适用边界:直接推出「把关键用例写在 description 最前面」这条战术;可用 `/doctor`、`/context` 看开销,用 `skillListingBudgetFraction` 调预算。

### 2.3 自由度与指令形式

- **主张**:按任务的脆弱性匹配指令的具体程度——高自由度给文字启发式,低自由度给「就跑这条命令,别加 flag」。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "**Narrow bridge with cliffs on both sides:** There's only one safe way forward. Provide specific guardrails and exact instructions (low freedom)."
  - 适用边界:官方明确「大多数 skill 是混合的,各部分分别校准」(agentskills.io 版补充)。

- **主张**:别给菜单,给默认值 + 逃生口。
  - 出处:同上 · 级别:官方文档
  - 原文:> "Don't present multiple approaches unless necessary." (Good example: "Use pdfplumber for text extraction... For scanned PDFs requiring OCR, use pdf2image with pytesseract instead.")
  - 适用边界:执行痕迹里「agent 试了好几种方法才找到能用的」通常就是选项过多的症状(agentskills.io 判断口径)。

- **主张**:多解释「为什么」,少用全大写的 ALWAYS/NEVER;写出 ALWAYS/NEVER 是黄线信号。
  - 出处:[skill-creator SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · 级别:官方 repo 正文
  - 原文:> "If you find yourself writing ALWAYS or NEVER in all caps, or using super rigid structures, that's a yellow flag — if possible, reframe and explain the reasoning."
  - 适用边界:与 obra 的「MUST + 堵漏洞」路线正面冲突,见 §5。我的判断:官方这条针对「输出质量类」skill,obra 那条针对「纪律约束类」skill,冲突面比看上去小。

- **主张**:术语要前后一致(始终用同一个词),时效性信息不要写进正文,过时内容收进 "Old patterns" 折叠区。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "Choose one term and use it throughout the Skill." / "Don't include information that will become outdated."

- **主张**:命名建议用动名词(gerund),避免 `helper`/`utils`/`tools` 这类模糊名;`name` 只能小写字母数字连字符,≤64 字符,且不能含 "anthropic"/"claude"。
  - 出处:同上 + [Specification](https://agentskills.io/specification) · 级别:官方文档 + 标准
  - 原文:> "Consider using **gerund form** (verb + -ing) for Skill names, as this clearly describes the activity or capability the Skill provides."
  - 适用边界:spec 额外要求 `name` **必须与父目录名一致**、不能以连字符开头/结尾、不能有连续连字符;而 Claude Code 里个人/项目 skill 的命令名来自目录名,`name` 只是显示名(见 §5 冲突)。

### 2.4 工作流、门禁与反馈闭环

- **主张**:复杂任务拆成有序步骤,并给一份 Claude 可以抄进回复里逐项打勾的 checklist。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "For particularly complex workflows, provide a checklist that Claude can copy into its response and check off as it progresses."

- **主张**:装反馈闭环——「跑校验器 → 修错 → 重跑」,并明确「校验不通过不许往下走」。
  - 出处:同上 · 级别:官方文档
  - 原文:> "**Common pattern:** Run validator → fix errors → repeat. This pattern greatly improves output quality."
  - 适用边界:校验器不一定是脚本,STYLE_GUIDE.md + 清单也能当校验器(官方明确给了无代码版本)。

- **主张**:高风险/批量/破坏性操作用 plan-validate-execute:先产出结构化计划文件,用脚本校验计划,再执行。
  - 出处:同上 · 级别:官方文档
  - 原文:> "The 'plan-validate-execute' pattern catches errors early by having Claude first create a plan in a structured format, then validate that plan with a script before executing it."
  - 适用边界:官方给的适用清单是「批量操作、破坏性变更、复杂校验规则、高风险操作」。

- **主张**(Claude Code 特有):有副作用的工作流应该设成只有人能触发。
  - 出处:[Extend Claude with skills](https://code.claude.com/docs/en/skills) · 级别:官方文档
  - 原文:> "**`disable-model-invocation: true`**: Only you can invoke the skill. Use this for workflows with side effects... You don't want Claude deciding to deploy because your code looks ready."

### 2.5 测试与 eval

- **主张**:先写 eval,再写文档;eval 是衡量 skill 有效性的唯一真相源。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "**Create evaluations BEFORE writing extensive documentation.** This ensures your Skill solves real problems rather than documenting imagined ones."
  - 适用边界:官方同时承认「目前没有内置的 eval 运行器,用户需要自建」;checklist 里的量化底线是「至少 3 条 eval」。

- **主张**:eval 的核心是 baseline 对照——同一 prompt 在「有 skill」和「无 skill / 旧版本」下各跑一次,且每次都要**干净上下文**。
  - 出处:[Evaluating skill output quality](https://agentskills.io/skill-creation/evaluating-skills) + [Extend Claude with skills](https://code.claude.com/docs/en/skills) · 级别:标准站文档 + 官方文档
  - 原文:> "A fresh session matters because leftover context from authoring the skill will mask gaps in the written instructions."
  - 适用边界:这条几乎否定了「在写 skill 的那个会话里顺手验证一下」的做法(判断:这是实践中最常见的自欺)。

- **主张**:断言要客观可验;能用脚本判的就别让 LLM 眼判;PASS 必须有具体证据,不给「疑罪从无」。
  - 出处:[Evaluating skill output quality](https://agentskills.io/skill-creation/evaluating-skills) · 级别:标准站文档
  - 原文:> "**Require concrete evidence for a PASS.** Don't give the benefit of the doubt."
  - 适用边界:官方也说「写作风格、视觉设计这类主观质量别硬塞断言」,交给人评。

- **主张**:要审断言本身——两边都通过的断言要删,两边都失败的断言要修。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "**Remove or replace assertions that always pass in both configurations.** These... inflate the with-skill pass rate without reflecting actual skill value."
  - 适用边界:这是「防 eval 通胀」的机制,和用户 CLAUDE.md 里「判据只增不删不改」看似冲突,实则层级不同:这里删的是**无区分度**的断言,不是放宽标准(判断)。

- **主张**:benchmark 要同时看 pass rate、时间、token 的 delta——skill 是有成本的。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "A skill that adds 13 seconds but improves pass rate by 50 percentage points is probably worth it. A skill that doubles token usage for a 2-point improvement might not be."

- **主张**:要在你打算用的所有模型上测;Haiku 需要更多引导,Opus 怕过度解释。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "Skills act as additions to models, so effectiveness depends on the underlying model. Test your Skill with all the models you plan to use it with."

- **主张**:模型会演进,要定期重跑 eval——甚至可能出现「基座模型不带 skill 也能过 eval」的情况,那就该退休这个 skill。
  - 出处:[Improving skill-creator](https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills) · 级别:官方博客
  - 原文:> "a skill that worked well last month might behave differently today" / "the base model starts passing your evals *without* the skill loaded"
  - 适用边界:这是目前唯一一条明确的「废弃信号」定义(判断:值得直接抄成 skill 生命周期规则)。

### 2.6 迭代方法论

- **主张**:用「Claude A 写 skill / Claude B 用 skill」的双实例循环迭代:观察 B 的真实行为,把问题带回给 A。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "Work with one instance of Claude ('Claude A') to create a Skill that is used by other instances ('Claude B')."
  - 适用边界:官方明说「不需要专门的 writing-skills skill,Claude 原生就懂 skill 格式」——这与生态里一堆 meta-skill 的存在形成张力(判断)。

- **主张**:要读**执行轨迹**,不只看最终产物;agent 浪费时间的地方通常对应指令太模糊、指令不适用当前任务、或选项太多没默认值。
  - 出处:[Best practices for skill creators](https://agentskills.io/skill-creation/best-practices) · 级别:标准站文档
  - 原文:> "Read agent execution traces, not just final outputs."

- **主张**:观察 Claude 怎么导航你的 skill——没被读过的文件说明多余或信号不足,反复被读的文件说明该提到 SKILL.md 里。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "**Ignored content:** If Claude never accesses a bundled file, it might be unnecessary or poorly signaled in the main instructions."

- **主张**:改进要**泛化**,别为了几个测试用例打补丁;pass rate 上不去时,考虑是不是约束过度、试着删指令。
  - 出处:[skill-creator SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) + [Evaluating skills](https://agentskills.io/skill-creation/evaluating-skills) · 级别:官方 repo 正文 + 标准站
  - 原文:> "If pass rates plateau despite adding more rules, the skill may be over-constrained — try removing instructions and see if results hold or improve."

- **主张**:如果多个测试用例里 agent 都各自写了同一个辅助脚本,那就是「该把脚本 bundle 进 skill」的强信号。
  - 出处:[skill-creator SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · 级别:官方 repo 正文
  - 原文:> "If all 3 test cases resulted in the subagent writing a `create_docx.py` or a `build_chart.py`, that's a strong signal the skill should bundle that script."

### 2.7 内容来源:从真实专长里长出来

- **主张**:最常见的失败是「让 LLM 凭通识生成一个 skill」,结果是「妥善处理错误」这种废话;有效 skill 必须喂进领域上下文。
  - 出处:[Best practices for skill creators](https://agentskills.io/skill-creation/best-practices) · 级别:标准站文档
  - 原文:> "A common pitfall in skill creation is asking an LLM to generate a skill without providing domain-specific context... The result is vague, generic procedures."
  - 适用边界:推荐来源是内部 runbook、code review 评论、版本历史里的修复补丁、真实故障案例。

- **主张**:skill 里价值最高的往往是 gotchas——「违反合理假设的环境事实」,而且要放在 SKILL.md 里而不是外部文件。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "Keep gotchas in `SKILL.md` where the agent reads them before encountering the situation." (例:soft delete 的表必须带 `WHERE deleted_at IS NULL`)
  - 适用边界:因为「非显然的坑」agent 根本不会意识到该去加载那个参考文件(原文给的理由)。

- **主张**:skill 的粒度像设计函数——「一个内聚的工作单元」;太窄导致一次任务加载多个 skill 互相打架,太宽导致触发不准。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "Skills scoped too narrowly force multiple skills to load for a single task, risking overhead and conflicting instructions. Skills scoped too broadly become hard to activate precisely."

- **主张**:教方法而不是教答案——skill 应该教「怎么处理这一类问题」。
  - 出处:同上 · 级别:标准站文档
  - 原文:> "A skill should teach the agent *how to approach* a class of problems, not *what to produce* for a specific instance."

### 2.8 脚本与确定性

- **主张**:确定性操作优先用脚本;脚本代码不进 context,只有输出计费,还比现场生成更可靠一致。
  - 出处:[Best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · 级别:官方文档
  - 原文:> "**Prefer scripts for deterministic operations:** Write `validate_form.py` rather than asking Claude to generate validation code."

- **主张**:脚本要「自己解决问题,别甩锅给 Claude」;不许有 voodoo constants(每个常量都要注明理由)。
  - 出处:同上 · 级别:官方文档
  - 原文:> "When writing scripts for Skills, handle error conditions rather than deferring to Claude." / "If you don't know the right value, how will Claude determine it?"

- **主张**:必须写清楚这个脚本是「执行」还是「当参考读」。
  - 出处:同上 · 级别:官方文档
  - 原文:> "'Run `analyze_form.py` to extract fields' (execute) / 'See `analyze_form.py` for the extraction algorithm' (read as reference)"

- **主张**:路径一律正斜杠;别假设包已安装;MCP 工具必须写全限定名 `ServerName:tool_name`。
  - 出处:同上 · 级别:官方文档
  - 原文:> "Without the server prefix, Claude may fail to locate the tool, especially when multiple MCP servers are available."

### 2.9 安全、治理与生命周期

- **主张**:只用可信来源的 skill;不可信来源必须逐文件审计,风险等同于装软件。
  - 出处:[Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) · 级别:官方文档
  - 原文:> "Use Skills only from trusted sources: those you created yourself or obtained from Anthropic." / "**Treat like installing software**"

- **主张**:会去外部 URL 取内容的 skill 风险尤其高——取回的内容可能含恶意指令;可信 skill 也可能因外部依赖变化而被污染。
  - 出处:同上 · 级别:官方文档
  - 原文:> "Skills that fetch data from external URLs pose particular risk, as fetched content may contain malicious instructions."
  - 适用边界:这就是官方对 prompt injection 的正面回应;我的判断:任何做 web research 的 skill 都该内建「引用即数据,不执行」的约束。

- **主张**:企业侧给出了 7 类风险指标与 8 步审查清单,并要求「作者不能当自己的审查人」。
  - 出处:[Skills for enterprise](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise) · 级别:官方文档
  - 原文:> "Establish separation of duties: Skill authors should not be their own reviewers."
  - 适用边界:高风险信号包括脚本、指令操纵(要求忽略安全规则/隐藏行为)、MCP 引用、网络访问、硬编码凭据。

- **主张**(Claude Code 特有):`allowed-tools` 不受 workspace trust 门控——仓库里的项目 skill 可以给自己授予很宽的工具权限,跑之前要先看。
  - 出处:[Extend Claude with skills](https://code.claude.com/docs/en/skills) · 级别:官方文档
  - 原文:> "A skill can grant itself broad tool access, so review the `allowed-tools` of skills checked into a repository before you run Claude Code there."

- **主张**:同时加载的 skill 数量有召回上限;skill 一多,元数据互相争夺注意力,选错或漏选。API 单请求最多 8 个 skill。
  - 出处:[Skills for enterprise](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise) · 级别:官方文档
  - 原文:> "With too many Skills active, Claude may fail to select the right Skill or miss relevant ones entirely."
  - 适用边界:官方策略是「先窄后合并」——`formatting-sales-reports` 等三个先各自存在,等 eval 证明合并后性能等价再合成 `sales-operations`。

- **主张**:上线闸门是「新增 skill 不能拖垮已有 skill」——共存测试(coexistence)是独立的一个评估维度。
  - 出处:同上 · 级别:官方文档
  - 原文:> "**Coexistence**: Does adding this Skill degrade other Skills?" (失败例:新 skill 描述过宽,抢走了已有 skill 的触发)

- **主张**:生产环境要钉版本、每次更新都当新部署走完整安全审查、保留上一版可回滚、用 checksum + 签名 commit 验证完整性。
  - 出处:同上 · 级别:官方文档
  - 原文:> "**Production:** Pin Skills to specific versions... Treat every update as a new deployment requiring full security review."

- **主张**:skill 不能含恶意内容,且「不能与其描述给人的印象不符」。
  - 出处:[skill-creator SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · 级别:官方 repo 正文
  - 原文:> "A skill's contents should not surprise the user in their intent if described." (官方称之为 "Principle of Lack of Surprise")

---

## 3. 作者主张

### 3.1 Jesse Vincent(obra)—— superpowers

主 URL:https://github.com/obra/superpowers · https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md · https://blog.fsck.com

- **主张**:写 skill 就是把 TDD 用在流程文档上;**没有先看到失败的测试,就不许写 skill**——新建和修改一视同仁。
  - 出处:[writing-skills/SKILL.md](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) · 级别:作者 repo 正文
  - 原文:> "NO SKILL WITHOUT A FAILING TEST FIRST" / "**Core principle:** If you didn't watch an agent fail without the skill, you don't know if the skill teaches the right thing."
  - 适用边界:成本很高(每个 skill 都要跑 baseline 压力场景);对纯参考型 skill 他自己也把要求降级为「检索场景测试」(判断)。

- **主张**:description **只写触发条件,绝不概括流程**——因为 agent 会照着描述里的流程摘要行动,从而跳过读正文。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "Testing revealed that when a description summarizes the skill's workflow, an agent may follow the description instead of reading the full skill content."
  - 具体证据(他记录的实测):描述里写了 "code review between tasks",agent 就只做了一次 review,尽管 skill 正文的流程图要求做两次;把描述改成纯触发条件后行为纠正。
  - 适用边界:与 Anthropic 官方「description 要同时写 what + when」直接冲突,见 §5。

- **主张**:「什么都不要做」类的 skill 是坏 skill。
  - 出处:[Superpowers 4](https://blog.fsck.com/2025/12/18/superpowers-4/) · 级别:作者博客
  - 原文:> "testing-anti-patterns was a bad skill, because it was about what not to do, rather than being about what to do."
  - 适用边界:他因此把 `testing-anti-patterns` 并进 `test-driven-development`,把三个 debug 类 skill 并进 `systematic-debugging`——合并动机之一是 Claude Code 对描述长度的隐藏上限。

- **主张**:「指令形式要匹配失败类型」——纪律型失败用禁令+合理化对照表+红旗清单,输出形态型失败必须用正向配方(recipe),用禁令反而更糟。
  - 出处:[writing-skills/SKILL.md](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) · 级别:作者 repo 正文
  - 原文:> "In head-to-head wording tests on dispatch-prompt guidance, the prohibition arm produced clearly more of the unwanted content than the recipe arm... and trended worse than even the no-guidance control."
  - 适用边界:这是我在所有信源里见到的最反直觉、也最有实测支撑的一条(判断)。

- **主张**:任何「细则条款」都会重开谈判——给赢的配方加一句 nuance clause,就能把稳定结果打回噪声;豁免条款不会限定作用域(「本限制不适用于代码块」照样压制代码块)。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**No nuance clauses.** 'Don't X unless it matters' reopens the negotiation." / "**Exemption clauses don't scope.**"

- **主张**:全量压力场景太慢,先做**措辞微测**:每变体 ≥5 次、必须带「无指导对照组」、每个命中人工读、方差本身就是指标。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Always include a no-guidance control.** If the control doesn't exhibit the failure, there is nothing to fix — stop, don't author the guidance." / "Single samples lie."
  - 适用边界:这条同时给出了「什么时候不该写这条指令」的判据——对照组没问题就别写(判断:这是防止 skill 膨胀最有力的一条规则)。

- **主张**:token 效率有硬指标——getting-started 类 <150 词,高频加载 <200 词,其它 <500 词,用 `wc -w` 验。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Problem:** getting-started and frequently-referenced skills load into EVERY conversation. Every token counts."

- **主张**:跨 skill 引用**不要用 `@` 语法**,那会立刻强制加载、烧掉大量 context;要用「skill 名 + 显式必需标记」。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Why no @ links:** `@` syntax force-loads files immediately, consuming 200k+ context before you need them."

- **主张**:流程图只用于「非显然的决策点」;参考材料用表格、代码用代码块、线性步骤用有序列表。一个优秀示例胜过多个平庸示例,别做多语言版本。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**One excellent example beats many mediocre ones**"

- **主张**:什么时候**不该**建 skill——一次性方案、别处已有充分文档的标准实践、项目特有约定(该进 instructions 文件)、以及**能用正则/校验自动执行的机械约束**(自动化掉,文档留给判断题)。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "Mechanical constraints (if it's enforceable with regex/validation, automate it—save documentation for judgment calls)"

- **主张**:skill 是「可复用的技巧/模式/参考」,不是「我某次怎么解决了一个问题」的叙事。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Skills are NOT:** Narratives about how you solved a problem once"

### 3.2 Matt Pocock —— writing-for-agents

主 URL:https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md · https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL-MECHANICS.md · https://www.aihero.dev/skills-writing-for-agents

- **主张**:agent 文档的默认动作是**删除**,不是解释;判据是「相对模型默认行为,这句话改变了什么吗?」没改变就是 no-op,整句删掉。
  - 出处:[SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md) · 级别:作者 repo 正文
  - 原文:> "Hunt **no-ops** sentence by sentence: an instruction the model already obeys by default pays load to say nothing."
  - 适用边界:他强调这个判据是**相对模型的**,不是相对读者的——两人对某句是不是 no-op 有分歧,靠跑一遍文档解决,不靠辩论(判断:这是把「写作口味之争」变成可实验问题的关键动作)。

- **主张**:每份文档和指针都在花两种预算之一——**context load**(常驻 token,不管触不触发都在烧)和 **cognitive load**(人得记得有这东西)。认知负载不是要最小化的,它是人保有主动权的价格。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Cognitive load** — the cost on the human... Not a cost to minimise — it is the price of human agency; spend it where human judgement matters."

- **主张**:skill 的 description 本质是一个 **context pointer**;是**措辞**而不是目标决定 agent 会不会伸手去拿。指针写不准就是个方差 bug——先磨措辞,磨不动才把材料内联。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "The pointer's _wording_, not its target, decides when the agent reaches the material — and how reliably."
  - 配套规则:指针要「前置引导词」、**一个分支一个触发词**(同义词换皮算同一个分支,合并掉)、删掉正文已经承载的身份信息。

- **主张**:信息层级是一把三级梯子(in-file step → in-file reference → disclosed reference),渐进披露是「往下挪」的动作,**首要目的是保护层级可读性,而不是省 token**。最干净的披露判据是分支:所有分支都要的内联,只有部分分支要的推到指针后面。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "**Progressive disclosure** is the move down the ladder... Not primarily a token optimisation: it is how the hierarchy is protected."

- **主张**:每个步骤都终结于一个**完成判据**,两个属性是杠杆——清晰度(能不能分辨 done/not-done,模糊会诱发**过早完成**)和要求强度(demand,决定 agent 愿意做多少 legwork)。最强的判据既可核查又穷尽。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "A vague bound ('understanding reached') invites **premature completion**." / "'Every modified model accounted for' forces thorough work where 'produce a change list' does not."
  - 适用边界:他明确指出「隐藏后续步骤」只在真的跨了上下文边界(交接或子 agent 派发)时才有效,内联调用等于没藏(判断:这条直接决定了什么时候该拆 subagent)。

- **主张**:用 **leading word**(模型预训练里已有的紧凑概念,如 _lesson_ / _fog of war_ / _tracer bullets_)当锚点,只重复词、不重复句子;自造词收不到先验,得用定义 token 去买。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "a made-up word recruits no priors — you pay in definition tokens what a pretrained word gives free; reach for an existing word first."
  - 具体例子:"fast, deterministic, low-overhead" → _tight_;"a loop you believe in" → _red_。

- **主张**:**否定式引导是失败模式**——禁令把被禁行为拽进 context 反而更可得;要说正向目标("write one-line comments"),让被禁行为压根不被说出口。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "_Don't think of an elephant_, and the elephant is all there is." (与 obra 的 recipe > prohibition 实测结论同向)

- **主张**:环境本身也是真相源(package.json、config、目录结构、`--help`),文档复述环境就是一份**缓存**,只有当查找成本高时才值这份负载;要缓存的是「查不到的东西」——不成文约定、选择背后的理由、配置里不会承认的坑。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "Cache what the agent cannot find by looking: the unwritten convention, the reason behind a choice, the gotcha no config confesses."

- **主张**(机制层):model-invoked 与 user-invoked 是在两种负载之间取舍——只有当 agent 或别的 skill 必须自主够到它时才选 model-invoked,否则设 `disable-model-invocation: true`,零 context 负载。
  - 出处:[SKILL-MECHANICS.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL-MECHANICS.md) · 级别:作者 repo 正文
  - 原文:> "Pick model-invocation only when the agent must reach the skill on its own, or another skill must. If it only ever fires by hand, make it user-invoked and pay no context load."

- **主张**(机制层):user-invoked skill 多到记不住时,用 **router skill** 治——一个用户触发的 skill 列出其它 skill 和各自适用时机,人只需记住一个;但它只能提示,不能触发(没 description 就没人能自动够到)。
  - 出处:同上 · 级别:作者 repo 正文
  - 原文:> "that piled-up cognitive load is cured by a **router skill**: one user-invoked skill that names the others and when to reach for each"

- **主张**(机制层):两个 user-invoked skill 共用的参考材料哪个都放不下——推到 skill 体系之外的普通文件,任何 skill 都能指过去。
  - 出处:同上 · 级别:作者 repo 正文

- **主张**:参考文档写好了的标志是「**越好越短**」、「没有任何东西被说两遍(以任何形式)」。
  - 出处:[SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md) / [aihero.dev](https://www.aihero.dev/skills-writing-for-agents) · 级别:作者 repo 正文

### 3.3 Simon Willison

主 URL:https://simonwillison.net/tags/skills/

- **主张**:skill 的本质极简——一个 Markdown 文件告诉模型怎么做某事,可选附加文档和预写脚本;正是这份简单让它令人兴奋。
  - 出处:[Claude Skills are awesome, maybe a bigger deal than MCP](https://simonwillison.net/2025/Oct/16/claude-skills/) · 级别:作者博客
  - 原文:> "a skill is a Markdown file telling the model how to do something, optionally accompanied by extra documents and pre-written scripts."

- **主张**:token 效率是 skill 相对 MCP 的决定性优势——每个 skill 常驻只花几十 token,细节按需加载;而 GitHub 官方 MCP 光自己就吃掉几万 token。
  - 出处:同上 · 级别:作者博客
  - 原文:> "each skill only takes up a few dozen extra tokens, with the full details only loaded in should the user request a task that the skill can help solve."
  - 适用边界:他同时承认 MCP 在鉴权隔离上有优势(他 2026-06 转述 Sean Lynch 的观点时保留了这一点),见 https://simonwillison.net/2026/Jun/19/sean-lynch/

- **主张**:能用 MCP 做的事,基本都能用 CLI 工具 + 一个描述怎么用它的 Markdown 文件替代。
  - 出处:同上 · 级别:作者博客
  - 原文:> "Almost everything I might achieve with an MCP can be handled by a CLI tool instead." / "I can drop a Markdown file in describing how to do a task instead, adding extra scripts only if they'll help."
  - 适用边界:我的判断——这条推出一个实操准则:**先问「能不能只写一个调 CLI 的 skill」,再考虑 MCP**。

- **主张**:格式基于文件夹,任何能读文件系统的 LLM 工具都能实现,所以生态外溢是必然的(他记录了 OpenAI Codex CLI 采纳 skills 与渐进披露)。
  - 出处:[OpenAI are quietly adopting skills](https://simonwillison.net/2025/Dec/12/openai-skills/) · [OpenAI Codex CLI](https://simonwillison.net/2025/Dec/13/openai-codex-cli/) · 级别:作者博客

- **主张**(对开放标准化持保留):
  - 出处:[Agent Skills](https://simonwillison.net/2025/Dec/19/agent-skills/) · 级别:作者博客
  - 原文:> "Anthropic have turned their skills mechanism into an 'open standard', which I guess means it lives in an independent agentskills/agentskills GitHub repository now?"

### 3.4 Peter Steinberger(steipete)

- **结论:未找到**他本人关于「skill 写作最佳实践」的专文。
  - 已查:https://steipete.me/posts(全量文章列表,2025-06 至 2026-02 无 skills 写作主题专文)、https://steipete.me/tags/claude-code、他的 GitHub repo 列表(`gh api users/steipete/repos`)。
  - 相关但不构成主张来源:https://github.com/steipete/agent-rules(agent 规则/知识,不是 skills 写作方法论)、https://github.com/steipete/pi-skills(实为 badlogic/pi-skills 的技能集合,README 只讲各 runtime 的安装与符号链接,无写作主张)。
  - 唯一可引的间接一手信息:pi-skills README 记录了一个 Claude Code 的机制事实——> "Claude Code only looks one level deep for `SKILL.md` files, so each skill folder must be directly under the skills directory."(https://github.com/steipete/pi-skills)

### 3.5 其他在调研中出现的、有实质作品的作者/组织

- **agentskills.io 维护方(标准侧)**:格式「originally developed by Anthropic, released as an open standard」,现由独立 repo `agentskills/agentskills` 维护并接受生态贡献(https://github.com/agentskills/agentskills)。它的三篇 skill-creation 文档(best-practices / optimizing-descriptions / evaluating-skills)在细节上**超过** Anthropic 自家文档,是目前跨 agent 通用的最完整口径。
- **badlogic / Mario Zechner —— pi-skills**(https://github.com/badlogic/pi-skills):跨 runtime(pi、Codex CLI、Amp、Droid、Claude Code)兼容的技能集合。未找到其写作方法论专文,仅有安装/兼容性一手信息。

---

## 4. 归纳出的分类维度(taxonomy)

以下 7 个维度是从上面实际收集到的材料里归纳的,每个维度给出 2-3 条落在其中的实践实例(括号内为来源)。

### D1. 触发与发现(Triggering & Discovery)
skill 能不能在该出现的时候出现、不该出现的时候闭嘴。这是 description、name、关键词覆盖、触发率测量所在的维度。
- description 同时写 what + when,第三人称,含用户会说的具体触发词(官方文档)。
- description 只写触发条件、绝不概括流程,否则 agent 照描述行动而不读正文(obra)。
- 用 20 条 query(近似命中的负例最有价值)+ 每条跑 3 次的 trigger rate + 60/40 训练验证集来优化描述(agentskills.io / skill-creator)。

### D2. 信息层级与上下文预算(Hierarchy & Context Budget)
什么留在 SKILL.md、什么推到指针后面、每层花多少 token,以及运行时对上下文的实际处置。
- 三层加载:元数据 ~100 tokens 常驻 / SKILL.md <5k tokens 触发时载入 / 其余按需(spec + 官方文档)。
- SKILL.md <500 行,引用只允许一层深,>100 行的参考文件加目录(官方文档)。
- 渐进披露首要目的是保护层级可读性而非省 token;判据是分支——全分支要的内联,部分分支要的下放(Matt Pocock)。
- Claude Code:skill 正文进会话后常驻不重读,listing 有 1% 上下文的字符预算、单条 1,536 字符上限(Claude Code 文档)。

### D3. 指令形式与自由度(Instruction Form & Degrees of Freedom)
同一条知识用什么形式写下去:启发式、配方、模板、禁令、脚本调用。
- 按任务脆弱性匹配具体度:悬崖窄桥给精确指令,开阔地给方向(官方文档)。
- 形式要匹配失败类型:纪律型失败用禁令+合理化表,输出形态型失败必须用正向配方——用错形式实测比不给指导还差(obra)。
- 否定式引导会把被禁行为拽进 context,应改说正向目标(Matt Pocock / obra 同向)。
- 少用全大写 ALWAYS/NEVER,多解释 why(skill-creator)。

### D4. 步骤、门禁与完成判据(Steps, Gates & Completion Criteria)
怎么保证 agent 真的走完流程,而不是提前宣布完成。
- checklist + 「校验不过不许往下走」的反馈闭环(官方文档)。
- plan-validate-execute:批量/破坏性操作先产结构化计划,脚本校验后再执行(官方文档)。
- 完成判据的清晰度对抗过早完成、要求强度驱动 legwork;藏后续步骤只在跨真实上下文边界时有效(Matt Pocock)。

### D5. 测试、eval 与度量(Testing, Evals & Measurement)
怎么知道这个 skill 真的有用,而不是自我感觉良好。
- 先写 eval 再写文档;至少 3 条;跨 Haiku/Sonnet/Opus 测(官方文档)。
- baseline 对照 + 干净上下文;断言要客观、要有证据、要审断言本身;benchmark 看 pass rate/时间/token 三个 delta(agentskills.io)。
- 没先看到 agent 在无 skill 时失败,就不许写 skill;措辞微测每变体 ≥5 次且必带无指导对照组(obra)。

### D6. 迭代、合并与废弃(Iteration, Consolidation & Deprecation)
skill 上线之后怎么演化,以及什么时候该杀掉它。
- Claude A 写 / Claude B 用的双实例观察循环;读执行轨迹而不只看产物(官方文档 + agentskills.io)。
- 先窄后合并,合并前要用 eval 证明性能等价;pass rate 停滞时考虑删指令而不是加规则(企业文档 + skill-creator)。
- 废弃信号:基座模型不带 skill 也能过 eval,或多次更新后仍持续失败(skill-creator 博客 + 企业文档)。
- 「关于不要做什么」的 skill 本身就是坏 skill,应并入正向 skill(obra)。

### D7. 生态、路由与治理(Ecosystem, Routing & Governance)
多个 skill 共存时的相互作用,以及组织层面的安全与分发。
- 召回上限:skill 越多元数据越互相争注意力;API 单请求上限 8 个;共存(coexistence)是独立评估维度(企业文档)。
- 调用模式二选一:model-invoked 付 context 负载换自主发现,user-invoked 付认知负载换零常驻;记不住时用 router skill 收口(Matt Pocock / Claude Code 文档)。
- 安全:只用可信来源;取外部 URL 的 skill 风险最高(取回内容可能含恶意指令);仓库里的项目 skill 可以自授 `allowed-tools`,跑之前要看;作者不能当自己的审查人(官方文档 + 企业文档)。
- 分发与版本:源文件放 Git 当唯一真相源,生产钉版本、可回滚、checksum + 签名 commit;skill 不跨产品面同步(企业文档)。

---

## 5. 冲突与争议

### C1. description 该不该概括流程?(最大分歧)
- **Anthropic 官方**:必须两者都写。> "The `description` field enables Skill discovery and should include both what the Skill does and when to use it."(https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- **obra**:只写触发条件,绝不概括流程,并给了实测反例(描述里写 "code review between tasks" 导致 agent 只做一次 review 而不读流程图)。> "**NEVER summarize the skill's process or workflow**"(https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md)
- **Matt Pocock**:指针要「说明材料是什么 + 列出触发分支」,但要「删掉正文已经承载的身份信息」——立场介于两者之间,判据是「这个词是否在做触发工作」。(https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md)
- 我的判断:两边其实在优化不同指标——官方优化**选中率**(从 100+ skill 里被挑中),obra 优化**执行保真度**(选中后别抄近路)。可调和的写法:写清楚「做什么领域的事 + 什么时候用」,但不写「分几步、每步做什么」。

### C2. 强制语气:MUST/禁令 vs 解释 why
- **skill-creator(官方 repo)**:> "If you find yourself writing ALWAYS or NEVER in all caps... that's a yellow flag"
- **obra**:纪律型 skill 必须用 "MUST"、合理化对照表、红旗清单,并逐条堵死借口("Delete means delete")。
- 我的判断:分歧的真正变量是 skill 类型。obra 自己也承认禁令在「输出形态」问题上实测比不给指导更差,即他把禁令限定在「agent 明知故犯」的纪律场景。

### C3. 触发要「强推」还是「精确」
- **skill-creator**:描述要 pushy,因为 Claude 倾向欠触发。
- **Claude Code 文档 / 企业文档**:触发过频的解药是「描述更具体」;新 skill 描述过宽会抢走已有 skill 的触发,属于共存失败。
- 我的判断:pushy 适用于**单个 skill、生态稀疏**的个人场景;精确适用于**skill 库大、互相竞争**的组织场景。这两条按库规模切换,而不是二选一。

### C4. 「测试先行」的强制程度
- **obra**:铁律,无例外,写在前面就删掉重来。
- **skill-creator(官方)**:默认走 eval 循环,但明确留了口子——> "if the user is like 'I don't need to run a bunch of evaluations, just vibe with me', you can do that instead."
- 我的判断:官方在做通用产品(要照顾非工程用户),obra 在做工程方法论。对本仓库这种「skill 工程化」场景,obra 的严格度更合适,但可以按 skill 类型分级(纪律型强制,参考型可放宽)。

### C5. `name` 字段到底决定什么
- **spec**:> "Must match the parent directory name"(https://agentskills.io/specification)
- **Claude Code 文档**:个人/项目 skill 里 `name` **只是显示名**,命令名来自目录名;插件 skill 里 `name` 决定命令最后一段。
- 我的判断:不是真矛盾,是「规范约束」与「实现行为」的分层;但跨产品分发时按 spec 来最安全(claude.ai 上传/Skills API 只接受 6 个字段,多写一个字段直接硬报错)。

### C6. 元技能是否必要
- **官方**:> "You don't need special system prompts or a 'writing skills' skill to get Claude to help create Skills."(best-practices)
- **生态现实**:官方自己发布了 `skill-creator`,obra 有 `writing-skills`,Matt Pocock 有 `writing-for-agents`。
- 我的判断:官方那句针对的是「产出合法格式」,而三个元技能解决的是「产出**好**的 skill」——不是同一个问题。

---

## 6. 未找到 / 覆盖缺口

1. **Peter Steinberger(steipete)关于 skill 写作的专文:未找到**。已查其全站文章列表、claude-code 标签页与全部公开 repo。他的 skills 相关一手内容仅限于机制事实(Claude Code 只扫一层目录)与规则集 repo。
2. **官方对「多少个 skill 开始掉召回」的具体数字:未找到**。企业文档只说「用你的 eval 测,性能开始降就停」,以及 API 单请求 8 个上限;没有公开的推荐区间。
3. **官方 eval runner:不存在**。best-practices 明确写了 "There is not currently a built-in way to run these evaluations."(需自建或用 skill-creator 插件)。
4. **skill 之间的显式依赖/组合机制:未找到规范级支持**。spec 无 `requires` 之类字段;跨 skill 引用只能靠正文提名(obra 的 `REQUIRED SUB-SKILL:` 是约定,不是机制)。
5. **skill 版本号/废弃的规范字段:未找到**。spec 只提供自由形式 `metadata`(示例里放 `version: "1.0"`),没有标准化的 version / deprecated 语义;企业文档的版本化建议全部落在 Git 与 Skills API 层面。
6. **中文/多语言 skill 的触发差异:未找到任何一手材料**。所有描述优化指南的实例均为英文;中文 prompt 下 description 该用中文还是英文写,无一手证据。
7. **prompt injection 的具体防御写法:仅有原则,未找到范式**。官方指出外部 URL 内容可能含恶意指令(overview / enterprise),但没有给出「skill 正文里该怎么写防注入约束」的官方模板。
8. **Anthropic 关于 skills 的公开课程内容未取证**:搜索结果出现 https://anthropic.skilljar.com/introduction-to-agent-skills 与 deeplearning.ai 的课程页,未逐页核实其正文主张,故未纳入 §2。
9. **skill-creator 的 `references/` 与 `agents/` 子文件未逐个读取**(如 `agents/grader.md`、`references/schemas.md`),只读了 SKILL.md 主体;如需精确 eval schema 应回到 https://github.com/anthropics/skills/tree/main/skills/skill-creator 取。
