const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { version } = require('../projects/vitron-ui/package.json');
const buildConsumer = require('./consumer');

const dir = 'dist/preview-' + version;
const file = dir + '/benchmark.html';
const percentile = (values, p) => [...values].sort((a, b) => a - b)[Math.ceil(p * values.length) - 1];
const round = n => Math.round(n * 10) / 10;

async function measure(page, count) {
  return page.evaluate(async n => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const click = id => document.getElementById(id).click();
    click('n0');
    await frame();
    const times = [];
    const tasks = [];
    const observer = new PerformanceObserver(list => tasks.push(...list.getEntries()));
    observer.observe({ type: 'longtask' });
    const start = performance.now();
    click('n' + n);
    await frame();
    const inputs = document.querySelectorAll('vui-input input');
    if (inputs.length !== n) throw Error('Wrong control count ' + inputs.length);
    inputs[0].focus({ preventScroll: true });
    await frame();
    const mount = performance.now() - start;
    let last = await frame();
    for (let i = 0; i < 30; ++i) {
      inputs[0].value = String(i);
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
      scrollTo(0, 6 * i);
      const now = await frame();
      times.push(now - last);
      last = now;
    }
    await frame();
    tasks.push(...observer.takeRecords());
    observer.disconnect();
    click('n0');
    scrollTo(0, 0);
    await frame();
    return { times, mount, long: tasks.filter(t => t.startTime >= start).length };
  }, count);
}

async function run() {
  buildConsumer('dist/releases/enotgr-vitron-ui-' + version + '.tgz', version, file, 'tools/benchmark.ts');
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const cdp = await page.context().newCDPSession(page);
    const report = { version, chrome: browser.version(), cpu: os.cpus()[0].model,
      platform: os.platform(), arch: os.arch(), runs: [], hidden: [] };
    const url = pathToFileURL(file).href;
    page.setDefaultTimeout(10000);
    await page.goto(url);
    const heap = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      return (await cdp.send('Runtime.getHeapUsage')).usedSize;
    };
    for (const mode of ['liquid', 'glass', 'translucent', 'solid']) {
      await page.getByRole('button', { name: mode, exact: true }).click();
      await page.locator('main[data-vui-mode="' + mode + '"]').waitFor();
      await measure(page, 100);
      const before = await heap();
      for (const count of [1, 50, 100]) {
        const samples = [];
        for (let i = 0; i < 3; i++) samples.push(await measure(page, count));
        const frames = samples.flatMap(s => s.times);
        const row = { mode, count, mountMs: round(percentile(samples.map(s => s.mount), .5)),
          frameMs: round(percentile(frames, .5)), p95Ms: round(percentile(frames, .95)),
          longTasks: samples.reduce((total, s) => total + s.long, 0) };
        report.runs.push(row);
        console.log(JSON.stringify(row));
      }
      assert.equal(await page.locator('vui-input').count(), 0);
      (report.heapDeltaKiB ??= {})[mode] = Math.round(((await heap()) - before) / 1024);
    }
    await page.goto(url + '#hidden');
    await page.reload();
    for (const policy of ['eager', 'lazy']) {
      await page.locator('#' + policy).click();
      await page.locator('#n100').click();
      const hidden = await page.locator('vui-input').count();
      assert.equal(hidden, policy === 'lazy' ? 0 : 100);
      const checks = await page.evaluate(async () => {
        window.fieldChecks = 0;
        for (let i = 0; i < 10; i++) {
          document.getElementById('tick').click();
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
        return window.fieldChecks;
      });
      if (policy === 'lazy') assert.equal(checks, 0);
      await page.getByRole('tab', { name: 'Fields' }).click();
      assert.equal(await page.locator('vui-input').count(), 100);
      await page.locator('vui-input input').first().fill('Draft');
      await page.getByRole('tab', { name: 'Empty' }).click();
      await page.getByRole('tab', { name: 'Fields' }).click();
      assert.equal(await page.locator('vui-input input').first().inputValue(), 'Draft');
      report.hidden.push({ policy, initialControls: hidden, checks, retained: true });
      await page.locator('#n0').click();
    }
    console.log(report.heapDeltaKiB, report.hidden);
    fs.writeFileSync(dir + '/benchmark.json', JSON.stringify(report, null, 2));
    if (process.argv.includes('--baseline')) {
      for (const row of report.runs) {
        const limit = ['liquid', 'glass'].includes(row.mode) ? 67 : 25;
        assert(row.p95Ms <= limit && row.longTasks <= 1, 'Performance regression ' + JSON.stringify(row));
      }
      for (const [mode, delta] of Object.entries(report.heapDeltaKiB)) {
        assert(delta < 1024, mode + ' heap growth ' + delta + ' KiB');
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch(err => { console.error(err); process.exitCode = 1; });
