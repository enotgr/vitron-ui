import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  VuiAlert, VuiBadge, VuiButton, VuiCheckbox, VuiInput, VuiProgress,
  VuiRadio, VuiSwitch, VuiTab, VuiTabs,
} from '../public-api';

@Component({
  imports: [VuiAlert, VuiBadge, VuiButton, VuiCheckbox, VuiInput, VuiProgress,
    VuiRadio, VuiSwitch, VuiTab, VuiTabs],
  template: `
    <vui-button variant="solid">Default</vui-button>
    <section [style.--vitron-accent]="accent">
      <vui-button variant="solid">Save</vui-button>
      <vui-tabs groupId="test" label="Sections">
        <ng-template vuiTab="Overview">Overview</ng-template>
      </vui-tabs>
      <vui-checkbox label="Notify" />
      <vui-radio value="team" label="Team" />
      <vui-switch label="Sharing" [checked]="true" />
      <vui-progress label="Files" [value]="50" />
      <vui-input label="Name" />
      <vui-alert>Update</vui-alert>
      <vui-badge tone="info">Info</vui-badge>
      <vui-badge tone="success">Saved</vui-badge>
    </section>
  `,
})
class AccentExample {
  accent = '#0f766e';
}

describe('Accent color', () => {
  function setup() {
    const fixture = TestBed.createComponent(AccentExample);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const scope = root.querySelector('section')!;
    const style = (selector: string, pseudo?: string) =>
      getComputedStyle(scope.querySelector(selector)!, pseudo);
    return { root, scope, style, fixture };
  }

  it('inherits scoped accents across themes without affecting siblings or status colors', () => {
    const { root, scope, style, fixture } = setup();
    const outside = getComputedStyle(root.querySelector('.vitron-glass-overlay')!);
    expect(outside.backgroundColor).toBe('rgb(36, 83, 212)');
    for (const selector of ['.vitron-glass-overlay', '[role="tab"]', '.fill', '.marker',
      'vui-badge[data-tone="info"]', '[role="switch"]']) {
      expect(style(selector).backgroundColor).withContext(selector).toBe('rgb(15, 118, 110)');
    }
    const status = style('[data-tone="success"]').backgroundColor;
    scope.className = 'vui-dark';
    fixture.componentInstance.accent = '#facc15';
    fixture.detectChanges();
    expect(style('.vitron-glass-overlay').backgroundColor).toBe('rgb(250, 204, 21)');
    expect(style('.fill').backgroundColor).toBe('rgb(250, 204, 21)');
    expect(style('[data-tone="success"]').backgroundColor).toBe(status);
    expect(outside.backgroundColor).toBe('rgb(36, 83, 212)');
  });

  it('uses contrasting text and marks, respecting a foreground override', () => {
    const { fixture, style, scope } = setup();
    expect(style('button.solid').color).toBe('rgb(255, 255, 255)');
    fixture.componentInstance.accent = '#ffff00';
    fixture.detectChanges();
    if (CSS.supports('color: contrast-color(white)')) {
      expect(style('button.solid').color).toBe('rgb(0, 0, 0)');
    }
    scope.className = 'vui-dark';
    fixture.componentInstance.accent = '#290000';
    fixture.detectChanges();
    const tab = style('[role="tab"][aria-selected="true"]');
    expect(tab.backgroundColor).toBe('rgb(41, 0, 0)');
    expect(tab.color).toBe('rgb(255, 255, 255)');

    fixture.componentInstance.accent = '#ffff00';
    fixture.detectChanges();
    scope.style.setProperty('--vitron-on-accent', '#171717');
    const ink = 'rgb(23, 23, 23)';
    for (const selector of ['button.solid', '[role="tab"]', '.marker', 'vui-badge[data-tone="info"]']) {
      expect(style(selector).color).withContext(selector).toBe(ink);
    }
    expect(style('[role="switch"]', '::before').backgroundColor).toBe(ink);
    expect(style('vui-checkbox path').stroke).toBe(ink);
    scope.querySelector<HTMLInputElement>('vui-radio input')!.click();
    expect(style('vui-radio input').backgroundImage).toContain(ink);
  });

  it('allows independent focus and progress colors', () => {
    const { scope, style } = setup();
    scope.querySelector<HTMLInputElement>('vui-input input')!.focus();
    expect(style('.vui-input-wrapper', '::after').outlineColor).toBe('rgb(15, 118, 110)');
    scope.style.setProperty('--vitron-focus', '#123456');
    scope.style.setProperty('--vitron-fill', '#654321');
    expect(style('.vui-input-wrapper', '::after').outlineColor).toBe('rgb(18, 52, 86)');
    expect(style('.fill').backgroundColor).toBe('rgb(101, 67, 33)');
  });
});
