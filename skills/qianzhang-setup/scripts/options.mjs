import { parseArgs } from 'node:util';

export function parseOptions(args) {
  const { values } = parseArgs({ args, options: {
    client: { type: 'string' },
    'base-url': { type: 'string', default: 'http://ai.boyibiotech.com:18800' },
    resume: { type: 'boolean', default: false },
  } });
  if (!['codex', 'claude', 'generic'].includes(values.client)) {
    throw new Error('--client 必须为 codex、claude 或 generic。');
  }
  const url = new URL(values['base-url']);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || url.pathname !== '/') {
    throw new Error('--base-url 必须为不带路径、凭据、查询或片段的 HTTP(S) 源地址。');
  }
  return { client: values.client, base: url.origin, resume: values.resume };
}
