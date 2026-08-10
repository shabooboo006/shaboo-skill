# HTML 阅读站与 PDF 生成规范

多页面静态站：`site/index.html`（总目录，**双轨入口**）+ 技术轨
`site/chapterN.html` + 产品轨 `site/chapterPN.html`（每章一页）+
`site/print.html`（全书单文件，专供 PDF 打印）。骨架用本 skill 的
`assets/chapter.html`、`assets/index.html`、`assets/print.html`；
`assets/style.css` 与 `assets/site.js` **原样复制**到 `site/assets/`——
克莱因蓝主题与交互行为是产品标识，不现场改配色、不改脚本。

## 生成方式

**mermaid 本地化（汇编时一次性做）**：把 mermaid UMD 下载到
`site/assets/vendor/mermaid.min.js`（`curl -L
https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js -o …`，或从本机
npm cache 复制）。骨架按"本地 vendor 优先、CDN 兜底"加载——vendor 就位后
阅读站与 PDF 构建完全离线可用；下载失败不阻塞（CDN 兜底仍生效），README
注明即可。

**整站由 `scripts/build-site.py` 生成**（纯 Python 标准库，教材自带的标准交付
物），不是手工逐页拼 HTML。脚本读 `book/`、`product/`、`book.yaml`，把 markdown
转成 HTML 后填入下表占位符，产出 `site/*.html`。它必须同时提供 `--check` 模式
（校验章号、实验编号↔labs 目录、相对链接、锚点、信息图在位，有问题非零退出）。

这样做的理由：markdown 是唯一真相源，修订只改一处；`--check` 是全书一致性的
唯一自动防线；上游演进后重跑脚本即可重建整站。占位符表：

| 占位符 | 填入内容 |
|---|---|
| `{{TITLE}}` | 章标题（index 为书名） |
| `{{BOOK_TITLE}}` | 书名（导航栏用） |
| `{{SIDEBAR}}` | 左侧全书目录（写法见下节，所有章节页相同） |
| `{{INFOGRAPHIC}}` | 章首信息图 `<img>`（index 为全书总览图）；生成失败时填空串并整体删除外层 `<figure>` |
| `{{CONTENT}}` | 正文转换后的 HTML |
| `{{PREV}}` / `{{NEXT}}` | 上/下一章 `<a>`，**必须带 `rel="prev"`/`rel="next"`**（快捷键 ←/→ 依赖它）；无则填空串（CSS 已隐藏空项） |
| `{{CHAPTER_CARDS}}` / `{{PRODUCT_CARDS}}` | （仅 index）技术轨/产品轨章节卡片，写法见下 |
| `{{FORMULA}}` | 核心公式（index 与 print） |
| `{{UPSTREAM_SHA}}` | 上游锚定 SHA 短形式（index 与 print） |
| `{{PDF_FILE}}` | （仅 index）PDF 文件名，如 `../<repo名>-book.pdf` |
| `{{DATE}}` / `{{PRINT_TOC}}` / `{{PRINT_CONTENT}}` | （仅 print.html）生成日期 / 目录 / 全书正文 |

## 左侧目录（{{SIDEBAR}}）

所有章节页填入**同一份**全书目录；当前章高亮、章内 h2/h3 小节子目录与滚动
跟随由 site.js 在浏览器端自动完成，生成时不用管：

```html
<div class="toc-track">🔧 技术轨</div>
<a class="toc-ch" href="chapter1.html">1 · 零配置的代价</a>
<a class="toc-ch" href="chapter2.html">2 · 参数即 DSL</a>
<div class="toc-track">🧭 产品轨</div>
<a class="toc-ch" href="chapterP1.html">P1 · 问题与定位</a>
```

## markdown → HTML 转换规则

- 标题：`##` → `<h2 id="锚点">`（id 用英文短名或 `sec-N`，供目录与 PDF 跳转）
- 代码块：`<pre><code class="language-*">`，HTML 特殊字符转义
- **实验框**（`> **实验 N-M ★★：标题**` 开头的引用块）→
  `<div class="experiment"><div class="experiment-title">实验 N-M ★★：标题</div>…</div>`
- 普通引用块 → `<blockquote>`
- **mermaid 围栏** → `<pre class="mermaid">图源码</pre>`（骨架已含 UMD 初始化；
  渲染后点击可放大，由 site.js 处理）
- **思考题**：每题包成
  `<details class="question"><summary>题干（含星级）</summary><div>参考答案</div></details>`
  ——答案一律取自 `book/reference-answers.md`（技术轨 `## 第 N 章`、产品轨
  `## 第 P{N} 章` 分节）
- 源码引用 `path:line` → `<code>`，若上游有 GitHub 网页则链接到
  `{URL}/blob/{SHA}/path#Lline`（锚定 SHA，不链 main）

## index 章节卡片

```html
<a class="chapter-card" href="chapter1.html">
  <div class="ch-no">第 1 章</div><h3>主题</h3><p>一句话核心</p>
  <div class="ch-meta">实验 4 个 · 🟢 入门</div>
</a>
```

技术轨 meta 行 = `实验 {n} 个 · {难度}`；产品轨 meta 行固定为
`体验实验 {x} 个 · 引用技术实验 {y} 个`（数字可为 0）。

## 内置交互（site.js 自动提供，生成端零工作）

- **灯箱**：图片/信息图/mermaid 点击放大——滚轮**光标锚定**缩放、拖拽平移、
  双指捏合（触屏/触控板）、双击在光标处 2x/复原、−/＋/1:1 按钮 + 实时缩放
  百分比、图注取 `<img alt>`、Esc 或点空白关闭
- **左侧目录**：当前章高亮 + 章内 h2/h3 子目录自动注入、滚动双向跟随且当前
  小节在侧栏自动保持可见、**目录即时筛选框**、移动端抽屉（点击目录项自动
  收起）、初始定位只滚侧栏不惊动正文
- **正文**：代码块复制按钮、标题 ¶ 锚点**点击复制本节链接**（轻提示反馈）、
  思考题一键展开/收起全部
- **全局**：明暗手动切换（记忆偏好）、字号 A−/A＋（记忆）、阅读进度条、
  回到顶部、←/→ 快捷键翻章（依赖 `rel="prev/next"`）

唯一要求：页面按骨架结构生成，`site.js` 已复制到 `site/assets/`。

## 信息图（baoyu-infographic）

- 全书一个 layout×style 组合：main agent 在首次调用前一次性敲定并写入
  book.yaml 的 `infographics` 字段，之后每次调用**显式带 `--no-confirm`**
  （或等效的"直接生成"指令）逐章复用——不能让该 skill 的交互确认卡住无人
  值守的批量流程
- 风格要求：与克莱因蓝主题协调——主色 **#002FA7**，辅色留白/浅灰蓝，
  极简几何类风格优先；调用时明确传入这些颜色与风格约束
- 内容：章首图 = 该章知识结构（论点 + 大节 + 实验对应关系）；
  总览图 = 核心公式 + 全书章节地图
- **产物搬运**：baoyu-infographic 输出在它自己的 outputs 目录，生成后必须
  复制并改名到 `site/assets/infographics/`——技术轨 `ch{N}.{ext}`、产品轨
  `chP{N}.{ext}`、总览 `overview.{ext}`；`<img>` 必须写 `alt`
- **降级**：图像后端不可用或单图生成失败 → 对应页 `{{INFOGRAPHIC}}` 填空串
  并删除外层 `<figure>`，README 注明缺图原因；信息图失败不阻塞发布

## mermaid 主题

骨架中的初始化已配置克莱因蓝（`theme: 'base'` + themeVariables），图统一
渲染在浅色画布卡片上，暗色模式下依然可读——生成时不要在图源码里写任何
`%%{init}%%` 覆盖。

## PDF 生成（必需交付物，目录可跳转）

用 `assets/print.html` 骨架拼全书单文件：封面 → 目录页 → 全部章节
（introduction → 技术轨 → 产品轨），每章外层
`<section class="chapter-body" id="chN">`。要点：

- `{{PRINT_TOC}}`：目录页链接 `<a href="#chN">第 N 章 · 标题</a>` +
  `<a class="toc-l2" href="#chN-secX">小节</a>`，正文标题带相同 id——
  这是 PDF 里可点击跳转的目录
- **双向跳转**：目录页 `<nav class="print-toc">` 骨架已带 `id="toc"`；每章
  `<h1>` 内末尾加 `<a class="back-toc" href="#toc">↩ 目录</a>`，PDF 里从任意
  章一键跳回目录
- 思考题在打印版转为可见块（`div.question-print` > `.q`/`.a`），不用 details
- 章首信息图 `<img>` 原样嵌入
- **长代码行与宽表格**：纸张没有横向滚动条，网页上能滑动的东西在 PDF 里会被
  右侧裁掉。骨架已用 `white-space: pre-wrap` + `table-layout: fixed` 强制折行
  ——不要在生成端覆盖掉；验收时务必翻一页含长代码行的正文确认没有截断

构建命令（先起 http 服务再打印，`--generate-pdf-document-outline` 从
h1/h2 生成侧边书签大纲）：

```bash
cd site && python3 -m http.server 8765 &
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
command -v google-chrome >/dev/null && CHROME=google-chrome   # Linux 回退
"$CHROME" --headless --disable-gpu --no-pdf-header-footer \
  --generate-pdf-document-outline --virtual-time-budget=20000 \
  --print-to-pdf="../<repo名>-book.pdf" http://localhost:8765/print.html
kill %1
```

`--virtual-time-budget` 给 mermaid 渲染留时间。PDF 落在 book 仓库根目录，
README 与 index 的 `{{PDF_FILE}}` 链接指向它。Chrome 不存在时降级：PDF 跳过，
README 注明可用上述命令自行生成，不阻塞发布。

## 验收

```bash
cd site && python3 -m http.server 8765
```

**必须经 http 起站后验收**（骨架用 mermaid UMD 构建，双击 file:// 也能渲染，
但验收一律走 http，避免浏览器差异）。检查项：

1. index 与技术轨/产品轨各至少一个章节页：克莱因蓝主题、信息图、mermaid
   渲染、章间导航、暗色模式不破版
2. **交互抽查**：左侧目录高亮跟随滚动、目录筛选框能过滤章节、点击一张图片
   和一张 mermaid 能放大缩放（滚轮缩放跟随光标）、代码复制按钮生效、明暗
   切换生效、思考题展开
3. **PDF**：打开生成的 PDF，确认侧边书签大纲存在、目录页点击能跳到对应章节、
   章标题的"↩ 目录"能跳回目录页、mermaid 已渲染成图而非源码
4. "mermaid 显示为源码"只有在已通过 http 起站、`assets/vendor/mermaid.min.js`
   缺失**且确认本机离线**时才算可接受降级（README 注明需联网），否则视为验收
   失败；vendor 文件在位时离线也必须渲染成功
