const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

function inlinePreview(app, output) {
  const read = file => fs.readFileSync(path.join(app, 'dist/browser', file), 'utf8');
  const jpg = file => 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64');
  const facade = jpg('demo/facade.jpg');
  const forest = fs.existsSync('dist/review/road.jpg') ? jpg('dist/review/road.jpg') : facade;
  const css = read('styles.css')
    .replaceAll('./media/facade.jpg', () => facade)
    .replace(/https:\/\/abrakadabra\.fun\/[^)"']+\.jpg/g, () => forest);
  const js = read('main.js').replace(/<\/script/gi, '<\\/script');
  const html = read('index.html')
    .replace('<base href="/">', '')
    .replace(/<link rel="stylesheet" href="styles.css"[^>]*>/, () => '<style>' + css + '</style>')
    .replace(/<script src="main.js" type="module"><\/script>/, () => '<script type="module">' + js + '</script>');
  assert(html.includes('<style>') && html.includes('<script type="module">'), 'Unexpected Angular output');
  fs.writeFileSync(output, html);
}

// Build the same demo in an isolated workspace, without local TypeScript path mappings.
module.exports = function buildConsumer(archive, version, output, entry = 'demo/main.ts') {
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'vitron-consumer-'));
  const dest = file => path.join(app, file);
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: app, stdio: 'inherit' });
  try {
    fs.cpSync('tools/consumer', app, { recursive: true });
    const deps = ['@angular/build', '@angular/cli', '@angular/common', '@angular/core',
      '@angular/compiler', '@angular/compiler-cli', '@angular/forms', '@angular/platform-browser',
      'rxjs', 'tslib', 'typescript', 'zone.js'];
    const dependencies = Object.fromEntries(deps.map(name =>
      [name, require('../node_modules/' + name + '/package.json').version]));
    fs.writeFileSync(dest('package.json'), JSON.stringify({ name: 'vitron-consumer', private: true, dependencies }));
    run('npm', ['install', '--prefer-offline', '--no-audit', '--no-fund', '--ignore-scripts', path.resolve(archive)]);
    const lock = JSON.parse(fs.readFileSync(dest('package-lock.json')));
    const candidate = lock.packages['node_modules/@enotgr/vitron-ui'];
    const integrity = 'sha512-' + createHash('sha512').update(fs.readFileSync(archive)).digest('base64');
    assert.equal(candidate.version, version);
    assert.equal(candidate.integrity, integrity, 'The lockfile must pin the reviewed archive');
    run('npm', ['ci', '--offline', '--no-audit', '--no-fund', '--ignore-scripts']);
    console.log('Clean install from the verified lockfile', version);
    const pkg = JSON.parse(fs.readFileSync(dest('node_modules/@enotgr/vitron-ui/package.json')));
    assert.equal(pkg.version, version);
    assert.equal(pkg.exports['./theme.scss'].sass, './theme.scss');
    for (const file of ['index.html', 'preview.html', 'facade.jpg']) fs.copyFileSync('demo/' + file, dest(file));
    const main = fs.readFileSync(entry, 'utf8')
      .replace('../projects/vitron-ui/package.json', '@enotgr/vitron-ui/package.json')
      .replace("from 'vitron-ui'", "from '@enotgr/vitron-ui'");
    const styles = fs.readFileSync('demo/styles.scss', 'utf8')
      .replace('../projects/vitron-ui/src/lib/theme.scss', '@enotgr/vitron-ui/theme.scss');
    fs.writeFileSync(dest('main.ts'), main);
    fs.writeFileSync(dest('styles.scss'), styles);
    run('node_modules/.bin/ng', ['build', 'consumer', '--no-progress']);
    inlinePreview(app, output);
  } finally {
    fs.rmSync(app, { recursive: true, force: true });
  }
};
