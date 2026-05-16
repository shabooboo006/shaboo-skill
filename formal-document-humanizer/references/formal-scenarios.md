# Formal Document Scenario Rules

Use this reference after loading `formal-document-humanizer` when the document type matters.

## 招标文件

Goal: make procurement requirements clear, measurable, and fair.

Protect:
- Project name, procurement scope, budget, deadlines, qualification conditions, scoring method, contract terms, submission rules.
- Mandatory wording from laws, regulations, standard bidding templates, or client-provided clauses.

Rewrite direction:
- Replace "打造先进平台、全面提升管理水平" with the actual procurement target, system boundary, service scope, and deliverable.
- Turn ambiguous requirements into verifiable requirements: function, quantity, standard, deadline, acceptance method.
- Remove vendor-like praise from requirements unless it is part of an official template.
- Flag possible discriminatory or unverifiable wording instead of polishing it into smoother language.

Avoid:
- Adding requirements the purchaser did not state.
- Softening mandatory language such as "应", "须", "不得".
- Changing scoring values or qualification thresholds.

## 投标文件

Goal: make the response credible, specific, and aligned with scoring criteria.

Protect:
- Bidder name, qualifications, certificates, case names, amounts, staffing, schedule, equipment models, commitments, warranties, deviations.
- Any response mapped to a tender requirement.

Rewrite direction:
- Replace "我司实力雄厚、经验丰富" with certificate, case, team, method, schedule, service network, or acceptance evidence.
- Structure key paragraphs as requirement -> response -> evidence -> delivery/risk control.
- Use measured confidence. Formal bid writing can be assertive, but unsupported superiority claims create risk.
- Keep tender keywords so reviewers can match responses to scoring points.

Avoid:
- Inventing case performance, customer feedback, awards, or numerical improvements.
- Rewriting "满足/响应/承诺" into weaker language.
- Hiding deviations; flag them clearly.

Example:
- Before: "我司将充分发挥技术优势，构建全流程闭环管理体系，确保项目高质量落地。"
- After: "我司按招标文件第 3.2 条要求设置项目经理、技术负责人和交付工程师三类岗位。项目启动后 5 个工作日内提交实施计划，交付阶段按周提交进度记录，并以验收清单作为质量确认依据。"

## 专利

Goal: improve clarity and consistency without changing protection scope.

Protect:
- Claim elements, reference numerals, technical feature names, step order, embodiments, drawings, effect statements, prior-art distinctions.

Rewrite direction:
- Use stable terminology. One technical feature should not be renamed for stylistic variety.
- Replace marketing adjectives with technical effects tied to structure, method, or experimental basis.
- Make antecedent basis clear: define a component before referring to "the component".
- Keep claim-style precision. Some repetition is desirable in patent text.

Avoid:
- Replacing a broad term with a narrower synonym.
- Adding absolute effects such as "彻底解决", "显著提高" without basis.
- Turning a technical feature into a business value claim.

Example:
- Before: "本发明通过智能化方式显著提升处理效率，具有广泛应用前景。"
- After: "本发明在接收待处理数据后，先执行特征提取，再根据预设规则生成分类结果。与逐条人工处理相比，该流程减少了人工判断步骤；处理效率的具体提升幅度应以实施例或测试数据为准。"

## 软著

Goal: make software function and documentation concrete enough for registration materials.

Protect:
- Software full name, abbreviation, version, developer, completion date, runtime environment, module names, menu names, source-code identifiers.

Rewrite direction:
- Describe actual modules, inputs, processing steps, outputs, permissions, logs, and deployment environment.
- Replace "智能化管理平台" with module-level functions and user operations.
- Keep wording consistent across application form, user manual, design description, and screenshots.

Avoid:
- Inventing algorithms, platforms, third-party services, data sources, or deployment modes.
- Changing product naming or version format.
- Using broad claims such as "行业领先", "全自动", "完全安全" unless already evidenced.

Example:
- Before: "本软件是一套智能高效的数据管理系统，可实现数据全生命周期管理。"
- After: "本软件用于对项目数据进行录入、查询、修改、导出和权限管理。系统包含用户管理、项目台账、数据导入、统计报表和操作日志五个模块，运行环境为 Windows 10 及以上版本。"

## 公文、申报材料、合同和正式报告

Goal: make responsibility, conditions, process, and evidence explicit.

Protect:
- Issuing body, recipient, legal basis, approval flow, dates, amounts, obligations, liability clauses, annex references.

Rewrite direction:
- Start from the matter being handled, not broad historical background.
- Replace "高度重视、扎实推进、持续深化" with completed actions, responsible departments, milestones, and outputs.
- For contracts, make rights, obligations, triggers, deadlines, breach consequences, and evidence requirements explicit.
- For reports, separate facts, analysis, conclusion, and request.

Avoid:
- Polishing legal uncertainty away.
- Mixing policy slogan language into operational clauses.
- Adding commitments beyond the document owner's authority.

## Formal Chinese AI-Tone Watchlist

High-risk phrases are not always wrong. Keep them when required by a template or when they are defined terms; otherwise replace or substantiate them.

- Background filler: "在新时代背景下", "随着信息化快速发展", "在数字化浪潮推动下".
- Value inflation: "具有重要意义", "奠定坚实基础", "彰显责任担当", "形成示范效应".
- Generic capability: "全面赋能", "高效协同", "智能驱动", "一体化闭环", "全生命周期".
- Unsupported praise: "行业领先", "先进成熟", "安全可靠", "稳定高效", "灵活可扩展".
- Vague mechanism: "通过优化流程实现提升", "以数据为抓手", "以平台为支撑".
- Weak attribution: "业内普遍认为", "相关专家指出", "大量实践表明".
- Formulaic transitions: "值得注意的是", "综上所述", "总而言之", "不仅...而且...".

## Reference Basis

- Huashu proofreading style: three-pass audit of content, AI tone, and polishing, adapted away from casual public-writing style. Source: https://github.com/alchaincyf/huashu-skills/blob/master/huashu-proofreading/SKILL.md
- Humanizer-zh and related GitHub humanizer skills: detect AI writing patterns such as inflated significance, vague attribution, AI vocabulary, repeated triads, and generic positive conclusions. Sources: https://github.com/op7418/Humanizer-zh, https://github.com/Aboudjem/humanizer-skill, https://github.com/jpeggdev/humanize-writing
- Plain-language guidance: clear documents should be reader-oriented, concise, well organized, and proofread; active responsibility and short sentences often improve clarity. Source: https://www.archives.gov/open/plain-writing/10-principles.html
- Tender/bid official pattern: standard bidding files exist to unify rules and improve bidding-document quality; preserve standard text and scoring logic. Source: https://www.gov.cn/xinwen/2017-09/12/content_5224523.htm
- Patent official pattern: patent application files include request, abstract, claims, description, and drawings when needed; wording should express technical solutions accurately. Source: https://www.cnipa.gov.cn/art/2020/6/5/art_1517_92472.html
