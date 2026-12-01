---
name: qianzhang-setup
description: 首次接入千张智能体时，打开网站让用户注册登录，创建个人 MCP Key，配置客户端并安装后续调用技能。适用于 Codex、Claude Code；其他客户端提供配置导出与能力检查。
---

# 千张接入

用户请求接入即授权本次创建个人 Key 和安装本地配置。不要替用户注册、填写密码或读取日常浏览器的已有凭据。服务名称统一使用 `qianzhang`。

先确认宿主客户端。需要 Node.js 20+、npm、网络和本地桌面环境。安装入口自动执行 npm ci（使用锁文件且禁用依赖安装脚本）并下载 Playwright Chromium，依赖只放在技能目录。Linux 缺浏览器系统库时按实际错误处理，不自动提权。运行安装器会打开独立、临时浏览器，用户自行完成验证码、注册及登录；保持进程运行，不能替用户完成身份验证。远程容器或纯网页宿主不能操作用户本机时，将命令交给用户在本机执行。

从 GitHub 接入时，将 https://github.com/du970821/skills_dev.git 下载或克隆到未占用的本地目录，读取 `qianzhang-setup/SKILL.md`，不要仅下载此单个文件；安装器需要同目录 package.json、package-lock.json、scripts 和 assets。保留下载目录便于恢复安装。

在本技能目录执行：

```bash
node scripts/install.mjs --client codex
node scripts/install.mjs --client claude
```

默认登录地址为 `http://ai.boyibiotech.com:18800/login`，MCP 为同源 `/mcp`。这是 HTTP 明文传输，登录凭据与 Key 会在网络上以明文传输；在开始前直接告知这一实际限制，正式分发应改为已验证的 HTTPS 地址。可用 `--base-url` 设置部署地址；不要把其他域名的 Key 混用。项目页面中的 `https://www.1000papers.com/mcp` 尚未证实与此登录环境共享账户和 Key，不自行替换。

安装器在浏览器内使用当前登录令牌请求 `POST /api/mcp-keys`，不把 session 交给模型。Key 只存本地配置和受限恢复文件，不打印。失败不要盲目重跑创建：检查安装器提示的恢复文件，通过 `--resume` 继续本地安装；达到 5 把上限时让用户在个人中心管理旧 Key，不自动删除。

WorkBuddy、豆包及其他客户端使用 `--client generic` 导出标准 MCP 信息与调用技能。根据用户实际版本的官方说明/现有配置确认远程 Streamable HTTP、Bearer Header、技能安装目录后，再完成导入。未核实格式不得写猜测路径；没有本地技能或 MCP 功能的版本不能承诺一键安装。导出成功只代表文件生成。

已有同名 MCP 或调用技能时安装器拒绝覆盖。检查是否可直接复用；需要替换时保留备份、明确目标后再处理，不重复创建 Key。

Codex 配置使用 TOML 解析器更新，会保留其他设置的值，格式和注释可能改变；原文件先备份。恢复文件可通过不同 --client 配合 --resume 为另一客户端复用同一 Key，确认全部目标可用后可自行删除。Windows 凭据文件继承用户目录 ACL。

配置成功后重新加载客户端，在 MCP 工具列表确认 `ask_protein_qa`、`ask_protein_plan`、`reset_protein_session`。必要时使用用户实际问题验证；只落盘不能报告联通成功。下次用 `$qianzhang`（或宿主技能选择入口）调用。不要把 Key、access_token、refresh_token 放进聊天、截图、命令参数或版本库。
