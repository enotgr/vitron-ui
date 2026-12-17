import 'zone.js';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VuiGlassFilter, VuiInput, VuiMode, VuiRenderMode, VuiTab, VuiTabs } from 'vitron-ui';

@Component({
  selector: 'demo-root',
  imports: [VuiGlassFilter, VuiInput, VuiMode, VuiTab, VuiTabs],
  template: `
    <vui-glass-filter />
    <main class="vui-dark" [vuiMode]="mode">
      @for (m of modes; track m) {
        <button (click)="mode = m">{{ m }}</button>
      }
      @for (n of [0, 1, 50, 100]; track n) {
        <button [id]="'n' + n" (click)="setCount(n)">{{ n }}</button>
      }
      <button id="tick" (click)="ticks = ticks + 1">Change detection {{ ticks }}</button>
      <button id="lazy" (click)="lazy = true">Lazy</button>
      <button id="eager" (click)="lazy = false">Eager</button>
      @if (items.length) {
        <vui-tabs groupId="bench" label="Benchmark" [selectedIndex]="panel" [lazy]="lazy">
          <ng-template vuiTab="Empty">Empty panel</ng-template>
          <ng-template vuiTab="Fields">
            <section>
              @for (index of items; track index) {
                <vui-input [label]="fieldLabel(index)" />
              }
            </section>
          </ng-template>
        </vui-tabs>
      }
    </main>
  `,
  styles: `
    main { min-height: 140vh; padding: 12px; background: repeating-linear-gradient(60deg, #303030, #234039 72px, #412610 144px) fixed; }
    section { display: grid; gap: 8px; grid-template-columns: repeat(8, minmax(0, 1fr)); padding: 12px; }
    vui-input { min-width: 0; }
  `,
})
class Benchmark {
  readonly modes: VuiRenderMode[] = ['liquid', 'glass', 'translucent', 'solid'];
  mode: VuiRenderMode = 'liquid';
  panel = location.hash === '#hidden' ? 0 : 1;
  lazy = false;
  ticks = 0;

  // Count binding evaluations in this fixture only.
  fieldLabel(index: number) {
    const metrics = window as Window & { fieldChecks?: number };
    metrics.fieldChecks = (metrics.fieldChecks ?? 0) + 1;
    return 'Field ' + index;
  }

  items: number[] = [];
  setCount(count: number) {
    this.items = Array.from({ length: count }, (_, i) => i);
  }
}

bootstrapApplication(Benchmark);
