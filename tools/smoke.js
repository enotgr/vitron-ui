const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function testControls(page) {
  const name = page.getByLabel('Project name');
  await page.getByText('Project name', { exact: true }).click();
  assert(await name.evaluate(input => document.activeElement === input));
  await name.fill('Package smoke test');
  const notify = page.getByRole('checkbox', { name: 'Receive notifications' });
  const initial = await notify.isChecked();
  await page.getByText('Receive notifications', { exact: true }).click();
  assert.equal(await notify.isChecked(), !initial);
  await page.getByText('Receive notifications', { exact: true }).click();
  assert.equal(await notify.isChecked(), initial);
  const team = page.getByRole('radio', { name: 'Team' });
  const personal = page.getByRole('radio', { name: 'Only me' });
  await page.getByText('Only me', { exact: true }).click();
  assert(await personal.isChecked());
  assert(!await team.isChecked());
  await personal.press('ArrowLeft');
  assert(await team.isChecked());
  assert(!await personal.isChecked());
  await team.press('Tab');
  assert(await notify.evaluate(input => document.activeElement === input));
  await notify.press('Space');
  assert.equal(await notify.isChecked(), !initial);
  await notify.press('Space');
}

module.exports = async function smoke(file, version) {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 920 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(file).href);
    await page.locator('.brand small').waitFor();
    assert.equal(await page.locator('.brand small').innerText(), version);
    assert(await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll('[id]'), el => el.id);
      return new Set(ids).size === ids.length;
    }), 'Duplicate IDs');
    // Reach the form by Tab alone. The transparent checkbox uses its adjacent label as the focus ring.
    for (const id of ['project-name', 'team', 'notifications']) {
      const field = page.locator('input#' + id);
      for (let i = 0; i < 15 && !(await field.evaluate(el => el === document.activeElement)); i++) {
        await page.keyboard.press('Tab');
      }
      assert(await field.evaluate(el => {
        if (document.activeElement !== el || !el.matches(':focus-visible')) return false;
        const ring = el.type === 'checkbox' ? getComputedStyle(el.nextElementSibling)
          : el.type === 'radio' ? getComputedStyle(el)
          : getComputedStyle(el.closest('.vui-input-wrapper'), '::after');
        return ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0;
      }), 'Missing keyboard focus ring on ' + id);
    }
    await page.getByRole('button', { name: 'Sign In' }).click();
    await testControls(page);
    await page.getByRole('button', { name: 'Light mode' }).click();
    await testControls(page);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.getByRole('switch', { name: 'Refraction' }).click();
    await testControls(page);
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await testControls(page);
    const checkbox = page.getByRole('checkbox', { name: 'Receive notifications' });
    assert(await checkbox.isChecked());
    assert(await checkbox.evaluate(el => getComputedStyle(el).opacity === '1' && el.offsetWidth > 0));
    const radios = page.getByRole('radio');
    assert.deepEqual(await radios.evaluateAll(els => els.map(el => getComputedStyle(el).appearance)),
      ['auto', 'auto']);
    await page.locator('.form').screenshot({ path: path.join(path.dirname(file), 'forced-colors.png') });
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 375, height: 812 });
    await testControls(page);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log('Passed Chrome smoke test for the installed package', version);
  } finally {
    await browser.close();
  }
};
