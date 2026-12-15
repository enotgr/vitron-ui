import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VuiBadge } from './badge';

@Component({
  imports: [VuiBadge],
  template: `
    <vui-badge>{{ count }}</vui-badge>
    <vui-badge [tone]="tone">{{ status }}</vui-badge>
  `,
})
class TaskStatus {
  count = 0;
  tone: 'warning' | 'success' = 'warning';
  status = 'Pending';
}

describe('VuiBadge', () => {
  it('renders zero and reflects changing status text and tone', () => {
    const fixture = TestBed.createComponent(TaskStatus);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const badges = root.querySelectorAll('vui-badge');
    expect(badges[0].textContent).toBe('0');
    expect(badges[0].getAttribute('data-tone')).toBe('neutral');
    expect(badges[1].getAttribute('data-tone')).toBe('warning');
    fixture.componentInstance.tone = 'success';
    fixture.componentInstance.status = 'Done';
    fixture.detectChanges();
    expect(badges[1].textContent).toBe('Done');
    expect(badges[1].getAttribute('data-tone')).toBe('success');
  });
});
