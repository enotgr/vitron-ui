import { version } from '@enotgr/vitron-ui/package.json';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';
import {
  VuiAccordion, VuiAccordionItem, VuiButton, VuiCard, VuiCheckbox, VuiDialog,
  VuiGlassFilter, VuiInput, VuiRadio, VuiSelect, VuiSwitch,
} from '@enotgr/vitron-ui';

@Component({
  imports: [ReactiveFormsModule, VuiAccordion, VuiAccordionItem, VuiButton,
    VuiCheckbox, VuiDialog, VuiInput, VuiRadio, VuiSelect, VuiSwitch],
  template: `
    <div class="forms">
      <form [formGroup]="profile" aria-label="Profile">
        <h2>Profile</h2>
        <vui-input label="Display name" formControlName="name" hint="Visible to teammates" />
        <label>Role
          <select vuiSelect formControlName="role">
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <vui-checkbox label="Send updates" formControlName="updates" />
        <vui-accordion>
          <ng-template vuiAccordionItem="Who can edit?">Editors can change this project.</ng-template>
          <ng-template vuiAccordionItem="Can I undo?">Return to the saved version.</ng-template>
        </vui-accordion>
      </form>
      <form [formGroup]="project" aria-label="Project">
        <h2>Project</h2>
        <vui-input label="Project title" formControlName="name" hint="Shared with the team" />
        <vui-switch label="Public link" formControlName="link" />
        <vui-radio name="access" label="Team" value="team" [formControl]="project.controls.access" />
        <vui-radio name="access" label="Private" value="private" [formControl]="project.controls.access" />
        <vui-button variant="solid" (click)="panel.showModal()">Review changes</vui-button>
      </form>
    </div>
    <vui-dialog #panel label="Review changes">
      <p>{{ profile.controls.name.value }} · {{ profile.controls.role.value }}</p>
      <p>{{ project.controls.name.value }} · {{ project.controls.access.value }}</p>
      <vui-button (click)="panel.close()">Done</vui-button>
    </vui-dialog>
  `,
})
class Settings {
  readonly profile = new FormGroup({
    name: new FormControl('Alex'), role: new FormControl('editor'), updates: new FormControl(true),
  });
  readonly project = new FormGroup({
    name: new FormControl('Studio'), link: new FormControl(false), access: new FormControl('team'),
  });
}

@Component({ template: '<p>Open Settings to create new forms.</p>' })
class Overview {}

export const providers = [
  provideClientHydration(),
  provideRouter([{ path: '', component: Settings }, { path: 'overview', component: Overview }]),
];

@Component({
  selector: 'demo-root',
  imports: [RouterLink, RouterOutlet, VuiGlassFilter, VuiCard],
  template: `
    <vui-glass-filter />
    <main class="vui-dark" data-vui-mode="solid">
      <vui-card>
        <section>
          <header><h1>Workspace</h1><span class="status">Vitron UI {{ version }}</span></header>
          <nav><a routerLink="/">Settings</a><a routerLink="/overview">Overview</a></nav>
          <router-outlet />
        </section>
      </vui-card>
    </main>
  `,
})
export class App {
  readonly version = version;
}
