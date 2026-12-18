const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium, firefox, webkit } = require('playwright-core');

const matrix = [
  { angular: '20.0.0', cli: '20.0.0', from: '0.0.85' },
  { angular: '20.3.36', cli: '20.3.43', from: '0.5.0' },
];

function build(archive, version, output, { angular, cli, from }) {
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'vitron-ssr-'));
  const dest = file => path.join(app, file);
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: app, stdio: 'inherit' });
  try {
    fs.cpSync('tools/ssr', app, { recursive: true });
    fs.copyFileSync('demo/index.html', dest('index.html'));
    const { projects, ...workspace } = JSON.parse(fs.readFileSync('tools/consumer/angular.json'));
    Object.assign(projects.consumer.architect.build.options, {
      server: 'server.ts', ssr: true, polyfills: ['zone.js'], outputHashing: 'none',
    });
    const config = JSON.parse(fs.readFileSync('tools/consumer/tsconfig.json'));
    config.files.push('server.ts');
    fs.writeFileSync(dest('angular.json'), JSON.stringify({ ...workspace, projects }));
    fs.writeFileSync(dest('tsconfig.json'), JSON.stringify(config));
    const dependencies = {};
    for (const name of ['core', 'common', 'router', 'compiler', 'compiler-cli', 'forms',
      'platform-browser', 'platform-server']) dependencies['@angular/' + name] = angular;
    for (const name of ['build', 'cli', 'ssr']) dependencies['@angular/' + name] = cli;
    for (const name of ['rxjs', 'tslib', 'typescript', 'zone.js']) {
      dependencies[name] = require('../node_modules/' + name + '/package.json').version;
    }
    fs.writeFileSync(dest('package.json'), JSON.stringify({ name: 'vitron-ssr', private: true, dependencies }));
    const installed = name => JSON.parse(fs.readFileSync(dest('node_modules/' + name + '/package.json'))).version;
    const install = target => run('npm', ['install', '--prefer-offline', '--ignore-scripts', '--no-audit', '--no-fund', target]);
    install('@enotgr/vitron-ui@' + from);
    assert.equal(installed('@enotgr/vitron-ui'), from);
    install(path.resolve(archive));
    assert.equal(installed('@enotgr/vitron-ui'), version);
    assert.equal(installed('@angular/core'), angular);
    run('node_modules/.bin/ng', ['build', 'consumer', '--no-progress']);
    run(process.execPath, ['render.mjs']);
    fs.cpSync(dest('dist/browser'), output, { recursive: true });
  } finally {
    fs.rmSync(app, { recursive: true, force: true });
  }
}

async function exercise(browser, root, version) {
  const page = await browser.newPage();
  try {
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (/NG05\d+/.test(message.text()) || message.type() === 'error') errors.push(message.text());
    });
    // Hold client scripts so the assertions can inspect the server DOM directly.
    let resume;
    const gate = new Promise(resolve => { resume = resolve; });
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      const file = path.join(root, path.basename(url.pathname) || 'index.html');
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204 });
      if (url.origin !== 'http://localhost' || !fs.existsSync(file)) return route.abort();
      if (file.endsWith('.js')) await gate;
      return route.fulfill({ path: file });
    });
    await page.goto('http://localhost/', { waitUntil: 'commit' });
    await page.locator('vui-dialog[ngh]').waitFor({ state: 'attached' });
    const field = page.getByRole('textbox', { name: 'Display name' });
    const native = await field.elementHandle();
    const state = () => page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      if (new Set(ids).size !== ids.length) throw Error('Duplicate IDs');
      const fields = [...document.querySelectorAll('form input')].map(el => {
        if (!el.id || !el.labels.length) throw Error('Missing label ' + el.outerHTML);
        const description = el.getAttribute('aria-describedby');
        if (description && !document.getElementById(description)) throw Error('Broken description');
        return [el.id, description];
      });
      return { fields, groups: [...document.querySelectorAll('details')].map(el => el.getAttribute('name')) };
    });
    assert.equal(await page.locator('.status').textContent(), 'Vitron UI ' + version);
    const before = await state();
    assert.equal(before.fields.length, 6);
    assert(before.fields[0][1] && before.groups[0] && before.groups[0] === before.groups[1]);
    const trigger = page.locator('select > .vui-select-trigger');
    assert.equal(await trigger.count(), 0);
    resume();
    await page.locator('html[data-ready=true]').waitFor();
    assert.equal(await page.locator('.status').textContent(), 'Vitron UI ' + version);
    assert.deepEqual(errors, []);
    assert(await native.evaluate(el => el === document.querySelector('form input')), 'Field was recreated');
    assert.deepEqual(await state(), before, 'IDs should survive hydration');
    assert.equal(await field.inputValue(), 'Alex');
    const enhanced = await page.evaluate(() => 'HTMLSelectedContentElement' in window &&
      CSS.supports('appearance: base-select') && CSS.supports('selector(::picker(select))'));
    assert.equal(await trigger.count(), Number(enhanced));
    await page.getByText('Display name', { exact: true }).click();
    assert(await field.evaluate(el => el === document.activeElement));
    await field.fill('Sam');
    await page.getByRole('combobox', { name: 'Role' }).selectOption('viewer');
    await page.getByText('Send updates', { exact: true }).click();
    assert(!await page.getByRole('checkbox').isChecked());
    await page.getByRole('switch').press('Space');
    assert(await page.getByRole('switch').isChecked());
    await page.getByRole('radio', { name: 'Team' }).press('ArrowRight');
    await page.getByRole('textbox', { name: 'Project title' }).fill('North');
    const open = page.getByRole('button', { name: 'Review changes' });
    await open.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert(await dialog.evaluate(el => el.contains(document.activeElement)));
    await dialog.getByText('Sam · viewer').waitFor();
    await dialog.getByText('North · private').waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert(await open.evaluate(el => el === document.activeElement));
    await page.getByRole('link', { name: 'Overview' }).click();
    await page.getByText('Open Settings to create new forms.').waitFor();
    assert.equal(await page.locator('form').count(), 0);
    await page.goBack();
    await field.waitFor();
    assert.equal(await field.inputValue(), 'Alex');
    assert.equal((await state()).fields.length, 6);
    assert.equal(await trigger.count(), Number(enhanced));
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

module.exports = async function hydration(archive, version, dir) {
  const chrome = process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' };
  for (const target of matrix) {
    const { angular, cli, from } = target;
    const output = path.join(dir, 'ssr-' + angular);
    console.log('Testing Angular', angular, 'CLI', cli, 'upgrading from', from);
    build(archive, version, output, target);
    const ids = file => [...fs.readFileSync(path.join(output, file), 'utf8')
      .matchAll(/\s(?:id|name)="(vui-[^"]+)"/g)].map(match => match[1]);
    assert(ids('index.html').length >= 8);
    assert.deepEqual(ids('index.html'), ids('second.html'), 'The second request must have its own ID sequence');
    for (const engine of [chromium, firefox, webkit]) {
      const browser = await engine.launch(engine === chromium ? chrome : {});
      try {
        await exercise(browser, output, version);
        console.log('Passed SSR, hydration and navigation on Angular', angular, engine.name());
      } finally {
        await browser.close();
      }
    }
  }
};
