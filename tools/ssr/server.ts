import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { App, providers } from './app';

// Angular 20.0 uses an empty tuple. Newer releases pass the request context.
const bootstrap: Parameters<typeof renderApplication>[0] = (...context) =>
  bootstrapApplication(App, { providers: [...providers, provideServerRendering()] }, ...context);

export default bootstrap;

export function render(document: string) {
  const options = { document, url: 'http://localhost/', allowedHosts: ['localhost'] };
  return renderApplication(bootstrap, options);
}
