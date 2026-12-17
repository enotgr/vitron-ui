import {
  signal,
  Component,
  forwardRef,
  input,
  output,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR
} from '@angular/forms';

import { FieldBase, FieldMessages } from '../field';

@Component({
  selector: 'vui-checkbox',
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
  standalone: true,
  imports: [FieldMessages],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VuiCheckbox),
      multi: true
    }
  ]
})
export class VuiCheckbox extends FieldBase implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly checkedChange = output<boolean>();

  checked = signal(false);

  private onChange: (value: boolean) => void = () => {};
  protected onTouched = () => {};

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
    const input = this.control()?.nativeElement;
    if (input) input.checked = this.checked();
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  toggle(): void {
    if (this.disabled() || this.formDisabled()) return;

    const newValue = !this.checked();
    this.checked.set(newValue);
    this.onChange(newValue);
    this.checkedChange.emit(newValue);
  }
}
