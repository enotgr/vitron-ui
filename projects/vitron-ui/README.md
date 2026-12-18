Vitron UI — modern glassy Angular 20 component library

## Installation

Use Angular 20 with matching versions of `@angular/common`, `@angular/core` and `@angular/forms` (peer range `^20.0.0`).

```sh
npm install @enotgr/vitron-ui
```

This page describes **1.0.0**. The default install follows `latest`. Check the installed version with `npm ls @enotgr/vitron-ui`. When upgrading from 0.x, follow the [migration guide](#from-0085-to-10) before changing your lockfile.

## Compatibility and server rendering

Vitron UI 1.0 targets Angular 20. Use a maintained patch release. The minimum version is a compatibility test target. Angular 21 and 22 are outside the peer range.

| What we test | Environment |
| --- | --- |
| Production builds and reactive forms | Angular 20.0.3 with Node 22.16.0 |
| Keyboard, focus and accessibility checks | Chromium, Firefox and WebKit via Playwright |
| Server rendering and hydration | Angular 20.0.0 and 20.3.36 in Chromium, Firefox and WebKit |

These checks cover selected flows. Test your target devices and assistive technologies separately. Select menus use the native browser picker where customizable selects are unavailable. The rendering modes section describes glass fallbacks.

Use Angular's `provideClientHydration()` from `@angular/platform-browser` in the shared app providers. Keep the initial view and creation order identical on the server and client. Vitron generates field IDs and accordion group names per application. If several Angular apps share a document, provide a distinct `APP_ID` for each app, matching its server and browser values. Include the glass filter once per document.

Supply an explicit, unique field `id` for external labels, deep links or controls that may initialize in a different order. Generated IDs, DOM structure and private selectors can change. Open dialogs from browser interactions after rendering.

## Global theme

Add the theme to your application's global `src/styles.scss`:

```scss
@use '@enotgr/vitron-ui/theme.scss';
```

## Design tokens in 0.4.0

Override public CSS properties on the closest theme or on a subtree inside it. Use numeric density values from 0.75 (compact) to 1.25 (spacious). The default is 1. Density scales vertical padding on buttons, tabs, text fields, selects and textareas. Text stays the same size. Floating labels move with their fields.

```scss
.workspace {
  --vitron-density: .85;
  --vitron-border-radius: 16px;
  --vitron-motion: 140ms;
  --vitron-shadow-card: 0 8px 24px rgb(0 0 0 / 12%);
}
```

| Group | Public properties |
| --- | --- |
| Surface and foreground | `--vitron-overlay-color`, `--vitron-control`, `--vitron-non-glass-bg`, `--vitron-stroke`, `--vitron-text-primary`, `--vitron-text-secondary` |
| Emphasis and status | `--vitron-accent`, `--vitron-on-accent`, `--vitron-focus`, `--vitron-success`, `--vitron-warning`, `--vitron-error`, `--vitron-on-error` |
| Typography and space | Use `--vitron-font-size-xs` through `--vitron-font-size-2xl` for the six button sizes. The spacing scale runs from `--vitron-offset-xs-s` (4px) through `--vitron-offset-xl-l` (60px). |
| Shape and depth | `--vitron-border-radius`, `--vitron-radius-pill`, `--vitron-shadow-card`, `--vitron-shadow-dialog` |
| Interaction and glass | `--vitron-density`, `--vitron-motion` (control transitions), `--vitron-blur`, `--vitron-refraction`, `--vitron-highlight` |

Properties starting with `--_` are internal. Existing Sass `$accent` and CSS accent overrides remain supported. Use `--vitron-on-error` for text on error badges and alert markers when customizing the error color. Success and warning fills need to work with white text.

Glass contrast depends on the content behind it. For unpredictable images use `vuiMode="solid"` on a card around the text. Check labels, keyboard focus and selection markers against their adjacent colors. On a pale custom accent supply a dark `--vitron-on-accent` and a separate high-contrast `--vitron-focus`.

## Rendering modes in 0.3.0

Set `data-vui-mode="glass"` on `<html>` for an application default. To scope a mode to a component or subtree, import `VuiMode` and use the standalone directive. The closest scope wins. Bind a `VuiRenderMode | null` to change it at runtime, with `null` restoring inheritance.

```html
<main vuiMode="liquid">
  <vui-card>
    <section vuiMode="translucent">
      <vui-input label="Project name" />
      <vui-button vuiMode="solid">Save</vui-button>
    </section>
  </vui-card>
</main>
```

| Mode | Result |
| --- | --- |
| `liquid` (default) | Blur and SVG displacement on cards, buttons and inputs where supported |
| `glass` | Blur without displacement |
| `translucent` | Tinted surfaces without backdrop filters |
| `solid` | Opaque surfaces without backdrop filters |

Render `<vui-glass-filter />` once for liquid mode. Without that filter the default falls back to blur. Without backdrop-filter support, liquid and glass use an opaque fill. Browser support for SVG displacement varies even when the syntax is accepted. For dense forms, try translucent or solid. Check text contrast on your actual background.

The existing `--vitron-refraction` override only affects liquid mode. Use a valid filter function such as `saturate(1)` to neutralize displacement. A button with `[liquid]="false"` stays opaque in any scope. `variant="solid"` still controls the action's accent color independently.

## Accent color

Set the default once in your global stylesheet. Use this import in place of the plain theme import above.

```scss
@use '@enotgr/vitron-ui/theme.scss' with (
  $accent: #0f766e
);
```

To change the accent at runtime, set `--vitron-accent` on `:root` or any container.
Both themes inherit it. Angular can bind it directly.

```html
<section [style.--vitron-accent]="brandColor">
  <vui-button variant="solid">Save</vui-button>
</section>
```

The default is `#2453d4`. Solid buttons, active tabs, checked controls, progress bars
and informational messages and badges use the accent. Status colors stay independent.
Light mode uses the accent for focus. Dark mode keeps a white focus ring.

Browsers supporting `contrast-color()` choose black or white for text and marks over
an opaque accent. Older browsers default to white. For a light brand color, you can
set the foreground explicitly and give focus rings and progress bars a darker shade.

```scss
.citrus {
  --vitron-accent: #facc15;
  --vitron-on-accent: #171717;
  --vitron-focus: #854d0e;
  --vitron-fill: #a16207;
}
```

## Standalone component

Render the SVG filter once in the application root so glass components can reference `#glass-distortion`.

```ts
import { Component } from '@angular/core';
import { VuiButton, VuiGlassFilter } from '@enotgr/vitron-ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [VuiButton, VuiGlassFilter],
  template: `
    <vui-glass-filter />
    <vui-button>Save</vui-button>
  `,
})
export class App {}
```

## Floating labels

```html
<vui-input label="Email" type="email" placeholder="alex@example.com" [floatingLabel]="true" />
```

The label starts inside an empty field, rises on focus and stays up while the field has a value.
When the field is empty, blurring it brings the label back down. Leave space above the field.
The placeholder appears on focus while the field is empty. Without a floating label, the
placeholder is visible in an empty field even before focus. Reduced motion disables the transition.

## Multiline text

Import `VuiTextarea` from `@enotgr/vitron-ui` in your standalone component.
Use the directive on a native textarea to keep labels, form validation and keyboard behavior.
For a reactive form, import `ReactiveFormsModule` and bind `[formControl]` on the textarea.

```html
<label for="note">Note</label>
<textarea vuiTextarea id="note" name="note" rows="4" maxlength="500"></textarea>
```

## Select

Import `VuiSelect` from `@enotgr/vitron-ui`. Native options support keyboard navigation,
disabled choices and `multiple`. Use Angular's `[ngValue]` for typed values in a form.
Browsers with `appearance: base-select` and `::picker(select)` show a themed popup for single selection.
Other browsers, forced colors and multi-row lists keep the system picker.

```html
<label for="priority">Priority</label>
<select vuiSelect id="priority" name="priority">
  <option value="normal">Normal</option>
  <option value="high">High</option>
</select>
```

## Loading

Import `VuiSpinner` for a standalone status indicator. Its size and color follow the
surrounding text. Use `loading` on `VuiButton` to disable the action while a request
is in progress. The button keeps its label and exposes `aria-busy`.

```html
<vui-spinner label="Loading results" />
<vui-button [loading]="saving">Save</vui-button>
```

## Inline messages

Import `VuiAlert`. Use `info` (default), `success` or `warning` for a polite status
update and `error` for an urgent alert. Include the outcome in the message itself.

```html
<vui-alert tone="success">Your changes were saved.</vui-alert>
<vui-alert tone="error">Could not save. Try again.</vui-alert>
```

## Modal dialog

Import `VuiDialog` and call `showModal()` from the opening control. The native dialog
handles modal focus and Escape. Set `closeLabel` to localize the close button.
Handle `(closed)` to read the result from `close(value)` or a `method="dialog"` form.
Dismissal returns an empty string.

```html
<button type="button" (click)="confirm.showModal()">Discard draft</button>
<vui-dialog #confirm label="Discard draft?">
  <button type="button" (click)="confirm.close()">Cancel</button>
  <button type="button" (click)="confirm.close('discard')">Discard</button>
</vui-dialog>
```

## Tabs

Import `VuiTabs` and `VuiTab`. Give each group a unique `groupId` and an accessible
`label`. Bind `[(selectedIndex)]` to track the zero-based selection. Arrow keys,
Home and End skip disabled tabs. Panels mount eagerly by default. Set `lazy` on `<vui-tabs>` to create each panel’s content on first activation. Visited panels stay mounted so unsaved values survive tab switches. This delays child initialization and keeps visited components alive.

```html
<vui-tabs groupId="account" label="Account">
  <ng-template vuiTab="Profile">Profile details</ng-template>
  <ng-template vuiTab="Billing" disabled>Billing details</ng-template>
  <ng-template vuiTab="History">Recent activity</ng-template>
</vui-tabs>
```

## Accordion

Import `VuiAccordion` and `VuiAccordionItem`. Native disclosure controls support
Enter and Space. Add `multiple` on the group to allow several open sections.
Bind `[(expanded)]` on an item to read or control its state.

```html
<vui-accordion>
  <ng-template vuiAccordionItem="Delivery" [expanded]="true">Arrives in 3 days.</ng-template>
  <ng-template vuiAccordionItem="Returns">Return within 30 days.</ng-template>
</vui-accordion>
```

## Progress

Import `VuiProgress` and provide a visible `label`. Values are clamped between zero
and `max` (default 100). Omit `value` or pass `null` while the total is unknown.
The indeterminate indicator respects reduced motion preferences.

```html
<vui-progress label="Uploading files" [value]="3" [max]="8" />
<vui-progress label="Preparing preview" />
```

## Themes and primary actions

The default theme uses dark text on frosted light surfaces. Wrap a section in
`.vui-dark` for dark glass or `.vui-light` to restore light surfaces inside it.
Use `--vitron-text-primary` and `--vitron-text-secondary` for custom content inside cards.
Buttons default to glass. Use `variant="solid"` for the primary action and
`[liquid]="false"` to disable distortion on a button.

```html
<div class="vui-dark">
  <vui-button [liquid]="false">Cancel</vui-button>
  <vui-button variant="solid">Save</vui-button>
</div>
```

## From 0.0.85 to 1.0

This guide covers changes through 1.0.0.

Test in a branch. Commit your existing manifest and lockfile first. Choose an exact target version. A range of `^0.0.85` stays below 0.0.86. You can upgrade directly by applying all relevant changes below and rebuilding your global Sass.

### 0.0.86 and 0.0.87

Keep using `id` or `[id]` on VuiInput, VuiCheckbox and VuiRadio. The ID now identifies only the native control. Move wrapper styles to a class on the component.

Floating labels rest inside empty, unfocused text fields. Leave space above the field for focus and filled values. Static labels are unchanged.

### Upgrading to 0.1.0

The changes below apply to 0.0.85–0.0.87 applications.

#### Number fields

A user edit in `type="number"` now sends a number to Angular Forms or `null` when cleared. Text fields still send strings. Update the model and handle zero separately from null.

```ts
readonly seats = new FormControl<number | null>(3);
```

```html
<vui-input type="number" label="Seats" [formControl]="seats" />
```

For a backend that expects numeric strings, keep the old string control and add `valueMode="string"`. Clearing this field sends an empty string. Programmatic writes retain the type you supply.

```html
<vui-input type="number" valueMode="string" label="Code" [formControl]="code" />
```

#### Events

For the selected radio string, change the template binding.

```html
<!-- Before -->
<vui-radio name="access" value="team" label="Team" (change)="select($event)" />

<!-- After -->
<vui-radio name="access" value="team" label="Team" (valueChange)="select($event)" />
```

- `VuiRadio` now delivers the native DOM Event to `(change)`. Use `(valueChange)` for the string. In TypeScript, migrate `radio.change.subscribe(...)` to `radio.valueChange.subscribe(...)`. The old direct subscription is deprecated and still works.
- `VuiInput` emits a `VuiInputValue` (`string | number | null`) via `(valueChange)` on edits. Programmatic writes and resets do not emit this output. With `updateOn: 'blur'`, use `control.valueChanges` for the committed form value. During IME composition, the form and value output wait for the committed text.
- Native `(input)`, `(change)`, `(click)`, keyboard and clipboard listeners receive bubbling DOM events once. A click on a built-in label forwards the activation to the field. Listen on the field for that click. Focus and blur outputs remain available.
- For explicit Angular output bindings on `VuiInput`, use `fieldInput`, `fieldChange`, `fieldClick`, `fieldKeyDown`, `fieldKeyUp`, `fieldKeyPress`, `fieldPaste` and `fieldCut`. The existing TypeScript properties such as `inputInstance.input.subscribe(...)` retain their names and event payloads. Pick one binding per action to avoid handling the same edit twice.
- Boolean attributes such as `disabled`, `required`, `readonly` and `floatingLabel` support bare syntax on controls exposing them. For reactive forms, prefer `control.disable()` and `control.enable()`.

### Upgrading to 0.2.0

Follow the 0.1.0 changes above when upgrading from 0.0.x. Rebuild the global theme to include `--vitron-error`. Existing form value types and event bindings are unchanged.

A switch ID now identifies the native input. If you used a switch ID to style the wrapper, put a class on the wrapper instead. Replace host attribute bindings such as `[attr.aria-describedby]="ids"` on Vitron fields with `[aria-describedby]="ids"` to describe the actual control.

```html
<!-- Before -->
<vui-switch id="alerts" label="Alerts" [attr.aria-describedby]="ids" />
<!-- After -->
<vui-switch class="alerts-field" id="alerts" label="Alerts" [aria-describedby]="ids" />
```

If the application already displays validation feedback, keep one source of each message. Use `[invalid]="false"` to suppress built-in invalid state when managing it externally.

### 0.3.0 and 0.4.0

Liquid remains the default. Keep one `<vui-glass-filter />` per document for refraction. Check fallback surfaces without SVG displacement and use `data-vui-mode="solid"` for unpredictable backgrounds. Lazy tab content is opt-in.

Rebuild `@use '@enotgr/vitron-ui/theme.scss';` in global styles. Existing accent and spacing overrides still work. Review dense forms, focus rings and status contrast when overriding density or colors.

### 0.5.0

Generated field IDs and accordion group names are now scoped to an Angular application. Replace selectors that assume a generated ID format with explicit field IDs or queries by accessible name. Give each Angular app on the page a distinct `APP_ID` that stays the same across server rendering and hydration.

### 1.0.0-beta.1

The first beta keeps the 0.5.0 Angular APIs, Sass entry point and defaults. Applications on 0.5.0 need no template changes. For older versions, apply the steps above first.

Install the exact beta with `npm install --save-exact @enotgr/vitron-ui@1.0.0-beta.1`. Check the installed version with `npm ls @enotgr/vitron-ui`. Run `npm ci` and a production build. Exercise form submission, keyboard focus and navigation in your application. Include the Angular version, browser, theme, surface and a minimal reproduction with any feedback.

To return to your previous release, restore the application's previous manifest, lockfile and any template changes together, then run `npm ci`. If your starting point was 0.5.0, you can pin it with `npm install --save-exact @enotgr/vitron-ui@0.5.0`.

### 1.0.0-rc.1

No template, form model or theme changes are required when moving from 1.0.0-beta.1. The release candidate keeps the same public declarations, package entry points, Angular 20 dependencies and theme defaults. If you are upgrading from 0.0.x, apply the earlier form and event migrations first.

To evaluate RC1, pin it in a branch and rebuild from the lockfile.

```sh
npm install --save-exact @enotgr/vitron-ui@1.0.0-rc.1
npm ls @enotgr/vitron-ui
npm ci
npx ng build --configuration production
```

Check empty and filled form fields, keyboard focus after closing dialogs, both color schemes and server-rendered routes. Include your Angular and browser versions, surface mode and reproduction steps in a report. To return to the beta, restore the previous manifest and lockfile and run `npm ci`, or install `@enotgr/vitron-ui@1.0.0-beta.1` with `--save-exact`.

### 1.0.0

From RC1, only the package version needs to change. From 0.0.87 or earlier, apply the changes above, especially numeric input values and radio events. Use matching Angular 20 packages and rebuild your global theme.

```sh
npm install --save-exact @enotgr/vitron-ui@1.0.0
npm ci
npm ls @enotgr/vitron-ui
npx ng build --configuration production
```

Build with strict templates. Test clearing numeric fields, radio events, validation after submission, focus after closing dialogs, both themes and any server-rendered routes. Verify an upgrade of a real application before rolling out widely.

To roll back, restore your previous manifest, lockfile, templates and form models together and run `npm ci`. If your application was on 0.0.87, you can pin that version with `npm install --save-exact @enotgr/vitron-ui@0.0.87` after restoring the application code. Changing an npm tag does not update an existing lockfile.

## Accessible fields in 0.2.0

Use a visible `label` with `VuiInput`, `VuiCheckbox`, `VuiRadio` and `VuiSwitch`. All four support `hint`, `error`, `invalid`, `required`, `disabled` and `focusControl()`. For text you can read but cannot edit, use `readonly` on VuiInput.

```html
<p id="privacy">Only teammates can see this address.</p>
<vui-input id="work" type="email" label="Work email" required
  [formControl]="email" aria-describedby="privacy"
  hint="Use your company address." error="Enter a valid work email." />
```

Import `ReactiveFormsModule` and `VuiInput` and declare `readonly email = new FormControl('', [Validators.required, Validators.email]);`. For a checkbox or switch that must be on, use `Validators.requiredTrue`. Disable reactive fields through the form control.

- Angular Forms exposes invalid state after touch or form submission, including errors set with `setErrors()`. Call `focusControl()` on the first invalid component from your submit handler. Reset the form directive to clear its submitted state.
- Outside Forms, a nonempty error activates invalid state. Use `[invalid]` to override either behavior. Disabled fields hide errors. Visible errors use a polite live region and the theme's `--vitron-error` color.
- Use `aria-label`, `aria-labelledby` and `aria-describedby` directly or with property bindings such as `[aria-describedby]="ids"`. They target the native input. Description IDs are merged with the hint and visible error. Keep `<id>-hint` and `<id>-error` free for the component.
- For `select[vuiSelect]` and `textarea[vuiTextarea]`, use native labels, validation attributes and associated descriptions directly.

## Reactive fields

Import `ReactiveFormsModule` and bind a `FormControl` to `VuiInput`, `VuiCheckbox`
or `VuiRadio`. Use the same form control and a shared `name` for a radio group.
Use `control.disable()` and `control.enable()` to update the native fields.

```html
<vui-input label="Project" [formControl]="name" />
<vui-radio name="access" value="team" [formControl]="access" label="Team" />
<vui-radio name="access" value="private" [formControl]="access" label="Private" />
```

## Switch

Import `VuiSwitch` for a setting that takes effect immediately. Supply a stable
`label` and use either `[(checked)]` or Angular Forms. Press Space to toggle the setting.

```html
<vui-switch label="Automatic updates" [checked]="true" />
<vui-switch label="Background sync" disabled />
```

## Badge

Import `VuiBadge` for short status labels or counts. Choose `neutral` (default),
`info`, `success`, `warning` or `error`. Include the status in the text so it
can be understood without color.

```html
<vui-badge>12 files</vui-badge>
<vui-badge tone="success">Published</vui-badge>
```
