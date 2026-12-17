import {
  booleanAttribute,
  Component,
  ElementRef,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR
} from '@angular/forms';

import { generateElementId } from '../../utils';

@Component({
  selector: 'vui-checkbox',
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
  standalone: true,
  // A static id belongs to the native control so label[for] targets it.
  host: { '[attr.id]': 'null' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VuiCheckbox),
      multi: true
    }
  ]
})
export class VuiCheckbox implements ControlValueAccessor {
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');

  readonly id = input<string>(generateElementId('vui-input'));
  readonly label = input<string>('');
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly formDisabled = signal(false);
  readonly checkedChange = output<boolean>();

  checked = signal(false);

  private onChange: (value: boolean) => void = () => {};
  protected onTouched = () => {};

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
    const input = this.control()?.nativeElement;
    if (input) input.checked = this.checked();
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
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
