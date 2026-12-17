const assert = require('node:assert/strict');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

// Compare exactly the same quiet strip inside a focused field during a
// moving spinner. Keep the caret, label and text outside the sampled strip.
module.exports = async function frames(file, dir) {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(6000);
    await page.goto(pathToFileURL(file).href);
    await page.locator('.invite-card').waitFor();
    await page.addStyleTag({ content: '.hero, .gallery, .gallery vui-card::before { background-attachment: fixed; }' });
    for (const [name, selector] of [['live', '.login input'], ['isolated', '#project-name']]) {
      const field = page.locator(selector).first();
      await field.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const top = await page.evaluate(() => scrollY);
      const output = dir + '/frames/' + name;
      fs.mkdirSync(output, { recursive: true });
      const shot = suffix => page.screenshot({ path: output + '/' + suffix + '.jpg', quality: 78 });
      await shot('01-rest');
      await field.fill('Sample');
      await shot('02-edit');
      // Start the demo animation without scrolling the trigger into view.
      await page.getByRole('button', { name: 'Sync files' }).evaluate(el => el.click());
      await page.locator('.feedback .spin vui-spinner').waitFor({ state: 'attached' });
      // Establish the baseline after Chrome has painted the newly mounted
      // spinner. DOM attachment precedes the first composited frame.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const box = await field.boundingBox();
      const clip = { x: Math.floor(box.x + box.width - 116), y: Math.floor(box.y + box.height / 2 - 6),
        width: 88, height: 12 };
      const crop = () => page.screenshot({ clip });
      const reference = await crop();
      for (let i = 0; i < 3; i++) {
        await field.pressSequentially('x');
        await shot('0' + (3 + i) + '-spin');
        assert(reference.equals(await crop()), name + ' field backdrop changed at rest');
      }
      await page.evaluate(y => scrollTo(0, y + 48), top);
      await shot('06-scroll');
      await page.evaluate(y => scrollTo(0, y), top);
      await shot('07-return');
      assert(reference.equals(await crop()), name + ' field backdrop changed on return');
      await page.locator('.feedback .spin vui-spinner').waitFor({ state: 'detached' });
      await field.blur();
    }
    console.log('Stable input backgrounds during spinner, typing and scroll return');
  } finally {
    await browser.close();
  }
};
