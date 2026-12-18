import { APP_ID, inject, InjectionToken } from '@angular/core';

// One counter per application injector. Server requests and the hydrating
// client start at the same point, even when a process renders multiple pages.
const nextId = new InjectionToken<() => number>('Vitron ID sequence', {
  providedIn: 'root',
  factory: () => {
    let index = 0;
    return () => ++index;
  },
});

export function generateElementId(prefix = 'vui'): string {
  return `${prefix}-${inject(APP_ID)}-${inject(nextId)()}`;
}
