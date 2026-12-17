const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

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
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.getByLabel('Project name').fill('Package smoke test');
    await page.getByText('Only me', { exact: true }).click();
    assert(await page.getByLabel('Only me').isChecked());
    await page.getByRole('button', { name: 'Light mode' }).click();
    await page.getByRole('button', { name: 'Dark mode' }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Passed Chrome smoke test for the installed package', version);
  } finally {
    await browser.close();
  }
};
