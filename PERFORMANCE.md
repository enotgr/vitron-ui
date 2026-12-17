# Rendering and performance in 0.3.0

Use **Liquid** for the original effect. For a long form, scope **Translucent** or **Solid** to the form and keep Liquid on the surrounding card. In the 100-field run the two cheaper modes held a 16.7 ms median frame interval. Liquid reached about 50 ms.

## Reproduce the measurements

Run `npm run verify` followed by `npm run benchmark`. Both install the archive into an isolated Angular consumer. The benchmark builds a separate fixture. Find its HTML and JSON report under `dist/preview-0.3.0/`. The benchmark and test dependencies stay outside the npm package.

Reference machine — Apple M1 Pro, 16 GB, macOS arm64, headless Chrome 159.0.8154.59, 1280 × 900 CSS pixels. After a 100-input warm-up per mode, each sample mounts controls, focuses the first, sends 30 input events while scrolling against a fixed gradient and unmounts the controls. The table uses the second run, three samples per cell, 90 requestAnimationFrame intervals per cell. Each pair is median / p95 in milliseconds.

| Mode | 1 field | 50 fields | 100 fields | JS heap change |
| --- | --- | --- | --- | --- |
| Liquid | 16.7 / 16.7 | 16.7 / 33.4 | 49.9 / 50.1 | +339 KiB |
| Glass | 16.7 / 16.7 | 16.7 / 16.7 | 33.3 / 33.4 | +68 KiB |
| Translucent | 16.7 / 16.8 | 16.7 / 16.7 | 16.7 / 16.8 | +27 KiB |
| Solid | 16.7 / 16.7 | 16.7 / 16.8 | 16.7 / 16.8 | −15 KiB |

The first run had the same 100-field medians within 0.1 ms. Glass p95 reached 50 ms in that run. Neither run reported a main-thread task over 50 ms during the samples. Rendering can still miss frames. The median time from the mount click through the second frame ranged from 28.5 to 35.4 ms on the second run. Heap deltas compare CDP used JS heap after forced garbage collection before and after nine mount cycles. They include caching and exclude GPU allocations. Repeat a sustained increase with a longer trace before diagnosing a leak.

## Hidden tabs

With 100 controls on a hidden panel, eager mounting created 100 inputs and evaluated their label bindings 1,000 times during ten parent updates. With `lazy`, both counts were zero before the first visit. Both policies preserved a draft across switches. Once a panel has been visited, its subscriptions and change detection can still run.

## Regression checks

| Gzip level 9, bytes | 0.2.0 | 0.3.0 | CI limit |
| --- | --- | --- | --- |
| Published FESM JavaScript | 13,108 | 13,793 | 14,500 |
| Published Sass source | 2,202 | 2,533 | 2,700 |

These measure individual package files before application tree shaking. CI blocks size overruns, active backdrop filters on painted Translucent or Solid surfaces, and pixel changes on a quiet strip inside the input. It also exercises the missing SVG and simulates the unsupported blur stylesheet branch. The size limits allow about 5–7% growth. Document the cause and review measurements before changing them.

On the reference machine, run `npm run benchmark -- --baseline` to enforce the timing and memory limits. Allow one additional 60 Hz frame above the worse observed 100-field p95 for glass effects. Keep filter-free modes below 25 ms p95, retained JS heap growth below 1 MiB per mode and at most one long task per cell. Repeat failures on an idle machine. CI uses the deterministic checks because hosted runners vary.

## Dynamic and mobile checks

Chrome records seven frames each for the live sign-in card and the gallery's isolated photo under `frames/`. It compares an 88 × 12 pixel strip inside each field while typing and running Sync files and again after scrolling back. Inspect the full frames for effects outside the strip.

A physical iPhone running Safari 27.2 at 430 CSS pixels loaded the packed demo with a temporary local measurement script. Each mode exercised the sign-in and gallery inputs for 30 frames each while scrolling with Sync files active. All four reported approximately 17 ms median and p95, no page overflow and a restored project name. The visible element count with computed backdrop filters was 23 in Liquid and Glass and zero in Translucent and Solid. These are short scripted runs. Check touch scrolling, the software keyboard and optical quality by eye. A computed SVG filter alone cannot confirm displacement on every browser.
