import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Size } from '../../models';
import { VuiGlassContentWrapper } from '../glass-content-wrapper';
import { VuiSpinner } from '../spinner';

@Component({
  selector: 'vui-button',
  templateUrl: './button.html',
  styleUrl: './button.scss',
  standalone: true,
  imports: [VuiGlassContentWrapper, VuiSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VuiButton {
  readonly variant = input<'glass' | 'solid'>('glass');
  readonly size = input<Size>('md');
  readonly textColor = input<string>('primary');
  readonly type = input<string>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input(false);
  readonly wide = input<boolean>(false);
  readonly liquid = input<boolean>(true);

  get textColorClass(): string {
    return this.textColor() ? `vui-button-color--${this.textColor()}` : '';
  }

  get sizeClass(): string {
    return this.size() ? `vui-button-size--${this.size()}` : '';
  }
}
