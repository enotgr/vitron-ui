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
  linkedSignal,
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
  readonly lazy = input(false, { transform: booleanAttribute });

  protected readonly tabs = contentChildren(VuiTab);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private readonly enabled = computed(() =>
    this.tabs().flatMap((tab, index) => tab.disabled() ? [] : [index])
  );
  protected readonly active = computed(() => {
    const index = this.selectedIndex();
    return this.enabled().includes(index) ? index : this.enabled()[0] ?? -1;
  });

  // Keep the panel and ARIA relationship stable. Once visited, the template
  // stays mounted until its tab is removed, preserving forms and child state.
  protected readonly mounted = linkedSignal<{ tabs: readonly VuiTab[]; active: number; lazy: boolean }, Set<VuiTab>>({
    source: () => ({ tabs: this.tabs(), active: this.active(), lazy: this.lazy() }),
    computation: ({ tabs, active, lazy }, previous): Set<VuiTab> => {
      const seen = previous?.value;
      return new Set(tabs.filter((tab, i) => !lazy || i === active || seen?.has(tab)));
    },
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
    const button = this.buttons()[next].nativeElement;
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
