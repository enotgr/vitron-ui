# Accessibility checks for 0.2.0

Run `npm run verify` using the [release setup](tools/RELEASE.md). Open `dist/preview-0.2.0/index.html` from that run. It uses the package installed from the release archive.

## Automated coverage

Playwright exercises the form, choice controls, disabled and RTL tabs, accordion and dialog in Chromium, Firefox and WebKit. It checks accessible names, selected accessibility tree states, focus, keyboard actions, native option selection, representative touch targets and page width at 320 CSS pixels. Axe checks both themes, a rejected invitation and an open dialog. The test fails on reported violations. Incomplete rules are printed for manual review. Transparent layers and background photos limit automatic contrast analysis.

## Manual checks before 1.0

Record the build, OS, browser, assistive technology version and any deviations in each run. Enable full keyboard navigation on macOS. Automated checks alone cannot verify spoken feedback or establish WCAG conformance.

| Configuration | Result |
| --- | --- |
| VoiceOver with Safari on macOS | Pending |
| NVDA with Firefox on Windows | Pending |
| Contrast over photos in both themes | Pending |

1. Navigate to **Invite a teammate**. Check the name, required state, note and hint for **Work email**. Expect no error on initial load.
2. Submit empty. Expect focus on the field and an understandable error. Try `taken@example.com` to simulate a rejection. Check the changed announcement for omissions or repetition.
3. Enter `tester@example.com`, open **Project role** with the keyboard, choose **Viewer** and submit. Confirm the old error clears and **Invitation ready** is announced. **Reset invite** clears the form. No email is sent.
4. Move across **Access** options with arrow keys. Toggle **Receive notifications** and **Share via link** with Space. Listen for the correct state on each change.
5. In **Project details**, move from **Files** to **History** with the right arrow. **Archive** is disabled. Press Home and expand the second accordion item with Enter. Confirm the selected tab and expanded state are announced.
6. Activate **Save**. Confirm the dialog title and **Close** button, cycle focus with Tab and Shift+Tab, then press Escape. Focus should return to **Save**.
7. Inspect text, error messages, labels and focus outlines against bright and dark areas in both themes, with refraction on and off. Measure contrast on the rendered background and repeat at 200% and 400% zoom.
