import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VuiInput, VuiRadio } from '../public-api';

@Component({
  imports: [ReactiveFormsModule, VuiInput, VuiRadio],
  template: `
    <vui-input type="number" label="Seats" [formControl]="seats"
      (fieldInput)="original.push($event)" (fieldClick)="original.push($event)"
      (click)="events.push($event)" (input)="events.push($event)"
      (change)="events.push($event)" (keydown)="events.push($event)"
      (keyup)="events.push($event)" (keypress)="events.push($event)"
      (cut)="events.push($event)" (paste)="events.push($event)" />
    <vui-radio name="plan" value="pro" label="Pro" [formControl]="plan"
      (valueChange)="choices.push($event)" (change)="events.push($event)" />
  `,
})
class NativeBindings {
  readonly seats = new FormControl<number | null>(2);
  readonly plan = new FormControl('free');
  readonly original: Event[] = [];
  readonly choices: string[] = [];
  readonly events: unknown[] = [];
}

describe('Template bindings', () => {
  function setup() {
    const fixture = TestBed.createComponent(NativeBindings);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = root.querySelector('input')!;
    return { root, host: fixture.componentInstance, input };
  }

  it('delivers each bubbling event once with its original DOM payload', () => {
    const { host, input, root } = setup();
    for (const type of ['click', 'input', 'change', 'keydown', 'keyup', 'keypress', 'paste', 'cut']) {
      const event = new Event(type, { bubbles: true });
      input.dispatchEvent(event);
      expect(host.events.splice(0)).withContext(type).toEqual([event]);
    }
    expect(host.original.map(event => event.type)).toEqual(['click', 'input']);
    root.querySelector<HTMLInputElement>('input[type=radio]')!.click();
    expect(host.events.length).toBe(1);
    expect(host.events[0]).toBeInstanceOf(Event);
    expect(host.plan.value).toBe('pro');
    expect(host.choices).toEqual(['pro']);
  });

  it('handles a label click once through both native and explicit field bindings', () => {
    const { root, host, input } = setup();
    root.querySelector<HTMLLabelElement>('vui-input label')!.click();
    expect(host.events.length).toBe(1);
    expect(host.original.length).toBe(1);
    expect(host.original[0]).toBe(host.events[0] as Event);
    expect(host.original[0].target).toBe(input);
  });

  it('uses numbers and null for numeric controls', () => {
    const { host, input } = setup();
    const values: (number | null)[] = [];
    host.seats.valueChanges.subscribe(value => values.push(value));
    for (const raw of ['0', '-2.5', '']) {
      input.value = raw;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(values).toEqual([0, -2.5, null]);
  });
});
