# Vitron UI roadmap to 1.0

**Release plan** for `@enotgr/vitron-ui`. Baseline **0.0.85** at `1e7c7c8`, Angular 20.
The goal is a stable public contract for the existing components. New components can ship in 1.x.
Check off a milestone only after its acceptance checks pass. The numbers below are targets, with room for additional patches.

## Release policy

- Before 1.0, reserve 0.x.y patches for compatible fixes. Use the next 0.x.0 for features or migrations. Flag each incompatible change in the changelog, with before/after examples and an upgrade test.
- From 1.0, use PATCH for compatible fixes, MINOR for additions and deprecations, MAJOR for incompatible public changes. Deprecate in a minor release before removal whenever feasible.
- Protect package entry points, Angular selectors, inputs, outputs and payloads, form values, documented keyboard behavior, public Sass and CSS tokens, defaults and supported Angular versions. Document internal DOM, private selectors and implementation details separately.
- Consumers on `^0.0.85` must opt into 0.0.86. Consumers on `^0.1.0` get compatible 0.1.x patches. Test upgrades both from the preceding release and directly from 0.0.85.
- Publish compatible releases to `latest`. Test every breaking milestone under `next` first. Keep beta and RC builds on `next` until the final release. Never overwrite an existing version.
- Use Git tags `vX.Y.Z` matching the library manifest. Link each version to its commit, changelog and registry integrity. CI, tests, demo and repository-only documentation changes can ship as commits without an npm version bump.

References for [Semantic Versioning](https://semver.org/spec/v2.0.0.html), [npm ranges](https://github.com/npm/node-semver#caret-ranges-123-025-004) and [npm tags](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/).

**Manual review:** Before every npm publication, ask the maintainer to review the exact packed demo with a release-specific visual and interaction checklist. Wait for explicit approval. See [the release checklist](tools/RELEASE.md).

## Milestones

### Before 0.0.86 · Reproduce failures and protect releases

- [x] Add a separate Angular consumer fixture using the packed tarball, standalone imports, global Sass, reactive forms and strict templates. Record the failing 0.0.85 cases as tests alongside their fixes.
- [x] Start CI with a clean install, library tests, production builds for library, demo and sandbox, and Chromium smoke tests. Keep the current 38 tests green or document any replacement.
- [x] Separate preparation from publication in `tools/publish.js`. Support exact versions, prereleases and explicit npm tags. Publish the tested archive only after all required checks succeed and the release is authorized.
- [x] Start an API snapshot, changelog and migration guide. List direct output subscriptions, raw event listeners and form value types before changing any of them.

### 0.0.86 · Labels and high contrast

- [x] Give the native field the unique ID. Test static `id`, bound `[id]`, generated IDs, repeated instances and external labels for input, checkbox and radio.
- [x] Clicking a label must focus the input or toggle the intended control once. Check accessible names and disabled behavior.
- [x] Keep the selected radio and checkbox distinguishable in forced colors. Check keyboard focus on all three affected controls.
- [x] If a fix requires changing a documented host contract, move that part to 0.1.0 and supply a migration.

### 0.0.87 · Compatible fixes for events and progress

- [x] Verify one payload per direct subscription and one form update. Cover clicks, keyboard, paste, cut, blur, radio selection and labels. Preserve native bubbling. Track duplicate template notifications under 0.1.0.
- [x] Animate indeterminate progress with transforms. Compare a 1.5 second Chrome trace against the 0.0.85 baseline of 90 layouts. Target zero recurring layout passes from the animation after warm-up. Test RTL and reduced motion.

### 0.1.0 · Event and form contracts — migration checkpoint

- [x] Assert exactly one template notification per action on VuiInput and VuiRadio. Resolve remaining collisions between native events and Angular outputs. Separate native events from semantic value changes. Document payloads and replacement bindings for template and programmatic consumers.
- [x] Define numeric mode as `number | null` for number inputs, with empty values mapped to null. Preserve string values for text fields. Provide an explicit path for consumers relying on numeric strings.
- [x] Test reactive and template-driven forms, reset, disable, rollback, IME composition, touched/dirty state and `updateOn: 'blur'`. Compile and run a migrated 0.0.85 consumer.
- [x] Ship the migration guide with the release. Avoid changing unrelated selectors and appearance.

### 0.2.0 · Accessible fields and interactions

- [x] Standardize label, hint, error, required, disabled and readonly behavior where applicable. Pass accessible names and descriptions to native controls. Merge application-provided descriptions with hint and error IDs.
- [x] Define when invalid state is exposed and announced. Check external validation errors and focus after a failed submit.
- [x] Add Playwright tests in Chromium, Firefox and WebKit plus axe checks. Cover keyboard-only navigation, focus restoration, Escape, disabled items, RTL, long labels and touch targets.
- [x] Test keyboard flows, control names and roles in the packed demo, including form submission, tabs, accordion, modal and native select interaction.
- [ ] Record [manual VoiceOver, NVDA and contrast checks](./ACCESSIBILITY.md) before 1.0.

### 0.3.0 · Rendering modes and performance

[Measurements, regression limits and mobile test scope](./PERFORMANCE.md)

- [x] Provide global and local `liquid`, `glass`, `translucent` and `solid` modes. Keep existing defaults and document how `liquid` and `--vitron-refraction` interact with new options.
- [x] Require zero backdrop filters in translucent and solid modes. Verify fallback behavior without SVG displacement or backdrop filtering. Preserve a usable native select where custom picker styling is unavailable.
- [x] Benchmark 1, 50 and 100 controls. Record device, browser, frame times, long tasks, memory after repeated mount/unmount and compressed bundle sizes. Set budgets from repeatable baselines and block unexplained regressions.
- [x] Compare live glass and the isolated demo backdrop while scrolling, typing, focusing fields and running spinners. Capture frame sequences with a fixed background. Include a real phone.
- [x] Profile hidden tab panels and change detection. Keep form values when switching tabs. Make lazy mounting opt-in where it would change lifecycle behavior.

### 0.4.0 · Design tokens and visual regression

[Review scope and remaining manual checks](./ACCESSIBILITY.md#visual-review-in-040)

- [x] Define public tokens for surfaces, foregrounds, semantic colors, typography, spacing, radii, shadows, motion, density and glass. Preserve `$accent` and `--vitron-accent`, with aliases and migration notes for renamed tokens.
- [x] Establish common size and state conventions. Add Storybook stories for every exported visual component. Cover default, hover, focus, active, disabled, readonly, loading and invalid states as applicable.
- [x] Review screenshots for both themes, default and custom accents, bright and dark backgrounds, mobile widths, zoom up to 400%, forced colors and reduced motion.
- [x] Target WCAG 2.2 AA for supported configurations. Check [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Document safe choices and overrides for arbitrary photos and custom colors.

### 0.5.0 · Compatibility and API review

- [x] Verify SSR and hydration with stable IDs and no server-only DOM errors. Test select enhancement, dialog focus, multiple forms and navigation.
- [x] Test the minimum and current supported Angular 20 versions. Add other majors to peer ranges only after separate full consumer builds and runtime tests pass. Document browser and Angular support explicitly.
- [x] Publish component examples, token reference, accessible usage, known limitations and a single 0.0.85 to 1.0 migration guide. Review the public API snapshot and resolve remaining breaking decisions before beta.

The 0.5.0 declaration snapshot matches 0.4.0. No further breaking change is planned before beta. If one becomes necessary, add a 0.x milestone with migration notes.

### 1.0.0-beta.1 → 1.0.0-rc.1 → 1.0.0

- [x] **Beta package** — test a fresh Angular consumer and an isolated copy of an existing Angular 20 application. Check the packed version, a clean lockfile reinstall, production builds and runtime interaction.
- [x] **Beta review** — verified that `@next` installed 1.0.0-beta.1. The floating label regression was fixed before publication. No open GitHub issues were found during RC preparation.
- [x] **RC contract** — freeze the public API, defaults and supported environments from 1.0.0-beta.1. Compare the actual installed packages during the upgrade. Changes to the contract return to beta.
- [x] **RC package** — [CI](https://github.com/enotgr/vitron-ui/actions/runs/50311490670), maintainer review, contrast samples and performance checks passed. Verified the published archive and [Git tag](https://github.com/enotgr/vitron-ui/tree/v1.0.0-rc.1) against commit `7814574`.
- [ ] **RC sign-off** — require green CI, reviewed visual diffs, accessibility evidence, performance budgets, a successful upgrade and maintainer demo approval. Resolve critical and high-severity defects before publication. Track remaining manual checks in [ACCESSIBILITY.md](./ACCESSIBILITY.md#manual-checks-before-10).
- [ ] **Stable** — rebuild with the final manifest, repeat all checks on that exact tarball and publish it as `latest`. Verify the registry archive, Git tag and clean consumer install. Document rollback by restoring the previous npm tag and pinning the known-good version in affected apps.

## After 1.0

A compatible bug fix can ship as 1.0.1. A new component, optional theme or additive Angular support can ship as 1.1.0. Reserve 2.0.0 for a concrete incompatibility such as removing a documented API or dropping a supported Angular major. Require a migration guide and consumer evidence before committing to 2.0.
