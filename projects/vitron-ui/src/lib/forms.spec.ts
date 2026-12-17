import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { VuiCheckbox, VuiInput, VuiInputValue, VuiRadio } from '../public-api';

@Component({
  imports: [FormsModule, ReactiveFormsModule, VuiInput, VuiCheckbox, VuiRadio],
  template: `
    <vui-input label="Title" [formControl]="title" (valueChange)="edits.push($event)" />
    <vui-input label="Hours" type="number" [formControl]="hours" (valueChange)="edits.push($event)" />
    <vui-input label="Code" type="number" valueMode="string" [(ngModel)]="code" />
    <vui-input label="Seats" type="number" [(ngModel)]="seats" (ngModelChange)="modelEdits.push($event)" />
    <vui-input label="Locked" readonly required floatingLabel />
    <vui-checkbox label="Shared" [(ngModel)]="shared" />
    <vui-radio name="mode" label="Day" value="day" [(ngModel)]="mode" />
    <vui-radio name="mode" label="Night" value="night" [(ngModel)]="mode" />
  `,
})
class FormsExample {
  title = new FormControl('');
  hours = new FormControl<number | null>(1, { updateOn: 'blur' });
  edits: VuiInputValue[] = [];
  modelEdits: (number | null)[] = [];
  code = '10';
  seats: number | null = 3;
  shared = false;
  mode = 'day';
}

function type(field: HTMLInputElement, value: string) {
  field.value = value;
  field.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

describe('Angular form values', () => {
  async function setup() {
    const fixture = TestBed.createComponent(FormsExample);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [title, hours, code, seats, locked, shared, day, night] = Array.from(root.querySelectorAll('input'));
    return { fixture, host: fixture.componentInstance, title, hours, code, seats, locked, shared, day, night };
  }

  it('defers numeric form updates until blur and reports user edits separately', async () => {
    const { hours, host } = await setup();
    const values: (number | null)[] = [];
    host.hours.valueChanges.subscribe(value => values.push(value));
    hours.focus();
    type(hours, '2');
    type(hours, '2.5');
    expect(host.hours.value).toBe(1);
    expect(host.hours.pristine).toBeTrue();
    expect(host.hours.untouched).toBeTrue();
    expect(host.edits).toEqual([2, 2.5]);
    hours.blur();
    expect(values).toEqual([2.5]);
    expect(host.hours.dirty).toBeTrue();
    expect(host.hours.touched).toBeTrue();
    hours.focus();
    type(hours, '');
    hours.blur();
    expect(values).toEqual([2.5, null]);
    host.hours.reset(0);
    expect(hours.value).toBe('0');
    expect(host.hours.pristine).toBeTrue();
    expect(host.hours.untouched).toBeTrue();
    expect(host.edits).toEqual([2, 2.5, null]);
  });

  it('keeps template-driven numeric and string modes distinct', async () => {
    const { host, seats, code, shared, day, night, fixture } = await setup();
    expect(seats.value).toBe('3');
    type(seats, '0');
    expect(host.seats).toBe(0);
    type(seats, '');
    expect(host.seats).toBeNull();
    expect(host.modelEdits).toEqual([0, null]);
    type(code, '12');
    expect(host.code).toBe('12');
    type(code, '');
    expect(host.code).toBe('');
    shared.click();
    night.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.shared).toBeTrue();
    expect(host.mode).toBe('night');
    expect(day.checked).toBeFalse();
    expect(night.checked).toBeTrue();
    host.seats = 7;
    fixture.detectChanges();
    await fixture.whenStable();
    expect(seats.value).toBe('7');
    expect(host.modelEdits).toEqual([0, null]);
  });

  it('buffers IME edits and ignores a duplicate trailing input event', async () => {
    const { host, title, fixture } = await setup();
    const values: (string | null)[] = [];
    host.title.valueChanges.subscribe(value => values.push(value));
    title.dispatchEvent(new CompositionEvent('compositionstart'));
    type(title, 'n');
    fixture.detectChanges();
    expect(title.value).toBe('n');
    type(title, 'に');
    expect(host.title.pristine).toBeTrue();
    expect(host.edits).toEqual([]);
    title.dispatchEvent(new CompositionEvent('compositionend'));
    type(title, 'に');
    type(title, 'に!');
    expect(values).toEqual(['に', 'に!']);
    expect(host.edits).toEqual(values);
  });

  it('commits composition before blur and cancels it on a reset', async () => {
    const { host, title } = await setup();
    title.focus();
    title.dispatchEvent(new CompositionEvent('compositionstart'));
    type(title, '文');
    title.blur();
    title.dispatchEvent(new CompositionEvent('compositionend'));
    expect(host.edits).toEqual(['文']);
    expect(host.title.touched).toBeTrue();
    title.dispatchEvent(new CompositionEvent('compositionstart'));
    type(title, 'abc');
    host.title.reset('server');
    title.dispatchEvent(new CompositionEvent('compositionend'));
    expect(title.value).toBe('server');
    expect(host.edits).toEqual(['文']);
  });

  it('emits only the forwarded control click when a radio or checkbox label is clicked', async () => {
    const { shared, night, host } = await setup();
    for (const field of [shared, night]) {
      const clicks: EventTarget[] = [];
      field.closest('vui-radio, vui-checkbox')!.addEventListener('click', e => clicks.push(e.target!));
      field.labels![field.labels!.length - 1].click();
      expect(clicks.length).toBe(1);
      expect(clicks[0]).toBe(field);
    }
    expect(host.shared).toBeTrue();
    expect(host.mode).toBe('night');
  });

  it('does not emit model writes or an abandoned IME composition as user edits', async () => {
    const { title, host, fixture } = await setup();
    host.title.setValue('original');
    fixture.detectChanges();
    title.dispatchEvent(new CompositionEvent('compositionstart'));
    type(title, 'draft');
    title.value = 'original';
    title.dispatchEvent(new CompositionEvent('compositionend'));
    expect(host.title.pristine).toBeTrue();
    expect(host.edits).toEqual([]);
    type(title, 'final');
    expect(host.edits).toEqual(['final']);
  });

  it('respects bare attributes, disabled forms and synchronous rollback', async () => {
    const { host, locked, fixture, title } = await setup();
    expect(locked.readOnly && locked.required).toBeTrue();
    expect(locked.closest('.floating')).not.toBeNull();
    host.title.disable();
    fixture.detectChanges();
    type(title, 'ignored');
    expect(host.edits).toEqual([]);
    host.title.enable();
    fixture.detectChanges();
    host.title.valueChanges.subscribe(value => {
      if (value === 'bad') host.title.setValue('safe');
    });
    type(title, 'bad');
    fixture.detectChanges();
    expect(host.title.value).toBe('safe');
    expect(title.value).toBe('safe');
    expect(host.edits).toEqual(['bad']);
  });
});
