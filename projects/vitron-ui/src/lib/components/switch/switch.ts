import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'vui-switch',
  standalone: true,
  templateUrl: './switch.html',
  styleUrl: './switch.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => VuiSwitch),
    multi: true,
  }],
})
export class VuiSwitch implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly name = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly checked = input(false);
  readonly checkedChange = output<boolean>();

  protected readonly current = linkedSignal(this.checked);

  protected readonly formDisabled = signal(false);
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');
  private onChange: (checked: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: boolean | null): void {
    this.current.set(!!value);
    // A synchronous form reset can restore the previous binding before Angular checks it.
    const input = this.control()?.nativeElement;
    if (input) input.checked = !!value;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected toggle(checked: boolean): void {
    this.current.set(checked);
    this.checkedChange.emit(checked);
    this.onChange(checked);
  }
}
