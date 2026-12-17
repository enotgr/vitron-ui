import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VuiButton, VuiCard, VuiGlassFilter, VuiMode, VuiRenderMode } from '../public-api';

@Component({
  imports: [VuiButton, VuiCard, VuiGlassFilter, VuiMode],
  template: `
    @if (svg) { <vui-glass-filter /> }
    <div [vuiMode]="outer">
      <vui-card class="vui-dark">
        <vui-button [vuiMode]="inner">Local</vui-button>
        <vui-button variant="solid">Action</vui-button>
        <vui-button [liquid]="false">Opaque</vui-button>
      </vui-card>
    </div>
  `,
})
class Surfaces {
  svg = true;
  outer: VuiRenderMode | null = null;
  inner: VuiRenderMode | null = null;
}

describe('Rendering modes', () => {
  function setup() {
    const fixture = TestBed.createComponent(Surfaces);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const filters = [...root.querySelectorAll('.vitron-glass-filter')].map(el => getComputedStyle(el));
    const fills = [...root.querySelectorAll('.vitron-glass-overlay')].map(el => getComputedStyle(el));
    return { fixture, host, filters, fills, root };
  }

  it('preserves the accent and opaque button override across nested scopes', () => {
    const { fixture, host, filters, fills } = setup();
    const accent = fills[2].backgroundColor;
    host.outer = 'solid';
    fixture.detectChanges();
    expect(filters.every(el => el.backdropFilter === 'none')).toBeTrue();
    expect(fills[0].backgroundColor).toBe('rgb(28, 28, 28)');
    expect(fills[2].backgroundColor).toBe(accent);
    host.inner = 'glass';
    fixture.detectChanges();
    expect(filters[1].backdropFilter).toContain('blur');
    expect(filters[1].backdropFilter).not.toContain('url(');
    expect(fills[1].backgroundColor).toContain('rgba');
    host.inner = null;
    host.outer = 'translucent';
    fixture.detectChanges();
    expect(filters.every(el => el.backdropFilter === 'none')).toBeTrue();
    expect(fills[0].backgroundColor).toContain('rgba');
    host.outer = 'liquid';
    fixture.detectChanges();
    expect(filters[3].backdropFilter).toBe('none');
  });

  it('falls back to blur without the SVG and honors custom refraction only in liquid mode', () => {
    const { fixture, host, filters, root } = setup();
    host.svg = false;
    fixture.detectChanges();
    expect(filters[0].backdropFilter).not.toContain('url(');
    expect(filters[0].backdropFilter).toContain('blur');
    root.style.setProperty('--vitron-refraction', 'brightness(2)');
    expect(filters[0].backdropFilter).toContain('brightness(2)');
    host.outer = 'glass';
    host.inner = 'liquid';
    fixture.detectChanges();
    expect(filters[0].backdropFilter).not.toContain('brightness');
    expect(filters[1].backdropFilter).toContain('brightness(2)');
  });
});
