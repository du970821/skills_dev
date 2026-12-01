---
name: qianzhang
description: 通过已配置的千张 MCP 查询蛋白纯化与天地人和产品资料、进行专项计算、设计纯化方案及 DOE，并保留多轮实验上下文。
---

# 使用千张智能体

从当前客户端已发现的 `qianzhang` MCP 工具调用服务，不假装工具存在。若未配置或鉴权失败，转到 qianzhang-setup 接入流程；不要自行新建 Key。

- 产品规格、说明书、产品选型比较、纯化原理、故障排查、专项计算：`ask_protein_qa(question, session_id)`。
- 完整纯化路线、DOE、工艺优化和放大、已有方案补参修改：`ask_protein_plan(question, session_id)`。
- 仅用户要求清除该任务上下文时调用 `reset_protein_session(session_id)`。

先按工具发现结果读取实际 schema。question 保留用户原始产品名、数字、单位、限制条件和目标，不编造缺失参数。每个新任务生成不含个人信息的 UUID，同任务追问与 QA/Plan 切换复用 session_id；客户端窗口 ID 不会自动传入服务。无法恢复原 ID 时说明上下文缺失。

展示返回的 answer，保留计算数值、证据边界和追问。计算交给千张，不自行补算；产品规格以检索为准，成本使用用户价格。不要把草案当已验证实验结论。

存在 structuredContent 时，同时展示 documents 中说明书名称、product_links 与可用产品 URL。PDF 原件链接需同一 Key 鉴权且通常 1 小时有效；需要下载时通过受信任配置读取凭据，仅向配置的 MCP 同源地址发送 Authorization，禁止跨域重定向携带凭据。不要把 Key 嵌入链接或告诉用户裸链接一定可打开。缺失/null 资源明确说明，不补造链接。

失败、限流、超时如实报告；超时可能已执行，不盲目重复会产生费用的问答调用。
