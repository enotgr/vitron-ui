import {
  ChangeDetectionStrategy,
  Component,
  ChangeDetectorRef,
  inject,
  ElementRef,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { VuiGlassContentWrapper } from '../glass-content-wrapper';
import { generateElementId } from '../../utils';

@Component({
  selector: 'vui-input',
  templateUrl: './input.html',
  styleUrl: './input.scss',
  standalone: true,
  // A static id belongs to the native control so label[for] targets it.
  host: { '[attr.id]': 'null' },
  imports: [VuiGlassContentWrapper],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VuiInput),
      multi: true
    }
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VuiInput implements ControlValueAccessor {
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');

  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly id = input<string>(generateElementId('vui-input'));
  readonly name = input<string>('');
  readonly label = input<string>('');
  readonly floatingLabel = input(false);
  readonly placeholder = input<string>('');
  // TODO: check all types and create InputType type
  readonly type = input<string>('text');
  readonly disabled = input<boolean>(false);
  protected readonly formDisabled = signal(false);
  readonly readonly = input<boolean>(false);
  readonly size = input<string>('20');
  readonly maxlength = input<string>('');
  readonly required = input<boolean>(false);
  readonly autofocus = input<boolean>(false);
  readonly autocomplete = input<string>('off');
  // TODO: mask
  // readonly mask = input<MaskOptions>(false);

  readonly input = output<Event>();
  readonly change = output<Event>();
  readonly focus = output<void>();
  readonly blur = output<void>();
  readonly click = output<Event>();
  readonly keydown = output<KeyboardEvent>();
  readonly keyup = output<KeyboardEvent>();
  readonly keypress = output<KeyboardEvent>();
  readonly paste = output<ClipboardEvent>();
  readonly cut = output<ClipboardEvent>();

  value = '';
  focused = false;

  onChange = (_: any) => {};
  onTouched = () => {};

  writeValue(val: string | number | null): void {
    this.value = val == null ? '' : String(val);
    // A synchronous rollback may leave Angular's previous binding unchanged.
    const input = this.control()?.nativeElement;
    if (input && (input.type !== 'file' || this.value === '')) {
      input.value = this.value;
    }
    this.changeDetector.markForCheck();
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
    this.input.emit(event);
  }

  handleFocus() {
    this.focused = true;
    this.focus.emit();
  }

  handleBlur() {
    this.focused = false;
    this.onTouched();
    this.blur.emit();
  }
}
