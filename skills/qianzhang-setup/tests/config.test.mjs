import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import TOML from '@iarna/toml';
import { render, privateWrite, targets } from '../scripts/config.mjs';
import { parseOptions } from '../scripts/options.mjs';

test('preserves other Codex settings and rejects duplicate quoted server', () => {
  const original = 'model = "existing"\n[mcp_servers.other]\nurl = "https://other.test"\n';
  const result = TOML.parse(render('codex', original, 'https://test.test/mcp', 'secret'));
  assert.equal(result.model, 'existing');
  assert.equal(result.mcp_servers.other.url, 'https://other.test');
  assert.equal(result.mcp_servers.qianzhang.http_headers.Authorization, 'Bearer secret');
  assert.throws(() => render('codex', '[mcp_servers."qianzhang"]\nurl="old"', 'new', 'key'));
});
test('preserves Claude configuration and rejects duplicates', () => {
  const output = render('claude', '{"custom":true,"mcpServers":{"other":{}}}', 'url', 'key');
  const result = JSON.parse(output);
  assert.equal(result.custom, true);
  assert.ok(result.mcpServers.other);
  assert.equal(result.mcpServers.qianzhang.type, 'http');
  assert.throws(() => render('claude', output, 'url', 'key'));
});
test('validates origin and client before installing dependencies', () => {
  assert.equal(parseOptions(['--client', 'codex']).base, 'http://ai.boyibiotech.com:18800');
  for (const url of ['file:///tmp/test', 'https://user:pass@test.test', 'https://test.test/path']) {
    assert.throws(() => parseOptions(['--client', 'codex', '--base-url', url]));
  }
  assert.throws(() => parseOptions(['--client', 'unknown']));
  assert.equal(targets('codex', '/home/test', '/custom').config, path.join('/custom', 'config.toml'));
});
test('does not overwrite credentials', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qianzhang-test-'));
  try {
    const filename = path.join(root, 'key.json');
    privateWrite(filename, 'original');
    assert.throws(() => privateWrite(filename, 'replacement'));
    assert.equal(fs.readFileSync(filename, 'utf8'), 'original');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
