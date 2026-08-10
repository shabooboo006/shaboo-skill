# 更新模式：随上游演进增量更新教材

触发条件：目标仓库同级已存在 `<repo名>-book/`（或用户明确说"更新 xxx 的教材"）。
禁止删除重建——已有的实验证据、CHANGELOG 和读者可能做过的笔记都是资产。

## 流程

### 1. 定位差异

```bash
# 进入更新模式前先记录现场，结束后恢复
ORIG=$(git -C <repo> symbolic-ref --short -q HEAD || git -C <repo> rev-parse HEAD)
git -C <repo> status --porcelain    # 非空 → 停下告知用户，不动脏工作区

git -C <repo> fetch origin
OLD=$(grep -m1 'sha:' <repo名>-book/book.yaml | awk '{print $2}')
NEW=$(git -C <repo> ls-remote origin HEAD | cut -f1)   # 不依赖 origin/HEAD 本地引用
git -C <repo> diff --stat $OLD..$NEW
git -C <repo> log --oneline $OLD..$NEW
```

（不用 `yq`——macOS 不自带且两种实现语法不同；`origin/HEAD` 引用在浅克隆/
手工 remote 上常不存在，所以用 `ls-remote`。）差异为空则告知用户"上游无
变化"并结束。

### 2. 映射受影响范围

用 `book.yaml` 的 `chapters[].source_paths`（技术轨）与
`product_chapters[]`（产品轨，含 `depends_on_experiments` 间接依赖）把变更
文件映射到章节：

- 变更文件命中某章 source_paths → 该章标记"待核查"
- 技术实验状态变化 → 依赖它的产品章节（`depends_on_experiments`）连带
  标记"待核查"，`product/evidence-map.md` 同步修订
- 新增大模块 / 重大重构（diff 中新目录、核心文件重写）→ 评估是否需要**新增
  章节**或改大纲，此时先向用户呈现变更摘要与修订建议（用户授权全自主时自行决策）
- 未命中任何映射的小变更（typo、CI、依赖升级）→ 记入 CHANGELOG 即可

### 3. 实验回归（并行）

**实验就是教材的回归测试。** 先 `git -C <repo> checkout --detach $NEW`
（工作区必须干净，见步骤 1；全部结束后 `git checkout $ORIG` 恢复原分支），
并行 subagent 重跑所有"待核查"章节的 ✅ 实验：

- 实验仍通过 → 该章论断大概率仍成立，只需核对源码走读的 `file:line` 是否漂移
- 实验失败/输出变化 → 定位是上游行为变化还是接口变化，修订正文论断、实验代码
  与 LEDGER（记录"旧版行为 → 新版行为"，注明两个 SHA）

### 4. 修订与封版

1. 并行 subagent 修订受影响章节正文、labs、对应 HTML 页；main agent 收敛
   （术语、交叉引用、编号不变）
2. 更新 `book.yaml` 的 `upstream.sha` 为 NEW；`README.md` 中的锚点同步
3. **全站深链换锚**：源码链接锚定 SHA，未受影响章节也指着 OLD——对 book/、
   product/、site/ 全量执行 `blob/$OLD` → `blob/$NEW` 替换（受影响章节的
   行号已在步骤 1 人工核对，未受影响章节抽 2 处点开确认行号未漂移）
4. `CHANGELOG.md` 追加条目：日期、`OLD..NEW`、受影响章节、行为变化摘要
5. 章节结构有变时同步 LEARNING.md 与 site/index.html
6. 恢复目标仓库原分支（`git checkout $ORIG`）；git commit（信息含
   `OLD..NEW`）并 `git push`

## CHANGELOG 条目格式

```markdown
## 2026-08-04 · 上游 abc1234..def5678
- 第 3 章：`core/scheduler.py` 重构为异步接口，实验 3-2 改用新 API 重跑通过，
  正文 3.2 节同步修订
- 第 5 章：实验 5-1 输出数值变化（缓存默认开启），台账已更新，结论不变
- 其余变更为文档与 CI，不影响正文
```

## 注意

- 更新期间目标仓库同样只读；插桩改动跑完还原
- 一次更新只锚定一个新 SHA，不追踪中间提交
- 若上游变化大到教材主线（核心公式）失效，向用户提议大版本重写而不是硬改
