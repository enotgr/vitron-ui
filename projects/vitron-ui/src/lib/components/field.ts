import {
  booleanAttribute, ChangeDetectorRef, Component, DestroyRef, Directive, ElementRef,
  inject, Injector, input, signal, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroupDirective, NgControl, NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';
import { generateElementId } from '../utils';

// Move static attributes off the host. They belong to the native focus target.
@Directive({
  host: {
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export abstract class FieldBase {
  readonly id = input(generateElementId('vui-input'));
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly hint = input('');
  readonly error = input('');
  readonly invalid = input<boolean | undefined, unknown>(undefined, {
    transform: value => value == null ? undefined : booleanAttribute(value),
  });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly labelledBy = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly describedBy = input<string | null>(null, { alias: 'aria-describedby' });

  protected readonly control = viewChild<ElementRef<HTMLInputElement>>('control');
  protected readonly formDisabled = signal(false);
  protected readonly changeDetector = inject(ChangeDetectorRef);
  private readonly fieldInjector = inject(Injector);
  private readonly form = inject(FormGroupDirective, { optional: true }) ?? inject(NgForm, { optional: true });
  private binding?: NgControl | null;
  private tracked?: AbstractControl | null;
  private events?: Subscription;

  constructor() {
    // Submission changes the form's submitted flag without emitting a child control event.
    this.form?.ngSubmit.pipe(takeUntilDestroyed()).subscribe(() => this.changeDetector.markForCheck());
    inject(DestroyRef).onDestroy(() => this.events?.unsubscribe());
  }

  ngDoCheck(): void {
    // Resolve after the value accessor is constructed to avoid a circular injection.
    if (this.binding === undefined) {
      this.binding = this.fieldInjector.get(NgControl, null, { self: true });
    }
    const control = this.binding?.control;
    if (control === this.tracked) return;
    this.events?.unsubscribe();
    this.tracked = control;
    this.events = control?.events.subscribe(() => this.changeDetector.markForCheck());
    this.changeDetector.markForCheck();
  }

  protected get showInvalid(): boolean {
    if (this.disabled() || this.formDisabled()) return false;
    // FormControlName can finish registration after the first ngDoCheck.
    const control = this.binding?.control;
    const automatic = this.binding
      ? !!control?.invalid && (control.touched || !!this.form?.submitted)
      : !!this.error();
    return this.invalid() ?? automatic;
  }

  protected get descriptionIds(): string | null {
    if (!this.describedBy() && !this.hint() && !this.error()) return null;
    const ids = new Set(this.describedBy()?.split(/\s+/).filter(Boolean));
    if (this.hint()) ids.add(this.id() + '-hint');
    if (this.showInvalid && this.error()) ids.add(this.id() + '-error');
    return Array.from(ids).join(' ') || null;
  }

  focusControl(options?: FocusOptions): void {
    this.control()?.nativeElement.focus(options);
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}

@Component({
  selector: 'vui-field-messages',
  template: `
    @if (hint()) {
      <span [id]="fieldId() + '-hint'" class="hint">{{ hint() }}</span>
    }
    <span aria-live="polite" aria-atomic="true">
      @if (error()) {
        <span [id]="fieldId() + '-error'" class="error">{{ error() }}</span>
      }
    </span>
  `,
  styles: `
    :host { display: contents; }
    .hint, .error {
      display: block;
      margin-block-start: 8px;
      font-size: var(--vitron-font-size-md);
      line-height: 1.4;
      text-align: start;
      overflow-wrap: anywhere;
      color: var(--vitron-text-secondary);
    }
    .error {
      color: var(--vitron-error);
      font-weight: 600;
      border-inline-start: 3px solid currentColor;
      padding-inline-start: 8px;
    }
  `,
})
export class FieldMessages {
  readonly fieldId = input.required<string>();
  readonly hint = input.required<string>();
  readonly error = input.required<string>();
}
