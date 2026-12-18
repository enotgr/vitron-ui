# Changelog

## 1.0.0

- Establish the stable Angular 20 API. The runtime, theme defaults and declarations are unchanged from 1.0.0-rc.1.
- When moving from 0.0.87 or earlier, review [form values, events and migration steps](./MIGRATION.md#100) before updating.
- Verify upgrades from 0.0.85, 0.0.87 and RC1 in isolated applications. Sample photo contrast at three viewport widths.

## 1.0.0-rc.1

- Keep selected and hovered tab corners aligned with the tab list when the theme radius or padding changes. Reveal the selected tab on click or keyboard navigation in narrow lists.
- Freeze the component API, entry points, Angular 20 peer requirements, theme and defaults from 1.0.0-beta.1. See the [upgrade and rollback guide](./MIGRATION.md#100-rc1).
- Build the server-rendered application with the published beta and the packed release candidate. Compare installed declarations, Sass and package metadata before running browser checks.
- Add a local contrast check for text over the demo photographs in each rendering mode.

## 1.0.0-beta.1

- Show the placeholder of an empty floating field only while focused, even when external styles override placeholder opacity.
- Keep the component API, theme defaults and Angular 20 peer range from 0.5.0. See the [upgrade and rollback steps](./MIGRATION.md#100-beta1).
- Verify the archive integrity in a fresh consumer lockfile and reinstall with npm ci before building the gallery.
- Test server rendering and hydration in Chromium, Firefox and WebKit after upgrades from 0.0.85 and 0.5.0. Show the installed version on the server-rendered demo.

## 0.5.0

- Keep field IDs, accessible descriptions and accordion group names stable during hydration when the initial view order matches. Generated values are private. See the [upgrade guide](./MIGRATION.md) for applications sharing a document.
- Verify upgrades from 0.0.85 and 0.4.0 with server rendering, browser hydration and router navigation. Public declarations and Angular peer ranges are unchanged.

## 0.4.0

- Add density, motion, elevation and status tokens. Keep existing accent and spacing names. Adjust gallery density and radius from Appearance.
- Improve contrast on error badges and alert markers, and distinguish solid controls from their parent card.
- Make the Sass select feature query compatible with the Angular Storybook build. Add 17 Vitron stories, reference styles, screenshot coverage and contrast checks.

## 0.3.0

- Add global and nested liquid, glass, translucent and solid rendering modes with the VuiMode directive or data-vui-mode. The default stays liquid. Missing SVG filters fall back to blur.
- Add opt-in lazy tab content. Keep visited panels mounted to preserve edits.
- Add a Surface selector, cross-browser filter checks, frame comparisons, package size limits and [performance measurements](./PERFORMANCE.md).

## 0.2.0

- Add hints, error messages, native ARIA bindings and focusControl() to input, checkbox, radio and switch. Connect validation feedback to Angular Forms.
- **Migration**. Switch IDs now target the native control. See the [upgrade guide](./MIGRATION.md) for host styles and description bindings.
- Increase label hit areas, keep checkbox activation on a single label and give the dialog close icon a localized accessible name.
- Add a local invitation form and test the installed package with Playwright and axe in Chromium, Firefox and WebKit. See [manual checks](./ACCESSIBILITY.md).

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
