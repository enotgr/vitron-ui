import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'vui-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<span class="ring" aria-hidden="true"></span><span class="label">{{ label() }}</span>',
  styleUrl: './spinner.scss',
  host: { role: 'status' },
})
export class VuiSpinner {
  readonly label = input('Loading');
}
