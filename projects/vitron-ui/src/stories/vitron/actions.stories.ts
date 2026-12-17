import { catalog, example } from './catalog';

export default { ...catalog, title: 'Vitron/Actions' };

export const Button = example(`
  <vui-button variant="solid">Save changes</vui-button>
  <vui-button>Cancel</vui-button>
  <vui-button [loading]="true">Saving</vui-button>
  <vui-button [disabled]="true">Unavailable</vui-button>
`, true);

export const Sizes = example(`
  <vui-button size="xs">XS</vui-button>
  <vui-button size="sm">SM</vui-button>
  <vui-button size="md">MD</vui-button>
  <vui-button size="lg">LG</vui-button>
  <vui-button size="xl">XL</vui-button>
  <vui-button size="2xl">2XL</vui-button>
`, true);

export const Dialog = example(`
  <vui-button (click)="panel.showModal()">Open dialog</vui-button>
  <vui-dialog #panel label="Discard edits?">
    <p>Your changes will be lost.</p>
    <vui-button (click)="panel.close()">Cancel</vui-button>
    <vui-button variant="solid" (click)="panel.close()">Discard</vui-button>
  </vui-dialog>
`);
