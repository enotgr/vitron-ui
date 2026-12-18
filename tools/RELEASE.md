# Release checklist

1. Use Node 22.16.0 and Chrome. Run `npm ci` and `node_modules/.bin/playwright-core install firefox webkit` (add `--with-deps` on Linux). On a clean checkout with no private sandbox, copy `tools/ci-sandbox` to `projects/sandbox` once. Never replace a local sandbox.
2. Set an explicit version in projects/vitron-ui/package.json, including a prerelease suffix when needed. Update the changelog, migration guide and roadmap. Compare the declaration snapshot with the new library build and review every change before replacing it.
3. Run `npm run verify`, commit, then repeat on the clean commit. Push and check CI. This builds and installs the exact tarball in an isolated Angular workspace and runs Playwright on its offline demo. Review axe results and [manual checks](../ACCESSIBILITY.md).
   For rendering changes, run `npm run benchmark` after verification and compare [the baseline](../PERFORMANCE.md).
   Review the Storybook and Appearance captures under the versioned preview directory. Compare any changes to tools/appearance.snapshot.json with the rendered controls.
   The SSR fixtures install the baseline and preceding release from npm, then replace each with the packed archive. Update the preceding version and tested Angular patches in tools/hydration.js for the next release. The tests render twice and compare server and client state in Chromium.
   Run `npm run preview` to serve the newer Angular fixture at / and the packed gallery at /demo on loopback for one hour. Check the Interactive indicator, label focus, independent edits, dialog close and navigation back to Settings.
4. **Before every npm publication**, send the maintainer the versioned demo and a focused visual and interaction checklist. Wait for explicit approval of that version. Any changed build requires another review. Never publish from CI.
5. Only after approval, run `npm run release -- VERSION TAG --demo-approved` locally. Use next for previews and latest for stable releases. The script verifies the commit and both file hashes. It never bumps versions or rebuilds.
6. Verify the registry tag and SHA-512 against the reviewed archive. Tag the verified commit as vVERSION and push that tag. If publication was interrupted, inspect the registry before retrying.
