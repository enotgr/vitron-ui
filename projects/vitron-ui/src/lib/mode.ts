import { Directive, input } from '@angular/core';

export type VuiRenderMode = 'liquid' | 'glass' | 'translucent' | 'solid';

/** Scope rendering to a subtree. Null restores inheritance. */
@Directive({
  selector: '[vuiMode]',
  standalone: true,
  host: { '[attr.data-vui-mode]': 'mode()' },
})
export class VuiMode {
  readonly mode = input.required<VuiRenderMode | null>({ alias: 'vuiMode' });
}
