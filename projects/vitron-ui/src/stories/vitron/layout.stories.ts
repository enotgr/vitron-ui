import { catalog, example } from './catalog';

export default { ...catalog, title: 'Vitron/Layout' };

export const Card = example(`
  <vui-card><article><h2>Project access</h2><p>Manage the people who can edit this project.</p><vui-button>Invite</vui-button></article></vui-card>
`);

export const GlassFilter = example(`
  @for (mode of modes; track mode) {
    <vui-card [vuiMode]="mode"><article>{{ mode }}</article></vui-card>
  }
`);

export const Tabs = example(`
  <vui-tabs groupId="workspace" label="Workspace" lazy>
    <ng-template vuiTab="Details"><vui-input label="Draft" /></ng-template>
    <ng-template vuiTab="History" disabled />
    <ng-template vuiTab="Files">Your uploaded files</ng-template>
  </vui-tabs>
`);

export const Accordion = example(`
  <vui-accordion>
    <ng-template vuiAccordionItem="Who can edit?" [expanded]="true">Editors and owners.</ng-template>
    <ng-template vuiAccordionItem="Who can read?">Everyone on the team.</ng-template>
  </vui-accordion>
`);
