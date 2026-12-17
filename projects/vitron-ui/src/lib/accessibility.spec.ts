import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { VuiCheckbox, VuiInput, VuiRadio, VuiSwitch } from '../public-api';

@Component({
  imports: [VuiInput, VuiCheckbox, VuiRadio, VuiSwitch, ReactiveFormsModule],
  template: `
    <span id="help">External description</span>
    <span id="title">External name</span>
    <vui-input id="code" aria-label="Access code" aria-describedby="help help code-hint"
      hint="Six digits" error="Check the code" [formControl]="code" />
    <vui-checkbox id="agree" label="Terms" aria-labelledby="title" [invalid]="rejected"
      hint="Read the conditions" error="Please agree" [disabled]="disabled" />
    <vui-radio [id]="radioId" name="plan" value="starter" label="Starter"
      [aria-describedby]="extra" required hint="Free" />
    <label for="notify">Notifications</label>
    <vui-switch id="notify" label="Notify" hint="By email" required
      [invalid]="rejected" error="Turn on alerts" />
  `,
})
class FieldExample {
  code = new FormControl('', Validators.required);
  extra = 'help';
  radioId = 'choice';
  disabled = false;
  rejected = false;
}

@Component({
  imports: [ReactiveFormsModule, VuiInput],
  template: `
    <form [formGroup]="form" (ngSubmit)="field().focusControl()">
      <vui-input id="email" label="Email" formControlName="email" error="Email required" />
      <vui-input id="second" label="Last name" formControlName="last" error="Last name required" />
      <button>Submit</button>
    </form>
  `,
})
class SubmitExample {
  readonly form = new FormGroup({
    email: new FormControl('', Validators.required),
    last: new FormControl('', Validators.required),
  });
  readonly field = viewChild.required(VuiInput);
}

describe('Accessible fields', () => {
  function setup() {
    const fixture = TestBed.createComponent(FieldExample);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [code, agree, radio, notify] = Array.from(root.querySelectorAll('input'));
    return { fixture, root, code, agree, radio, notify, host: fixture.componentInstance };
  }

  it('forwards native names and merges descriptions without duplicate IDs', () => {
    const { root, code, agree, radio, notify, fixture, host } = setup();
    expect(code.getAttribute('aria-label')).toBe('Access code');
    expect(code.getAttribute('aria-describedby')).toBe('help code-hint');
    expect(root.querySelector('vui-input')!.hasAttribute('aria-label')).toBeFalse();
    expect(agree.getAttribute('aria-labelledby')).toBe('title');
    expect(agree.labels!.length).toBe(1);
    expect(notify.getAttribute('aria-describedby')).toBe('notify-hint');
    expect(radio.required && notify.required).toBeTrue();
    expect(radio.getAttribute('aria-describedby')).toBe('help choice-hint');
    host.radioId = 'changed';
    host.extra = '';
    fixture.detectChanges();
    expect(radio.getAttribute('aria-describedby')).toBe('changed-hint');
    expect(root.querySelector('#choice-hint')).toBeNull();
    expect(root.querySelector('#changed-hint')!.textContent).toBe('Free');
  });

  it('associates the switch ID with the native input for external label activation', () => {
    const { root, notify, fixture } = setup();
    expect(root.querySelectorAll('#notify').length).toBe(1);
    expect(root.querySelector('#notify')).toBe(notify);
    const label = root.querySelector<HTMLLabelElement>('label[for="notify"]')!;
    expect(label.control).toBe(notify);
    label.click();
    fixture.detectChanges();
    expect(notify.checked).toBeTrue();
  });

  it('reveals errors after touch and clears stale references on reset or disable', () => {
    const { host, code, root, fixture } = setup();
    const live = root.querySelector('vui-input [aria-live="polite"]')!;
    expect(code.hasAttribute('aria-invalid')).toBeFalse();
    expect(live.textContent).toBe('');
    host.code.markAsTouched();
    fixture.detectChanges();
    expect(code.getAttribute('aria-invalid')).toBe('true');
    expect(code.getAttribute('aria-describedby')).toBe('help code-hint code-error');
    expect(live.textContent).toBe('Check the code');
    host.code.setValue('123456');
    fixture.detectChanges();
    expect(live.textContent).toBe('');
    host.code.setErrors({ server: true });
    fixture.detectChanges();
    expect(live.textContent).toBe('Check the code');
    host.code.disable();
    fixture.detectChanges();
    expect(code.hasAttribute('aria-invalid')).toBeFalse();
    expect(code.getAttribute('aria-describedby')).toBe('help code-hint');
    host.code.enable();
    host.code.reset();
    fixture.detectChanges();
    expect(root.querySelector('#code-error')).toBeNull();
  });

  it('tracks replacement controls, explicit invalid state and disabled overrides', () => {
    const { host, code, agree, notify, fixture } = setup();
    host.code = new FormControl('', Validators.required);
    host.rejected = true;
    fixture.detectChanges();
    host.code.markAsTouched();
    fixture.detectChanges();
    expect(code.getAttribute('aria-invalid')).toBe('true');
    expect(agree.getAttribute('aria-describedby')).toBe('agree-hint agree-error');
    expect(notify.getAttribute('aria-describedby')).toBe('notify-hint notify-error');
    host.disabled = true;
    fixture.detectChanges();
    expect(agree.hasAttribute('aria-invalid')).toBeFalse();
  });

  it('updates untouched OnPush fields even when only the first input receives focus', () => {
    const fixture = TestBed.createComponent(SubmitExample);
    fixture.detectChanges();
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const second = root.querySelector('#second')!;
    root.querySelector('button')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.last.untouched).toBeTrue();
    expect(second.getAttribute('aria-invalid')).toBe('true');
    root.querySelector('form')!.reset();
    fixture.detectChanges();
    expect(second.hasAttribute('aria-invalid')).toBeFalse();
  });

  it('announces invalid untouched fields on submit and focuses the native field', () => {
    const fixture = TestBed.createComponent(SubmitExample);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const field = root.querySelector('input')!;
    expect(field.hasAttribute('aria-invalid')).toBeFalse();
    root.querySelector('button')!.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(field);
    expect(field.getAttribute('aria-describedby')).toBe('email-error');
    root.querySelector('form')!.reset();
    fixture.detectChanges();
    expect(field.hasAttribute('aria-invalid')).toBeFalse();
  });
});
