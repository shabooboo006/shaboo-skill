# 脚手架模板

`{占位}` 处按实际内容替换。所有相对链接以 `<repo名>-book/` 为根。

## README.md（总导航）

```markdown
# 深入理解 {项目名}：{副标题，点出项目的本质价值}

> **{核心公式：X = A + B + C}** —— 本教材围绕这个公式，用 {N} 章把
> {项目名} 从设计原理讲到源码实现，全部论断配有 {M} 个可运行实验。

**上游仓库**：{URL}（许可证：{license}）
**锚定版本**：`{SHA}`（{日期}）· 更新记录见 [CHANGELOG.md](CHANGELOG.md)

## 环境准备

​```bash
git clone {URL} ../{repo名}
git -C ../{repo名} checkout {SHA}
{依赖安装命令}
​```

## 🔧 技术轨（面向工程师）

| 章 | 主题 | 一句话核心 | 正文 | 实验 |
| :--: | --- | --- | :--: | :--: |
| 1 | {主题} | {论点} | [读](book/chapter1.md) | [{数量}](labs/ch1-{slug}/README.md) |

## 🧭 产品轨（面向 AI 产品经理）

| 章 | 主题 | 一句话核心 | 正文 |
| :--: | --- | --- | :--: |
| P1 | {主题} | {论点} | [读](product/chapterP1.md) |

> **读** = 直接读章节正文；**数字** = 该章实验数，点击查看实验表。
> 实验类型（✅ 可运行 / 📖 复现指南 / 🚧 设计文档）见各章实验表。
> 产品论断与实验证据的对照见 [product/evidence-map.md](product/evidence-map.md)。
> 如何高效使用本教材见 [LEARNING.md](LEARNING.md)。

## 阅读方式

- **HTML 阅读站**（推荐，左侧全书目录 + 图表点击放大等交互）：
  ​```bash
  cd site && python3 -m http.server 8000   # 打开 http://localhost:8000
  ​```
- **PDF**：[{repo名}-book.pdf]({repo名}-book.pdf)（侧边书签 + 目录页可跳转）
- **Markdown**：直接读 `book/`、`product/`

## 实验状态

各章实验的验收门禁与证据见 `labs/chN-*/LEDGER.md`。克隆代码不等于实验完成。
```

要点：章节表每行的"一句话核心"是论点不是主题罗列；上游许可证必须写明；
教材引用的源码片段版权归上游项目所有，README 末尾加一行声明。

## book.yaml（机器可读清单，更新模式的依据）

```yaml
upstream:
  url: {URL}
  sha: {SHA}
  license: {license}
  pinned_at: "{YYYY-MM-DD}"
book:
  title: 深入理解 {项目名}
  formula: "{核心公式}"
  language: zh-CN
chapters:
  - id: 1
    slug: {英文短名}
    title: {主题}
    thesis: {一句话核心}
    source_paths:        # 本章走读/依赖的上游路径，更新模式用它做变更映射
      - src/core/
      - src/cli.py
    experiments:
      - id: "1-1"
        gate: {验收门禁一句话}
        type: runnable   # runnable | guide | design
        stars: 2
product_chapters:
  - id: P1
    title: {主题}
    thesis: {一句话核心}
    depends_on_experiments: ["1-1", "3-2"]   # 能力边界类论断引用的技术实验
    source_paths: []     # 产品章节关注的上游路径（功能入口、CLI、文档），可为空
infographics:
  layout: {baoyu-infographic 选定的 layout}
  style: {选定的 style}
```

## LEARNING.md（学习路径）

```markdown
# 学习建议

## 核心公式：{X = A + B + C}

| 组件 | 比喻 | 职责 |
| :--: | :--: | --- |
| {A} | {比喻} | {一句话} |

## 学习路径

| 篇章 | 章节 | 覆盖内容 | 关键洞察 |
| --- | :--: | --- | --- |
| 基础篇 | 第 1–2 章 | {内容} | {洞察} |

## 难度分级

| 级别 | 章节 | 适合读者 |
| --- | :--: | --- |
| 🟢 入门 | … | {读者画像} |
| 🔵 进阶 / 🟣 高级 / 🔴 专家 | … | … |

## 实践建议

1. 🛠️ 每个 ✅ 实验都亲手跑一遍，再改一个参数看变化
2. 📚 正文与实验对照读：论断 → 实验编号 → labs 目录
3. 🔬 对比台账：LEDGER 里"预期 vs 实际"的差异处往往是理解最深的地方
```

## labs/ch{N}-{slug}/README.md（章实验表，五列格式以此为唯一权威）

```markdown
# 第 {N} 章 · {主题}

> {本章一句话核心}

← [返回总目录](../../README.md) · 📖 [读本章正文](../../book/chapter{N}.md)

台账与证据见 [LEDGER.md](LEDGER.md)。

| 编号 | 实验 | 类型 | 难度 | 一句话说明 |
| :--: | --- | :--: | :--: | --- |
| {N}-1 | [{目录名}]({目录名}/) | ✅ | ★★ | {说明} |
```

## 其他文件

- **book/introduction.md**：项目背景与解决的问题 → 核心公式的提出 → 全书地图
  （各章一句话）→ 如何使用本教材（链接 LEARNING.md）。
- **book/reference-answers.md**：`# 思考题参考答案`，按 `## 第 N 章` 分节，
  每题先引用题干再作答。
- **CHANGELOG.md**：初始条目 `## {日期} · 初版，锚定 {SHA}`；后续格式见
  update-guide.md。
- **.gitignore**：

```gitignore
.env
.venv/
venv/
__pycache__/
*.pyc
node_modules/
.DS_Store
```

evidence/ 目录**要**入库（它是教材的证据层），但单文件 >1MB 的原始日志截取
关键片段后入库。
