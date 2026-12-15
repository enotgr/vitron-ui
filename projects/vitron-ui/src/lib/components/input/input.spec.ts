import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { VuiInput } from './input';
import { VuiCheckbox } from '../checkbox';
import { VuiRadio } from '../radio';

@Component({
  imports: [ReactiveFormsModule, VuiInput, VuiCheckbox, VuiRadio],
  template: `
    <vui-input label="Project" [formControl]="name" />
    <vui-checkbox label="Notify" [formControl]="notify" />
    <vui-radio value="team" name="access" [formControl]="access" />
    <vui-radio value="private" name="access" [formControl]="access" />
  `,
})
class ProjectForm {
  name = new FormControl('Draft');
  notify = new FormControl(false);
  access = new FormControl('team');
}

describe('Vitron form controls', () => {
  function setup() {
    const fixture = TestBed.createComponent(ProjectForm);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [name, notify, team, personal] = Array.from(root.querySelectorAll('input'));
    return { fixture, root, form: fixture.componentInstance, name, notify, team, personal };
  }

  it('reflects initial and programmatic input values, edits and resets', () => {
    const { fixture, form, name } = setup();
    expect(name.value).toBe('Draft');
    form.name.setValue('Published');
    fixture.detectChanges();
    expect(name.value).toBe('Published');
    name.value = 'Edited';
    name.dispatchEvent(new Event('input'));
    expect(form.name.value).toBe('Edited');
    form.name.reset();
    fixture.detectChanges();
    expect(name.value).toBe('');
  });

  it('mirrors disabled and enabled states for all native fields', () => {
    const { fixture, form, root } = setup();
    const fields = Array.from(root.querySelectorAll('input'));
    const controls = [form.name, form.notify, form.access];
    controls.forEach(control => control.disable());
    fixture.detectChanges();
    expect(fields.every(field => field.disabled)).toBeTrue();
    controls.forEach(control => control.enable());
    fixture.detectChanges();
    expect(fields.every(field => !field.disabled)).toBeTrue();
  });

  it('supports clicking checkbox text and marks fields touched on blur', () => {
    const { form, root, notify, team } = setup();
    root.querySelector<HTMLElement>('vui-checkbox .label')!.click();
    expect(form.notify.value).toBeTrue();
    notify.dispatchEvent(new Event('blur'));
    team.dispatchEvent(new Event('blur'));
    expect(form.notify.touched).toBeTrue();
    expect(form.access.touched).toBeTrue();
  });

  it('selects the initial radio again after selecting another option', () => {
    const { fixture, form, team, personal } = setup();
    expect(team.checked).toBeTrue();
    personal.click();
    fixture.detectChanges();
    expect(form.access.value).toBe('private');
    team.click();
    fixture.detectChanges();
    expect(form.access.value).toBe('team');
    expect(personal.checked).toBeFalse();
    form.access.reset();
    fixture.detectChanges();
    expect(team.checked || personal.checked).toBeFalse();
  });
});
