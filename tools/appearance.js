const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const fs = require('node:fs');

module.exports = async function appearance(file, dir) {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(6000);
    await page.goto(pathToFileURL(file).href);
    const panel = page.locator('.appearance');
    const sample = panel.getByLabel('Project title');
    const save = name => panel.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' });
    const size = () => sample.evaluate(el => el.getBoundingClientRect().height);
    const density = label => panel.getByText(label, { exact: true }).click();
    const regular = await size();
    await sample.fill('Draft 01');
    await density('Compact');
    assert(await size() < regular);
    await density('Spacious');
    assert(await size() > regular);
    await panel.getByRole('slider').press('End');
    const radius = () => panel.locator('.vitron-card').evaluate(el => getComputedStyle(el).borderTopLeftRadius);
    const tabs = page.getByRole('tablist');
    const selectedRadius = () => tabs.getByRole('tab', { selected: true })
      .evaluate(el => getComputedStyle(el).borderTopLeftRadius);
    assert.equal(await radius(), '24px');
    assert.equal(await selectedRadius(), '20px');
    await save('spacious');
    await tabs.screenshot({ path: dir + '/tabs-rounded.png' });
    await panel.getByRole('slider').press('Home');
    assert.equal(await selectedRadius(), '0px');
    await panel.getByRole('button', { name: 'Reset appearance' }).click();
    assert.equal(await size(), regular);
    assert.equal(await radius(), '12px');
    assert.equal(await selectedRadius(), '8px');
    assert.equal(await sample.inputValue(), 'Draft 01');
    await sample.fill('');
    await sample.blur();
    const surface = page.getByRole('combobox', { name: 'Surface' });
    const accent = page.getByLabel('Accent color', { exact: true });
    const metrics = {};
    await surface.selectOption('solid');
    const frame = panel.locator('.vui-input-wrapper');
    assert.equal(await frame.evaluate(el => getComputedStyle(el).borderLeftColor), 'rgb(129, 129, 129)');
    await sample.fill('Review');
    await sample.blur();
    assert.equal(await frame.locator('fieldset').evaluate(el => getComputedStyle(el).borderLeftColor),
      'rgb(129, 129, 129)');
    const edge = await panel.locator('button .vitron-glass-specular').evaluate(el => getComputedStyle(el).boxShadow);
    assert.match(edge, /rgb\(129, 129, 129\)/);
    await save('solid-filled');
    await sample.fill('');
    await sample.blur();
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await page.getByRole('button', { name: 'Light mode' }).click();
      for (const color of ['#2453d4', '#ffda47']) {
        await accent.fill(color);
        await surface.selectOption('solid');
        const key = theme + '-' + color.slice(1);
        metrics[key] = await panel.evaluate(root => {
          const style = selector => getComputedStyle(root.querySelector(selector));
          const badge = style('[data-tone="info"]');
          const failure = style('[data-tone="error"]');
          const field = style('input[type="text"]');
          return {
            surface: style('.vitron-glass-overlay').backgroundColor,
            primary: [badge.backgroundColor, badge.color],
            error: [failure.backgroundColor, failure.color],
            radius: style('.vitron-card').borderRadius,
            fieldPadding: field.padding, shadow: style('.vitron-card').boxShadow,
          };
        });
        for (const width of [1280, 640, 320]) {
          await page.setViewportSize({ width, height: 900 });
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow ' + key);
          assert(await panel.evaluate(el => el.scrollWidth <= el.clientWidth), 'Card overflow ' + key);
          await save(key + '-' + width);
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        await surface.selectOption('liquid');
        await save(key + '-liquid');
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
    await sample.focus();
    assert.equal(await panel.locator('label[for]').last().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await save('forced-reduced');
    fs.writeFileSync(dir + '/appearance.json', JSON.stringify(metrics, null, 2) + '\n');
    assert.deepEqual(metrics, JSON.parse(fs.readFileSync('tools/appearance.snapshot.json', 'utf8')));
    console.log('Passed visual checks for colors, geometry, reset and reflow');
  } finally {
    await browser.close();
  }
};
