import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { VuiAlert } from './alert';

@Component({
  imports: [VuiAlert],
  template: '<vui-alert [tone]="tone"><strong>{{ message }}</strong></vui-alert>',
})
class Notice {
  tone: 'success' | 'error' = 'success';
  message = 'Saved';
}

describe('VuiAlert', () => {
  it('announces routine updates politely and errors immediately', () => {
    const fixture = TestBed.createComponent(Notice);
    fixture.detectChanges();
    const alert: HTMLElement = fixture.nativeElement.querySelector('vui-alert');
    expect(alert.getAttribute('role')).toBe('status');
    expect(alert.getAttribute('data-tone')).toBe('success');
    expect(alert.querySelector('strong')?.textContent).toBe('Saved');
    fixture.componentInstance.tone = 'error';
    fixture.componentInstance.message = 'Could not save';
    fixture.detectChanges();
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.querySelector('strong')?.textContent).toBe('Could not save');
    expect(alert.querySelector('.marker')?.getAttribute('aria-hidden')).toBe('true');
  });
});
