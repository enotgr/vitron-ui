import { catalog, example } from './catalog';

export default { ...catalog, title: 'Vitron/Feedback' };

export const Alert = example(`
  <vui-alert tone="info">New updates available</vui-alert>
  <vui-alert tone="success">Changes saved</vui-alert>
  <vui-alert tone="warning">Your trial ends tomorrow</vui-alert>
  <vui-alert tone="error">Could not save changes</vui-alert>
`);

export const Badge = example(`
  <vui-badge tone="neutral">Draft</vui-badge>
  <vui-badge tone="info">New</vui-badge>
  <vui-badge tone="success">Active</vui-badge>
  <vui-badge tone="warning">Expiring</vui-badge>
  <vui-badge tone="error">Failed</vui-badge>
`, true);

export const Spinner = example(`
  <vui-spinner label="Uploading" /> Uploading files
`, true);

export const Progress = example(`
  <vui-progress label="Upload" [value]="62" />
  <vui-progress label="Preparing preview" />
`);
