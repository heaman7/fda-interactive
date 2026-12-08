// 檢查工具：喺 1280／700／400 闊開每個頁，檢查冇橫向捲軸、冇 console error，每個闊度截一張圖去 tools/out/。
//
// 第一次用：npm --prefix tools install && npx --prefix tools playwright install chromium
// 用法：   node tools/check.mjs              （檢查根目錄所有 .html 同每個資料夾嘅 index.html）
//          node tools/check.mjs lighting/     （只檢查指定路徑，可以俾幾個）
//
// 頁面經本機 HTTP server 開（同 GitHub Pages 一樣用相對路徑）。Chromium 一律加 --use-angle=swiftshader，WebGL 頁都開到。
// 外部資源（Google Fonts、cdnjs）載唔到只當警告，唔當錯誤；沙盒連唔到係正常。
// 有任何頁有橫向捲軸或者 console error，exit code 係 1。

import { createServer } from 'node:http';
import { readFile, readdir, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('搵唔到 playwright。先行：npm --prefix tools install && npx --prefix tools playwright install chromium');
  process.exit(2);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tools', 'out');
const WIDTHS = [1280, 700, 400];
const HEIGHT = 800;
const SETTLE_MS = 1500;
const SKIP_DIRS = new Set(['.git', 'tools', 'node_modules', 'audio', 'img']);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.mp4': 'video/mp4',
  '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};

// 搵要檢查嘅頁：根目錄 *.html，加每個一層資料夾嘅 index.html
async function defaultPages() {
  const pages = [];
  for (const e of await readdir(ROOT, { withFileTypes: true })) {
    if (e.isFile() && e.name.endsWith('.html')) pages.push(e.name);
    else if (e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith('.')
      && existsSync(path.join(ROOT, e.name, 'index.html'))) pages.push(`${e.name}/`);
  }
  return pages.sort();
}

async function argPages(args) {
  const pages = [];
  for (const a of args) {
    const rel = path.relative(ROOT, path.resolve(a)).split(path.sep).join('/');
    const s = await stat(path.join(ROOT, rel)).catch(() => null);
    if (!s) { console.error(`冇呢個路徑：${a}`); process.exit(2); }
    pages.push(s.isDirectory() ? `${rel.replace(/\/$/, '')}/` : rel);
  }
  return pages;
}

function serve() {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, path.normalize(p));
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('not found');
    }
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

const slug = p => p.replace(/\/$/, '').replace(/[\/.]/g, '_') || 'root';

async function checkPage(browser, base, page) {
  const result = { page, widths: [] };
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: HEIGHT }, deviceScaleFactor: 1 });
    const tab = await ctx.newPage();
    const errors = [], warnings = [];
    const local = u => u.startsWith(base);
    tab.on('console', m => {
      if (m.type() !== 'error') return;
      const loc = m.location()?.url || '';
      // 外部資源載唔到嘅 console error 當警告
      if (/Failed to load resource/.test(m.text()) && loc && !local(loc)) warnings.push(`外部資源：${new URL(loc).host}`);
      else errors.push(m.text());
    });
    tab.on('pageerror', e => errors.push(`JS：${e.message}`));
    tab.on('requestfailed', r => {
      if (local(r.url())) errors.push(`載唔到：${r.url().slice(base.length)}`);
      else warnings.push(`外部資源：${new URL(r.url()).host}`);
    });
    tab.on('response', r => { if (local(r.url()) && r.status() >= 400) errors.push(`${r.status()}：${r.url().slice(base.length)}`); });

    let hscroll = null;
    try {
      await tab.goto(base + page, { waitUntil: 'load', timeout: 45000 });
      await tab.waitForTimeout(SETTLE_MS);
      hscroll = await tab.evaluate(() => {
        const d = document.documentElement;
        const over = Math.max(d.scrollWidth, document.body?.scrollWidth || 0) - d.clientWidth;
        return over > 1 ? over : 0;
      });
      await tab.screenshot({ path: path.join(OUT, `${slug(page)}-${w}.png`) });
    } catch (e) {
      errors.push(`開唔到：${e.message.split('\n')[0]}`);
    }
    result.widths.push({ width: w, hscroll, errors: [...new Set(errors)], warnings: [...new Set(warnings)] });
    await ctx.close();
  }
  return result;
}

const pages = process.argv.length > 2 ? await argPages(process.argv.slice(2)) : await defaultPages();
await mkdir(OUT, { recursive: true });
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

const results = [];
for (const p of pages) {
  process.stderr.write(`檢查 ${p} …\n`);
  results.push(await checkPage(browser, base, p));
}
await browser.close();
server.close();

// 結果：Markdown 表，可以直接貼落 PR
let bad = 0;
const lines = ['| 頁 | ' + WIDTHS.map(w => `${w}px`).join(' | ') + ' |', '|---|' + WIDTHS.map(() => '---').join('|') + '|'];
const notes = [];
for (const r of results) {
  const cells = r.widths.map(x => {
    const probs = [];
    if (x.hscroll) probs.push(`橫向捲軸 +${x.hscroll}px`);
    if (x.errors.length) probs.push(`${x.errors.length} 個 error`);
    if (probs.length) bad++;
    x.errors.forEach(e => notes.push(`- \`${r.page}\` @${x.width}：${e}`));
    return probs.length ? '✗ ' + probs.join('，') : (x.warnings.length ? '✓（外部資源載唔到）' : '✓');
  });
  lines.push(`| \`${r.page}\` | ${cells.join(' | ')} |`);
}
console.log(lines.join('\n'));
if (notes.length) console.log('\n**Errors**\n' + [...new Set(notes)].join('\n'));
const ext = [...new Set(results.flatMap(r => r.widths.flatMap(x => x.warnings)))];
if (ext.length) console.log('\n外部資源載唔到（沙盒網絡限制，唔計錯）：' + ext.map(e => e.replace('外部資源：', '')).join('、'));
console.log(`\n截圖：tools/out/（${results.length} 頁 × ${WIDTHS.length} 個闊度）`);
process.exit(bad ? 1 : 0);
