# From 0.0.85 to 1.0

This guide covers changes through 1.0.0.

Test in a branch. Commit your existing manifest and lockfile first. Choose an exact target version. A range of `^0.0.85` stays below 0.0.86. You can upgrade directly by applying all relevant changes below and rebuilding your global Sass.

## 0.0.86 and 0.0.87

Keep using `id` or `[id]` on VuiInput, VuiCheckbox and VuiRadio. The ID now identifies only the native control. Move wrapper styles to a class on the component.

Floating labels rest inside empty, unfocused text fields. Leave space above the field for focus and filled values. Static labels are unchanged.

## Upgrading to 0.1.0

The changes below apply to 0.0.85–0.0.87 applications.

### Number fields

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

### Events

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

## Upgrading to 0.2.0

Follow the 0.1.0 changes above when upgrading from 0.0.x. Rebuild the global theme to include `--vitron-error`. Existing form value types and event bindings are unchanged.

A switch ID now identifies the native input. If you used a switch ID to style the wrapper, put a class on the wrapper instead. Replace host attribute bindings such as `[attr.aria-describedby]="ids"` on Vitron fields with `[aria-describedby]="ids"` to describe the actual control.

```html
<!-- Before -->
<vui-switch id="alerts" label="Alerts" [attr.aria-describedby]="ids" />
<!-- After -->
<vui-switch class="alerts-field" id="alerts" label="Alerts" [aria-describedby]="ids" />
```

If the application already displays validation feedback, keep one source of each message. Use `[invalid]="false"` to suppress built-in invalid state when managing it externally.

## 0.3.0 and 0.4.0

Liquid remains the default. Keep one `<vui-glass-filter />` per document for refraction. Check fallback surfaces without SVG displacement and use `data-vui-mode="solid"` for unpredictable backgrounds. Lazy tab content is opt-in.

Rebuild `@use '@enotgr/vitron-ui/theme.scss';` in global styles. Existing accent and spacing overrides still work. Review dense forms, focus rings and status contrast when overriding density or colors.

## 0.5.0

Generated field IDs and accordion group names are now scoped to an Angular application. Replace selectors that assume a generated ID format with explicit field IDs or queries by accessible name. Give each Angular app on the page a distinct `APP_ID` that stays the same across server rendering and hydration.

## 1.0.0-beta.1

The first beta keeps the 0.5.0 Angular APIs, Sass entry point and defaults. Applications on 0.5.0 need no template changes. For older versions, apply the steps above first.

Install the exact beta with `npm install --save-exact @enotgr/vitron-ui@1.0.0-beta.1`. Check the installed version with `npm ls @enotgr/vitron-ui`. Run `npm ci` and a production build. Exercise form submission, keyboard focus and navigation in your application. Include the Angular version, browser, theme, surface and a minimal reproduction with any feedback.

To return to your previous release, restore the application's previous manifest, lockfile and any template changes together, then run `npm ci`. If your starting point was 0.5.0, you can pin it with `npm install --save-exact @enotgr/vitron-ui@0.5.0`.

## 1.0.0-rc.1

No template, form model or theme changes are required when moving from 1.0.0-beta.1. The release candidate keeps the same public declarations, package entry points, Angular 20 dependencies and theme defaults. If you are upgrading from 0.0.x, apply the earlier form and event migrations first.

To evaluate RC1, pin it in a branch and rebuild from the lockfile.

```sh
npm install --save-exact @enotgr/vitron-ui@1.0.0-rc.1
npm ls @enotgr/vitron-ui
npm ci
npx ng build --configuration production
```

Check empty and filled form fields, keyboard focus after closing dialogs, both color schemes and server-rendered routes. Include your Angular and browser versions, surface mode and reproduction steps in a report. To return to the beta, restore the previous manifest and lockfile and run `npm ci`, or install `@enotgr/vitron-ui@1.0.0-beta.1` with `--save-exact`.

## 1.0.0

From RC1, only the package version needs to change. From 0.0.87 or earlier, apply the changes above, especially numeric input values and radio events. Use matching Angular 20 packages and rebuild your global theme.

```sh
npm install --save-exact @enotgr/vitron-ui@1.0.0
npm ci
npm ls @enotgr/vitron-ui
npx ng build --configuration production
```

Build with strict templates. Test clearing numeric fields, radio events, validation after submission, focus after closing dialogs, both themes and any server-rendered routes. Verify an upgrade of a real application before rolling out widely.

To roll back, restore your previous manifest, lockfile, templates and form models together and run `npm ci`. If your application was on 0.0.87, you can pin that version with `npm install --save-exact @enotgr/vitron-ui@0.0.87` after restoring the application code. Changing an npm tag does not update an existing lockfile.
