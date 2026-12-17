import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VuiGlassContentWrapper } from './glass-content-wrapper';
import { VuiGlassFilter } from '../glass-filter';

@Component({
  imports: [VuiGlassFilter, VuiGlassContentWrapper],
  template: '<vui-glass-filter /><vui-glass-content-wrapper [liquid]="liquid" />',
})
class GlassExample {
  liquid = true;
}

describe('Glass rendering', () => {
  it('refracts only the backdrop and disables it for opaque controls', () => {
    const fixture = TestBed.createComponent(GlassExample);
    fixture.detectChanges();
    const clip = fixture.nativeElement.querySelector('.vitron-glass-filter');
    expect(fixture.nativeElement.querySelector('#glass-distortion').isConnected).toBeTrue();
    const style = getComputedStyle(clip);
    expect(style.filter).toBe('none');
    if (CSS.supports('backdrop-filter', 'url(#glass-distortion)')) {
      expect(style.backdropFilter).toContain('glass-distortion');
    }
    fixture.componentInstance.liquid = false;
    fixture.detectChanges();
    expect(style.backdropFilter).toBe('none');
  });
});
