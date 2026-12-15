import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'vui-progress',
  standalone: true,
  templateUrl: './progress.html',
  styleUrl: './progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VuiProgress {
  readonly label = input.required<string>();
  readonly value = input<number | null>(null);
  readonly max = input(100);

  protected readonly limit = computed(() => {
    const max = this.max();
    return Number.isFinite(max) && max > 0 ? max : 100;
  });

  protected readonly current = computed(() => {
    const value = this.value();
    if (value === null || !Number.isFinite(value)) return null;
    return Math.min(this.limit(), Math.max(0, value));
  });

  protected readonly percentage = computed(() => {
    const value = this.current();
    return value === null ? null : Math.round(value / this.limit() * 100);
  });
}
