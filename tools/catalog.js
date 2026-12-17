const { chromium } = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');

async function catalog(output) {
  const root = path.resolve('storybook-static');
  const entries = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'index.json'))).entries);
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 680 } });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.resolve(root, '.' + url.pathname);
      if (url.origin !== 'http://localhost' || !file.startsWith(root + path.sep) || !fs.existsSync(file)) {
        return route.abort();
      }
      return route.fulfill({ path: file });
    });
    const show = async (id, args = '') => {
      await page.goto('http://localhost/iframe.html?viewMode=story&id=vitron-' + id + '&args=' + args);
      try {
        await page.locator('.catalog > section > :first-child').waitFor({ state: 'attached' });
      } catch (e) {
        throw Error(id + ' ' + (await page.locator('body').innerText()).slice(0, 540) + errors);
      }
    };
    const coverage = {
      'actions--button': 'vui-button', 'actions--sizes': 'vui-button', 'actions--dialog': 'vui-dialog',
      'feedback--alert': 'vui-alert', 'feedback--badge': 'vui-badge', 'feedback--spinner': 'vui-spinner',
      'feedback--progress': 'vui-progress', 'forms--input': 'vui-input', 'forms--checkbox': 'vui-checkbox',
      'forms--radio': 'vui-radio', 'forms--switch': 'vui-switch', 'forms--select': 'select.vui-select',
      'forms--textarea': 'textarea.vui-textarea', 'layout--card': 'vui-card',
      'layout--glass-filter': 'vui-glass-filter', 'layout--tabs': 'vui-tabs', 'layout--accordion': 'vui-accordion',
    };
    fs.mkdirSync(output, { recursive: true });
    const shot = name => page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled', fullPage: true });
    for (const [id, selector] of Object.entries(coverage)) {
      assert(entries.includes('vitron-' + id), id);
      for (const theme of ['dark', 'light']) {
        await show(id, 'theme:' + theme + ';surface:solid');
        assert(await page.locator('.catalog.vui-' + theme).count(), theme);
        assert(await page.locator(selector).count(), selector);
        if (id === 'actions--dialog') {
          await page.getByRole('button', { name: 'Open dialog' }).click();
          await page.getByRole('dialog').waitFor();
        }
        if (id === 'feedback--badge' || id === 'feedback--alert') {
          const ratios = await page.locator('vui-badge, .marker').evaluateAll(elements => {
            const light = color => color.match(/[\d.]+/g).slice(0, 3).reduce((total, value, i) => {
              const x = Number(value) / 255;
              return total + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
            }, .05);
            return elements.map(el => {
              const css = getComputedStyle(el);
              const ratio = light(css.color) / light(css.backgroundColor);
              return Math.max(ratio, 1 / ratio);
            });
          });
          assert(ratios.length >= 4 && ratios.every(ratio => ratio >= 4.5), id + ' ' + theme + ' ' + ratios);
        }
        await shot(id + '-' + theme);
      }
    }
    await show('actions--button');
    const primary = page.getByRole('button', { name: 'Save changes' });
    await page.keyboard.press('Tab');
    await primary.focus();
    assert(await primary.evaluate(el => el.matches(':focus-visible')));
    await shot('button-focus');
    await primary.hover();
    await shot('button-hover');
    await page.mouse.down();
    assert(await primary.evaluate(el => el.matches(':active')));
    await shot('button-active');
    await page.mouse.up();
    assert.deepEqual(errors, []);
    console.log('Verified', Object.keys(coverage).length, 'stories in both themes and button interaction states');
  } finally {
    await browser.close();
  }
}

module.exports = catalog;
