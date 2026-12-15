# Vitron UI — modern glassy Angular 20 component library

## 📷 Preview

![Vitron UI preview](./demo/example_001.png)

## Installation

Use Angular 20 with matching versions of `@angular/common`, `@angular/core` and `@angular/forms` (peer range `^20.0.0`).

```sh
npm install @enotgr/vitron-ui
```

## Global theme

Add the theme to your application's global `src/styles.scss`:

```scss
@use '@enotgr/vitron-ui/theme.scss';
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

## Multiline text

Import `VuiTextarea` from `@enotgr/vitron-ui` in your standalone component.
Use the directive on a native textarea to keep labels, form validation and keyboard behavior.
For a reactive form, import `ReactiveFormsModule` and bind `[formControl]` on the textarea.

```html
<label for="note">Note</label>
<textarea vuiTextarea id="note" name="note" rows="4" maxlength="500"></textarea>
```
