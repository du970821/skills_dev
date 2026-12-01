import fs from 'node:fs';
import path from 'node:path';
import TOML from '@iarna/toml';

export function targets(client, home, codexHome = process.env.CODEX_HOME) {
  if (client === 'codex') {
    const root = codexHome || path.join(home, '.codex');
    return { config: path.join(root, 'config.toml'), skill: path.join(root, 'skills/qianzhang') };
  }
  if (client === 'claude') {
    return { config: path.join(home, '.claude.json'), skill: path.join(home, '.claude/skills/qianzhang') };
  }
  const root = path.join(home, '.qianzhang/export');
  return { config: path.join(root, 'mcp.json'), skill: path.join(root, 'qianzhang') };
}

export function render(client, previous, url, key) {
  const data = client === 'codex' ? TOML.parse(previous) : JSON.parse(previous || '{}');
  const section = client === 'codex' ? 'mcp_servers' : 'mcpServers';
  if (data[section]?.qianzhang) throw new Error('同名 MCP 已存在，请检查并复用现有配置。');
  if (client === 'codex') {
    data.mcp_servers ??= {};
    data.mcp_servers.qianzhang = { url, http_headers: { Authorization: `Bearer ${key}` } };
    return TOML.stringify(data);
  }
  data.mcpServers ??= {};
  data.mcpServers.qianzhang = { type: 'http', url, headers: { Authorization: `Bearer ${key}` } };
  return JSON.stringify(data, null, 2) + '\n';
}

export function privateWrite(filename, text) {
  fs.mkdirSync(path.dirname(filename), { recursive: true, mode: 0o700 });
  fs.writeFileSync(filename, text, { flag: 'wx', mode: 0o600 });
}
