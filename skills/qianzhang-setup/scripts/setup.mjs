import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { parseOptions } from './options.mjs';
import { targets, render, privateWrite } from './config.mjs';

async function loginAndCreate(base, saveKey) {
  const browser = await chromium.launch({ headless: false });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/login`);
    console.log('请在打开的浏览器中自行注册并登录，最多等待 10 分钟。');
    const deadline = Date.now() + 600000;
    let ready = false;
    while (Date.now() < deadline) {
      if (page.isClosed()) throw new Error('浏览器已关闭。');
      if (new URL(page.url()).origin === base) {
        try {
          ready = await page.evaluate(() => Boolean(localStorage.getItem('access_token')) &&
            localStorage.getItem('is_guest') !== 'true');
        } catch {
          ready = false;
        }
        if (ready) break;
      }
      await page.waitForTimeout(500);
    }
    if (!ready) throw new Error('等待登录超时，未创建 Key。');
    const result = await page.evaluate(async () => {
      const response = await fetch('/api/mcp-keys', {
        method: 'POST', redirect: 'error',
        headers: { 'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}` },
        body: JSON.stringify({ name: 'qianzhang-local', remark: '本地技能安装器' }),
      });
      if (!response.ok) return { status: response.status };
      const data = await response.json();
      return { status: response.status, key: data.key };
    });
    if (result.status !== 201 || typeof result.key !== 'string' || !result.key) {
      throw new Error(`创建 Key 失败，HTTP ${result.status}；检查登录与个人 Key 数量。`);
    }
    saveKey(result.key);
    return result.key;
  } finally {
    await browser.close();
  }
}

async function main() {
  const { client, base, resume } = parseOptions(process.argv.slice(2));
  const { config, skill } = targets(client, os.homedir());
  if (fs.existsSync(skill)) throw new Error('调用技能已存在，请检查并复用现有安装。');
  const previous = fs.existsSync(config) ? fs.readFileSync(config, 'utf8') : '';
  render(client, previous, `${base}/mcp`, 'preflight');
  const recovery = path.join(os.homedir(), '.qianzhang/pending-key.json');
  const staging = `${skill}.installing`;
  const temporary = `${config}.qianzhang-new`;
  if (fs.existsSync(staging) || fs.existsSync(temporary)) {
    throw new Error('存在未完成安装文件，请检查后恢复，勿重复创建 Key。');
  }
  let key;
  if (resume) {
    const saved = JSON.parse(fs.readFileSync(recovery, 'utf8'));
    if (saved.base_url !== base || typeof saved.key !== 'string' || !saved.key) {
      throw new Error('恢复文件无效或属于另一个部署地址。');
    }
    key = saved.key;
  } else {
    if (fs.existsSync(recovery)) throw new Error('已有恢复文件，使用 --resume 避免重复创建 Key。');
    if (base.startsWith('http:')) console.log('当前使用 HTTP，登录凭据和 Key 会明文传输。正式分发应使用 HTTPS。');
    key = await loginAndCreate(base, value => privateWrite(recovery, JSON.stringify({ base_url: base, key: value })));
  }
  const source = fileURLToPath(new URL('../assets/qianzhang', import.meta.url));
  fs.cpSync(source, staging, { recursive: true, force: false, errorOnExist: true });
  try {
    privateWrite(temporary, render(client, previous, `${base}/mcp`, key));
    const current = fs.existsSync(config) ? fs.readFileSync(config, 'utf8') : '';
    if (current !== previous) throw new Error('配置被其他进程修改，使用 --resume 重试。');
    if (fs.existsSync(config)) privateWrite(`${config}.qianzhang-backup-${Date.now()}`, previous);
    fs.renameSync(staging, skill);
    try {
      fs.renameSync(temporary, config);
    } catch (error) {
      fs.rmSync(skill, { recursive: true, force: true });
      throw error;
    }
  } finally {
    fs.rmSync(temporary, { force: true });
    fs.rmSync(staging, { recursive: true, force: true });
  }
  console.log(`配置：${config}\n调用技能：${skill}\n凭据恢复文件：${recovery}（勿分享）`);
  console.log(client === 'generic' ? '仅完成导出，请按宿主实际格式导入。' : '已写入配置，重新加载客户端后验证 MCP 工具；尚未验证联通性。');
}

main().catch(() => {
  console.error('安装未完成：请检查参数、已有配置、恢复文件及浏览器/网络。若已创建 Key，勿盲目重复创建；可用 --resume 恢复。');
  process.exitCode = 1;
});
