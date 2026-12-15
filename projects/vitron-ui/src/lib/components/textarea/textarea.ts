import { Directive } from '@angular/core';

@Directive({
  selector: 'textarea[vuiTextarea]',
  standalone: true,
  host: { class: 'vui-field vui-textarea' },
})
export class VuiTextarea {}
