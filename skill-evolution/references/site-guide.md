# HTML 阅读站与 PDF 生成规范

> 目录：五种页面与骨架 · 占位符 · 左侧目录 · 内置交互 · markdown→HTML 转换 ·
> 信息图 · PDF 生成 · 验收

多页静态站，五种页面：

| 页面 | 文件 | 骨架 |
|---|---|---|
| 总览 | `site/index.html` | `assets/index.html` |
| 导读 | `site/guide.html` | `assets/page.html` |
| 编年史 | `site/skill-{skill名}.html` | `assets/page.html` |
| 战法 | `site/practice-{主题}.html`；总表 `practice-index.html`（末尾接 SOURCES 信源名单） | `assets/page.html` |
| 每期报告 | `site/report-{YYYY-MM-DD}.html` | `assets/page.html` |
| PDF 源 | `site/print.html`（全集单文件） | `assets/print.html` |

`assets/style.css` 与 `assets/site.js` **原样复制**到 `site/assets/`——克莱因蓝
主题与交互行为是产品标识，不现场改配色、不改脚本。

## 占位符

| 占位符 | 填入内容 |
|---|---|
| `{{TITLE}}` | 页标题（index/print 为"{仓库名} 演化追踪"） |
| `{{SITE_TITLE}}` | 站名（page.html 导航栏用，= index 的 TITLE） |
| `{{SIDEBAR}}` | 左侧站内目录（写法见下节，所有内容页相同） |
| `{{INFOGRAPHIC}}` | 信息图 `<img>`；无图时填空串并删除外层 `<figure>` |
| `{{CONTENT}}` | 正文转换后的 HTML |
| `{{PREV}}` / `{{NEXT}}` | 报告页的上一期/下一期 `<a>`，**必须带 `rel="prev"`/`rel="next"`**（←/→ 快捷键依赖）；无则填空串（CSS 已隐藏空项） |
| `{{TAGLINE}}` | 一句话：为什么迭代史值得学（index 与 print） |
| `{{TIMELINE_ITEMS}}` / `{{SKILL_CARDS}}` / `{{PRACTICE_CARDS}}` | （仅 index）时间线条目 / skill 卡片 / 战法卡片，三种写法都在骨架尾部注释里 |
| `{{UPSTREAM_META}}` | （仅 index）`{owner}/{repo} · 锚点 {短SHA} · 第 {n} 期` |
| `{{PDF_FILE}}` | （仅 index）PDF 相对路径，如 `../<repo名>-evolution.pdf` |
| `{{UPSTREAM_SHA}}` / `{{DATE}}` / `{{PRINT_TOC}}` / `{{PRINT_CONTENT}}` | （仅 print.html）锚点 / 生成日期 / 目录 / 全集正文 |

## 左侧目录（{{SIDEBAR}}）

所有内容页填入**同一份**站内目录；当前页高亮、页内 h2/h3 小节子目录与滚动
跟随由 site.js 在浏览器端自动完成，生成时不用管：

顺序固定：总览 → 导读 → 战法 → 编年史 → 报告（报告倒序，最新在上）。

```html
<a class="toc-ch" href="index.html">🏠 总览</a>
<a class="toc-ch" href="guide.html">📖 前置导读</a>
<div class="toc-track">🎯 战法 playbook</div>
<a class="toc-ch" href="practice-index.html">总表</a>
<a class="toc-ch" href="practice-触发与命名.html">触发与命名</a>
<div class="toc-track">📦 skill 编年史</div>
<a class="toc-ch" href="skill-wayfinder.html">wayfinder</a>
<div class="toc-track">📅 追踪报告</div>
<a class="toc-ch" href="report-2026-08-04.html">2026-08-04 · 第 1 期</a>
```

## 内置交互（site.js 自动提供，生成端零工作）

图片/信息图/mermaid 点击放大（滚轮缩放、拖拽平移、双击 2x、Esc 关闭）、
左侧目录滚动跟随、代码块复制按钮、明暗手动切换（记忆偏好）、字号 A−/A＋、
阅读进度条、回到顶部、←/→ 快捷键翻期。唯一要求：页面按骨架结构生成，
`site.js` 已复制到 `site/assets/`。

## markdown → HTML 转换规则

- **转义是默认**：所有来自上游或 X 的文本（commit message、PR 标题、帖文、
  skill 名、diff 片段）一律 HTML 转义后再放进页面——一条含
  `<img onerror=…>` 的帖子或 commit message 不转义就是本地 XSS。只有生成器
  自己产出的结构标签例外
- `##` → `<h2 id="锚点">`（id 供侧栏与 PDF 跳转）；代码块 → `<pre><code>`
- **mermaid 围栏**（timeline/gitGraph）→ `<pre class="mermaid">`，内容先校验
  只含 mermaid 语法（不含 `<script`/HTML 标签）；不写 `%%{init}%%`
- 五要素条目的 `### 日期 · SHA · 标题` → 包成
  `<div class="iteration"><div class="iteration-head">…</div>…</div>` 卡片
- **战法条目**的 `### {主张}` → 复用同一张 `.iteration` 卡片，出处级别渲染成
  head 里的 `<span class="badge">官方</span>`（"官方"与"作者明说"用
  `badge filled`，"推测"用普通 `badge`）——样式全部现成，不新增 CSS
- X 与网页摘录的引用块 → `<blockquote class="x-quote">`，后附出处链接
- commit/PR 引用链接到上游 `{URL}/commit/{SHA}`、`{URL}/pull/{num}`
- mermaid 库尽量本地化：汇编时下载
  `https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js` 到
  `site/assets/vendor/mermaid.min.js`，并把 page.html 与 print.html 的
  script src 改为该相对路径（离线可用、免供应链风险）；下载失败保留 CDN
  并在 README 注明需联网

## 信息图（baoyu-infographic）

- 全库一个 layout×style 组合（首次调用前敲定并写入 watch.yaml
  `infographics`，之后每次调用显式带 `--no-confirm` 复用，不让交互确认卡住
  批量流程）；主色 **#002FA7**、留白/浅灰蓝辅色、极简几何风格优先，调用时
  显式传入这些约束
- 内容：index 总览图 = 追踪对象全景（skill 地图 + 演化模式频次）；每期
  报告图 = 本期速览（受影响 skill + 关键事件）
- 产物从 baoyu-infographic 的 outputs 目录复制改名到
  `site/assets/infographics/`：`overview.{ext}`、`report-{YYYY-MM-DD}.{ext}`；
  `<img>` 必须写 `alt`
- 降级：生成失败 → `{{INFOGRAPHIC}}` 填空串并删除外层 `<figure>`，README
  注明缺图原因，不阻塞发布

## PDF 生成（必需交付物，目录可跳转）

用 `assets/print.html` 骨架拼全集单文件：封面 → 目录页 → **导读** → 总览
（演化模式总结）→ **战法 playbook** → 各 skill 编年史 → 各期报告，与左侧
目录同序；每个部分外层 `<section class="chapter-body" id="{锚}">`。要点：

- `{{PRINT_TOC}}`：目录页链接 `<a href="#{锚}">{标题}</a>` +
  `<a class="toc-l2" href="#{锚}-secX">{小节}</a>`，正文标题带相同 id——
  这是 PDF 里可点击跳转的目录；分组标签用 `<div class="toc-track-label">`
- 编年史/报告正文与站内页共用同一份转换结果（含 iteration 卡片与 mermaid）

构建命令（先起 http 服务再打印，`--generate-pdf-document-outline` 从
h1/h2 生成侧边书签大纲，`--virtual-time-budget` 给 mermaid 渲染留时间）：

```bash
cd site && python3 -m http.server 8765 &
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
command -v google-chrome >/dev/null && CHROME=google-chrome   # Linux 回退
"$CHROME" --headless --disable-gpu --no-pdf-header-footer \
  --generate-pdf-document-outline --virtual-time-budget=20000 \
  --print-to-pdf="../<repo名>-evolution.pdf" http://localhost:8765/print.html
kill %1
```

PDF 落在 evolution 仓库根目录；README 与 index 的 `{{PDF_FILE}}` 指向它。
每期追踪运行后**重建 PDF**（内容是累积全集）。Chrome 不存在时降级：PDF
跳过，README 注明可用上述命令自行生成，不阻塞发布。

## 验收

```bash
cd site && python3 -m http.server 8765
```

必须经 http 起站后验收。检查项：

1. index + 导读页 + 一个战法页 + 一个演化页 + 一个报告页：克莱因蓝主题、
   信息图、mermaid 渲染、明暗模式不破版；战法页的出处 badge 与外链可点
2. **交互抽查**：左侧目录高亮跟随滚动、点击一张图片和一张 mermaid 能放大
   缩放、代码复制生效、明暗切换生效、报告页 ←/→ 翻期
3. **PDF**：打开生成的 PDF，确认侧边书签大纲存在、目录页点击能跳转、
   mermaid 已渲染成图而非源码
4. "mermaid 显示为源码"只有在已通过 http 起站且确认本机离线时才算可接受
   降级（README 注明需联网），否则视为验收失败
