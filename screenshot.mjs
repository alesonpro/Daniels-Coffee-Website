import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CHROME_PATH = 'C:/Users/rolfa/.cache/puppeteer/chrome/win64-146.0.7680.153/chrome-win64/chrome.exe';
const OUTPUT_DIR = path.join(__dirname, 'temporary screenshots');

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Auto-increment filename
function getNextFilename() {
  const files = fs.existsSync(OUTPUT_DIR)
    ? fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.png'))
    : [];
  let max = 0;
  for (const f of files) {
    const match = f.match(/^screenshot-(\d+)/);
    if (match) max = Math.max(max, parseInt(match[1]));
  }
  const n = max + 1;
  const suffix = label ? `-${label}` : '';
  return path.join(OUTPUT_DIR, `screenshot-${n}${suffix}.png`);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

  // Force all reveal elements visible for screenshot
  await page.evaluate(() => {
    document.querySelectorAll('.will-reveal').forEach(el => {
      el.classList.add('visible');
    });
  });
  await new Promise(r => setTimeout(r, 300));

  const outPath = getNextFilename();
  await page.screenshot({ path: outPath, fullPage: true });
  console.log(`Screenshot saved: ${outPath}`);

  await browser.close();
})();
