const fs = require('node:fs');
const http = require('node:http');
const { version } = require('../projects/vitron-ui/package.json');

const dir = 'dist/preview-' + version;
const builds = fs.readdirSync(dir).filter(name => name.startsWith('ssr-'));
const latest = builds.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
if (!latest) throw Error('Run npm run verify first.');

const routes = new Map([['/demo', ['text/html', fs.readFileSync(dir + '/index.html')]]]);
for (const [file, type] of Object.entries({
  'index.html': 'text/html', 'index.csr.html': 'text/html', 'main.js': 'text/javascript',
  'polyfills.js': 'text/javascript', 'styles.css': 'text/css',
})) {
  const route = file === 'index.html' ? '/' : file === 'index.csr.html' ? '/overview' : '/' + file;
  routes.set(route, [type, fs.readFileSync(dir + '/' + latest + '/' + file)]);
}

const server = http.createServer((req, res) => {
  const entry = routes.get(req.url.split('?')[0]);
  if (req.url === '/favicon.ico') return res.writeHead(204).end();
  if (!entry) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': entry[0] + '; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(entry[1]);
});

server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port;
  console.log('Vitron UI', version, latest, url + '/', url + '/demo');
  setTimeout(() => server.close(), 60 * 60 * 1000).unref();
});
