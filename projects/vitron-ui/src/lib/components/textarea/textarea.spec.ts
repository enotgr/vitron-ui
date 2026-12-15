import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { VuiTextarea } from './textarea';

@Component({
  imports: [ReactiveFormsModule, VuiTextarea],
  template: `
    <label for="note">Note</label>
    <textarea vuiTextarea id="note" [formControl]="note" rows="4" maxlength="30"
      [readOnly]="locked"></textarea>
  `,
})
class Editor {
  readonly note = new FormControl('Draft');
  locked = false;
}

describe('VuiTextarea', () => {
  function setup() {
    const fixture = TestBed.createComponent(Editor);
    fixture.detectChanges();
    const field: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    return { fixture, field, note: fixture.componentInstance.note };
  }

  it('keeps native labels, constraints and readonly behavior', () => {
    const { fixture, field } = setup();
    expect(field.classList).toContain('vui-textarea');
    expect(field.labels[0].textContent).toBe('Note');
    expect(field.rows).toBe(4);
    expect(field.maxLength).toBe(30);
    fixture.componentInstance.locked = true;
    fixture.detectChanges();
    expect(field.readOnly).toBeTrue();
  });

  it('syncs multiline edits, blur, reset and disabled state with Angular Forms', () => {
    const { field, note } = setup();
    expect(field.value).toBe('Draft');
    field.value = 'One\nTwo';
    field.dispatchEvent(new Event('input'));
    expect(note.value).toBe('One\nTwo');
    field.dispatchEvent(new Event('blur'));
    expect(note.touched).toBeTrue();
    note.reset();
    expect(field.value).toBe('');
    note.disable();
    expect(field.disabled).toBeTrue();
    note.enable();
    expect(field.disabled).toBeFalse();
  });
});
