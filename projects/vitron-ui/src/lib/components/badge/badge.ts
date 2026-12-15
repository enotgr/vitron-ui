import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'vui-badge',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
})
export class VuiBadge {
  readonly tone = input<'neutral' | 'info' | 'success' | 'warning' | 'error'>('neutral');
}
