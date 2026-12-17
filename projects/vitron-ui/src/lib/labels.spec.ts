import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VuiCheckbox, VuiInput, VuiRadio } from '../public-api';

@Component({
  imports: [ReactiveFormsModule, VuiInput, VuiCheckbox, VuiRadio],
  template: `
    <label for="account">External name</label>
    <vui-input id="account" label="Account" [disabled]="disabled" />
    <vui-checkbox id="updates" label="Updates" [formControl]="updates" />
    <vui-radio id="pro" name="plan" label="Pro" value="pro" [formControl]="plan" />
    <label [attr.for]="prefix + '-name'">Bound name</label>
    <vui-input [id]="prefix + '-name'" />
    <vui-checkbox [id]="prefix + '-updates'" label="More" />
    <vui-radio [id]="prefix + '-plan'" name="plan" label="Free" value="free" [formControl]="plan" />
    @for (i of [1, 2]; track i) {
      <vui-input label="Note" />
      <vui-checkbox label="Extra" />
      <vui-radio name="extra" label="Option" [value]="i.toString()" />
    }
  `,
})
class LabelExamples {
  prefix = 'first';
  disabled = false;
  updates = new FormControl(false);
  plan = new FormControl('free');
}

describe('Native field labels', () => {
  function setup() {
    const fixture = TestBed.createComponent(LabelExamples);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const fields = Array.from(root.querySelectorAll('input'));
    return { fixture, root, fields, form: fixture.componentInstance };
  }

  it('gives only the native fields their static, bound and generated IDs', () => {
    const { root, fields, form, fixture } = setup();
    const ids = fields.map(field => field.id);
    expect(ids.slice(0, 6)).toEqual(['account', 'updates', 'pro', 'first-name', 'first-updates', 'first-plan']);
    expect(new Set(ids).size).toBe(12);
    for (const field of fields) {
      expect(field.id).toBeTruthy();
      expect(root.querySelectorAll('[id="' + field.id + '"]').length).withContext(field.id).toBe(1);
      expect(field.labels!.length).withContext(field.id).toBeGreaterThan(0);
    }
    form.prefix = 'second';
    fixture.detectChanges();
    expect(fields.slice(3, 6).map(field => field.id)).toEqual(['second-name', 'second-updates', 'second-plan']);
    expect(fields.slice(6).map(field => field.id)).toEqual(ids.slice(6));
    expect(root.querySelector('[id^="first-"]')).toBeNull();
    for (const label of Array.from(root.querySelectorAll('label'))) {
      expect(label.control).withContext(label.htmlFor).toBe(root.querySelector<HTMLInputElement>('input[id="' + label.htmlFor + '"]'));
    }
  });

  it('focuses from external and internal labels and updates each form control once', () => {
    const { root, fields, form } = setup();
    const changes: unknown[] = [];
    form.updates.valueChanges.subscribe(value => changes.push(value));
    form.plan.valueChanges.subscribe(value => changes.push(value));
    for (const label of Array.from(root.querySelectorAll<HTMLLabelElement>('label[for="account"]'))) {
      fields[0].blur();
      label.click();
      expect(document.activeElement).toBe(fields[0]);
    }
    root.querySelector<HTMLElement>('label.label[for="updates"]')!.click();
    root.querySelector<HTMLElement>('label[for="pro"]')!.click();
    expect(changes).toEqual([true, 'pro']);
    expect(fields[2].checked).toBeTrue();
    expect(fields[5].checked).toBeFalse();
  });

  it('does not activate disabled fields through labels', () => {
    const { root, fields, form, fixture } = setup();
    form.disabled = true;
    form.updates.disable();
    form.plan.disable();
    fixture.detectChanges();
    for (const field of fields.slice(0, 3)) {
      expect(field.disabled).toBeTrue();
      root.querySelector<HTMLLabelElement>('label[for="' + field.id + '"]')!.click();
      expect(document.activeElement).not.toBe(field);
    }
    expect(form.updates.value).toBeFalse();
    expect(form.plan.value).toBe('free');
  });
});
