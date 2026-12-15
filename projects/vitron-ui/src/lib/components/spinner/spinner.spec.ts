import { TestBed } from '@angular/core/testing';

import { VuiSpinner } from './spinner';

describe('VuiSpinner', () => {
  it('provides a localizable status and hides the decorative ring', () => {
    const fixture = TestBed.createComponent(VuiSpinner);
    fixture.componentRef.setInput('label', 'Saving');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.getAttribute('role')).toBe('status');
    expect(host.textContent).toBe('Saving');
    expect(host.querySelector('.ring')?.getAttribute('aria-hidden')).toBe('true');
  });
});
