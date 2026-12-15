import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  Directive,
  inject,
  input,
  model,
  TemplateRef,
} from '@angular/core';

import { generateElementId } from '../../utils';

@Directive({ selector: 'ng-template[vuiAccordionItem]', standalone: true })
export class VuiAccordionItem {
  readonly title = input.required<string>({ alias: 'vuiAccordionItem' });
  readonly expanded = model(false);
  readonly template = inject(TemplateRef<unknown>);
}

@Component({
  selector: 'vui-accordion',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './accordion.html',
  styleUrl: './accordion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VuiAccordion {
  readonly multiple = input(false, { transform: booleanAttribute });
  protected readonly group = generateElementId('vui-accordion');
  protected readonly items = contentChildren(VuiAccordionItem);
}
