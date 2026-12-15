import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { VuiDialog } from './dialog';

@Component({
  imports: [VuiDialog],
  template: `
    <button (click)="dialog.showModal()">Open</button>
    <vui-dialog #dialog label="Discard draft?" closeLabel="Cancel" (closed)="result = $event">
      <form method="dialog">
        <button autofocus value="discard">Discard</button>
      </form>
    </vui-dialog>
  `,
})
class Confirmation {
  result?: string;
}

describe('VuiDialog', () => {
  function setup() {
    const fixture = TestBed.createComponent(Confirmation);
    fixture.detectChanges();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const panel: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    trigger.focus();
    trigger.click();
    return { fixture, trigger, panel };
  }

  it('opens a labelled modal and restores focus to the trigger', () => {
    const { panel, trigger } = setup();
    expect(panel.matches(':modal')).toBeTrue();
    expect(panel.getAttribute('aria-label')).toBe('Discard draft?');
    expect(document.activeElement).toBe(panel.querySelector('[autofocus]'));
    panel.querySelector<HTMLButtonElement>('[aria-label="Cancel"]')!.click();
    expect(panel.open).toBeFalse();
    expect(document.activeElement).toBe(trigger);
  });

  it('returns a form result and clears it before the next dismissal', async () => {
    const { fixture, trigger, panel } = setup();
    const closed = () => new Promise<void>(resolve => {
      panel.addEventListener('close', () => resolve(), { once: true });
    });
    const confirmed = closed();
    panel.querySelector<HTMLButtonElement>('form button')!.click();
    await confirmed;
    expect(fixture.componentInstance.result).toBe('discard');
    trigger.click();
    const dismissed = closed();
    panel.close();
    await dismissed;
    expect(fixture.componentInstance.result).toBe('');
  });
});
