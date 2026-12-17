const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const semver = require('semver');
const { version } = require('../projects/vitron-ui/package.json');
const [target, tag, approval] = process.argv.slice(2);

assert(semver.valid(target) && target === version, 'Specify the exact verified version');
assert(tag === 'next' || (tag === 'latest' && !semver.prerelease(target)), 'Select next or stable latest');
assert(!process.env.CI && approval === '--demo-approved',
  'Ask the maintainer to review this exact demo before every publication. Supply --demo-approved only after confirmation.');
const dir = 'dist/preview-' + version;
const archive = 'dist/releases/enotgr-vitron-ui-' + version + '.tgz';
const verified = JSON.parse(fs.readFileSync(dir + '/verified.json'));
const sha = file => createHash('sha512').update(fs.readFileSync(file)).digest('base64');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
assert.equal(git('status', '--porcelain'), '', 'Working tree must be clean');
assert.equal(git('rev-parse', 'HEAD'), verified.commit);
assert.equal(verified.version, version);
assert.equal(sha(archive), verified.archive);
assert.equal(sha(dir + '/index.html'), verified.demo);
execFileSync('npm', ['publish', './' + archive, '--access', 'public', '--tag', tag,
  '--registry=https://registry.npmjs.org', '--fetch-retries=0'], { stdio: 'inherit' });
