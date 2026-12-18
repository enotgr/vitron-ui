# Vitron UI accessibility checks

Run `npm run verify` using the [release setup](tools/RELEASE.md). Open `dist/preview-1.0.0/index.html` from that run. It uses the package installed from the release archive.

## Automated coverage

Playwright exercises the form, choice controls, disabled and RTL tabs, accordion and dialog in Chromium, Firefox and WebKit. It checks accessible names, selected accessibility tree states, focus, keyboard actions, native option selection, representative touch targets and page width at 320 CSS pixels. Axe checks both themes, a rejected invitation and an open dialog. The test fails on reported violations. Incomplete rules are printed for manual review. Transparent layers and background photos limit automatic contrast analysis.

## Photo contrast in the packed gallery

After verification, run `npm run contrast` to check the installed demo in Chromium at 1280 × 900, 640 × 450 and 320 × 225 CSS pixels. The script temporarily hides only the text paint, samples the composited background under its bounding rectangle and compares the original opaque text color with every pixel. It fails below 4.5:1. Find `contrast.json` and the gallery captures under the versioned preview directory.

The samples cover Project name, the selected tab and the Work email hint in both themes and all four modes. The sign-in preview always uses the dark theme. Its Email label is sampled once per mode. Other photographs, scroll positions, focus indicators, zoom levels and user colors need separate review.

In the packed 1.0.0 gallery on Chrome 159.0.8154.112 across the three viewport sizes, the lowest sampled ratios were 5.84:1 for Email, 9.00:1 for Project name, 6.44:1 for the selected tab and 4.80:1 for the email hint. The last result was in the light theme with Translucent selected.

## Manual checks before 1.0

Record the build, OS, browser, assistive technology version and any deviations in each run. Enable full keyboard navigation on macOS. Automated checks alone cannot verify spoken feedback or establish WCAG conformance.

| Configuration | Result |
| --- | --- |
| VoiceOver with Safari on macOS | Pending |
| NVDA with Firefox on Windows | Pending |
| Contrast over photos in both themes | Sampled at three widths in 1.0.0. Manual zoom, focus and background checks remain open. |

1. Navigate to **Invite a teammate**. Check the name, required state, note and hint for **Work email**. Expect no error on initial load.
2. Submit empty. Expect focus on the field and an understandable error. Try `taken@example.com` to simulate a rejection. Check the changed announcement for omissions or repetition.
3. Enter `tester@example.com`, open **Project role** with the keyboard, choose **Viewer** and submit. Confirm the old error clears and **Invitation ready** is announced. **Reset invite** clears the form. No email is sent.
4. Move across **Access** options with arrow keys. Toggle **Receive notifications** and **Share via link** with Space. Listen for the correct state on each change.
5. In **Project details**, move from **Files** to **History** with the right arrow. **Archive** is disabled. Press Home and expand the second accordion item with Enter. Confirm the selected tab and expanded state are announced.
6. Activate **Save**. Confirm the dialog title and **Close** button, cycle focus with Tab and Shift+Tab, then press Escape. Focus should return to **Save**.
7. Inspect text, error messages, labels and focus outlines against bright and dark areas in both themes, with refraction on and off. Measure contrast on the rendered background and repeat at 200% and 400% zoom.

## Visual review

Run `npm run verify` to build the Storybook catalog and the packed consumer. Review the PNGs in `dist/preview-1.0.0/stories/` for both themes, including button focus, hover and active states. Input examples cover floating labels, hints, readonly, invalid and disabled controls. Storybook controls accept the same density, theme, mode and accent values as the demo.

The packed demo has separate captures for default blue and pale yellow, dark and light themes, Liquid and Solid, forced colors and reduced motion. Widths of 640 and 320 CSS pixels exercise the reflow expected at 200% and 400% from a 1280-pixel window. Separate Chrome profiles at actual 200% and 400% zoom also reported matching page and viewport widths (640 and 320 CSS pixels). Browser capture at non-default zoom was unreliable on this Mac. The visual comparisons use equivalent viewport sizes. Check OS text scaling manually before 1.0. The automated comparison uses computed colors, padding, shadow, radius and overflow. Screenshots support visual review across font renderers.

For the default solid surfaces, the #818181 control edge measures 4.37:1 against dark and 3.67:1 against light. The error badge foreground now measures 11.17:1 against the dark theme's pink fill and 7.95:1 against the light theme's red fill. The catalog checks badge and alert marker text against a 4.5:1 minimum. For a different palette, verify normal text at 4.5:1 and essential control boundaries and indicators at 3:1. Check the actual composite over a photo and use an opaque panel when contrast varies. A custom accent can need its own focus, text and selection colors. Full manual accessibility review remains open.
