const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium, firefox, webkit } = require('playwright-core');

async function scan(page, state) {
  const { failures, manual, passes } = await page.evaluate(async () => {
    const report = await axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return {
      failures: report.violations.map(rule => [rule.id, rule.nodes.map(node => [node.target, node.failureSummary])]),
      manual: report.incomplete.map(rule => rule.id),
      passes: report.passes.length,
    };
  });
  console.log('Axe', state, passes, 'passed, manual review:', manual.join(', ') || 'none');
  assert.deepEqual(failures, []);
}

async function interactions(page) {
  const invite = page.getByRole('region', { name: 'Invite a teammate' });
  const email = invite.getByRole('textbox', { name: 'Work email' });
  const submit = invite.getByRole('button', { name: 'Invite', exact: true });
  const error = invite.locator('#invite-email-error');
  const focused = field => field.evaluate(el => document.activeElement === el);
  const desc = 'invite-note invite-email-hint';
  assert.equal(await email.getAttribute('aria-describedby'), desc);
  assert.equal(await email.getAttribute('aria-invalid'), null);
  await submit.press('Enter');
  await error.waitFor();
  assert.match(await invite.ariaSnapshot(), /textbox "Work email".*\[invalid\].*\[required\]/);
  assert(await focused(email), 'Focus the first invalid field on submit');
  assert.equal(await email.getAttribute('aria-invalid'), 'true');
  assert.equal(await email.getAttribute('aria-describedby'), desc + ' invite-email-error');
  assert.equal(await error.textContent(), 'Enter a work email.');
  await email.fill('taken@example.com');
  await email.press('Enter');
  await invite.getByText('This address already has an invitation.').waitFor();
  await scan(page, 'invalid form');
  await email.fill('tester@example.com');
  await error.waitFor({ state: 'detached' });
  assert.equal(await email.getAttribute('aria-describedby'), desc);
  const role = invite.getByRole('combobox', { name: 'Project role' });
  await role.selectOption({ label: 'Viewer' });
  assert.equal(await role.inputValue(), 'Viewer');
  await submit.press('Enter');
  await invite.getByText('Invitation ready').waitFor();
  await invite.getByRole('button', { name: 'Reset invite' }).press('Enter');
  assert.equal(await email.inputValue(), '');
  assert.equal(await email.getAttribute('aria-invalid'), null);

  const team = page.getByRole('radio', { name: 'Team', exact: true });
  const personal = page.getByRole('radio', { name: 'Only me' });
  await team.press('ArrowRight');
  assert(await focused(personal) && await personal.isChecked());
  await personal.press('ArrowLeft');
  assert(await team.isChecked());
  for (const control of [
    page.getByRole('switch', { name: 'Share via link' }),
    page.getByRole('checkbox', { name: 'Receive notifications' }),
  ]) {
    const before = await control.isChecked();
    await control.press('Space');
    assert.equal(await control.isChecked(), !before);
    await control.press('Space');
    assert.equal(await control.isChecked(), before);
  }

  const save = page.getByRole('button', { name: 'Save', exact: true });
  await save.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Save changes?' });
  await dialog.waitFor();
  assert(await dialog.evaluate(el => el.contains(document.activeElement)));
  assert.match(await dialog.ariaSnapshot(), /button "Close"/);
  await scan(page, 'modal');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert(await focused(save), 'Restore focus to the dialog trigger');

  const tabs = page.getByRole('tablist');
  const tab = name => tabs.getByRole('tab', { name });
  assert(await tab('Archive').isDisabled());
  await tab('Files').press('ArrowRight');
  assert(await focused(tab('History')), 'Skip disabled tab');
  await tabs.evaluate(el => el.dir = 'rtl');
  await page.keyboard.press('ArrowRight');
  assert(await focused(tab('Files')), 'Mirror navigation in RTL');
  await page.keyboard.press('Home');
  assert(await focused(tab('Overview')));
  const summary = page.locator('summary').nth(1);
  await summary.press('Enter');
  assert(await summary.evaluate(el => el.parentElement.open));

  await page.getByRole('button', { name: 'Light mode' }).click();
  await scan(page, 'light theme');
  await page.setViewportSize({ width: 320, height: 750 });
  await page.locator('label[for="invite-email"]').evaluate(el => {
    el.textContent = 'An exceptionally long translated label '.repeat(3);
  });
  await invite.evaluate(el => el.dir = 'rtl');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobile width');
  assert(await invite.evaluate(el => el.scrollWidth <= el.clientWidth), 'Long RTL label');
  for (const selector of ['.vui-checkbox label', '.vui-radio label', '.invite-card button', 'summary']) {
    const sizes = await page.locator(selector).evaluateAll(els =>
      els.filter(el => el.getClientRects().length).map(el => [el.offsetWidth, el.offsetHeight]));
    assert(sizes.length && sizes.every(([w, h]) => Math.min(w, h) >= 24), selector + ' touch area');
  }
}

module.exports = async function accessibility(file) {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch(engine === chromium
      ? process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' }
      : {});
    try {
      console.log('Checking accessibility in', engine.name(), browser.version());
      const page = await browser.newPage({ viewport: { width: 1280, height: 920 } });
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      page.setDefaultTimeout(7000);
      await page.goto(pathToFileURL(file).href);
      await page.locator('.invite-card').waitFor();
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      await scan(page, 'dark theme');
      await interactions(page);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
};
