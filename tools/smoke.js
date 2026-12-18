const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function testFloatingLabels(page) {
  const email = page.getByLabel('Email', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  async function check(field, raised, hintVisible) {
    const result = await field.evaluate(async el => {
      const label = el.labels[0];
      // Finish actual CSS transitions, including the delayed placeholder fade.
      await Promise.all(el.closest('.vui-input-wrapper').getAnimations({ subtree: true })
        .filter(animation => animation instanceof CSSTransition).map(animation => animation.finished));
      const box = el.getBoundingClientRect();
      const rect = label.getBoundingClientRect();
      return {
        center: (rect.top + rect.height / 2 - box.top) / box.height,
        hint: el.matches(':placeholder-shown') && getComputedStyle(el, '::placeholder').opacity === '1',
      };
    });
    assert(Math.abs(result.center - (raised ? 0 : 0.5)) < 0.04, JSON.stringify(result));
    assert.equal(result.hint, hintVisible);
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await check(email, false, false);
  await check(password, false, false);
  assert.equal((await email.getAttribute('placeholder')).trim(), '');
  await page.locator('.login label').first().click();
  await page.waitForFunction(() => document.activeElement.placeholder === 'alex@example.com');
  await check(email, true, true);
  await email.fill('test@example.com');
  await email.press('Tab');
  await check(email, true, false);
  await check(password, true, true);
  await email.fill('');
  await check(email, true, true);
  await email.blur();
  await check(email, false, false);
  // Type before the label finishes moving. The first character must never sit under it.
  assert(await email.evaluate(el => {
    el.focus();
    const label = el.labels[0];
    const slide = label.getAnimations().find(a => a.transitionProperty === 'transform');
    if (!slide) return false;
    slide.pause();
    slide.currentTime = 20;
    el.value = 'a';
    el.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'a' }));
    const rect = label.getBoundingClientRect();
    return rect.top + rect.height / 2 <= el.getBoundingClientRect().top + 1;
  }), 'Typing during the transition must lift the label immediately');
  await email.fill('');
  await email.blur();
  await check(email, false, false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await password.focus();
  await check(password, true, true);
  await password.blur();
  await check(password, false, false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}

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

async function testFormEvents(page) {
  const examples = page.getByRole('region', { name: 'Form events' });
  const seats = examples.getByLabel('Seats');
  const name = examples.getByLabel('Display name');
  const results = examples.locator('output');
  const state = async (number, title, schedule) => {
    assert.deepEqual(await results.allInnerTexts(), [number, title, schedule]);
  };
  await state('3 · number · Edits 0', 'On blur · Alex', 'daily · Changes 0');
  assert.equal(await seats.evaluate(el => el.type), 'number');
  assert.equal(await seats.evaluate(el => getComputedStyle(el).appearance), 'textfield');
  const box = await seats.boundingBox();
  // The upper half of the native stepper used to increment the number here.
  await seats.click({ position: { x: box.width - 23, y: box.height / 2 - 5 } });
  assert.equal(await seats.inputValue(), '3');
  await seats.press('ArrowUp');
  assert.equal(await seats.inputValue(), '4');
  await seats.press('ArrowDown');
  assert.equal(await seats.inputValue(), '3');
  await examples.getByRole('button', { name: 'Reset examples' }).click();
  await seats.fill('0');
  await state('0 · number · Edits 1', 'On blur · Alex', 'daily · Changes 0');
  await seats.fill('');
  await name.fill('Sam');
  await state('null · Edits 2', 'On blur · Alex', 'daily · Changes 0');
  await name.press('Tab');
  await examples.getByText('Weekly', { exact: true }).click();
  await examples.getByText('Weekly', { exact: true }).click();
  await state('null · Edits 2', 'On blur · Sam', 'weekly · Changes 1');
  await examples.getByRole('button', { name: 'Reset examples' }).click();
  await state('3 · number · Edits 0', 'On blur · Alex', 'daily · Changes 0');
  assert(await examples.getByLabel('Daily').isChecked());
}

async function testProgress(page) {
  const sync = page.getByRole('button', { name: 'Sync files' });
  const track = page.getByRole('progressbar', { name: 'File upload' });
  const moving = track.locator('.indeterminate');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await sync.click();
  await moving.waitFor();
  assert.equal(await track.getAttribute('aria-valuenow'), null);
  for (const dir of ['ltr', 'rtl']) {
    const result = await moving.evaluate((fill, direction) => {
      const bar = fill.parentElement;
      bar.dir = direction;
      const animation = fill.getAnimations()[0];
      animation.pause();
      const duration = animation.effect.getComputedTiming().duration;
      const bounds = bar.getBoundingClientRect();
      const positions = [0, duration / 2, duration].map(time => {
        animation.currentTime = time;
        const rect = fill.getBoundingClientRect();
        return (rect.left - bounds.left) / bounds.width;
      });
      return positions;
    }, dir);
    const expected = dir === 'ltr' ? [0, 0.3, 0.6] : [0.6, 0.3, 0];
    assert(result.every((position, i) => Math.abs(position - expected[i]) < 0.01),
      'Incorrect progress position ' + dir + ': ' + result);
  }
  await track.evaluate(el => el.removeAttribute('dir'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert(await moving.evaluate(el => el.getAnimations().length === 0 &&
    el.offsetWidth === el.parentElement.offsetWidth));
  await page.locator('.feedback [aria-valuenow="100"]').waitFor();
  assert.equal(await moving.count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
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
        const ring = el.type === 'checkbox' ? getComputedStyle(el.nextElementSibling.querySelector('.box'))
          : el.type === 'radio' ? getComputedStyle(el)
          : getComputedStyle(el.closest('.vui-input-wrapper'), '::after');
        return ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0;
      }), 'Missing keyboard focus ring on ' + id);
    }
    await testFloatingLabels(page);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await testFormEvents(page);
    await testProgress(page);
    await testControls(page);
    await page.getByRole('button', { name: 'Light mode' }).click();
    await testControls(page);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.getByRole('combobox', { name: 'Surface' }).selectOption('glass');
    await testControls(page);
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await testControls(page);
    const checkbox = page.getByRole('checkbox', { name: 'Receive notifications' });
    assert(await checkbox.isChecked());
    assert(await checkbox.evaluate(el => getComputedStyle(el).opacity === '1' && el.offsetWidth > 0));
    const radios = page.locator('.form').getByRole('radio');
    assert.deepEqual(await radios.evaluateAll(els => els.map(el => getComputedStyle(el).appearance)),
      ['auto', 'auto']);
    await page.locator('.form').screenshot({ path: path.join(path.dirname(file), 'forced-colors.png') });
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 375, height: 812 });
    await testControls(page);
    await testFormEvents(page);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log('Passed Chrome smoke test for the installed package', version);
  } finally {
    await browser.close();
  }
};
