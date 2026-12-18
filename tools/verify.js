const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const { version } = require('../projects/vitron-ui/package.json');
const buildConsumer = require('./consumer');
const smoke = require('./smoke');
const frames = require('./frames');
const appearance = require('./appearance');
const catalog = require('./catalog');
const hydration = require('./hydration');
const { gzipSync } = require('node:zlib');
const accessibility = require('./accessibility');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const ng = (...args) => execFileSync('node_modules/.bin/ng', args, { stdio: 'inherit' });
const sha = file => createHash('sha512').update(fs.readFileSync(file)).digest('base64');

async function verify() {
  const commit = git('rev-parse', 'HEAD');
  const clean = !git('status', '--porcelain');
  const dir = 'dist/preview-' + version;
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync('dist/releases', { recursive: true });
  const receipt = dir + '/verified.json';
  if (fs.existsSync(receipt)) fs.unlinkSync(receipt);
  ng('test', 'vitron-ui', '--watch=false', '--browsers=ChromeHeadless', '--no-progress');
  for (const project of ['vitron-ui', 'demo', 'sandbox']) ng('build', project);
  assert(fs.readFileSync('tools/api.snapshot.txt').equals(fs.readFileSync('dist/vitron-ui/index.d.ts')),
    'Review the declaration diff and update tools/api.snapshot.txt with migration notes.');
  for (const [file, budget] of [['fesm2022/enotgr-vitron-ui.mjs', 14500], ['theme.scss', 2700]]) {
    const bytes = gzipSync(fs.readFileSync('dist/vitron-ui/' + file), { level: 9 }).length;
    console.log('Gzip bytes', file, bytes, 'limit', budget);
    assert(bytes <= budget, 'Review the size regression and update PERFORMANCE.md before raising the budget');
  }
  const [pkg] = JSON.parse(execFileSync('npm',
    ['pack', './dist/vitron-ui', '--json', '--pack-destination', 'dist/releases']));
  assert.equal(pkg.name, '@enotgr/vitron-ui');
  assert.equal(pkg.version, version);
  const archive = 'dist/releases/' + pkg.filename;
  const demo = dir + '/index.html';
  buildConsumer(archive, version, demo);
  await smoke(demo, version);
  await accessibility(demo);
  await frames(demo, dir);
  await appearance(demo, dir);
  process.env.STORYBOOK_DISABLE_TELEMETRY = '1';
  ng('run', 'vitron-ui:build-storybook');
  await catalog(dir + '/stories');
  await hydration(archive, version, dir);
  assert.equal('sha512-' + sha(archive), pkg.integrity);
  console.log('Review', demo, 'before publishing', archive);
  if (!clean || git('status', '--porcelain') || git('rev-parse', 'HEAD') !== commit) {
    console.log('Working tree changed. Verify a clean commit before release.');
    return;
  }
  fs.writeFileSync(receipt, JSON.stringify({ commit, version, archive: sha(archive), demo: sha(demo) }, null, 2));
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
