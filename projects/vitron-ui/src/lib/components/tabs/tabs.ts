import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  TemplateRef,
  viewChildren,
} from '@angular/core';

@Directive({ selector: 'ng-template[vuiTab]', standalone: true })
export class VuiTab {
  readonly label = input.required<string>({ alias: 'vuiTab' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly template = inject(TemplateRef<unknown>);
}

@Component({
  selector: 'vui-tabs',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './tabs.html',
  styleUrl: './tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VuiTabs {
  readonly groupId = input.required<string>();
  readonly label = input.required<string>();
  readonly selectedIndex = model(0);

  protected readonly tabs = contentChildren(VuiTab);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private readonly enabled = computed(() =>
    this.tabs().flatMap((tab, index) => tab.disabled() ? [] : [index])
  );
  protected readonly active = computed(() => {
    const index = this.selectedIndex();
    return this.enabled().includes(index) ? index : this.enabled()[0] ?? -1;
  });

  protected navigate(event: KeyboardEvent, index: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const enabled = this.enabled();
    const current = enabled.indexOf(index);
    if (current < 0) return;

    let next: number;
    switch (event.key) {
      case 'Home':
        next = enabled[0];
        break;
      case 'End':
        next = enabled[enabled.length - 1];
        break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        const rtl = getComputedStyle(this.buttons()[index].nativeElement).direction === 'rtl';
        const forward = (event.key === 'ArrowRight') !== rtl;
        next = enabled[(current + (forward ? 1 : -1) + enabled.length) % enabled.length];
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    this.selectedIndex.set(next);
    this.buttons()[next].nativeElement.focus();
  }
}
