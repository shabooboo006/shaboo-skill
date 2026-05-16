---
name: formal-document-humanizer
description: Polish and de-AI Chinese formal documents while preserving legal, technical, commercial, and formatting intent. Use when editing or reviewing tender documents, bid proposals, patent application text, software copyright materials, official reports, contracts, project plans, declarations, or when the user says the text has AI味, AI腔, 模板感, 空话, 套话, 不像人写的, 太像大模型, or needs formal document proofreading without making it casual.
---

# Formal Document Humanizer

Edit Chinese formal documents so they read like a responsible professional wrote them: concrete, restrained, traceable, and suited to the document type.

Do not optimize for detector evasion. Optimize for document quality. A successful revision removes generic AI tone without weakening obligations, claim scope, scoring requirements, technical facts, or official wording.

## Core Workflow

1. Classify the document: 招标文件, 投标文件, 专利, 软著, 合同/公文/申报材料, or other formal text.
2. Identify protected content before rewriting:
   - Names, numbers, dates, amounts, deadlines, percentages, standards, laws, clause numbers, scoring values.
   - Defined terms, bidder commitments, patent claim elements, software module names, API names, evidence references.
   - Required templates, headings, table structures, cross-references, and signature/seal language.
3. Audit the text in four passes:
   - Integrity: facts, obligations, scope, and references remain consistent.
   - Structure: paragraph order follows the document's business or legal logic, not a generic model outline.
   - AI tone: remove hollow significance, vague attribution, inflated adjectives, repeated templates, and over-neat lists.
   - Formal register: keep professional written Chinese; do not make the text chatty.
4. Rewrite with the minimum necessary change by default. Use a heavier rewrite only when the source is structurally unusable.
5. Verify the revision against the protected content list and report any unresolved risks instead of silently changing meaning.

## Hard Rules

- Never invent facts, certificates, case results, patent effects, performance metrics, customer names, legal basis, or source references.
- Never change bid response commitments, evaluation criteria, patent protection scope, software function boundaries, or acceptance conditions without explicitly saying what changed.
- Preserve numbering, table cells, defined terms, and cross-references unless the user asked for structural editing.
- Keep necessary formal terms. Do not replace domain language just because it sounds stiff.
- For patents, do not casually narrow or broaden technical features. Flag claim-scope concerns for a patent professional.
- For tender and bid files, do not turn mandatory requirements into softer suggestions or commitments into vague intentions.
- For software copyright materials, keep module names, function names, version numbers, interface names, and technical architecture consistent.
- Do not add first-person experience, jokes, emotional texture, or internet-style rhythm. In formal documents, "human-authored" means precise and accountable.

## Formal AI Tone Patterns

Replace AI tone by increasing specificity, not by casualizing the prose.

| Pattern | Typical Signals | Formal Fix |
| --- | --- | --- |
| Empty background opening | 在当前形势下, 随着...不断发展, 在...背景下 | Start from the project, requirement, technical problem, or document purpose. |
| Inflated significance | 具有重要意义, 奠定坚实基础, 彰显, 赋能, 助力 | State the concrete function, obligation, output, or evidence. |
| Vague attribution | 行业普遍认为, 专家指出, 相关资料显示 | Name the source, cite the document, or delete the claim. |
| Template triads | 全面、高效、智能; 安全、稳定、可靠 | Keep only supported attributes or map each to evidence. |
| Repeated scaffolding | 首先/其次/最后, 一方面/另一方面, 不仅/而且 | Use the document's own logic: requirement -> response -> evidence -> risk control. |
| Weak actor/action | 通过...实现..., 进行...工作, 有效提升 | Name the actor, action, object, and measurable result. |
| Generic positive ending | 展望未来, 持续优化, 推动高质量发展 | End with deliverable, acceptance basis, responsibility boundary, or next step. |
| Overformatted lists | Every sentence as bold-label bullet; identical paragraph rhythm | Keep lists for requirements and comparisons; merge narrative where a paragraph is clearer. |

## Scenario Rules

Read `references/formal-scenarios.md` when the document is 招标文件, 投标文件, 专利, 软著, or when the user asks for scenario-specific handling.

Default scenario stance:

- 招标文件: Make requirements unambiguous, measurable, and non-discriminatory. Remove promotional language from requirements.
- 投标文件: Make responses credible and evidence-backed. Replace slogan claims with project experience, implementation path, staffing, risk control, or acceptance basis.
- 专利: Make technical description clear and internally consistent. Preserve claim language and avoid marketing adjectives.
- 软著: Make function, architecture, modules, environment, and process descriptions concrete. Keep names and version information stable.
- 公文/申报/合同: Make responsibility subjects, conditions, procedures, and boundaries explicit.

## Rewrite Tactics

- Convert "价值宣告" into "事实说明": say what the system, method, team, or clause does.
- Convert "能力形容词" into "证据": cite certificate, case, metric, test, acceptance item, page/table reference, or say evidence is missing.
- Convert "万能方案话术" into "场景动作": describe the specific workflow, interface, data, role, material, or deadline.
- Convert "模型式均衡表达" into "document judgment": remove fake balance unless the document requires risk comparison.
- Keep sentence rhythm varied but restrained. Use shorter sentences for obligations and longer sentences only when listing conditions.
- Prefer active responsibility where appropriate: "投标人提供...", "系统记录...", "甲方确认..." rather than "将进行..." or "可实现...".

## Output Format

When rewriting pasted text, provide:

1. `改写稿`: the revised text.
2. `修改说明`: brief bullets explaining material changes and protected items.
3. `风险提示`: only if facts, evidence, legal basis, claim scope, or bid compliance need user confirmation.

When reviewing without rewriting, provide:

1. `AI腔问题`: location, pattern, and why it weakens the formal document.
2. `建议改法`: concrete rewrite direction.
3. `不可擅改项`: protected content that must be confirmed before editing.

When editing a file, preserve formatting and return a concise summary of changed sections.

## Final Checklist

- All numbers, dates, names, clause references, standards, and technical terms are unchanged unless explicitly noted.
- The revision removes generic AI phrases without lowering formality.
- Each major claim has evidence, a source, or a clear owner.
- The document type still sounds correct: not blog-like, not marketing-like, not chatty.
- No new legal, technical, commercial, or qualification claim was introduced.
