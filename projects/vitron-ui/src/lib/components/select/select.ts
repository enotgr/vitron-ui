import { Directive } from '@angular/core';

@Directive({
  selector: 'select[vuiSelect]',
  standalone: true,
  host: { class: 'vui-field vui-select' },
})
export class VuiSelect {}
