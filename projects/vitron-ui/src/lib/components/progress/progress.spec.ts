import { TestBed } from '@angular/core/testing';
import { VuiProgress } from './progress';

describe('VuiProgress', () => {
  function setup() {
    const fixture = TestBed.createComponent(VuiProgress);
    fixture.componentRef.setInput('label', 'Uploading');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const bar = root.querySelector<HTMLElement>('[role="progressbar"]')!;
    const fill = root.querySelector<HTMLElement>('.fill')!;
    function update(value: number | null, max = 100) {
      fixture.componentRef.setInput('value', value);
      fixture.componentRef.setInput('max', max);
      fixture.detectChanges();
    }
    return { root, bar, fill, update };
  }

  it('distinguishes an unknown duration from zero and switches back', () => {
    const { root, bar, fill, update } = setup();
    expect(bar.getAttribute('aria-label')).toBe('Uploading');
    expect(bar.hasAttribute('aria-valuenow')).toBeFalse();
    expect(root.textContent).not.toContain('%');
    update(0);
    expect(fill.style.width).toBe('0%');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    update(null);
    expect(fill.style.width).toBe('');
    expect(fill.classList).toContain('indeterminate');
  });

  it('shows a percentage and exposes the original units to assistive technology', () => {
    const { root, bar, fill, update } = setup();
    update(3, 8);
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
    expect(bar.getAttribute('aria-valuemax')).toBe('8');
    expect(root.textContent).toContain('38%');
    expect(fill.style.width).toBe('38%');
  });

  it('clamps values and handles invalid bounds', () => {
    const { bar, update } = setup();
    update(-5);
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    update(12, 8);
    expect(bar.getAttribute('aria-valuenow')).toBe('8');
    update(12, 0);
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    update(NaN);
    expect(bar.hasAttribute('aria-valuenow')).toBeFalse();
  });
});
