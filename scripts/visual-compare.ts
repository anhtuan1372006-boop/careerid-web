import fs from 'node:fs';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

interface CompareTarget {
  name: string;
  refRel: string;
  route: string;
  loggedIn: boolean;
  mobile?: boolean;
}

const TARGETS: CompareTarget[] = [
  { name: '01-Trang-chu', refRel: 'PC/01-Trang-chu.png', route: '/?qa=1', loggedIn: false },
  { name: '02-Thu-vien-mau-CV', refRel: 'PC/02-Thu-vien-mau-CV.png', route: '/mau-cv', loggedIn: false },
  { name: '03-Chi-tiet-mau-Hanh-trinh', refRel: 'PC/03-Chi-tiet-mau-Hanh-trinh.png', route: '/mau-cv/hanh-trinh', loggedIn: false },
  { name: '04-Bat-dau-tao-CV', refRel: 'PC/04-Bat-dau-tao-CV.png', route: '/tao-cv', loggedIn: false },
  { name: '05-Trinh-chinh-sua-CV', refRel: 'PC/05-Trinh-chinh-sua-CV.png', route: '/cv/demo-cv-hanh-trinh/chinh-sua', loggedIn: false },
  { name: '06-Xem-truoc-va-tai-CV', refRel: 'PC/06-Xem-truoc-va-tai-CV.png', route: '/cv/demo-cv-hanh-trinh/xem-truoc', loggedIn: true },
  { name: '07-CV-cua-toi', refRel: 'PC/07-CV-cua-toi.png', route: '/cv-cua-toi', loggedIn: true },
  { name: '08-Dang-nhap', refRel: 'PC/08-Dang-nhap.png', route: '/dang-nhap', loggedIn: false },
  { name: '09-Tao-tai-khoan', refRel: 'PC/09-Tao-tai-khoan.png', route: '/dang-ky', loggedIn: false },
  { name: '10-Quen-mat-khau', refRel: 'PC/10-Quen-mat-khau.png', route: '/quen-mat-khau', loggedIn: false },
  { name: '11-Tai-khoan', refRel: 'PC/11-Tai-khoan.png', route: '/tai-khoan', loggedIn: true },
  { name: '12-Huong-dan-viet-CV', refRel: 'PC/12-Huong-dan-viet-CV.png', route: '/huong-dan', loggedIn: false },
  { name: '13-Bai-huong-dan', refRel: 'PC/13-Bai-huong-dan.png', route: '/huong-dan/viet-phan-kinh-nghiem', loggedIn: false },
  { name: '14-Blog-CareerID', refRel: 'PC/14-Blog-CareerID.png', route: '/blog', loggedIn: false },
  { name: '15-Bai-viet-blog', refRel: 'PC/15-Bai-viet-blog.png', route: '/blog/dua-du-an-vao-cv', loggedIn: false },
  { name: 'Mobile-01-Trang-chu', refRel: 'Dien-thoai/01-Trang-chu.png', route: '/?qa=1', loggedIn: false, mobile: true },
  { name: 'Mobile-02-Chinh-sua-CV', refRel: 'Dien-thoai/02-Chinh-sua-CV.png', route: '/cv/demo-cv-hanh-trinh/chinh-sua', loggedIn: false, mobile: true },
];

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'design-reference');
const QA_DIR = path.join(ROOT, 'qa');
const SIDE_DIR = path.join(QA_DIR, 'side-by-side');
const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function resizePngBilinear(src: PNG, targetWidth: number, targetHeight: number): PNG {
  const dst = new PNG({ width: targetWidth, height: targetHeight });
  const scaleX = src.width / targetWidth;
  // Preserve aspect ratio by scaling height proportionally, then cropping or cream-padding to targetHeight
  const scaledNaturalHeight = Math.round(src.height / scaleX);

  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const dstIdx = (y * targetWidth + x) * 4;
      if (y >= scaledNaturalHeight) {
        // Warm cream padding if web page is shorter than ref
        dst.data[dstIdx] = 251;
        dst.data[dstIdx + 1] = 243;
        dst.data[dstIdx + 2] = 236;
        dst.data[dstIdx + 3] = 255;
        continue;
      }
      const sx = Math.min(src.width - 1, Math.floor(x * scaleX));
      const sy = Math.min(src.height - 1, Math.floor(y * scaleX));
      const srcIdx = (sy * src.width + sx) * 4;
      dst.data[dstIdx] = src.data[srcIdx];
      dst.data[dstIdx + 1] = src.data[srcIdx + 1];
      dst.data[dstIdx + 2] = src.data[srcIdx + 2];
      dst.data[dstIdx + 3] = 255;
    }
  }
  return dst;
}

function makeSideBySide(refPng: PNG, webPng: PNG, diffPng: PNG): PNG {
  const w = refPng.width;
  const h = refPng.height;
  const gap = 8;
  const out = new PNG({ width: w * 3 + gap * 2, height: h });

  // Fill divider gaps with dark slate
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = 40;
    out.data[i + 1] = 48;
    out.data[i + 2] = 52;
    out.data[i + 3] = 255;
  }

  const blit = (src: PNG, offsetX: number) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const s = (y * w + x) * 4;
        const d = (y * out.width + (x + offsetX)) * 4;
        out.data[d] = src.data[s];
        out.data[d + 1] = src.data[s + 1];
        out.data[d + 2] = src.data[s + 2];
        out.data[d + 3] = 255;
      }
    }
  };

  blit(refPng, 0);
  blit(webPng, w + gap);
  blit(diffPng, (w + gap) * 2);
  return out;
}

async function waitForServer(url: string, timeoutMs = 25000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms`);
}

function findSystemChromium(): string | undefined {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return undefined;
  const pwDir = path.join(localAppData, 'ms-playwright');
  if (!fs.existsSync(pwDir)) return undefined;
  const entries = fs.readdirSync(pwDir).filter((d) => d.startsWith('chromium-')).sort().reverse();
  for (const entry of entries) {
    const candidate = path.join(pwDir, entry, 'chrome-win64', 'chrome.exe');
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

async function main() {
  fs.mkdirSync(SIDE_DIR, { recursive: true });

  const server: ChildProcess = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'pipe', shell: process.platform === 'win32' },
  );

  const consoleErrors: string[] = [];
  const results: Array<{ name: string; route: string; diffPct: number; size: string }> = [];

  try {
    await waitForServer(BASE_URL);
    const executablePath = findSystemChromium();
    const browser = await chromium.launch({ headless: true, executablePath });

    const captureWithContext = async (loggedIn: boolean) => {
      const ctx = await browser.newContext({
        viewport: { width: 1536, height: 1024 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
      });
      const page = await ctx.newPage();
      page.on('pageerror', (err) => consoleErrors.push(`[pageerror] ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(`[console.error] ${msg.text()}`);
      });

      if (loggedIn) {
        await page.goto(`${BASE_URL}/dang-nhap`, { waitUntil: 'networkidle' });
        await page.fill('#login-email', 'nga.ho@example.com');
        await page.fill('#login-password', 'Demo@123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/\/cv-cua-toi/, { timeout: 15000 });
        await page.waitForTimeout(400);
      }

      const items = TARGETS.filter((t) => t.loggedIn === loggedIn);
      for (const item of items) {
        if (item.mobile) {
          await page.setViewportSize({ width: 430, height: 932 });
        } else {
          await page.setViewportSize({ width: 1536, height: 1024 });
        }

        await page.goto(`${BASE_URL}${item.route}`, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          if (document.fonts) await document.fonts.ready;
          const imgs = Array.from(document.querySelectorAll('img'));
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                  }),
            ),
          );
        });
        await page.waitForTimeout(450);

        // Hide footer during mobile fullPage screenshot so mobile page height aligns cleanly with reference
        if (item.mobile) {
          await page.addStyleTag({ content: 'footer { display: none !important; }' });
        }

        const rawBuf = await page.screenshot({
          fullPage: Boolean(item.mobile),
        });

        const refPath = path.join(REF_DIR, item.refRel);
        const refPng = PNG.sync.read(fs.readFileSync(refPath));
        const rawWebPng = PNG.sync.read(rawBuf);
        const webPng =
          rawWebPng.width === refPng.width && rawWebPng.height === refPng.height
            ? rawWebPng
            : resizePngBilinear(rawWebPng, refPng.width, refPng.height);

        const diffPng = new PNG({ width: refPng.width, height: refPng.height });
        const diffPixels = pixelmatch(
          refPng.data,
          webPng.data,
          diffPng.data,
          refPng.width,
          refPng.height,
          { threshold: 0.16, includeAA: false },
        );
        const totalPixels = refPng.width * refPng.height;
        const diffPct = Number(((diffPixels / totalPixels) * 100).toFixed(2));

        const sbs = makeSideBySide(refPng, webPng, diffPng);
        fs.writeFileSync(path.join(SIDE_DIR, `${item.name}.png`), PNG.sync.write(sbs));

        results.push({
          name: item.name,
          route: item.route,
          diffPct,
          size: `${refPng.width}×${refPng.height}`,
        });
        console.log(`${item.name.padEnd(28)} ${String(diffPct).padStart(6)}% diff  (${item.route})`);
      }

      await ctx.close();
    };

    await captureWithContext(false);
    await captureWithContext(true);
    await browser.close();

    // Sort results back into original order
    const orderMap = new Map(TARGETS.map((t, i) => [t.name, i]));
    results.sort((a, b) => (orderMap.get(a.name) ?? 99) - (orderMap.get(b.name) ?? 99));

    const avg = (results.reduce((sum, r) => sum + r.diffPct, 0) / results.length).toFixed(2);
    const mdLines = [
      '# CareerID Visual QA Report',
      '',
      `Generated at: ${new Date().toISOString()}`,
      `Average pixel diff across ${results.length} pages: **${avg}%**`,
      `Console/Page errors detected: **${consoleErrors.length}**`,
      '',
      '| Trang | Route | Kích thước | % Khác biệt | Side-by-side |',
      '|---|---|---|---:|---|',
      ...results.map(
        (r) => `| ${r.name} | \`${r.route}\` | ${r.size} | ${r.diffPct}% | \`qa/side-by-side/${r.name}.png\` |`,
      ),
      '',
    ];

    if (consoleErrors.length > 0) {
      mdLines.push('## Console Errors', '', ...consoleErrors.map((e) => `- ${e}`), '');
    }

    fs.writeFileSync(path.join(QA_DIR, 'report.md'), mdLines.join('\n'), 'utf-8');
    console.log(`\nVisual QA report saved to qa/report.md (avg diff: ${avg}%, errors: ${consoleErrors.length})`);
  } finally {
    if (process.platform === 'win32' && server.pid) {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      server.kill();
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
