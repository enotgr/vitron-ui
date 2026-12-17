import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VuiInput, VuiRadio } from '../public-api';

@Component({
  imports: [ReactiveFormsModule, VuiInput, VuiRadio],
  template: `
    <vui-input label="Name" [formControl]="name" (focus)="focusCount = focusCount + 1" (blur)="blurCount = blurCount + 1" />
    <vui-radio name="scope" label="Team" value="team" [formControl]="scope" />
    <vui-radio name="scope" label="Account" value="account" [formControl]="scope" />
  `,
})
class Example {
  readonly field = viewChild.required(VuiInput);
  readonly radio = viewChild.required(VuiRadio);
  readonly name = new FormControl('');
  readonly scope = new FormControl('account');
  focusCount = 0;
  blurCount = 0;
}

describe('Form event contracts', () => {
  function setup() {
    const fixture = TestBed.createComponent(Example);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { root, host: fixture.componentInstance, input: root.querySelector('input')! };
  }

  it('preserves direct subscriptions, original event payloads and native bubbling', () => {
    const { host, input, root } = setup();
    const field = host.field();
    const seen: Event[] = [];
    const parent: Event[] = [];
    const values: (string | null)[] = [];
    host.name.valueChanges.subscribe(value => values.push(value));
    const events = [
      new MouseEvent('click', { bubbles: true }),
      new KeyboardEvent('keydown', { bubbles: true, key: 'v' }),
      new KeyboardEvent('keypress', { bubbles: true, key: 'v' }),
      new ClipboardEvent('paste', { bubbles: true }),
      new InputEvent('input', { bubbles: true, data: 'Vitron' }),
      new KeyboardEvent('keyup', { bubbles: true, key: 'v' }),
      new ClipboardEvent('cut', { bubbles: true }),
      new Event('change', { bubbles: true }),
    ];
    for (const output of [field.click, field.keydown, field.keypress, field.paste, field.input,
      field.keyup, field.cut, field.change]) {
      output.subscribe((event: Event) => seen.push(event));
    }
    for (const event of events) {
      root.addEventListener(event.type, value => parent.push(value));
      if (event.type === 'input') input.value = 'Vitron';
      input.dispatchEvent(event);
    }
    expect(values).toEqual(['Vitron']);
    expect(seen.length).toBe(events.length);
    expect(parent.length).toBe(events.length);
    events.forEach((event, i) => {
      expect(seen[i]).toBe(event);
      expect(parent[i]).toBe(event);
    });
  });

  it('forwards label activation once to the field output and marks touched on blur', () => {
    const { host, root, input } = setup();
    const clicks: Event[] = [];
    host.field().click.subscribe(event => clicks.push(event));
    root.querySelector<HTMLLabelElement>('vui-input label')!.click();
    expect(clicks.length).toBe(1);
    expect(clicks[0].target).toBe(input);
    expect(host.focusCount).toBe(1);
    expect(host.name.touched).toBeFalse();
    input.blur();
    expect(host.blurCount).toBe(1);
    expect(host.name.touched).toBeTrue();
  });

  it('reports the selected string once to direct radio subscribers and Angular Forms', () => {
    const { root, host } = setup();
    const seen: string[] = [];
    const values: (string | null)[] = [];
    host.radio().change.subscribe(value => seen.push(value));
    host.scope.valueChanges.subscribe(value => values.push(value));
    const label = root.querySelector<HTMLLabelElement>('vui-radio label')!;
    label.click();
    label.click();
    expect(seen).toEqual(['team']);
    expect(values).toEqual(['team']);
  });
});
