import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'vui-alert',
  standalone: true,
  templateUrl: './alert.html',
  styleUrl: './alert.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': "tone() === 'error' ? 'alert' : 'status'",
    '[attr.data-tone]': 'tone()',
    'aria-atomic': 'true',
  },
})
export class VuiAlert {
  readonly tone = input<'info' | 'success' | 'warning' | 'error'>('info');
}
