import {
  booleanAttribute,
  Component,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';

import { generateElementId } from '../../utils';

@Component({
  selector: 'vui-radio',
  templateUrl: './radio.html',
  styleUrl: './radio.scss',
  standalone: true,
  // A static id belongs to the native control so label[for] targets it.
  host: { '[attr.id]': 'null' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VuiRadio),
      multi: true
    }
  ]
})
export class VuiRadio implements ControlValueAccessor {
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');

  private readonly injector = inject(Injector);
  readonly id = input<string>(generateElementId('vui-input'));
  readonly label = input<string>('');
  readonly name = input<string>('');
  readonly value = input<string>('');
  readonly model = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly formDisabled = signal(false);

  readonly valueChange = output<string>();
  /** @deprecated Subscribe to valueChange for the selected string. */
  readonly change = this.valueChange;

  selected = false;

  onChange: (value: string) => void = () => {};
  onTouched = () => {};

  ngOnInit(): void {
    // Angular skips writeValue on sibling accessors during a view-originated change.
    const control = this.injector.get(NgControl, null, { self: true });
    control?.valueChanges?.pipe(takeUntilDestroyed(this.injector.get(DestroyRef)))
      .subscribe(value => this.writeValue(value));
  }

  writeValue(val: string | null): void {
    this.selected = val === this.value();
    const input = this.control()?.nativeElement;
    if (input) input.checked = this.selected;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  select(nativeChange = false): void {
    if (this.disabled() || this.formDisabled() || (this.selected && !nativeChange)) return;

    this.selected = true;
    this.onChange(this.value());
    this.valueChange.emit(this.value());
  }
}
