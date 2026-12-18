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
  function createInput() {
    const fixture = TestBed.createComponent(VuiInput);
    // FieldBase clears the host ID, so TestBed cannot find its root by ID at teardown.
    fixture.componentRef.onDestroy(() => fixture.nativeElement.remove());
    return fixture;
  }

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

  it('paints the border and focus ring above the refracted backdrop', () => {
    const { root, name, form, fixture } = setup();
    const wrapper = root.querySelector('.vui-input-wrapper')!;
    const glass = wrapper.querySelector('.vitron-glass-filter')!;
    const frame = getComputedStyle(wrapper, '::after');
    expect(Number(frame.zIndex)).toBeGreaterThan(Number(getComputedStyle(glass).zIndex));
    expect(frame.pointerEvents).toBe('none');
    expect(frame.borderTopStyle).toBe('solid');
    expect(frame.outlineStyle).toBe('none');
    name.focus();
    expect(getComputedStyle(wrapper).outlineStyle).toBe('none');
    expect(frame.outlineWidth).toBe('2px');
    form.name.disable();
    fixture.detectChanges();
    expect(frame.borderTopStyle).toBe('dashed');
    expect(frame.outlineStyle).toBe('none');
  });

  it('aligns floating labels with the text and preserves the native label', () => {
    const fixture = createInput();
    fixture.componentRef.setInput('label', 'Email');
    fixture.componentRef.setInput('floatingLabel', true);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('input');
    const label = field.labels[0];
    expect(label.textContent).toBe('Email');
    expect(getComputedStyle(label).position).toBe('absolute');
    const style = getComputedStyle(field);
    expect(style.paddingTop).toBe(style.paddingBottom);
    fixture.componentRef.setInput('floatingLabel', false);
    fixture.detectChanges();
    expect(getComputedStyle(label).position).toBe('static');
  });

  it('floats above focused or populated fields and returns after an empty blur', () => {
    const fixture = createInput();
    fixture.componentRef.setInput('label', 'Name');
    fixture.componentRef.setInput('floatingLabel', true);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const field = root.querySelector('input')!;
    const label = field.labels![0];
    label.style.transition = 'none';
    function position(raised: boolean) {
      const rect = field.getBoundingClientRect();
      const caption = label.getBoundingClientRect();
      const expected = rect.top + (raised ? 0 : rect.height / 2);
      expect(Math.abs(caption.top + caption.height / 2 - expected)).toBeLessThan(1.5);
    }

    position(false);
    field.focus();
    position(true);
    field.value = 'Ada';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.blur();
    position(true);
    fixture.componentInstance.writeValue(null);
    fixture.detectChanges();
    position(false);
    fixture.componentInstance.writeValue(0);
    fixture.detectChanges();
    position(true);
    fixture.componentInstance.writeValue('');
    fixture.detectChanges();
    field.focus();
    position(true);
    field.blur();
    position(false);
  });

  it('preserves placeholders with a floating label, a static label or no label', () => {
    const fixture = createInput();
    fixture.componentRef.setInput('label', 'Email');
    fixture.componentRef.setInput('placeholder', 'alex@example.com');
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const opacity = () => getComputedStyle(field, '::placeholder').opacity;
    expect(field.placeholder).toBe('alex@example.com');
    expect(opacity()).toBe('1');
    fixture.componentRef.setInput('floatingLabel', true);
    fixture.detectChanges();
    expect(field.placeholder.trim()).toBe('');
    expect(field.matches(':placeholder-shown')).toBeTrue();
    expect(opacity()).toBe('0');
    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    expect(opacity()).toBe('1');
    expect(field.placeholder).toBe('alex@example.com');
  });

  it('exposes the floating hint on focus and removes it on blur, including after reset', () => {
    const fixture = createInput();
    const set = (name: string, value: string | boolean) => fixture.componentRef.setInput(name, value);
    set('label', 'Email');
    set('floatingLabel', true);
    set('placeholder', 'alex@example.com');
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(field.placeholder.trim()).toBe('');
    field.focus();
    fixture.detectChanges();
    expect(field.placeholder).toBe('alex@example.com');
    fixture.componentInstance.writeValue('Ada');
    fixture.detectChanges();
    expect(field.matches(':placeholder-shown')).toBeFalse();
    fixture.componentInstance.writeValue(null);
    set('placeholder', 'name@example.com');
    fixture.detectChanges();
    expect(field.matches(':placeholder-shown')).toBeTrue();
    expect(field.placeholder).toBe('name@example.com');
    field.blur();
    fixture.detectChanges();
    expect(field.placeholder.trim()).toBe('');
    expect(field.labels![0].textContent).toBe('Email');
  });

  it('leaves a gap in the focus ring for the floating label', () => {
    const fixture = createInput();
    fixture.componentRef.setInput('floatingLabel', true);
    fixture.componentRef.setInput('label', 'Email address');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const field = root.querySelector('input')!;
    root.style.display = 'block';
    root.style.textAlign = 'center';
    const ring = root.querySelector('fieldset')!;
    const gap = ring.querySelector('legend')!;
    expect(ring.getAttribute('aria-hidden')).toBe('true');
    expect(field.labels!.length).toBe(1);
    expect(getComputedStyle(ring).display).toBe('none');
    field.focus();
    expect(getComputedStyle(ring).borderTopWidth).toBe('2px');
    const glass = root.querySelector('.vitron-glass-filter')!;
    expect(Number(getComputedStyle(ring).zIndex)).toBeGreaterThan(Number(getComputedStyle(glass).zIndex));
    expect(gap.textContent).toBe(field.labels![0].textContent);
    expect(gap.getBoundingClientRect().width).toBeGreaterThan(10);
    const label = field.labels![0];
    expect(gap.getBoundingClientRect().left).toBeCloseTo(label.getBoundingClientRect().left - 5, 0);
    root.dir = 'rtl';
    expect(gap.getBoundingClientRect().right).toBeCloseTo(label.getBoundingClientRect().right + 5, 0);
    field.blur();
    expect(getComputedStyle(ring).display).toBe('none');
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

  it('keeps the check mark visible when the checked field is disabled', () => {
    const { fixture, form, root } = setup();
    form.notify.setValue(true);
    form.notify.disable();
    fixture.detectChanges();
    const mark = root.querySelector('vui-checkbox svg path')!;
    expect(parseFloat(getComputedStyle(mark).strokeDashoffset)).toBe(0);
  });

  it('restores the native controls after a synchronous rollback', () => {
    const { fixture, form, name, notify, team, personal } = setup();
    name.value = 'Rejected edit';
    name.dispatchEvent(new Event('input'));
    notify.click();
    personal.click();
    form.name.reset('Draft');
    form.notify.reset(false);
    form.access.reset('team');
    fixture.detectChanges();
    expect(name.value).toBe('Draft');
    expect(notify.checked).toBeFalse();
    expect(team.checked).toBeTrue();
    expect(personal.checked).toBeFalse();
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
