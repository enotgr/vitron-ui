# Changelog

## 0.1.0

[Migration guide](./MIGRATION.md)

- **Breaking**. Numeric inputs emit numbers or null by default. Set `valueMode="string"` to opt into the previous format.
- **Breaking**. Radio `(change)` now receives a DOM event. Use `(valueChange)` for the selected string.
- Separate native DOM bindings from Angular output names, preserve direct subscriptions and deduplicate label activation.
- Emit typed edits from VuiInput, buffer composition and support bare boolean attributes on form controls.
- Hide native number steppers in VuiInput while keeping keyboard increments.
- Add a Form events demo and regression coverage for reactive forms and ngModel.

## 0.0.87

- Restore floating labels on empty text fields. Show the placeholder on focus without overlapping the label.
- Animate indeterminate progress with a transform in both directions. Keep the reduced-motion fallback.
- Show indeterminate progress during Sync files in the demo, then report 100%.
- Test direct subscriptions, native bubbling and form updates. Duplicate template notifications from native event and output name collisions remain open for 0.1.0.

## 0.0.86

- Fixed static IDs on VuiInput, VuiCheckbox and VuiRadio. Internal and external labels now target the native field.
- Restored native radio dots and checkbox marks when forced colors are active.
- Added regression checks for focus, label activation, disabled controls and form updates.

## 0.0.85

- Added scoped accent colors, Sass configuration and contrasting text and marks.
- Added the demo color picker and reset control.
