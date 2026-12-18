const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { version } = require('../projects/vitron-ui/package.json');
const dir = 'dist/preview-' + version;

// Sample the composite underneath the text without changing layout or hiding the glass.
async function sample(page, selector, file) {
  const field = page.locator(selector).first();
  await field.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const region = await field.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const box = range.getBoundingClientRect();
    return { color: getComputedStyle(el).color, clip: { x: Math.floor(box.x), y: Math.floor(box.y),
      width: Math.ceil(box.width), height: Math.ceil(box.height) } };
  });
  assert(region.clip.width && region.clip.height, selector);
  if (file) await page.screenshot({ path: file });
  const hide = await page.addStyleTag({ content: selector + ' { -webkit-text-fill-color: transparent !important; }' });
  const pixels = await page.screenshot({ clip: region.clip });
  await hide.evaluate(el => el.remove());
  return page.evaluate(async ({ color, image }) => {
    const source = new Image();
    source.src = 'data:image/png;base64,' + image;
    await source.decode();
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const luminance = rgb => rgb.reduce((y, component, i) => {
      const v = component / 255;
      return y + [0.2126, 0.7152, 0.0722][i] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    }, .05);
    if (!/^rgb\(\d+, \d+, \d+\)$/.test(color)) throw Error('Expected opaque sRGB text, got ' + color);
    const text = luminance(color.match(/\d+/g).map(Number));
    let min = 21;
    for (let i = 0; i < pixels.length; i += 4) {
      const bg = luminance(pixels.slice(i, i + 3));
      min = Math.min(min, Math.max(text, bg) / Math.min(text, bg));
    }
    return min;
  }, { color: region.color, image: pixels.toString('base64') });
}

async function run() {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    const report = [];
    for (const width of [1280, 640, 320]) {
      await page.setViewportSize({ width, height: Math.round(width * 900 / 1280) });
      await page.goto(pathToFileURL(dir + '/index.html').href);
      await page.locator('.login input').first().waitFor();
      for (const theme of ['dark', 'light']) {
        if (theme === 'light') await page.getByRole('button', { name: 'Light mode' }).click();
        for (const mode of ['liquid', 'glass', 'translucent', 'solid']) {
          await page.getByRole('combobox', { name: 'Surface' }).selectOption(mode);
          await page.locator('main[data-vui-mode="' + mode + '"]').waitFor();
          const key = theme + '-' + mode + (width === 1280 ? '' : '-' + width);
          const row = { key };
          if (theme === 'dark') row.email = await sample(page, '.login label');
          row.label = await sample(page, 'label[for="project-name"]');
          row.tab = await sample(page, '[role="tab"][aria-selected="true"]', dir + '/contrast-' + key + '.png');
          row.hint = await sample(page, '#invite-email-hint');
          report.push(row);
          console.log(key, Object.entries(row).slice(1).map(([k, n]) => k + ' ' + n.toFixed(2)).join(', '));
        }
      }
    }
    fs.writeFileSync(dir + '/contrast.json', JSON.stringify({ version, browser: browser.version(), report }, null, 2));
    for (const { key, ...samples } of report) {
      for (const [name, value] of Object.entries(samples)) {
        assert(value >= 4.5, key + ' ' + name + ' contrast below 4.5 (' + value + ')');
      }
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
