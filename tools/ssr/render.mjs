import { readFileSync, writeFileSync } from 'node:fs';
import { render } from './dist/server/main.server.mjs';
const template = readFileSync('dist/server/index.server.html', 'utf8');
writeFileSync('dist/browser/index.html', await render(template));
writeFileSync('dist/browser/second.html', await render(template));
