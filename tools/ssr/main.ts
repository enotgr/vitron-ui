import { bootstrapApplication } from '@angular/platform-browser';
import { App, providers } from './app';

bootstrapApplication(App, { providers }).then(async app => {
  await app.whenStable();
  document.documentElement.dataset['ready'] = 'true';
});
