import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VuiTab, VuiTabs } from './tabs';

@Component({
  imports: [VuiTabs, VuiTab],
  template: `
    <vui-tabs groupId="profile" label="Profile" [lazy]="lazy" [(selectedIndex)]="selected">
      <ng-template vuiTab="Details" [disabled]="locked"><input /></ng-template>
      <ng-template vuiTab="Private" disabled>Private</ng-template>
      <ng-template vuiTab="History">History</ng-template>
    </vui-tabs>
  `,
})
class Profile {
  selected = 0;
  locked = false;
  lazy = false;
}

describe('VuiTabs', () => {
  function setup() {
    const fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const buttons = root.querySelectorAll('button');
    const panels = root.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    function press(index: number, key: string) {
      buttons[index].dispatchEvent(new KeyboardEvent('keydown', { key }));
      fixture.detectChanges();
    }
    return { fixture, buttons, panels, press };
  }

  it('insets tab corners by the list padding as the theme changes', () => {
    const { buttons, press } = setup();
    const list = buttons[0].parentElement!;
    const radius = (tab: HTMLButtonElement) => getComputedStyle(tab).borderTopLeftRadius;
    expect(radius(buttons[0])).toBe('8px');
    list.style.setProperty('--vitron-border-radius', '24px');
    expect(radius(buttons[0])).toBe('20px');
    press(0, 'End');
    expect(buttons[2].getAttribute('aria-selected')).toBe('true');
    expect(radius(buttons[2])).toBe('20px');
    list.style.setProperty('--vitron-offset-xs-s', '6px');
    expect(radius(buttons[2])).toBe('18px');
    list.style.setProperty('--vitron-border-radius', '2px');
    expect(radius(buttons[2])).toBe('0px');
  });

  it('reveals the whole selected tab in a scrolling list', () => {
    const { buttons, press } = setup();
    const list = buttons[0].parentElement!;
    list.style.width = '155px';
    const inset = () => list.getBoundingClientRect().right - buttons[2].getBoundingClientRect().right;
    expect(inset()).toBeLessThan(0);
    press(0, 'End');
    expect(inset()).toBeGreaterThanOrEqual(3);
    press(2, 'Home');
    expect(list.scrollLeft).toBe(0);
    buttons[2].click();
    expect(inset()).toBeGreaterThanOrEqual(3);
  });

  it('keeps the eager default and mounts lazy panels only once on first activation', () => {
    expect(setup().panels[2].textContent).toContain('History');
    const fixture = TestBed.createComponent(Profile);
    const host = fixture.componentInstance;
    host.lazy = true;
    fixture.detectChanges();
    const panels = fixture.nativeElement.querySelectorAll('[role="tabpanel"]');
    const input = panels[0].querySelector('input');
    input.value = 'Unsaved';
    expect(panels[2].textContent).toBe('');
    host.selected = 2;
    fixture.detectChanges();
    expect(panels[2].textContent).toContain('History');
    expect(panels[1].textContent).toBe('');
    host.selected = 0;
    fixture.detectChanges();
    expect(panels[0].querySelector('input')).toBe(input);
    expect(input.value).toBe('Unsaved');
    expect(panels[2].textContent).toContain('History');
  });

  it('links tabs and panels, notifies the parent and preserves field state', () => {
    const { buttons, panels, fixture } = setup();
    expect(buttons[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].getAttribute('aria-labelledby')).toBe(buttons[0].id);
    panels[0].querySelector('input')!.value = 'Draft';
    buttons[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toBe(2);
    expect(panels[0].hidden).toBeTrue();
    expect(panels[2].hidden).toBeFalse();
    fixture.componentInstance.selected = 0;
    fixture.detectChanges();
    expect(panels[0].querySelector('input')!.value).toBe('Draft');
  });

  it('moves focus, skips disabled tabs, wraps and handles Home and End', () => {
    const { buttons, press } = setup();
    press(0, 'ArrowRight');
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].tabIndex).toBe(0);
    expect(buttons[0].tabIndex).toBe(-1);
    press(2, 'ArrowRight');
    expect(document.activeElement).toBe(buttons[0]);
    press(0, 'End');
    expect(document.activeElement).toBe(buttons[2]);
    press(2, 'Home');
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('falls back to an available panel when the selected tab is disabled', () => {
    const { fixture, panels } = setup();
    fixture.componentInstance.locked = true;
    fixture.detectChanges();
    expect(panels[0].hidden).toBeTrue();
    expect(panels[2].hidden).toBeFalse();
  });
});
