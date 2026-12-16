import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { VuiSelect } from './select';

@Component({
  imports: [ReactiveFormsModule, VuiSelect],
  template: `
    <label for="priority">Priority</label>
    <select vuiSelect id="priority" [formControl]="priority" required>
      <option [ngValue]="null" disabled>Select a priority</option>
      @for (level of levels; track level) {
        <option [ngValue]="level">{{ level }}</option>
      }
    </select>
    <select vuiSelect multiple aria-label="Tags" [formControl]="tags">
      <option value="draft">Draft</option>
      <option value="new">New</option>
    </select>
  `,
})
class ChoiceForm {
  readonly levels = [1, 2];
  readonly priority = new FormControl<number | null>(null);
  readonly tags = new FormControl(['new']);
}

describe('VuiSelect', () => {
  function setup() {
    const fixture = TestBed.createComponent(ChoiceForm);
    fixture.detectChanges();
    const fields: NodeListOf<HTMLSelectElement> = fixture.nativeElement.querySelectorAll('select');
    return { form: fixture.componentInstance, priority: fields[0], tags: fields[1] };
  }

  it('keeps typed option values, label, required state, blur and reset', () => {
    const { form, priority } = setup();
    expect(priority.classList).toContain('vui-select');
    expect(priority.labels[0].textContent).toBe('Priority');
    expect(priority.selectedIndex).toBe(0);
    expect(form.priority.invalid).toBeTrue();
    priority.selectedIndex = 2;
    priority.dispatchEvent(new Event('change'));
    expect(form.priority.value).toBe(2);
    expect(form.priority.valid).toBeTrue();
    priority.dispatchEvent(new Event('blur'));
    expect(form.priority.touched).toBeTrue();
    form.priority.reset();
    expect(priority.selectedIndex).toBe(0);
    form.priority.disable();
    expect(priority.disabled).toBeTrue();
  });

  it('reserves space for the inset arrow only on dropdowns', () => {
    const { priority, tags } = setup();
    const style = getComputedStyle(priority);
    expect(getComputedStyle(tags).backgroundImage).toBe('none');
    if (matchMedia('(forced-colors: active)').matches) {
      expect(style.appearance).not.toBe('none');
      return;
    }
    const customizable = CSS.supports('appearance: base-select') && CSS.supports('selector(::picker(select))');
    expect(style.appearance).toBe(customizable ? 'base-select' : 'none');
    if (customizable) {
      expect(getComputedStyle(priority, '::picker(select)').appearance).toBe('base-select');
      expect(getComputedStyle(tags).appearance).not.toBe('base-select');
    }
    expect(style.backgroundPositionX).toContain('100% - 16px');
    expect(parseFloat(style.paddingInlineEnd)).toBeGreaterThanOrEqual(36);
    priority.dir = 'rtl';
    expect(style.backgroundPositionX).toContain('16px');
    expect(style.paddingLeft).toBe(style.paddingInlineEnd);
    priority.size = 4;
    expect(style.backgroundImage).toBe('none');
    expect(style.appearance).not.toBe('none');
    expect(style.appearance).not.toBe('base-select');
  });

  it('lets the browser mirror the value without adding a form action or a listbox trigger', async () => {
    const { form, priority, tags } = setup();
    expect(tags.querySelector('button')).toBeNull();
    if (!('HTMLSelectedContentElement' in window) || !CSS.supports('appearance: base-select')
        || !CSS.supports('selector(::picker(select))')) return;
    const trigger = priority.querySelector('button')!;
    expect(trigger.type).toBe('button');
    const value = trigger.querySelector('selectedcontent')!;
    form.priority.setValue(2);
    expect(value.textContent).toBe('2');
    priority.options[2].textContent = 'High';
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(value.textContent).toBe('High');
    expect(form.priority.value).toBe(2);
    form.priority.reset();
    expect(value.textContent).toBe('Select a priority');
  });

  it('supports multiple selected options in both directions', () => {
    const { form, tags } = setup();
    expect(tags.selectedIndex).toBe(1);
    tags.options[0].selected = true;
    tags.dispatchEvent(new Event('change'));
    expect(form.tags.value).toEqual(['draft', 'new']);
    form.tags.setValue(['draft']);
    expect(tags.selectedOptions.length).toBe(1);
    expect(tags.selectedIndex).toBe(0);
  });
});
