import { TestBed } from '@angular/core/testing';
import { VuiGlassContentWrapper } from './glass-content-wrapper';
import { VuiGlassFilter } from '../glass-filter';

describe('Glass rendering', () => {
  it('refracts only the backdrop and disables it for opaque controls', () => {
    const svg = TestBed.createComponent(VuiGlassFilter);
    svg.detectChanges();
    const fixture = TestBed.createComponent(VuiGlassContentWrapper);
    fixture.detectChanges();
    const clip = fixture.nativeElement.querySelector('.vitron-glass-filter');
    const style = getComputedStyle(clip);
    expect(style.filter).toBe('none');
    if (CSS.supports('backdrop-filter', 'url(#glass-distortion)')) {
      expect(style.backdropFilter).toContain('glass-distortion');
    }
    fixture.componentRef.setInput('liquid', false);
    fixture.detectChanges();
    expect(style.backdropFilter).toBe('none');
  });
});
