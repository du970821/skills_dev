# release-changelog

把一段提交区间内的工程改动改写成面向用户的发布变更日志（版式参考 zcode.z.ai/cn/changelog）。skill 自包含、与具体项目无关，可安装到任意仓库或用户目录。

## 安装

```bash
# 仅本仓库使用
cp -r release-changelog <项目>/.agents/skills/

# 全局（所有项目可用）
cp -r release-changelog ~/.agents/skills/
```

随后的会话中即自动发现；也可 `/release-changelog <要求>` 显式调用。

## 使用

对模型说：

- 「帮我生成这个星期的更新日志，版本 2.8.0」
- 「把 v1.2.0 之后的改动整理成 changelog，发外部前给我确认」

## 结构

| 文件 | 作用 |
|---|---|
| `SKILL.md` | 触发描述与六步流程（版本/范围 → 素材 → 归并改写 → 分类 → 输出 → 自检） |
| `references/style.md` | 版式模板、语言红线、术语映射构建方法、通用正反例 |
| `scripts/collect-commits.sh` | 区间提交规范化输出（类型/范围/主题/工单号），纯 git 依赖 |
| `assets/example-changelog.md` | 版式与语言示例（虚构项目） |
