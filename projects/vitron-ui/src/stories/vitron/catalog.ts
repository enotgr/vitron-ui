import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  VuiAccordion, VuiAccordionItem, VuiAlert, VuiBadge, VuiButton, VuiCard, VuiCheckbox,
  VuiDialog, VuiGlassFilter, VuiInput, VuiMode, VuiProgress, VuiRadio, VuiSelect,
  VuiSpinner, VuiSwitch, VuiTab, VuiTabs, VuiTextarea, type VuiRenderMode,
} from '../../public-api';

interface Appearance {
  theme: 'light' | 'dark';
  surface: VuiRenderMode;
  accent: string;
  density: number;
}

const modes: VuiRenderMode[] = ['liquid', 'glass', 'translucent', 'solid'];

export const catalog: Meta<Appearance> = {
  decorators: [moduleMetadata({
    imports: [
      ReactiveFormsModule, VuiMode, VuiGlassFilter, VuiAccordion, VuiAccordionItem,
      VuiAlert, VuiBadge, VuiButton, VuiCard, VuiCheckbox, VuiDialog, VuiInput,
      VuiProgress, VuiRadio, VuiSelect, VuiSpinner, VuiSwitch, VuiTab, VuiTabs, VuiTextarea,
    ],
  })],
  parameters: { layout: 'fullscreen' },
  args: { theme: 'dark', accent: '#2453d4', density: 1, surface: 'liquid' },
  argTypes: {
    theme: { control: 'inline-radio', options: ['dark', 'light'] },
    surface: { control: 'select', options: modes },
    accent: { control: 'color' },
    density: { control: { type: 'range', min: 0.75, max: 1.25, step: 0.05 } },
  },
};

export function example(content: string, row = false): StoryObj<Appearance> {
  return {
    render: args => ({
      props: {
        ...args, modes, row,
        account: new FormControl('Studio North'),
        enabled: new FormControl(true),
        role: new FormControl('edit'),
      },
      template: `
        <vui-glass-filter />
        <main class="catalog" [class.vui-dark]="theme === 'dark'" [class.vui-light]="theme === 'light'"
              [style.--vitron-accent]="accent" [style.--vitron-density]="density" [vuiMode]="surface">
          <section [class.inline]="row">${content}</section>
        </main>
      `,
    }),
    parameters: { docs: { source: { code: content, language: 'html' } } },
  };
}
