# Upgrade guide

## Upgrading to 0.2.0

Follow the 0.1.0 changes below when upgrading from 0.0.x. Rebuild the global theme to include `--vitron-error`. Existing form value types and event bindings are unchanged.

A switch ID now identifies the native input. If you used a switch ID to style the wrapper, put a class on the wrapper instead. Replace host attribute bindings such as `[attr.aria-describedby]="ids"` on Vitron fields with `[aria-describedby]="ids"` to describe the actual control.

```html
<!-- Before -->
<vui-switch id="alerts" label="Alerts" [attr.aria-describedby]="ids" />
<!-- After -->
<vui-switch class="alerts-field" id="alerts" label="Alerts" [aria-describedby]="ids" />
```

If the application already displays validation feedback, keep one source of each message. Use `[invalid]="false"` to suppress built-in invalid state when managing it externally.

## Upgrading to 0.1.0

The changes below apply to 0.0.85–0.0.87 applications. Test in a branch and install the exact release with `npm install @enotgr/vitron-ui@0.1.0`.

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

## 0.0.87

Floating labels now rest inside empty, unfocused text fields. Keep space above the input for focus and filled values. Static labels are unchanged.

The progress indicator keeps the same inputs and timing.
For value changes use FormControl.valueChanges. Avoid side effects in template listeners
that share a name with a bubbling native event until the event migration in 0.1.0.

## 0.0.86

Keep using id or [id] on VuiInput, VuiCheckbox and VuiRadio. Each ID now exists only
on the inner native control. If you styled the wrapper with an ID selector, use a
class on the component instead. No inputs, outputs or form value types changed.

## Baseline 0.0.85

Use an explicit target version. A dependency on `^0.0.85` stays below 0.0.86.

Before migrating forms, check template event handlers and direct programmatic subscriptions.
In 0.0.85, VuiInput exposes input, change, focus, blur, click, keydown, keyup, keypress,
paste and cut outputs. VuiRadio emits a string through change. Template handlers can
also receive a bubbling native event of the same name. VuiCheckbox emits a boolean
through checkedChange. VuiInput reports strings even for number inputs.
See the 0.1.0 section above for the migration.
