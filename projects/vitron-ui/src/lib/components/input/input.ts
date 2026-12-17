import {
  booleanAttribute,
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

export type VuiInputValue = string | number | null;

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
  readonly floatingLabel = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>('');
  readonly type = input<string>('text');
  readonly valueMode = input<'auto' | 'string'>('auto');
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly formDisabled = signal(false);
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly size = input<string>('20');
  readonly maxlength = input<string>('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly autofocus = input(false, { transform: booleanAttribute });
  readonly autocomplete = input<string>('off');

  readonly valueChange = output<VuiInputValue>();
  // Keep the TypeScript subscriptions, but reserve bubbling event names for the DOM.
  readonly input = output<Event>({ alias: 'fieldInput' });
  readonly change = output<Event>({ alias: 'fieldChange' });
  readonly focus = output<void>();
  readonly blur = output<void>();
  readonly click = output<Event>({ alias: 'fieldClick' });
  readonly keydown = output<KeyboardEvent>({ alias: 'fieldKeyDown' });
  readonly keyup = output<KeyboardEvent>({ alias: 'fieldKeyUp' });
  readonly keypress = output<KeyboardEvent>({ alias: 'fieldKeyPress' });
  readonly paste = output<ClipboardEvent>({ alias: 'fieldPaste' });
  readonly cut = output<ClipboardEvent>({ alias: 'fieldCut' });

  value = '';
  focused = false;

  onChange: (value: VuiInputValue) => void = () => {};
  onTouched = () => {};

  writeValue(val: VuiInputValue): void {
    this.composing = false;
    this.compositionEcho = null;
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

  registerOnChange(fn: (value: VuiInputValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected composing = false;
  private compositionEcho: string | null = null;

  handleInput(event: Event): void {
    const field = event.target as HTMLInputElement;
    // Some browsers send the committed text once more after compositionend.
    const echo = this.compositionEcho;
    this.compositionEcho = null;
    if (!this.composing && field.value !== echo) this.commitValue(field);
    this.input.emit(event);
  }

  protected endComposition(field: HTMLInputElement): void {
    if (!this.composing) return;
    this.composing = false;
    if (field.value !== this.value) this.commitValue(field);
    this.compositionEcho = field.value;
  }

  private commitValue(field: HTMLInputElement): void {
    if (field.disabled || field.readOnly) return;
    this.value = field.value;
    const value = field.type === 'number' && this.valueMode() === 'auto'
      ? (Number.isFinite(field.valueAsNumber) ? field.valueAsNumber : null)
      : field.value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  handleFocus() {
    this.focused = true;
    this.focus.emit();
  }

  handleBlur() {
    const field = this.control()?.nativeElement;
    if (field) this.endComposition(field);
    this.focused = false;
    this.onTouched();
    this.blur.emit();
  }
}
