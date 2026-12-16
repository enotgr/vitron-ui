import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'select[vuiSelect]',
  standalone: true,
  host: { class: 'vui-field vui-select' },
})
export class VuiSelect {
  constructor() {
    const select = inject<ElementRef<HTMLSelectElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // The browser's anonymous value box cannot be ellipsized. Let the
      // browser mirror the selection into an explicit, shrinkable box.
      if (!('HTMLSelectedContentElement' in window) || !CSS.supports('appearance: base-select')
          || !CSS.supports('selector(::picker(select))')
          || select.multiple || select.size > 1 || select.querySelector(':scope > button')) {
        return;
      }
      const button = select.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'vui-select-trigger';
      const value = select.ownerDocument.createElement('selectedcontent');
      button.append(value);
      select.prepend(button);

      // Chrome clones on selection, but a translation can change the label
      // without changing the selected index. Leave rich option content intact.
      const syncLabel = () => {
        const option = select.selectedOptions[0];
        if (option && !option.childElementCount && value.textContent !== option.label) {
          value.textContent = option.label;
        }
      };
      const observer = new MutationObserver(syncLabel);
      observer.observe(select, {
        subtree: true, childList: true, characterData: true, attributeFilter: ['label'],
      });
      syncLabel();
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
