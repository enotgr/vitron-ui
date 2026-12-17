import { catalog, example } from './catalog';

export default { ...catalog, title: 'Vitron/Forms' };

export const Input = example(`
  <vui-input label="Name" placeholder="Your name" floatingLabel />
  <vui-input label="Email" type="email" hint="Use your work address." />
  <vui-input label="Account" readonly [formControl]="account" />
  <vui-input label="Location" disabled />
  <vui-input label="Team" required error="Enter a team name." />
`);

export const Checkbox = example(`
  <vui-checkbox label="Notifications" />
  <vui-checkbox label="Daily summary" [formControl]="enabled" />
  <vui-checkbox label="Private workspace" disabled />
  <vui-checkbox label="Accept terms" error="Accept the terms to continue." />
`);

export const Radio = example(`
  <vui-radio name="role" label="Editor" value="edit" [formControl]="role" />
  <vui-radio name="role" label="Viewer" value="view" [formControl]="role" />
  <vui-radio name="role" label="Owner" value="owner" disabled />
`);

export const Switch = example(`
  <vui-switch label="Share via link" [checked]="true" />
  <vui-switch label="Receive updates" />
  <vui-switch label="Managed by your organization" disabled />
`);

export const Select = example(`
  <label>Access<select vuiSelect><option>Editor</option><option>Viewer</option><option disabled>Owner</option></select></label>
  <label>Region<select vuiSelect disabled><option>Europe</option></select></label>
`);

export const Textarea = example(`
  <label>Notes<textarea vuiTextarea rows="3" placeholder="Add a note"></textarea></label>
  <label>Template<textarea vuiTextarea readonly>Weekly summary</textarea></label>
  <label>Archived<textarea vuiTextarea disabled></textarea></label>
`);
