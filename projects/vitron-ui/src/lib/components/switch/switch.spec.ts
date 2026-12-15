import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VuiSwitch } from './switch';

@Component({
  imports: [VuiSwitch, ReactiveFormsModule],
  template: `
    <vui-switch label="Notifications" [formControl]="notify" (checkedChange)="userChanges.push($event)" />
    <vui-switch label="Sync" [(checked)]="sync" />
  `,
})
class Preferences {
  readonly notify = new FormControl(true);
  sync = false;
  userChanges: boolean[] = [];
}

describe('VuiSwitch', () => {
  function setup() {
    const fixture = TestBed.createComponent(Preferences);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [notify, sync] = Array.from(root.querySelectorAll('input'));
    return { notify, sync, form: fixture.componentInstance, fixture };
  }

  it('uses a labelled switch and supports two-way binding', () => {
    const { sync, form, fixture } = setup();
    expect(sync.getAttribute('role')).toBe('switch');
    expect(sync.labels![0].textContent).toContain('Sync');
    sync.labels![0].click();
    expect(form.sync).toBeTrue();
    fixture.detectChanges();
    form.sync = false;
    fixture.detectChanges();
    expect(sync.checked).toBeFalse();
  });

  it('reports user changes once and tracks reset, blur and disabled state', () => {
    const { notify, form, fixture } = setup();
    const changes = jasmine.createSpy();
    form.notify.valueChanges.subscribe(changes);
    expect(notify.checked).toBeTrue();
    notify.click();
    expect(form.notify.value).toBeFalse();
    expect(changes).toHaveBeenCalledTimes(1);
    notify.dispatchEvent(new Event('blur'));
    expect(form.notify.touched).toBeTrue();
    form.notify.reset(true);
    form.notify.disable();
    fixture.detectChanges();
    expect(notify.disabled).toBeTrue();
    expect(form.userChanges).toEqual([false]);
    notify.click();
    expect(notify.checked).toBeTrue();
    form.notify.enable();
    fixture.detectChanges();
    expect(notify.disabled).toBeFalse();
  });
});
